const $ = s => document.querySelector(s);
const raiz = document.documentElement;
const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
const TINTAS = ['#f5ae0a', '#f47b20', '#d9202e', '#00a0b0', '#1f5fe0'];

// Borda de pincelada: cerdas em alturas diferentes; devolve os quadros da varredura da esquerda para a direita.
// resto=true mantém visível o lado que o pincel ainda não alcançou.
function pincel(resto) {
  const n = 150, largo = Array.from({ length: 7 }, Math.random);
  const cerda = Array.from({ length: n + 1 }, (_, i) => {
    const k = i / n * 5.99, a = Math.floor(k), t = k - a, s = t * t * (3 - 2 * t);
    return (largo[a] * (1 - s) + largo[a + 1] * s) * 15 + Math.random() * 1.6 + (Math.random() < .14 ? Math.random() * 6 : 0);
  });
  const quadro = base => {
    const p = cerda.map((c, i) => `${(base + c).toFixed(1)}% ${(i / n * 100).toFixed(1)}%`);
    const lado = resto ? '130%' : '-30%';
    return { clipPath: `polygon(${lado} 0%,${p.join(',')},${lado} 100%)` };
  };
  return [quadro(-25), quadro(101)];
}
const PINCELADA = { duration: 850, easing: 'cubic-bezier(.6,.05,.25,1)', fill: 'backwards' };

/* ---------- Banner: cada destaque entra pintado ---------- */
{
  const slides = [...document.querySelectorAll('.slide')], bolas = [...document.querySelectorAll('.controle button:not(#pausa)')];
  const banner = $('.banner'), pausa = $('#pausa');
  let i = 0, rodando = !calmo, sobre = false;
  const vai = n => {
    n = (n + slides.length) % slides.length;
    if (n === i) return;
    slides.forEach(s => s.classList.remove('saindo'));
    slides[i].classList.replace('ativo', 'saindo'); slides[i].inert = true; bolas[i].removeAttribute('aria-current');
    i = n;
    slides[i].classList.add('ativo'); slides[i].inert = false; bolas[i].setAttribute('aria-current', 'true');
    if (calmo) return;
    slides[i].animate(pincel(), PINCELADA);
    slides[i].querySelector('.lata').animate([{ transform: 'translateX(60px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 600, delay: 450, easing: 'cubic-bezier(.2,.8,.3,1)', fill: 'backwards' });
  };
  const estado = () => { pausa.classList.toggle('parado', !rodando); pausa.ariaLabel = rodando ? 'Pausar destaques' : 'Continuar destaques'; };
  estado();
  bolas.forEach((b, n) => b.onclick = () => { rodando = false; estado(); vai(n); });
  pausa.onclick = () => { rodando = !rodando; estado(); };
  banner.addEventListener('pointerenter', e => sobre = e.pointerType === 'mouse');
  banner.addEventListener('pointerleave', () => sobre = false);
  let x0 = null;
  banner.addEventListener('touchstart', e => x0 = e.touches[0].clientX, { passive: true });
  banner.addEventListener('touchend', e => { const d = e.changedTouches[0].clientX - x0; if (Math.abs(d) > 50) { rodando = false; estado(); vai(i - Math.sign(d)); } });
  setInterval(() => { if (rodando && !sobre && !document.hidden && !raiz.classList.contains('js') && !banner.contains(document.activeElement)) vai(i + 1); }, 6000);
}

/* ---------- Filtro do catálogo ---------- */
document.querySelectorAll('.filtros button').forEach(b => b.onclick = () => {
  $('.filtros [aria-pressed=true]').setAttribute('aria-pressed', 'false');
  b.setAttribute('aria-pressed', 'true');
  document.querySelectorAll('.produto').forEach(p => p.hidden = b.dataset.f !== '' && p.dataset.c !== b.dataset.f);
});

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
  const ondas = [...intro.querySelectorAll('.nivel')];
  let t0, salto = 0;
  const pular = () => { if (t0 !== undefined) salto = Math.max(salto, FIM - (performance.now() - t0) / 1000); };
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
    // pinceladas cobrem a tela e a última abre o site
    if (t > FIM) {
      const faixas = [...intro.querySelectorAll('i')];
      faixas.forEach((f, i) => { f.style.visibility = 'visible'; f.animate(pincel(), { ...PINCELADA, delay: i * 130 }); });
      intro.animate(pincel(true), { ...PINCELADA, delay: 780, fill: 'both' }).onfinish = fecha;
      return;
    }
    requestAnimationFrame(quadro);
  });
}
if (raiz.classList.contains('js')) abertura();

/* ---------- Simulador: a parede é repintada em pinceladas ---------- */
const CORES = [['Rosa argila', '#d9a08f'], ['Terracota', '#bf5f3c'], ['Vermelho intenso', '#b3202c'], ['Laranja vivo', '#f08332'], ['Amarelo sol', '#f5b82e'], ['Areia', '#dccdb4'],
  ['Verde sálvia', '#92a688'], ['Verde mata', '#2f5d4a'], ['Azul sereno', '#83abc6'], ['Azul noite', '#1c355e'], ['Lavanda', '#a99dc6'], ['Cinza urbano', '#8d9196']];
const parede = $('#parede');
let atual = CORES[0][1];
function pinta(nome, cor, botao) {
  $('#amostras [aria-pressed=true]')?.setAttribute('aria-pressed', 'false');
  botao.setAttribute('aria-pressed', 'true');
  $('#nome-cor').textContent = nome;
  $('#pedir').href = 'https://wa.me/5544998523553?text=' + encodeURIComponent(`Olá! Vi no site a cor "${nome}" e quero saber as opções de tinta nesse tom.`);
  $('#cores').style.background = atual;
  parede.style.background = atual = cor;
  parede.getAnimations().forEach(a => a.cancel());
  if (!calmo) parede.animate(pincel(), PINCELADA);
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
