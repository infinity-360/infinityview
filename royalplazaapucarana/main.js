// Acomodações (dados e fotos do motor de reservas Omnibees do hotel)
const ROOMS = [
  {n:'Suíte Master', tag:'Mais completa', cap:'2 pessoas', bed:'Cama Queen',
   d:'Banheira com hidromassagem, antessala com sofá e poltrona, chuveiro com aquecimento central, chaleira elétrica, ar-condicionado, frigobar e TV a cabo.',
   f:[606159,606155,606154,606158,606160,606161,606162,606157,606156]},
  {n:'Suíte Luxo', tag:'Romântica', cap:'2 pessoas', bed:'Cama Queen',
   d:'Cama com dossel, antessala, banheiro privativo adaptado, ar-condicionado, frigobar e TV a cabo.',
   f:[606165,606164,606166,606167,606163]},
  {n:'Luxo Casal', cap:'2 pessoas', bed:'Cama de casal',
   d:'Apartamento amplo com ar-condicionado, cama box, frigobar, TV a cabo e mesa de trabalho.',
   f:[606170,606169,606168]},
  {n:'Luxo Duplo Twin', cap:'2 pessoas', bed:'2 camas de solteiro',
   d:'Ar-condicionado, camas box, frigobar e TV a cabo. Ótimo para colegas de trabalho.',
   f:[606172,606171]},
  {n:'Executivo Casal', cap:'2 pessoas', bed:'Cama de casal',
   d:'Prático e confortável para viagens a trabalho, com ar-condicionado, frigobar e TV a cabo.',
   f:[1394311,1394310]},
  {n:'Executivo Casal F', cap:'2 pessoas', bed:'Cama de casal',
   d:'Prático e confortável, com ar-condicionado, frigobar, TV a cabo e banheiro privativo.',
   f:[1394121,1394297]},
  {n:'Executivo Duplo Twin', cap:'2 pessoas', bed:'2 camas de solteiro',
   d:'Ar-condicionado, camas box, frigobar e TV a cabo.',
   f:[606186]},
  {n:'Executivo Triplo Solteiro', cap:'3 pessoas', bed:'3 camas de solteiro',
   d:'Ideal para equipes e grupos: ar-condicionado, camas box, frigobar e TV a cabo.',
   f:[606185]},
  {n:'Executivo Triplo Casal + Solteiro', cap:'3 pessoas', bed:'Casal + solteiro',
   d:'Perfeito para famílias: ar-condicionado, camas box, frigobar e TV a cabo.',
   f:[606184]},
];

const BOOK = 'https://book.omnibees.com/hotelresults?c=4344&q=12374&NRooms=1&lang=pt-BR&currencyId=16';
const img = id => `img/quartos/${id}.jpg`;

document.getElementById('rooms').innerHTML = ROOMS.map((r, i) => `
  <article class="room">
    <button class="pic" data-i="${i}" aria-label="Ver fotos: ${r.n}">
      <img src="${img(r.f[0])}" alt="${r.n}" loading="lazy">
      ${r.tag ? `<span class="tag">${r.tag}</span>` : ''}
      <span class="count">📷 ${r.f.length}</span>
    </button>
    <div class="room-body">
      <h3>${r.n}</h3>
      <p>${r.d}</p>
      <div class="meta"><span>👤 ${r.cap}</span><span>🛏️ ${r.bed}</span></div>
      <a class="btn" href="#reservar">Reservar</a>
    </div>
  </article>`).join('');

// Galeria
const gal = document.getElementById('gal'), gImg = gal.querySelector('img'), gCap = gal.querySelector('figcaption');
let cur = 0, pos = 0;
const show = () => { const r = ROOMS[cur]; gImg.src = img(r.f[pos]); gImg.alt = r.n; gCap.textContent = `${r.n} — ${pos + 1}/${r.f.length}`; };
const step = d => { const n = ROOMS[cur].f.length; pos = (pos + d + n) % n; show(); };
document.getElementById('rooms').addEventListener('click', e => {
  const b = e.target.closest('.pic'); if (!b) return;
  cur = +b.dataset.i; pos = 0; show(); gal.showModal();
});
gal.querySelector('.x').onclick = () => gal.close();
gal.querySelector('.prev').onclick = () => step(-1);
gal.querySelector('.next').onclick = () => step(1);
gal.addEventListener('click', e => { if (e.target === gal || e.target.tagName === 'FIGURE') gal.close(); });
document.addEventListener('keydown', e => { if (!gal.open) return; if (e.key === 'ArrowLeft') step(-1); if (e.key === 'ArrowRight') step(1); });

// Reserva: abre o motor Omnibees com as datas escolhidas (formato ddmmaaaa)
const form = document.getElementById('reservar');
const iso = d => d.toISOString().slice(0, 10);
const now = new Date(), t = new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())); // hoje local, em UTC
const t1 = new Date(t.getTime() + 864e5);
form.in.min = iso(t); form.in.value = iso(t); form.out.value = iso(t1); form.out.min = iso(t1);
form.in.addEventListener('change', () => {
  const nx = new Date(new Date(form.in.value).getTime() + 864e5); // 'aaaa-mm-dd' é lido como UTC
  form.out.min = iso(nx); if (form.out.value <= form.in.value) form.out.value = iso(nx);
});
const omni = v => v.split('-').reverse().join('');
form.addEventListener('submit', e => {
  e.preventDefault();
  if (form.out.value <= form.in.value) { form.out.setCustomValidity('O check-out deve ser após o check-in'); form.out.reportValidity(); return; }
  form.out.setCustomValidity('');
  window.open(`${BOOK}&CheckIn=${omni(form.in.value)}&CheckOut=${omni(form.out.value)}&ad=${form.ad.value}&ch=${form.ch.value}`, '_blank', 'noopener');
});
console.assert(omni('2027-01-20') === '20012027', 'formato de data Omnibees');

