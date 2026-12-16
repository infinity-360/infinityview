import * as THREE from 'three';

const DECKS = { '180': 'Decorado 180 m²', '253': 'Decorado 253 m²' };
const DEFAULT_DECK = '253';
const FIX = [[/Terraco/g, 'Terraço'], [/Circulacao/g, 'Circulação'], [/Suites/g, 'Suítes'], [/Suite/g, 'Suíte'],
  [/Servico/g, 'Serviço'], [/servico/g, 'serviço'], [/intima/g, 'íntima'], [/sofa/g, 'sofá']];
const nice = s => FIX.reduce((a, [r, t]) => a.replace(r, t), s);
const pad = n => String(n).padStart(2, '0');
const wrap = a => ((a + 180) % 360 + 360) % 360 - 180;
const rad = THREE.MathUtils.degToRad;
const clamp = THREE.MathUtils.clamp;
const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const easeOut = t => 1 - Math.pow(1 - t, 3);
const $ = s => document.querySelector(s);

// ---------- three.js ----------
const canvas = $('#pano');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
// pixels pass through untouched (sRGB in, sRGB out), also through the transition render targets
renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(75, 1, .1, 100);
camera.rotation.order = 'YXZ';
const ANISO = renderer.capabilities.getMaxAnisotropy();
// if the phone reclaims the GPU anyway, come back on the same room instead of staying black
canvas.addEventListener('webglcontextlost', e => e.preventDefault());
canvas.addEventListener('webglcontextrestored', () => location.reload());

// cube faces: [centre, right, up] — must match gen.py
const FACES = { f: [[0, 0, -1], [1, 0, 0], [0, 1, 0]], r: [[1, 0, 0], [0, 0, 1], [0, 1, 0]], b: [[0, 0, 1], [-1, 0, 0], [0, 1, 0]],
  l: [[-1, 0, 0], [0, 0, -1], [0, 1, 0]], u: [[0, 1, 0], [1, 0, 0], [0, 0, 1]], d: [[0, -1, 0], [1, 0, 0], [0, 0, -1]] };
const GEOS = Object.fromEntries(Object.entries(FACES).map(([k, [c, r, u]]) => {
  const pos = [];
  for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) pos.push(...c.map((v, i) => (v + sx * r[i] + sy * u[i]) * 10));
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1], 2));
  g.setIndex([0, 1, 2, 0, 2, 3]);
  return [k, g];
}));

// Phones (iOS Safari above all) drop textures when GPU memory runs out and the pano turns black:
// they get 1024 px faces and a small cache; desktops get 2048 px faces.
const MOBILE = matchMedia('(pointer: coarse)').matches || /iPhone|iPad|Android/i.test(navigator.userAgent);
const FACE_DIR = MOBILE ? 'm/' : '';
const MAX_CACHE = MOBILE ? 4 : 6;

// img.decode() decodes off the main thread in every browser; initTexture uploads to the GPU
// one texture per frame ahead of time, so the swap itself never stalls.
const loadTex = url => new Promise((res, rej) => {
  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.src = url;
  img.decode().then(() => {
    const t = new THREE.Texture(img);
    t.colorSpace = THREE.NoColorSpace; t.anisotropy = Math.min(ANISO, MOBILE ? 4 : 8); t.needsUpdate = true;
    uploads.push(() => { renderer.initTexture(t); res(t); });
  }, rej);
});
const uploads = []; // drained in the render loop

