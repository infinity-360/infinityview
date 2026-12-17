/*
 * AERON Skin Builder · Marciano Schuster Imobiliária · comportamento da skin do Imóvel 1
 * Depende de aeron-3dvista-api.js e ms-imovel.js. Não altera script_general.js:
 * hotspots, alternância dos Live Panoramas e giro inicial permanecem nativos.
 */
(function () {
  "use strict";

  var data = window.MS_IMOVEL;
  var root = document.getElementById("ms-skin");
  var welcome = document.getElementById("ms-welcome");
  var ui = document.getElementById("ms-ui");
  var panel = document.getElementById("ms-panel");
  var panelTitle = document.getElementById("ms-panel-title");
  var content = document.getElementById("ms-panel-content");
  var toastEl = document.getElementById("ms-toast");
  var hideButton = document.getElementById("ms-hide");
  var fullscreenButton = document.getElementById("ms-fullscreen");
  var sceneName = document.getElementById("ms-scene-name");
  var sceneGroup = document.getElementById("ms-scene-group");
  var panelButtons = Array.prototype.slice.call(document.querySelectorAll("[data-panel]"));

  // Reaproveita o cache-buster com que este script foi carregado.
  var ASSET_VERSION = ((document.currentScript && /[?&]v=([^&]+)/.exec(document.currentScript.src)) || [0, "1"])[1];
  var asset = function (path) { return "aeron/assets/" + path + "?v=" + ASSET_VERSION; };
  var MOBILE = "(max-width: 700px), (max-height: 520px)";

  // Estatísticas próprias (stats/track.php na raiz do subdomínio): sem cookies, sem IP gravado.
  // Falhas são silenciosas e nunca interferem no tour. ?notrack=1 exclui este navegador; ?notrack=0 volta a contar.
  var lastTrackedScene = null;
  var noTrack = false;
  try {
    var trackFlag = /[?&]notrack=([01])/.exec(location.search);
    if (trackFlag) localStorage.setItem("aeron-notrack", trackFlag[1]);
    noTrack = localStorage.getItem("aeron-notrack") === "1";
  } catch (error) { /* armazenamento indisponível: segue contando */ }
  function track(event, scene) {
    if (noTrack) return;
    try {
      var body = JSON.stringify(scene ? { p: data.id, e: event, s: scene } : { p: data.id, e: event });
      var url = "/stats/track.php";
      if (navigator.sendBeacon && navigator.sendBeacon(url, new Blob([body], { type: "application/json" }))) return;
      if (window.fetch) fetch(url, { method: "POST", body: body, keepalive: true, headers: { "Content-Type": "application/json" } }).catch(function () {});
    } catch (error) { /* estatística nunca bloqueia a experiência */ }
  }

  var api = null;
  var started = false;
  var currentPanel = null;
  var toastTimer = 0;
  var scenesByMedia = {};
  var mediaByIndex = [];
  var sceneCount = 0;

  data.groups.forEach(function (group) {
    group.scenes.forEach(function (scene) {
      sceneCount++;
      scenesByMedia[scene[0]] = { mediaId: scene[0], name: scene[1], group: group.name };
    });
  });

  // Galeria: fotos (horizontais) e vídeos (verticais) de drone, na ordem de ms-imovel.js.
  var galleryItems = data.gallery.photos.map(function (id, i) {
    return { type: "photo", src: asset("galeria/foto-" + id + ".jpg"), thumb: asset("galeria/foto-" + id + "-mini.jpg"), label: "Foto aérea " + (i + 1) + " de " + data.gallery.photos.length };
  }).concat(data.gallery.videos.map(function (id, i) {
    return { type: "video", src: asset("galeria/video-" + id + ".mp4"), poster: asset("galeria/video-" + id + ".jpg"), thumb: asset("galeria/video-" + id + "-mini.jpg"), label: "Vídeo aéreo " + (i + 1) + " de " + data.gallery.videos.length };
  }));

  function toast(text) {
    toastEl.textContent = text;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.textContent = ""; }, 3500);
  }

  function escapeHtml(text) {
    return String(text).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" }[c];
    });
  }

  // Mapeia o ID real de mídia ao índice da playlist (lição 37: ID, nome e posição são coisas diferentes).
  function mapPlaylist() {
    mediaByIndex = api.getPlaylistItems().map(function (item) {
      var media = api.read(item, "media", null);
      return api.read(media, "id", null);
    });
  }

  function currentMediaId() {
    var index = api && api.ready ? api.getSceneIndex() : -1;
    return index >= 0 ? mediaByIndex[index] : null;
  }

  function updateScene() {
    if (!api || !api.ready) return;
    var scene = scenesByMedia[currentMediaId()];
    if (scene && scene.name !== lastTrackedScene) { lastTrackedScene = scene.name; track("scene", scene.name); }
    sceneName.textContent = scene ? scene.name : "Ambiente";
    sceneGroup.textContent = scene ? scene.group : "Tour 360°";
    if (currentPanel === "scenes") markCurrentScene();
  }

  function markCurrentScene() {
    var mediaId = currentMediaId();
    content.querySelectorAll("[data-media]").forEach(function (button) {
      if (button.dataset.media === mediaId) button.setAttribute("aria-current", "true");
      else button.removeAttribute("aria-current");
    });
  }

  function connect() {
    if (api) return;
    api = window.Aeron3DVista.create({
      getPlayer: function () { return window.tour && window.tour.player; },
      authoringVersion: "3DVista · exportação 05/12/2026",
      timeout: 20000
    });
    api.on("scenechange", updateScene);
    api.on("error", function (error) { console.warn("[MS skin]", error); });
    api.connect().then(function () {
      mapPlaylist();
      var missing = Object.keys(scenesByMedia).filter(function (id) { return mediaByIndex.indexOf(id) < 0; });
      if (missing.length) console.warn("[MS skin] Cenas sem item na playlist:", missing);
      root.classList.add("ms-tour-ready");
      updateScene();
    }).catch(function () {
      sceneName.textContent = "Tour indisponível";
      toast("Não foi possível carregar o tour. Recarregue a página.");
    });
  }

  // Música de fundo: um único elemento contínuo (lição 35), criado só no gesto de entrada.
  var music = null;
  var musicMuted = false;
  var musicButton = document.getElementById("ms-music");

  function setMusicMuted(muted) {
    musicMuted = muted;
    musicButton.setAttribute("aria-pressed", String(muted));
    musicButton.setAttribute("aria-label", muted ? "Ativar música" : "Desativar música");
    musicButton.title = muted ? "Ativar música" : "Desativar música";
    if (!music) return;
    if (muted) music.pause();
    else playMusic();
  }

  function playMusic() {
    if (!music || musicMuted || document.hidden) return;
    var attempt = music.play();
    if (attempt && attempt.catch) attempt.catch(function () { setMusicMuted(true); });
  }

  function startMusic() {
    if (music) return;
    music = new Audio(asset("musica-fundo.mp3"));
    music.loop = true;
    music.volume = 0.35;
    music.preload = "auto";
    playMusic();
  }

  musicButton.addEventListener("click", function () {
    setMusicMuted(!musicMuted);
    if (musicMuted) track("music_off");
  });
  document.addEventListener("visibilitychange", function () {
    if (!music) return;
    if (document.hidden) music.pause();
    else playMusic();
  });

  // Lição 39: o player só é criado aqui, no gesto do visitante.
  function startTour() {
    closeViewer();
    welcome.hidden = true;
    ui.hidden = false;
    if (!started) {
      started = true;
      track("enter");
      startMusic();
      document.getElementById("ms-enter-label").textContent = "Continuar o tour";
      if (typeof window.showPreloader === "function") window.showPreloader();
      if (typeof window.loadTour === "function") window.loadTour();
      if (window.msTourLoaded) connect();
      else document.addEventListener("aeron:tourloaded", connect, { once: true });
    }
    document.getElementById("ms-home").focus({ preventScroll: true });
  }

  function showWelcome() {
    closePanel();
    ui.hidden = true;
    welcome.hidden = false;
    document.getElementById("ms-enter").focus();
  }

  function goTo(mediaId) {
    if (!api || !api.ready) {
      toast("O tour ainda está carregando.");
      return false;
    }
    var index = mediaByIndex.indexOf(mediaId);
    if (index < 0) {
      toast("Ambiente indisponível.");
      return false;
    }
    api.goToScene(index);
    return true;
  }

  function contactUrl() {
    return "https://api.whatsapp.com/send?phone=" + data.contact.whatsapp + "&text=" + encodeURIComponent(data.contact.message);
  }

  var renderers = {
    scenes: function () {
      panelTitle.textContent = "Ambientes";
      var html = '<p class="ms-panel-intro">' + sceneCount + " ambientes em 360°, organizados por setor. Você também pode caminhar pelos pontos sobre a imagem.</p>";
      data.groups.forEach(function (group) {
        html += '<section class="ms-sector"><h3>' + escapeHtml(group.name) + "<span>" + group.scenes.length + "</span></h3>" + '<div class="ms-scene-grid">';
        group.scenes.forEach(function (scene) {
          html += '<button type="button" class="ms-scene-card" data-media="' + scene[0] + '">' +
            '<img src="' + asset("thumbs/" + scene[0] + ".jpg") + '" alt="" loading="lazy" width="480" height="300"><span>' + escapeHtml(scene[1]) + "</span></button>";
        });
        html += "</div></section>";
      });
      content.innerHTML = html;
      content.querySelectorAll("[data-media]").forEach(function (button) {
        button.addEventListener("click", function () {
          if (goTo(button.dataset.media) && window.matchMedia(MOBILE).matches) closePanel();
        });
      });
      markCurrentScene();
    },
    gallery: function () {
      panelTitle.textContent = "Galeria";
      var card = function (item, index) {
        return '<button type="button" class="ms-media-card ms-media-' + item.type + '" data-gallery="' + index + '" aria-label="' + escapeHtml(item.label) + '">' +
          '<img src="' + item.thumb + '" alt="" loading="lazy">' + (item.type === "video" ? '<span class="ms-play" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M8 5.5v13l10.5-6.5z"/></svg></span>' : "") + "</button>";
      };
      var photos = "", videos = "";
      galleryItems.forEach(function (item, index) {
        if (item.type === "photo") photos += card(item, index);
        else videos += card(item, index);
      });
      content.innerHTML = '<p class="ms-panel-intro">Imagens feitas com drone sobre a casa e o entorno.</p>' +
        '<section class="ms-sector"><h3>Fotos<span>' + data.gallery.photos.length + '</span></h3><div class="ms-photo-grid">' + photos + "</div></section>" +
        '<section class="ms-sector"><h3>Vídeos<span>' + data.gallery.videos.length + '</span></h3><div class="ms-video-grid">' + videos + "</div></section>";
      content.querySelectorAll("[data-gallery]").forEach(function (button) {
        button.addEventListener("click", function () { openViewer(Number(button.dataset.gallery)); });
      });
    },
    info: function () {
      panelTitle.textContent = "O imóvel";
      var c = data.contact;
      var ficha = data.ficha.facts.length ? '<dl class="ms-facts">' + data.ficha.facts.map(function (f) {
        return "<div><dt>" + escapeHtml(f[0]) + "</dt><dd>" + escapeHtml(f[1]) + "</dd></div>";
      }).join("") + "</dl>" : "";
      content.innerHTML =
        '<p class="ms-info-title">' + escapeHtml(data.title) + "</p>" +
        (data.ficha.code ? '<p class="ms-info-code">Código ' + escapeHtml(data.ficha.code) + "</p>" : "") +
        (data.ficha.location ? '<p class="ms-panel-intro">' + escapeHtml(data.ficha.location) + "</p>" : "") +
        ficha +
        '<section class="ms-sector"><h3>Neste tour</h3><ul class="ms-list">' +
        data.highlights.map(function (h) { return "<li>" + escapeHtml(h) + "</li>"; }).join("") + "</ul></section>" +
        '<p class="ms-panel-intro">Condições de negociação e mais detalhes: fale com a imobiliária.</p>' +
        '<a class="ms-primary ms-wide" href="' + contactUrl() + '" target="_blank" rel="noopener">Pedir informações pelo WhatsApp</a>' +
        (data.ficha.source ? '<a class="ms-secondary ms-wide" href="' + data.ficha.source + '" target="_blank" rel="noopener">Ver anúncio completo</a>' : "") +
        '<section class="ms-sector ms-agency"><h3>Imobiliária</h3>' +
        '<img class="ms-agency-logo" src="' + asset("logo-marciano-schuster.svg") + '" alt="Marciano Schuster Imobiliária" width="320" height="137">' +
        '<ul class="ms-list ms-plain">' +
        "<li><span>WhatsApp</span>" + escapeHtml(c.phoneDisplay) + "</li>" +
        "<li><span>Endereço</span>" + escapeHtml(c.address) + "</li>" +
        "<li><span>CRECI</span>" + escapeHtml(c.creci) + "</li>" +
        '<li><span>Site</span><a href="' + c.site + '" target="_blank" rel="noopener">marcianoschusterimoveis.com.br</a></li>' +
        '<li><span>Instagram</span><a href="' + c.instagram + '" target="_blank" rel="noopener">' + escapeHtml(c.instagramHandle) + "</a></li>" +
        "</ul></section>";
    },
    help: function () {
      panelTitle.textContent = "Ajuda";
      content.innerHTML =
        '<ul class="ms-list ms-help">' +
        "<li><span>Olhar ao redor</span>Arraste a imagem com o mouse ou com o dedo. Use a roda do mouse ou o gesto de pinça para aproximar.</li>" +
        "<li><span>Caminhar</span>Clique ou toque nos pontos sobre a imagem para ir ao ambiente seguinte. As setas ao lado do nome do ambiente seguem a ordem do tour.</li>" +
        "<li><span>Ir direto</span>Abra Ambientes e escolha o espaço pelo setor: chegada, térreo, segundo andar ou lazer.</li>" +
        "<li><span>Área gourmet</span>As duas áreas gourmet alternam sozinhas entre os vidros abertos e fechados.</li>" +
        "<li><span>Imagem limpa</span>O botão de olho oculta os menus. Para mostrar de novo, toque no mesmo botão ou pressione Esc.</li>" +
        "<li><span>Música</span>O botão de som liga e desliga a música de fundo.</li>" +
        "</ul>" +
        '<a class="ms-aeron-credit" href="https://infinityview360.com.br" target="_blank" rel="noopener" aria-label="Desenvolvido por Infinity 360, abrir site" style="text-align:center;color:inherit;text-decoration:none;font-size:13px">Desenvolvido por:' +
        '<img src="https://infinityview360.com.br/logo-horizontal.png" alt="Infinity 360" width="517" height="97" style="height:40px;width:auto;display:block;margin:8px auto 0;background:#012040;padding:8px;border-radius:6px"></a>';
    }
  };

  function openPanel(type) {
    if (currentPanel === type && panel.open) {
      closePanel();
      return;
    }
    currentPanel = type;
    renderers[type]();
    panelButtons.forEach(function (button) {
      button.setAttribute("aria-expanded", String(button.dataset.panel === type));
    });
    if (!panel.open) panel.show();
    content.scrollTop = 0;
    root.classList.add("ms-panel-open");
    document.getElementById("ms-close").focus({ preventScroll: true });
  }

  function closePanel() {
    var opener = currentPanel && document.querySelector('[data-panel="' + currentPanel + '"]');
    if (panel.open) panel.close();
    currentPanel = null;
    root.classList.remove("ms-panel-open");
    panelButtons.forEach(function (button) { button.setAttribute("aria-expanded", "false"); });
    if (opener && !ui.hidden) opener.focus({ preventScroll: true });
  }

  // ---------- Visualizador da galeria (modal opaco; não é película sobre o panorama) ----------
  var viewer = document.getElementById("ms-viewer");
  var stage = document.getElementById("ms-viewer-stage");
  var caption = document.getElementById("ms-viewer-caption");
  var viewerIndex = 0;
  var viewerReturn = null;

  function renderViewer() {
    var item = galleryItems[viewerIndex];
    stage.innerHTML = item.type === "photo"
      ? '<img src="' + item.src + '" alt="' + escapeHtml(item.label) + '">'
      : '<video src="' + item.src + '" poster="' + item.poster + '" controls playsinline muted autoplay aria-label="' + escapeHtml(item.label) + '"></video>';
    stage.className = "ms-viewer-stage ms-is-" + item.type;
    track(item.type === "photo" ? "gallery_photo" : "gallery_video");
    caption.textContent = item.label;
  }

  function openViewer(index) {
    viewerReturn = document.activeElement;
    viewerIndex = index;
    renderViewer();
    viewer.hidden = false;
    root.classList.add("ms-viewer-open");
    document.getElementById("ms-viewer-close").focus({ preventScroll: true });
  }

  function closeViewer() {
    if (viewer.hidden) return;
    var playing = stage.querySelector("video");
    if (playing) { playing.pause(); playing.removeAttribute("src"); playing.load(); }
    stage.innerHTML = "";
    viewer.hidden = true;
    root.classList.remove("ms-viewer-open");
    if (viewerReturn && viewerReturn.focus) viewerReturn.focus({ preventScroll: true });
  }

  function stepViewer(delta) {
    viewerIndex = (viewerIndex + delta + galleryItems.length) % galleryItems.length;
    renderViewer();
  }

  document.getElementById("ms-viewer-close").addEventListener("click", closeViewer);
  document.getElementById("ms-viewer-prev").addEventListener("click", function () { stepViewer(-1); });
  document.getElementById("ms-viewer-next").addEventListener("click", function () { stepViewer(1); });
  viewer.addEventListener("click", function (event) { if (event.target === viewer || event.target === stage) closeViewer(); });

  // ---------- Utilidades ----------
  function setMinimal(minimal) {
    if (minimal) closePanel();
    root.classList.toggle("ms-minimal", minimal);
    hideButton.setAttribute("aria-pressed", String(minimal));
    hideButton.setAttribute("aria-label", minimal ? "Mostrar menus" : "Ocultar menus");
    hideButton.title = minimal ? "Mostrar menus" : "Ocultar menus";
  }

  function fullscreenElement() {
    return document.fullscreenElement || document.webkitFullscreenElement;
  }

  document.getElementById("ms-contact").href = contactUrl();
  document.getElementById("ms-enter").addEventListener("click", startTour);
  document.getElementById("ms-intro-gallery").addEventListener("click", function () { openViewer(0); });
  document.getElementById("ms-home").addEventListener("click", showWelcome);
  document.getElementById("ms-close").addEventListener("click", closePanel);
  document.getElementById("ms-prev").addEventListener("click", function () {
    if (api && api.ready) api.previousScene(); else toast("O tour ainda está carregando.");
  });
  document.getElementById("ms-next").addEventListener("click", function () {
    if (api && api.ready) api.nextScene(); else toast("O tour ainda está carregando.");
  });
  panelButtons.forEach(function (button) {
    button.addEventListener("click", function () { openPanel(button.dataset.panel); });
  });
  hideButton.addEventListener("click", function () { setMinimal(!root.classList.contains("ms-minimal")); });

  var canFullscreen = document.fullscreenEnabled || document.webkitFullscreenEnabled;
  if (!canFullscreen) fullscreenButton.hidden = true;
  fullscreenButton.addEventListener("click", function () {
    var el = document.documentElement;
    var request = el.requestFullscreen || el.webkitRequestFullscreen;
    var exit = document.exitFullscreen || document.webkitExitFullscreen;
    try {
      var result = fullscreenElement() ? exit.call(document) : request.call(el);
      if (result && result.catch) result.catch(function () { toast("Tela cheia indisponível neste navegador."); });
    } catch (error) {
      toast("Tela cheia indisponível neste navegador.");
    }
  });
  ["fullscreenchange", "webkitfullscreenchange"].forEach(function (name) {
    document.addEventListener(name, function () {
      var active = Boolean(fullscreenElement());
      fullscreenButton.setAttribute("aria-pressed", String(active));
      fullscreenButton.setAttribute("aria-label", active ? "Sair da tela cheia" : "Tela cheia");
    });
  });

  document.getElementById("ms-share").addEventListener("click", function () {
    track("share");
    var url = location.href.split("#")[0];
    var shareData = { title: document.title, text: "Tour virtual 360° · " + data.title + " · Marciano Schuster Imobiliária", url: url };
    if (navigator.share) {
      navigator.share(shareData).catch(function () {});
      return;
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(function () { toast("Link do tour copiado."); }, function () { toast("Copie o endereço da barra do navegador para compartilhar."); });
    } else {
      toast("Copie o endereço da barra do navegador para compartilhar.");
    }
  });

  document.addEventListener("keydown", function (event) {
    if (!viewer.hidden) {
      if (event.key === "Escape") closeViewer();
      else if (event.key === "ArrowLeft") stepViewer(-1);
      else if (event.key === "ArrowRight") stepViewer(1);
      return;
    }
    if (event.key !== "Escape") return;
    if (panel.open) closePanel();
    if (root.classList.contains("ms-minimal")) setMinimal(false);
  });

  // Cliques nos links de WhatsApp (botão do topo e links do painel, inclusive os recriados).
  document.addEventListener("click", function (event) {
    var link = event.target.closest && event.target.closest("a[href]");
    if (link && link.href.indexOf("api.whatsapp.com/send") > 0) track("whatsapp");
    else if (link && data.ficha.source && link.href === data.ficha.source) track("ad");
  });

  track("view");

  // Lição 28: a skin só aparece com o estado inicial aplicado.
  root.classList.add("ms-ready");
})();
