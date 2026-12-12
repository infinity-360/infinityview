// Tour 360° Rações Martini (Pannellum). Setas e destinos vieram do projeto do 3DVista.
const CENAS = [
  ['01-fachada', 'Fachada'],
  ['02-entrada', 'Entrada'],
  ['03-recepcao', 'Recepção'],
  ['04-racao-granel', 'Ração a granel'],
  ['05-racoes-pacote', 'Rações em pacote'],
  ['06-acessorios', 'Acessórios'],
  ['07-camas-coleiras', 'Camas e coleiras'],
  ['08-aves-utilidades', 'Aves e utilidades'],
  ['09-medicamentos', 'Medicamentos'],
];
// [yaw, pitch, cena de destino] de cada seta
const SETAS = [
  [[-3.33, -32.72, 1]],
  [[0.86, -31.76, 2], [-164.71, -25.06, 0]],
  [[100, -40, 3], [-53.58, -58.19, 1]],
  [[1.35, -30.73, 4], [-177.83, -18.69, 2]],
  [[88.92, -21.15, 5], [-84.8, -30.33, 3]],
  [[-0.61, -24.1, 6], [-105.45, -34.62, 4]],
  [[-2.49, -25.59, 7], [-176.97, -52.74, 5]],
  [[2.47, -22.54, 8], [177.69, -44.65, 6]],
  [[5.25, -34.59, 7], [-165, -26, 0]],
];
const IMG = (f) => `../assets/360/${f}.jpg`;
const HFOV = innerWidth < innerHeight ? 85 : 105;
const GIRO = -2.5;
const PITCH = -8; // olha um pouco para baixo para as setas do chão aparecerem

const $ = (id) => document.getElementById(id);
let atual = 0, girando = true, ocupado = false;

function seta(div, { label }) {
  div.innerHTML = '<span class="hs__ring"><svg><use href="#i-next"/></svg></span>';
  const l = document.createElement('span');
  l.className = 'hs__lbl';
  l.textContent = label;
  div.appendChild(l);
  div.setAttribute('role', 'button');
  div.setAttribute('aria-label', 'Ir para ' + label);
}

const scenes = {};
CENAS.forEach(([arq, titulo], i) => {
  scenes['s' + i] = {
    title: titulo,
    panorama: IMG(arq),
    hotSpots: SETAS[i].map(([yaw, pitch, to]) => ({
      yaw, pitch, cssClass: 'hs',
      createTooltipFunc: seta, createTooltipArgs: { label: CENAS[to][1] },
      clickHandlerFunc: () => andar(yaw, pitch, to),
    })),
  };
});

const v = pannellum.viewer('pano', {
  default: {
    firstScene: 's0', type: 'equirectangular', autoLoad: true, showControls: false,
    sceneFadeDuration: 900, hfov: HFOV, minHfov: 40, maxHfov: 120, pitch: PITCH, yaw: 0,
    autoRotate: GIRO, autoRotateInactivityDelay: 5000, friction: 0.15, keyboardZoom: true,
    strings: { loadingLabel: 'Carregando…' },
  },
  scenes,
});

// clique na seta: vira para ela, dá um zoom "andando" e troca de cena com esmaecimento
function andar(yaw, pitch, to) {
  if (ocupado) return;
  ocupado = true;
  v.stopAutoRotate();
  v.lookAt(Math.max(pitch * 0.4, -15), yaw, 55, 650, () => irPara(to));
}

function irPara(i) {
  if (i === atual && !ocupado) return;
  ocupado = true;
  v.loadScene('s' + i, PITCH, 0, HFOV);
}

function atualizar(id) {
  atual = +id.slice(1);
  $('sceneT').textContent = CENAS[atual][1];
  $('sceneN').textContent = `${atual + 1}/${CENAS.length}`;
  thumbs.forEach((b, i) => b.setAttribute('aria-current', i === atual));
  const b = thumbs[atual];
  b.parentNode.parentNode.scrollTo({ left: b.parentNode.offsetLeft - (b.parentNode.parentNode.clientWidth - b.offsetWidth) / 2 });
  // pré-carrega as cenas vizinhas para a próxima troca ser rápida
  SETAS[atual].forEach(([, , to]) => { new Image().src = IMG(CENAS[to][0]); });
}
v.on('scenechange', atualizar);
v.on('load', () => {
  ocupado = false;
  $('intro').classList.add('is-done');
  if (!girando) v.stopAutoRotate();
});
v.on('error', (msg) => {
  $('intro').querySelector('p').textContent = 'Não foi possível carregar o tour: ' + msg;
});

// miniaturas
const ol = $('thumbs');
const thumbs = CENAS.map(([arq, titulo], i) => {
  const li = document.createElement('li');
  const b = document.createElement('button');
  b.innerHTML = `<img src="../assets/360/${arq}-thumb.jpg" alt="" loading="lazy"><span></span>`;
  b.querySelector('span').textContent = `${i + 1}. ${titulo}`;
  b.setAttribute('aria-label', `Ir para ${titulo}`);
  b.addEventListener('click', () => irPara(i));
  li.appendChild(b);
  ol.appendChild(li);
  return b;
});

// barra de botões
const n = CENAS.length;
$('prev').onclick = () => irPara((atual - 1 + n) % n);
$('next').onclick = () => irPara((atual + 1) % n);
$('rot').onclick = () => {
  girando = !girando;
  girando ? v.startAutoRotate(GIRO) : v.stopAutoRotate();
  $('rot').classList.toggle('is-on', girando);
  $('rot').setAttribute('aria-pressed', girando);
};
$('thumbsBtn').onclick = () => {
  const fechado = document.body.classList.toggle('no-thumbs');
  $('thumbsBtn').setAttribute('aria-expanded', !fechado);
};
$('full').onclick = () => {
  if (document.fullscreenElement || document.webkitFullscreenElement) (document.exitFullscreen || document.webkitExitFullscreen).call(document);
  else if (document.documentElement.requestFullscreen) document.documentElement.requestFullscreen();
  else window.open(location.href, '_blank'); // iPhone não tem tela cheia em iframe
};
if (innerHeight < 560 && innerWidth < 900) $('thumbsBtn').click();
atualizar('s0');
