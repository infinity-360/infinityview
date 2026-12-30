const $ = (s, c = document) => c.querySelector(s), $$ = (s, c = document) => [...c.querySelectorAll(s)];
const WHATS = "5544999750719", TOUR = "https://infinity-360.github.io/hudson-barbearia-360/";
const calmo = matchMedia("(prefers-reduced-motion: reduce)").matches, mouse = matchMedia("(hover: hover) and (pointer: fine)").matches;
const criar = (tag, props) => Object.assign(document.createElement(tag), props);

// menu do celular
const menu = $("#menu"), botaoMenu = $(".abre-menu");
const abrirMenu = v => { menu.classList.toggle("aberto", v); botaoMenu.setAttribute("aria-expanded", v); };
botaoMenu.onclick = () => abrirMenu(!menu.classList.contains("aberto"));
menu.onclick = e => e.target.closest("a") && abrirMenu(false);
addEventListener("keydown", e => e.key === "Escape" && abrirMenu(false));

// entrada dos blocos e seção atual no menu
const olho = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("vis"); olho.unobserve(e.target); } }), { rootMargin: "0px 0px -8%" });
$$(".reveal").forEach(e => olho.observe(e));
const links = $$("a", menu);
const onde = new IntersectionObserver(es => es.forEach(e => links.find(a => a.hash === "#" + e.target.id).classList.toggle("aqui", e.isIntersecting)), { rootMargin: "-45% 0px -50%" });
links.forEach(a => onde.observe($(a.hash)));

// símbolos acompanham o mouse
if (mouse && !calmo) $$(".flutua").forEach(f => f.parentElement.addEventListener("pointermove", e => {
  f.style.setProperty("--mx", (e.clientX / innerWidth * 2 - 1).toFixed(3));
  f.style.setProperty("--my", (e.clientY / innerHeight * 2 - 1).toFixed(3));
}));

// janela de vídeo e tour
const modal = $("#modal"), palco = $(".palco", modal);
const abrir = (el, vertical) => { palco.replaceChildren(el); modal.classList.toggle("vertical", vertical); modal.showModal(); };
modal.addEventListener("close", () => palco.replaceChildren());
$(".fecha", modal).onclick = () => modal.close();
modal.onclick = e => e.target === modal && modal.close();
const botaoTour = $("#abreTour");
botaoTour.onclick = () => abrir(criar("iframe", { src: botaoTour.dataset.tour || TOUR, title: botaoTour.dataset.titulo || "Tour 360° da Hudson Barbearia", allow: "fullscreen; gyroscope; accelerometer; xr-spatial-tracking" }), false);

$$(".filme").forEach(b => {
  let previa;
  const pararPrevia = () => { previa?.remove(); previa = null; };
  b.onclick = () => {
    pararPrevia();
    const v = criar("video", { src: b.dataset.video, controls: true, playsInline: true, loop: true });
    abrir(v, true);
    v.play().catch(() => {});
  };
  // prévia muda ao passar o mouse
  if (mouse && !calmo) {
    b.onmouseenter = () => { pararPrevia(); previa = criar("video", { src: b.dataset.video, muted: true, loop: true, playsInline: true }); ($("video.volta", b) || $("img", b)).after(previa); previa.play().catch(() => {}); };
    b.onmouseleave = pararPrevia;
  }
});

// card do drone roda sozinho em loop, sem som (não roda para quem pediu menos movimento)
if (!calmo) $$("video.volta").forEach(v => { v.preload = "auto"; v.play().catch(() => {}); });

// contatos no Google Analytics: só o nome do evento, sem os dados do visitante
$$('a[href^="https://wa.me/"]').forEach(a => a.addEventListener("click", () => window.gtag?.("event", "whatsapp_clique")));

// botão do plano já escolhe o serviço no formulário
const form = $("#form");
$$("[data-plano]").forEach(a => a.addEventListener("click", () => { form.elements.servico.value = a.dataset.plano; }));

const textoPedido = d => [
  "Olá, Infinity 360! Vim pelo site e quero uma proposta.", "",
  `*Nome:* ${d.nome}`, `*WhatsApp:* ${d.whatsapp}`, `*Empresa:* ${d.empresa}`, `*Preciso de:* ${d.servico}`, `*Quando:* ${d.prazo}`,
  ...(d.mensagem?.trim() ? [`*Sobre o negócio:* ${d.mensagem.trim()}`] : [])
].join("\n");
console.assert(!textoPedido({ mensagem: " " }).includes("Sobre"), "mensagem vazia não vai no pedido");
console.assert($$("[data-plano]").every(a => [...form.elements.servico.options].some(o => o.value === a.dataset.plano)), "botão de plano sem opção no formulário");
form.onsubmit = e => {
  e.preventDefault();
  const url = `https://wa.me/${WHATS}?text=${encodeURIComponent(textoPedido(Object.fromEntries(new FormData(form))))}`;
  window.gtag?.("event", "generate_lead");
  // sem "noopener" na chamada: com ele open() devolve null e não dá para saber se o navegador bloqueou
  const aba = open(url, "_blank");
  if (aba) aba.opener = null; else location.href = url;
};