const disposeGroup = g => g.children.forEach(m => { m.material.map.dispose(); m.material.dispose(); });
const cache = new Map(); // key -> Promise<Group>, most recent last
function getPano(deck, id) {
  const key = `${deck}/${id}`;
  if (cache.has(key)) { const p = cache.get(key); cache.delete(key); cache.set(key, p); return p; }
  const p = Promise.all(Object.keys(FACES).map(k => loadTex(`${deck}/${pad(id)}/${FACE_DIR}${k}.jpg`))).then(texs => {
    const g = new THREE.Group();
    Object.keys(FACES).forEach((k, i) => {
      const m = new THREE.Mesh(GEOS[k], new THREE.MeshBasicMaterial({ map: texs[i], side: THREE.DoubleSide,
        transparent: true, depthTest: false, depthWrite: false, toneMapped: false }));
      g.add(m);
    });
    g.userData.key = key;
    return g;
  });
  p.catch(() => cache.delete(key));
  cache.set(key, p);
  for (const [k, old] of cache) {
    if (cache.size <= MAX_CACHE) break;
    if (k === `${S.deck}/${S.cur?.id}` || k === key) continue;
    cache.delete(k);
    old.then(g => { if (!g.parent) disposeGroup(g); }).catch(() => {}); // on screen: freed when go() removes it
  }
  return p;
}
// ---------- zoom-blur transition: each pano renders to its own target, then one radial-blur pass ----------
const rtA = new THREE.WebGLRenderTarget(1, 1), rtB = new THREE.WebGLRenderTarget(1, 1);
const fxMat = new THREE.ShaderMaterial({
  uniforms: { tA: { value: rtA.texture }, tB: { value: rtB.texture }, cA: { value: new THREE.Vector2(.5, .5) },
    zA: { value: 1 }, bA: { value: 0 }, zB: { value: 1 }, bB: { value: 0 }, mixK: { value: 0 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }',
  fragmentShader: `varying vec2 vUv;
    uniform sampler2D tA, tB; uniform vec2 cA; uniform float zA, bA, zB, bB, mixK;
    vec4 zb(sampler2D t, vec2 c, float z, float b) {
      vec2 u = c + (vUv - c) / z; vec4 acc = vec4(0.);
      for (int i = 0; i < 24; i++) acc += texture2D(t, c + (u - c) * (1. - b * float(i) / 23.));
      return acc / 24.;
    }
    void main() {
      vec4 o = mixK < 1. ? zb(tA, cA, zA, bA) : vec4(0.);
      vec4 n = mixK > 0. ? zb(tB, vec2(.5), zB, bB) : vec4(0.);
      gl_FragColor = mix(o, n, mixK);
    }`,
  depthTest: false, depthWrite: false,
});
const fxScene = new THREE.Scene();
fxScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), fxMat));
const fxCam = new THREE.Camera();
function renderFx(fx) {
  const size = renderer.getDrawingBufferSize(new THREE.Vector2());
  if (rtA.width !== size.x || rtA.height !== size.y) { rtA.setSize(size.x, size.y); rtB.setSize(size.x, size.y); }
  const u = fxMat.uniforms;
  if (fx.old && fx.mix < 1) {
    if (fx.neu) fx.neu.visible = false;
    renderer.setRenderTarget(rtA); renderer.render(scene, camera);
    if (fx.neu) fx.neu.visible = true;
  }
  if (fx.neu) {
    if (fx.old) fx.old.visible = false;
    camera.rotation.x = 0; camera.fov = fx.fn; camera.updateProjectionMatrix(); camera.updateMatrixWorld();
    renderer.setRenderTarget(rtB); renderer.render(scene, camera);
    if (fx.old) fx.old.visible = true;
  }
  renderer.setRenderTarget(null);
  u.cA.value.set(...fx.c); u.zA.value = fx.zo; u.bA.value = fx.bo; u.zB.value = fx.zn; u.bB.value = fx.bn;
  u.mixK.value = fx.old ? fx.mix : 1;
  renderer.render(fxScene, fxCam);
}
function setOpacity(g, o, order) {
  g.children.forEach(m => { m.material.opacity = o; if (order !== undefined) m.renderOrder = order; });
}

// ---------- state ----------
const S = { deck: null, tour: null, byId: {}, cur: null, group: null, yaw: 0, pitch: 0, fov: 75, busy: false,
  autorotate: true, lastInput: performance.now(), vYaw: 0, vPitch: 0 };
const FOV_MIN = 35, FOV_MAX = 100;
const baseFov = () => innerWidth < innerHeight ? 95 : 75;

function tween(ms, fn, e = ease) {
  return new Promise(res => {
    const t0 = performance.now();
    const step = now => { const k = Math.min(1, (now - t0) / ms); fn(e(k)); k < 1 ? requestAnimationFrame(step) : res(); };
    requestAnimationFrame(step);
  });
}

// ---------- plan geometry ----------
const planImg = $('#plan');
function bearing(a, b) { // compass bearing on the plan, 0 = up, clockwise
  const W = planImg.naturalWidth || 1, H = planImg.naturalHeight || 1;
  return Math.atan2((b.x - a.x) * W, -(b.y - a.y) * H) * 180 / Math.PI;
}

// ---------- UI ----------
const decksEl = $('#decks'), strip = $('#strip'), dots = $('#dots'), radar = $('#radar'), hsLayer = $('#hotspots');
for (const [id, label] of Object.entries(DECKS)) {
  const b = document.createElement('button');
  b.textContent = label; b.dataset.deck = id;
  b.onclick = () => openDeck(id);
  decksEl.append(b);
}

