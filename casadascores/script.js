const $ = s => document.querySelector(s);
const raiz = document.documentElement;
const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
const TINTAS = ['#f5ae0a', '#f47b20', '#d9202e', '#00a0b0', '#1f5fe0', '#fff1d6'];

// Contorno de tinta escorrendo: colunas ímpares descem, pares ficam curtas.
function pingos(W, w, amp, semente, topo) {
  const rnd = i => { const v = Math.sin(semente * 99.1 + i * 47.7) * 43758.5; return v - Math.floor(v); };
  const y = i => i % 2 ? amp * (.35 + .65 * rnd(i)) : amp * .14 * rnd(i);
  let d = `M0 ${-topo}L0 ${y(0)}`, x = 0;
  for (let i = 1; x < W; i++, x += w) d += `C${x + w / 2} ${y(i - 1)} ${x + w / 2} ${y(i)} ${x + w} ${y(i)}`;
  return d + `L${x} ${-topo}Z`;
}
document.querySelectorAll('.faixas svg').forEach((s, i) => {
  s.innerHTML = `<path fill="currentColor" d="${pingos(200, 25, 100, i + 3, 2)}"/>`;
});
$('#pingos').innerHTML = TINTAS.slice(0, 3).map((c, i) =>
  `<path fill="${c}" transform="translate(0 ${26 - i * 13})" d="${pingos(1440, 36, 82, i + 20, 60)}"/>`).join('') ;

/* ---------- Tinta viva do topo (WebGL) ---------- */
const hero = $('.hero'), tela = $('#tinta');
const MAX = 24, gotas = [];
let gl = tela.getContext('webgl2', { antialias: false, powerPreference: 'low-power' });

const VERT = `#version 300 es
in vec2 a; void main(){ gl_Position = vec4(a,0.,1.); }`;
const FRAG = `#version 300 es
precision highp float;
uniform vec2 R; uniform float T, B; uniform int N; uniform vec4 D[${MAX}]; uniform vec3 C[6];
out vec4 o;
// Marmorização: cada gota nova empurra a tinta que já estava ali.
vec4 tinta(vec2 p){
  p += .022*vec2(sin(p.y*7.+T*.5), cos(p.x*6.-T*.4));
  for(int i=N-1;i>=0;i--){
    if(D[i].z<.005) continue;
    vec2 d=p-D[i].xy; float l=dot(d,d), r=D[i].z*D[i].z;
    if(l<r) return vec4(C[int(D[i].w)], .35+.65*sqrt(1.-l/r));
    p=D[i].xy+d*sqrt(1.-r/l);
  }
  vec2 q=p*2.1+vec2(T*.03,-T*.05);
  for(float i=1.;i<5.;i++) q+=vec2(.62/i*sin(i*1.7*q.y+T*.11+i*1.3), .62/i*cos(i*1.5*q.x-T*.09+i*2.1));
  float v=(q.x*.55+q.y*.8)*1.7, k=fract(v);
  int a=int(mod(floor(v),6.)), b=int(mod(floor(v)+1.,6.));
  return vec4(mix(C[a],C[b],smoothstep(.93,.96,k)), .35+.5*sin(3.1416*fract(v+.055)));
}
float borda(vec2 p){
  float onda=.05*sin(p.y*5.+T*.35)+.028*sin(p.y*12.-T*.5);
  if(B>0.) return B-p.y+.045*sin(p.x*8.+T*.4)+.025*sin(p.x*17.-T*.5);
  return p.x-R.x/R.y*.53+onda+(p.y-.5)*.16;
}
float alt(vec2 p, float h){ return h*smoothstep(0.,.05,borda(p)); }
void main(){
  vec2 p=gl_FragCoord.xy/R.y; float s=borda(p), px=1.5/R.y;
  vec3 fundo=vec3(.004,.09,.243)*mix(.55,1.,smoothstep(0.,-.07,s));
  if(s<-px){ o=vec4(fundo,1.); return; }
  const float e=.0035;
  vec4 c=tinta(p), x=tinta(p+vec2(e,0.)), y=tinta(p+vec2(0.,e));
  float h=alt(p,c.a);
  vec2 g=vec2(alt(p+vec2(e,0.),x.a)-h, alt(p+vec2(0.,e),y.a)-h)/e;
  vec3 n=normalize(vec3(-clamp(g,-9.,9.)*.11,1.));
  vec3 cor=(c.rgb*2.+x.rgb+y.rgb)/4.;
  cor*=.72+.34*dot(n,normalize(vec3(-.5,.7,.9)));
  cor+=.75*pow(max(dot(n,normalize(vec3(-.35,.5,1.))),0.),70.)*smoothstep(.0,.35,length(g)*.11);
  o=vec4(mix(fundo,cor,smoothstep(-px,px,s)),1.);
}`;

