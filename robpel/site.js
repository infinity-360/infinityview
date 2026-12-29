const WHATS = "5544997653727";
const zap = (texto) => `https://wa.me/${WHATS}?text=${encodeURIComponent(texto)}`;
const semAcento = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const $ = (s) => document.querySelector(s);

// Links de WhatsApp do HTML: <a data-zap="assunto">
document.querySelectorAll("[data-zap]").forEach((a) => {
  a.href = zap(a.dataset.zap);
  a.target = "_blank";
  a.rel = "noopener";
});

/* Vitrine */
let categoria = "";
const busca = $("#busca");

function mostrar() {
  const termo = semAcento(busca.value.trim());
  const lista = PRODUTOS.filter(
    (p) => (!categoria || p.c === categoria) && semAcento(`${p.n} ${p.d} ${CATEGORIAS[p.c]}`).includes(termo)
  );
  $("#prateleira").replaceChildren(
    ...lista.map((p) => {
      const li = $("#modelo-produto").content.cloneNode(true).firstElementChild;
      const img = li.querySelector("img");
      img.src = `img/${p.f}`;
      img.alt = "";
      li.querySelector("strong").textContent = p.n;
      li.querySelector("small").textContent = p.d;
      li.querySelector("a").href = zap(`Olá! Vi no site e quero consultar: ${p.n} (${p.d}).`);
      return li;
    })
  );
  $("#contagem").textContent = lista.length === 1 ? "1 produto" : `${lista.length} produtos`;
  $("#vazio").hidden = lista.length > 0;
  if (!lista.length)
    $("#vazio a").href = zap(busca.value.trim() ? `Olá! Vocês têm ${busca.value.trim()}?` : "Olá! Quero consultar um produto.");
  document.querySelectorAll("#filtros button").forEach((b) => b.setAttribute("aria-pressed", b.value === categoria));
}

$("#filtros").append(
  ...[["", "Tudo"], ...Object.entries(CATEGORIAS)].map(([valor, nome]) => {
    const b = document.createElement("button");
    b.type = "button";
    b.value = valor;
    b.textContent = nome;
    return b;
  })
);
$("#filtros").addEventListener("click", (e) => {
  if (e.target.tagName !== "BUTTON") return;
  categoria = e.target.value;
  mostrar();
});
busca.addEventListener("input", mostrar);

// Janelas da fachada abrem a vitrine já filtrada
document.querySelectorAll("[data-cat]").forEach((a) =>
  a.addEventListener("click", () => {
    categoria = a.dataset.cat;
    busca.value = "";
    mostrar();
  })
);
mostrar();

/* Tour 360. Para incluir o interior: salve a foto 2:1 em tour/ e adicione uma cena aqui.
   Com duas ou mais cenas, os botões aparecem sozinhos. yaw = direção inicial em graus. */
const CENAS = {
  fachada: {
    title: "Fachada",
    panorama: "tour/fachada.jpg",
    yaw: -101,
    pitch: 1,
    hfov: 75,
    hotSpots: [{ yaw: -103, pitch: 13, type: "info", text: "Rob Pel & Presentes, Av. Maringá, 2549" }],
  },
  // interior: { title: "Interior", panorama: "tour/interior.jpg", yaw: 0, pitch: 0, hfov: 90 },
};

function abrirTour() {
  const tour = pannellum.viewer("tour360", {
    default: {
      firstScene: Object.keys(CENAS)[0],
      autoLoad: true,
      mouseZoom: "fullscreenonly",
      minHfov: 45,
      maxHfov: 110,
      strings: {
        loadingLabel: "Carregando...",
        noPanoramaError: "Nenhuma foto 360 definida.",
        fileAccessError: "Não foi possível abrir a foto 360.",
        genericWebGLError: "Este navegador não consegue mostrar a foto 360.",
      },
    },
    scenes: Object.fromEntries(Object.entries(CENAS).map(([id, c]) => [id, { type: "equirectangular", ...c }])),
  });
  const ids = Object.keys(CENAS);
  if (ids.length < 2) return;
  $("#em-breve").hidden = true;
  $("#cenas").append(
    ...ids.map((id) => {
      const b = document.createElement("button");
      b.type = "button";
      b.textContent = CENAS[id].title;
      b.setAttribute("aria-pressed", id === ids[0]);
      b.onclick = () => {
        tour.loadScene(id);
        $("#cenas").querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", x === b));
      };
      return b;
    })
  );
}
new IntersectionObserver((itens, obs) => {
  if (!itens.some((i) => i.isIntersecting)) return;
  obs.disconnect();
  abrirTour();
}, { rootMargin: "400px" }).observe($("#tour360"));