async function openDeck(deck, sceneId) {
  if (S.busy || deck === S.deck) return;
  S.busy = true;
  const first = !S.deck;
  if (!first) { $('#veil').classList.remove('off'); await new Promise(r => setTimeout(r, 650)); }
  const tour = await fetch(`${deck}/tour.json`).then(r => r.json());
  S.deck = deck; S.tour = tour; S.byId = Object.fromEntries(tour.scenes.map(s => [s.id, s]));
  decksEl.querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.deck === deck));
  $('#cap-deck').textContent = DECKS[deck];
  planImg.src = `${deck}/plan.png`;
  await planImg.decode().catch(() => {});
  strip.innerHTML = ''; dots.innerHTML = '';
  for (const s of tour.scenes) {
    const t = document.createElement('button');
    t.className = 'thumb'; t.dataset.id = s.id;
    t.innerHTML = `<img src="${deck}/${pad(s.id)}/t.jpg" alt="" loading="lazy"><span><b>${pad(s.id)}</b>${nice(s.name)}</span>`;
    t.onclick = () => go(s.id);
    strip.append(t);
    const d = document.createElement('button');
    d.className = 'dot'; d.dataset.id = s.id; d.dataset.name = nice(s.name);
    d.style.left = s.x * 100 + '%'; d.style.top = s.y * 100 + '%';
    d.onclick = () => go(s.id);
    dots.append(d);
  }
  if (S.group) { scene.remove(S.group); S.group = null; }
  S.cur = null; S.busy = false;
  const id = S.byId[sceneId] ? sceneId : tour.scenes[0].id;
  await go(id, null, { intro: true, first });
}

function updateUI() {
  const s = S.cur;
  $('#cap-num').textContent = pad(s.id);
  $('#cap-name').textContent = nice(s.name);
  const cap = $('.caption'); cap.classList.remove('swap'); void cap.offsetWidth; cap.classList.add('swap');
  strip.querySelectorAll('.thumb').forEach(t => t.classList.toggle('on', +t.dataset.id === s.id));
  strip.querySelector('.thumb.on')?.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
  dots.querySelectorAll('.dot').forEach(d => d.classList.toggle('on', +d.dataset.id === s.id));
  radar.style.left = s.x * 100 + '%'; radar.style.top = s.y * 100 + '%';
  history.replaceState(null, '', `#${S.deck}/${s.id}`);
  document.title = `${nice(s.name)} · ${DECKS[S.deck]} · Tour Virtual 360°`;
}

// ---------- hotspots ----------
let hotspots = [];
function buildHotspots() {
  hsLayer.innerHTML = '';
  hotspots = S.cur.links.filter(l => S.byId[l.to]).map(l => {
    const t = S.byId[l.to];
    const el = document.createElement('button');
    el.className = 'hs';
    el.setAttribute('aria-label', `Ir para ${nice(t.name)}`);
    el.innerHTML = `<div class="hs-wrap"><div class="hs-preview"><img src="${S.deck}/${pad(t.id)}/t.jpg" alt=""></div>
      <span class="hs-label">${nice(t.name)}</span>
      <span class="hs-floor"><span class="hs-ring"><svg viewBox="0 0 24 24"><path d="M6 14l6-6 6 6"/></svg></span></span></div>`;
    el.onclick = e => { e.stopPropagation(); go(l.to, l); };
    el.addEventListener('pointerdown', e => e.stopPropagation());
    el.addEventListener('pointerenter', () => getPano(S.deck, l.to));
    hsLayer.append(el);
    const y = rad(l.yaw), p = rad(l.pitch);
    return { el, v: new THREE.Vector3(Math.sin(y) * Math.cos(p), -Math.sin(p), -Math.cos(y) * Math.cos(p)) };
  });
  requestAnimationFrame(() => hotspots.forEach(h => h.el.classList.add('show')));
}
const tmp = new THREE.Vector3();
function placeHotspots() {
  const w = innerWidth, h = innerHeight, sc = clamp(Math.pow(75 / S.fov, .6), .7, 1.5) * (w < 760 ? .85 : 1);
  for (const hs of hotspots) {
    tmp.copy(hs.v).applyMatrix4(camera.matrixWorldInverse);
    if (tmp.z > -.05) { hs.el.style.visibility = 'hidden'; continue; }
    tmp.copy(hs.v).project(camera);
    hs.el.style.visibility = '';
    hs.el.style.transform = `translate(${(tmp.x + 1) / 2 * w}px, ${(1 - tmp.y) / 2 * h}px) scale(${sc})`;
  }
}