let desenhaTinta = () => {};
function ligaTinta() {
  const prog = gl.createProgram();
  for (const [tipo, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]]) {
    const s = gl.createShader(tipo);
    gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(prog, s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s));
  }
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return false;
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.bindAttribLocation(prog, 0, 'a');
  gl.vertexAttribPointer(gl.getAttribLocation(prog, 'a'), 2, gl.FLOAT, false, 0, 0);
  const u = n => gl.getUniformLocation(prog, n);
  const [uR, uT, uB, uN, uD] = ['R', 'T', 'B', 'N', 'D'].map(u);
  gl.uniform3fv(u('C'), TINTAS.flatMap(c => [1, 3, 5].map(i => parseInt(c.substr(i, 2), 16) / 255)));

  const empilhado = matchMedia('(max-width:820px),(max-aspect-ratio:1/1)');
  let B = 0;
  const mede = () => {
    const d = Math.min(devicePixelRatio || 1, 1.5);
    tela.width = tela.clientWidth * d; tela.height = tela.clientHeight * d;
    gl.viewport(0, 0, tela.width, tela.height);
    B = empilhado.matches ? (parseFloat(getComputedStyle(hero).paddingBottom) - 60) / tela.clientHeight : 0;
    desenhaTinta(performance.now() / 1000);
  };
  const dados = new Float32Array(MAX * 4);
  desenhaTinta = t => {
    while (gotas.length && t - gotas[0].t > 15) gotas.shift();
    gotas.forEach((g, i) => {
      const v = t - g.t, r = g.r * (1 - Math.exp(-v * 3)) * Math.min(1, Math.max(0, (15 - v) / 4));
      dados.set([g.x, g.y, r, g.c], i * 4);
    });
    gl.uniform2f(uR, tela.width, tela.height); gl.uniform1f(uT, t % 3600); gl.uniform1f(uB, B);
    gl.uniform1i(uN, gotas.length); gl.uniform4fv(uD, dados);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  new ResizeObserver(mede).observe(tela);
  mede();

  let cor = 0;
  const pinga = (x, y, r) => {
    if (gotas.length === MAX) gotas.shift();
    gotas.push({ x, y, r, c: cor++ % 6, t: performance.now() / 1000 });
  };
  const ponto = e => { const q = tela.getBoundingClientRect(); return [(e.clientX - q.left) / q.height, 1 - (e.clientY - q.top) / q.height]; };
  if (calmo) return true;
  tela.addEventListener('pointerdown', e => pinga(...ponto(e), .16));
  let ux = 0, uy = 0;
  tela.addEventListener('pointermove', e => {
    const [x, y] = ponto(e);
    if (Math.hypot(x - ux, y - uy) > .13) { pinga(x, y, .05 + Math.random() * .03); ux = x; uy = y; }
  });
  let visivel = true, prox = 0;
  new IntersectionObserver(es => visivel = es.at(-1).isIntersecting).observe(tela);
  (function laco(ms) {
    requestAnimationFrame(laco);
    if (!visivel || !ms) return;
    const t = ms / 1000;
    if (t > prox) {
      const a = tela.width / tela.height;
      pinga(B ? Math.random() * a : a * (.6 + Math.random() * .4), B ? Math.random() * B : Math.random(), .06 + Math.random() * .1);
      prox = t + 1.5;
    }
    desenhaTinta(t);
  })(0);
  return true;
}
if (!gl || !ligaTinta()) { hero.classList.add('sem-gl'); tela.remove(); $('.dica').remove(); }
if (calmo) $('.dica')?.remove();