// Menu mobile
const burger = document.querySelector('.burger'), menu = document.getElementById('menu');
burger.onclick = () => burger.setAttribute('aria-expanded', menu.classList.toggle('open'));
menu.addEventListener('click', e => { if (e.target.tagName === 'A') { menu.classList.remove('open'); burger.setAttribute('aria-expanded', false); } });

// Panorama 360° esférico (equiretangular) em WebGL, sem bibliotecas
const pano = document.getElementById('pano');
if (pano) {
  const gl = pano.getContext('webgl');
  const view = { yaw: -2.32, pitch: 0.12, fov: 1.35 }; // começa olhando a fachada do hotel
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  let auto = !matchMedia('(prefers-reduced-motion: reduce)').matches, dirty = true, visible = true, drag = null, last = 0;

  const start = src => {
    if (!gl) { pano.style.background = `url(${src}) center/cover`; return; }
    const sh = (type, code) => { const o = gl.createShader(type); gl.shaderSource(o, code); gl.compileShader(o); return o; };
    const prog = gl.createProgram();
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, 'attribute vec2 p;varying vec2 v;void main(){v=p;gl_Position=vec4(p,0.,1.);}'));
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, `precision highp float;uniform sampler2D t;uniform vec3 c;uniform float a;varying vec2 v;
      void main(){vec3 d=normalize(vec3(v.x*c.z*a,v.y*c.z,1.));float cp=cos(c.y),sp=sin(c.y);
      float y=d.y*cp+d.z*sp,f=d.z*cp-d.y*sp;float lon=atan(d.x,f)+c.x,lat=asin(clamp(y,-1.,1.));
      gl_FragColor=texture2D(t,vec2(fract(lon/6.2831853+.5),.5-lat/3.1415927));}`));
    gl.linkProgram(prog); gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    const uC = gl.getUniformLocation(prog, 'c'), uA = gl.getUniformLocation(prog, 'a');
    const im = new Image();
    im.onload = () => {
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); // sem mipmap: evita costura no atan
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      requestAnimationFrame(frame);
    };
    im.src = src;
    function frame(t) {
      const dpr = Math.min(devicePixelRatio || 1, 2), w = Math.round(pano.clientWidth * dpr), h = Math.round(pano.clientHeight * dpr);
      if (pano.width !== w || pano.height !== h) { pano.width = w; pano.height = h; dirty = true; }
      if (auto && visible && drag === null && last) { view.yaw += (t - last) * 0.00006; dirty = true; }
      last = t;
      if (dirty) {
        gl.viewport(0, 0, w, h);
        gl.uniform3f(uC, view.yaw, view.pitch, Math.tan(view.fov / 2)); gl.uniform1f(uA, w / h);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); dirty = false;
      }
      requestAnimationFrame(frame);
    }
  };

  const move = (dx, dy) => {
    const k = 2 * Math.tan(view.fov / 2) / pano.clientHeight; // radianos por pixel
    view.yaw -= dx * k; view.pitch = clamp(view.pitch + dy * k, -0.5, 1.35); dirty = true;
  };
  const zoom = d => { view.fov = clamp(view.fov + d * 0.2, 0.6, 1.75); dirty = true; };
  pano.addEventListener('pointerdown', e => { auto = false; drag = [e.clientX, e.clientY]; pano.setPointerCapture(e.pointerId); });
  pano.addEventListener('pointermove', e => { if (!drag) return; move(e.clientX - drag[0], e.clientY - drag[1]); drag = [e.clientX, e.clientY]; });
  ['pointerup', 'pointercancel'].forEach(ev => pano.addEventListener(ev, () => { drag = null; }));
  pano.addEventListener('keydown', e => {
    const m = { ArrowLeft: [40, 0], ArrowRight: [-40, 0], ArrowUp: [0, 40], ArrowDown: [0, -40] }[e.key];
    if (m) { e.preventDefault(); auto = false; move(...m); }
  });
  document.querySelector('.pano-ctl').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    auto = false;
    if (b.dataset.z) zoom(+b.dataset.z);
    else document.fullscreenElement ? document.exitFullscreen() : pano.parentElement.requestFullscreen?.();
  });

  const load = () => {
    // Aberto direto do disco (file://) o WebGL recusa imagens locais; usa a cópia embutida em .js
    if (location.protocol === 'file:') {
      const s = document.createElement('script'); s.src = 'img/hotel/fachada-360.js';
      s.onload = () => start(window.PANO_DATA); document.head.appendChild(s);
    } else start('img/hotel/fachada-360.jpg');
  };

  // O 360° (~700 KB) só é baixado quando o visitante se aproxima dele; gira só enquanto visível
  let loaded = false;
  new IntersectionObserver(([en]) => {
    visible = en.isIntersecting;
    if (visible && !loaded) { loaded = true; load(); }
  }, { rootMargin: '300px' }).observe(pano);
}

document.getElementById('ano').textContent = new Date().getFullYear();