// ---------- navigation ----------
let spinner;
async function go(id, link = null, opt = {}) {
  if (S.busy || id === S.cur?.id || !S.byId[id]) return;
  S.busy = true; S.vYaw = S.vPitch = 0;
  const from = S.cur, to = S.byId[id];
  hotspots.forEach(h => h.el.classList.remove('show'));
  const load = getPano(S.deck, id);
  const slow = setTimeout(() => { spinner = document.createElement('div'); spinner.className = 'spin'; document.body.append(spinner); }, 900);
  const f0 = opt.intro ? baseFov() : S.fov;
  try {
    // where to face on arrival, in the target's own frame
    let A;
    const back = from && to.links.find(l => l.to === from.id);
    if (link) A = back ? wrap(back.yaw + 180) : wrap(bearing(from, to) + to.north);
    else if (from) A = wrap(S.yaw - from.north + to.north);
    else A = 0;
    const theta = wrap(A - S.yaw); // arrival direction lands at the screen centre
    const old = S.group;
    let g;
    if (opt.intro) {
      g = await load;
      clearTimeout(slow); spinner?.remove(); spinner = null;
      g.rotation.y = rad(theta); setOpacity(g, 1, 0); scene.add(g);
      S.yaw = A - 50 - theta; S.pitch = -8; S.fov = 110;
      if (opt.first) $('#loader').classList.add('done');
      $('#veil').classList.add('off');
      const y0 = S.yaw;
      await tween(2600, k => { S.yaw = y0 + 50 * k; S.pitch = -8 * (1 - k); S.fov = 110 + (f0 - 110) * k; }, easeOut);
    } else {
      // 3DVista-style zoom blur: the view rushes (radial blur) into the clicked point,
      // the next room cuts in blurred and slightly enlarged, then settles sharp. No camera turn.
      const fx = S.fx = { old, neu: null, c: [.5, .5], zo: 1, bo: 0, zn: 1.45, bn: .28, mix: 0, fn: baseFov() };
      if (link) {
        const y = rad(link.yaw), p = rad(link.pitch);
        tmp.set(Math.sin(y) * Math.cos(p), -Math.sin(p), -Math.cos(y) * Math.cos(p)).project(camera);
        fx.c = [clamp((tmp.x + 1) / 2, .12, .88), clamp((tmp.y + 1) / 2, .12, .88)];
      }
      await tween(460, k => { fx.zo = 1 + 1.3 * k * k; fx.bo = .3 * k * k; }, t => t);
      g = await load; // usually preloaded; otherwise we hold at full blur
      clearTimeout(slow); spinner?.remove(); spinner = null;
      g.rotation.y = rad(theta); setOpacity(g, 1, 0); scene.add(g);
      fx.neu = g;
      await tween(560, k => {
        const e = easeOut(k);
        fx.mix = Math.min(1, k / .3);
        fx.zo = 2.3 + .6 * k; fx.bo = .3;
        fx.zn = 1 + .45 * (1 - e); fx.bn = .28 * (1 - e);
      }, t => t);
      S.pitch = 0; S.fov = fx.fn; S.fx = null;
    }
    if (old) { scene.remove(old); if (!cache.has(old.userData.key)) disposeGroup(old); }
    // normalise: no mesh rotation, camera carries it
    g.rotation.y = 0; S.yaw = wrap(S.yaw + theta);
    S.group = g; S.cur = to;
    updateUI(); buildHotspots();
    // warm up neighbours
    to.links.slice(0, MAX_CACHE - 1).forEach(l => getPano(S.deck, l.to).catch(() => {}));
  } catch (e) {
    console.error(e);
    clearTimeout(slow); spinner?.remove();
  } finally {
    S.busy = false; S.lastInput = performance.now();
  }
}