/* ---------- Abertura: a logo é pintada e a tinta escorre revelando o site ---------- */
function abertura() {
  const intro = $('#intro'), cv = intro.querySelector('canvas'), cx = cv.getContext('2d');
  const W = innerWidth, H = innerHeight, d = Math.min(devicePixelRatio || 1, 2);
  cv.width = W * d; cv.height = H * d; cx.scale(d, d);
  const f = (t, a, b) => Math.min(1, Math.max(0, (t - a) / (b - a)));
  const sai = v => 1 - (1 - v) ** 3, meio = v => v * v * (3 - 2 * v);
  const mola = v => 1 + 2.7 * (v - 1) ** 3 + 1.7 * (v - 1) ** 2;
  const FIM = 2.75, QUEDA = .4;
  const alvo = H / 2 - Math.min(W * .78, 760) * .09;
  const resp = Array.from({ length: 46 }, (_, i) => {
    // param o voo fora da elipse da logo, para não cobrir as letras
    const a = i / 46 * Math.PI * 2 + Math.random() * .2, v = 1.12 + Math.random() * .75, L = Math.min(W * .78, 760);
    return { x: Math.cos(a) * v * L * .58, y: Math.sin(a) * v * L * .3 + L * .05, r: 2 + Math.random() ** 2 * 22, c: TINTAS[i % 5] };
  });
  const amp = Math.min(H * .3, 240), col = Math.max(34, W / 26);
  const cortina = [2, 1, 0, 3, 4, 2, 1, 0].map((c, i) => ({ c: TINTAS[c], ini: i * .09, p: new Path2D(pingos(W, col, amp, i + 1, H * 2.6)) }));
  const saida = { ini: .74, p: new Path2D(pingos(W, col, amp, 30, H * 2.6)) };
  const ondas = [...intro.querySelectorAll('.nivel')];
  let t0, salto = 0;
  const pular = () => { if (t0) salto = Math.max(salto, FIM - (performance.now() - t0) / 1000); };
  intro.addEventListener('click', pular);
  const tecla = e => { if (e.key === 'Escape') pular(); };
  addEventListener('keydown', tecla);

  function fecha() { removeEventListener('keydown', tecla); raiz.classList.remove('js', 'abrindo'); intro.remove(); }
  requestAnimationFrame(function quadro(ms) {
    if (!intro.isConnected || !raiz.classList.contains('js')) return fecha();
    t0 ??= ms;
    const t = (ms - t0) / 1000 + salto;
    cx.clearRect(0, 0, W, H);
    // gota caindo e respingos
    if (t < QUEDA) {
      const y = (t / QUEDA) ** 2 * alvo;
      cx.fillStyle = TINTAS[1]; cx.beginPath();
      cx.moveTo(W / 2, y - 62); cx.bezierCurveTo(W / 2 + 4, y - 30, W / 2 + 20, y - 18, W / 2 + 20, y);
      cx.arc(W / 2, y, 20, 0, Math.PI); cx.bezierCurveTo(W / 2 - 20, y - 18, W / 2 - 4, y - 30, W / 2, y - 62); cx.fill();
    } else for (const p of resp) {
      const v = sai(f(t, QUEDA, QUEDA + .55)), some = 1 - f(t, 1.5, 2.2);
      cx.fillStyle = p.c; cx.beginPath(); const r = p.r * some * Math.min(1, v * 2), g = Math.atan2(p.y, p.x), px = W / 2 + p.x * v, py = alvo + p.y * v;
      cx.ellipse(px, py, r * (1.35 + 2 * (1 - v)), r * .85, g, 0, 7);
      cx.ellipse(px + Math.cos(g) * r * 2.3, py + Math.sin(g) * r * 2.3, r * .4, r * .22, g, 0, 7); cx.fill();
    }
    // logo
    $('#c-onda rect').setAttribute('width', 1016 * meio(f(t, .4, 1.05)));
    $('#c-red rect').setAttribute('width', 1016 * meio(f(t, .55, 1.2)));
    $('#i-telhado').setAttribute('transform', `translate(0 ${90 * (1 - mola(f(t, .75, 1.25)))})`);
    $('#i-contorno').setAttribute('opacity', .4 * f(t, .7, 1));
    ondas.forEach((o, i) => {
      const v = meio(f(t, .95 + i * .2, 1.85 + i * .2)), y = 270 - 150 * v, a = 13 * (1 - v) + 2;
      let p = `M0 260L0 ${y}`;
      for (let x = 0; x <= 1016; x += 24) p += `L${x} ${y + a * Math.sin(x / 62 + t * 9 + i * 2)}`;
      o.setAttribute('d', p + 'L1016 260Z');
    });
    $('#i-tintas').setAttribute('opacity', f(t, 2, 2.25));
    // cortina de tinta
    const c = t - FIM, curso = H + amp + 20;
    const desce = l => cx.setTransform(d, 0, 0, d, 0, d * (-amp - 10 + curso * meio(f(c, l.ini, l.ini + .85)) + 10));
    if (c > 0) {
      for (const l of cortina) if (c > l.ini) { desce(l); cx.fillStyle = l.c; cx.fill(l.p); }
      if (c > .86) intro.querySelector('.fundo').style.visibility = 'hidden';
      if (c > saida.ini) { cx.globalCompositeOperation = 'destination-out'; desce(saida); cx.fill(saida.p); cx.globalCompositeOperation = 'source-over'; }
      cx.setTransform(d, 0, 0, d, 0, 0);
    }
    if (c > saida.ini + .86) return fecha();
    requestAnimationFrame(quadro);
  });
}
if (raiz.classList.contains('js')) abertura();

/* ---------- Faixas escorrem ao entrar na tela ---------- */
if (!calmo) {
  const olho = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    olho.unobserve(e.target);
    [...e.target.children].forEach((a, i) => a.animate(
      [{ clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0 0)' }],
      { duration: 900 + i % 3 * 250, delay: i * 70, fill: 'backwards', easing: 'cubic-bezier(.2,.7,.2,1)' }));
  }));
  olho.observe($('.faixas'));
}

/* ---------- Simulador: o rolo pinta a parede ---------- */
const CORES = [['Rosa argila', '#d9a08f'], ['Terracota', '#bf5f3c'], ['Vermelho intenso', '#b3202c'], ['Laranja vivo', '#f08332'], ['Amarelo sol', '#f5b82e'], ['Areia', '#dccdb4'],
  ['Verde sálvia', '#92a688'], ['Verde mata', '#2f5d4a'], ['Azul sereno', '#83abc6'], ['Azul noite', '#1c355e'], ['Lavanda', '#a99dc6'], ['Cinza urbano', '#8d9196']];
const parede = $('#parede'), faixas = [...parede.children], rolo = $('#rolo');
let atual = CORES[0][1], animando = [];
function pinta(nome, cor, botao) {
  $('#amostras [aria-pressed=true]')?.setAttribute('aria-pressed', 'false');
  botao.setAttribute('aria-pressed', 'true');
  $('#nome-cor').textContent = nome;
  $('#pedir').href = 'https://wa.me/5544998523553?text=' + encodeURIComponent(`Olá! Vi no site a cor "${nome}" e quero saber as opções de tinta nesse tom.`);
  animando.forEach(a => a.cancel());
  parede.style.background = atual;
  faixas.forEach(f => f.style.background = cor);
  atual = cor;
  if (calmo) return;
  const D = 190, w = parede.clientWidth / 8, h = parede.clientHeight - 90, q = [];
  animando = faixas.map((f, i) => {
    f.style.transformOrigin = i % 2 ? 'bottom' : 'top';
    q.push(...(i % 2 ? [h, 0] : [0, h]).map((y, k) => ({ transform: `translate(${i * w}px,${y}px)`, offset: (i + k * .999) / 8, opacity: 1 })));
    return f.animate([{ transform: 'scaleY(0)' }, { transform: 'none' }], { duration: D, delay: i * D, fill: 'backwards' });
  });
  rolo.style.color = cor;
  animando.push(rolo.animate(q, { duration: D * 8 }));
}
for (const [nome, cor] of CORES) {
  const b = document.createElement('button');
  b.type = 'button'; b.title = nome; b.ariaLabel = nome; b.style.setProperty('--c', cor);
  b.setAttribute('aria-pressed', cor === atual);
  b.onclick = () => pinta(nome, cor, b);
  $('#amostras').append(b);
}

document.addEventListener('click', e => { if (!e.target.closest('#zap')) $('#zap').open = false; });
document.addEventListener('keydown', e => { if (e.key === 'Escape') $('#zap').open = false; });