// ---------- input ----------
const pointers = new Map();
let pinch0 = 0, fovPinch0 = 75, lastMove = 0;
canvas.addEventListener('pointerdown', e => {
  canvas.setPointerCapture(e.pointerId);
  pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  canvas.classList.add('drag'); S.vYaw = S.vPitch = 0; touch();
  if (pointers.size === 2) { const [a, b] = [...pointers.values()]; pinch0 = Math.hypot(a.x - b.x, a.y - b.y); fovPinch0 = S.fov; }
});
canvas.addEventListener('pointermove', e => {
  const p = pointers.get(e.pointerId); if (!p) return;
  if (pointers.size === 2) {
    p.x = e.clientX; p.y = e.clientY;
    const [a, b] = [...pointers.values()];
    S.fov = clamp(fovPinch0 * pinch0 / Math.max(1, Math.hypot(a.x - b.x, a.y - b.y)), FOV_MIN, FOV_MAX);
    return;
  }
  const k = S.fov / innerHeight, dx = (e.clientX - p.x) * k, dy = (e.clientY - p.y) * k;
  p.x = e.clientX; p.y = e.clientY;
  if (S.busy) return;
  S.yaw -= dx; S.pitch = clamp(S.pitch + dy, -85, 85);
  const now = performance.now(), dt = Math.max(8, now - lastMove); lastMove = now;
  S.vYaw = -dx / dt * 16; S.vPitch = dy / dt * 16; touch();
});
const up = e => { pointers.delete(e.pointerId); if (!pointers.size) canvas.classList.remove('drag'); if (performance.now() - lastMove > 60) S.vYaw = S.vPitch = 0; };
canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
canvas.addEventListener('wheel', e => { e.preventDefault(); if (S.busy) return; S.fov = clamp(S.fov * (1 + e.deltaY * .001), FOV_MIN, FOV_MAX); touch(); }, { passive: false });
addEventListener('keydown', e => {
  const m = { ArrowLeft: [-6, 0], ArrowRight: [6, 0], ArrowUp: [0, 5], ArrowDown: [0, -5] }[e.key];
  if (m && !S.busy) { S.yaw += m[0]; S.pitch = clamp(S.pitch + m[1], -85, 85); touch(); }
  if (e.key === '+' || e.key === '=') S.fov = clamp(S.fov * .9, FOV_MIN, FOV_MAX);
  if (e.key === '-') S.fov = clamp(S.fov / .9, FOV_MIN, FOV_MAX);
});
function touch() { S.lastInput = performance.now(); hideHint(); }

// ---------- toolbar ----------
const btnRot = $('#btn-rotate'), btnMap = $('#btn-map');
btnRot.onclick = () => { S.autorotate = !S.autorotate; btnRot.setAttribute('aria-pressed', S.autorotate); };
btnMap.onclick = () => { const on = $('#minimap').classList.toggle('hide'); btnMap.setAttribute('aria-pressed', !on); };
if (innerWidth < 760) { $('#minimap').classList.add('hide'); btnMap.setAttribute('aria-pressed', 'false'); }
$('#btn-full').onclick = () => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.();
$('#strip-toggle').onclick = () => {
  const c = $('.bottom').classList.toggle('collapsed');
  document.body.classList.toggle('strip-collapsed', c);
  $('#strip-toggle').setAttribute('aria-expanded', !c);
};
let hintTimer;
function hideHint() { $('#hint').classList.remove('show'); clearTimeout(hintTimer); }

// ---------- loop ----------
function resize() {
  renderer.setSize(innerWidth, innerHeight, false);
  camera.aspect = innerWidth / innerHeight;
}
addEventListener('resize', resize); resize();
let tPrev = performance.now();
renderer.setAnimationLoop(now => {
  const dt = Math.min(64, now - tPrev); tPrev = now;
  if (!S.busy && !pointers.size) {
    if (Math.abs(S.vYaw) + Math.abs(S.vPitch) > .001) {
      S.yaw += S.vYaw * dt / 16; S.pitch = clamp(S.pitch + S.vPitch * dt / 16, -85, 85);
      S.vYaw *= Math.pow(.92, dt / 16); S.vPitch *= Math.pow(.92, dt / 16);
    } else if (S.autorotate && now - S.lastInput > 6000 && S.cur) {
      S.yaw += .0045 * dt; S.pitch *= Math.pow(.995, dt / 16);
    }
  }
  camera.rotation.set(rad(S.pitch), -rad(S.yaw), 0);
  camera.fov = S.fov; camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  if (S.fx) renderFx(S.fx);
  else renderer.render(scene, camera);
  uploads.shift()?.();
  placeHotspots();
  if (S.cur) {
    const hfov = 2 * Math.atan(Math.tan(rad(S.fov) / 2) * camera.aspect) * 180 / Math.PI;
    radar.style.setProperty('--a', Math.min(150, hfov) + 'deg');
    radar.style.transform = `rotate(${S.yaw - S.cur.north}deg)`;
  }
});

window.tour = { S, go }; // handy for debugging from the console
// ---------- start ----------
const bar = $('#bar');
THREE.DefaultLoadingManager.onProgress = (_, n, total) => { bar.style.width = Math.round(n / total * 100) + '%'; };
const [hDeck, hId] = location.hash.slice(1).split('/');
openDeck(DECKS[hDeck] ? hDeck : DEFAULT_DECK, +hId).then(() => {
  $('#hint').classList.add('show');
  hintTimer = setTimeout(hideHint, 4500);
});
