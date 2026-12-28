const WHATSAPP = '5543998056132';
const linkWa = texto => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(texto)}`;
const dataBr = iso => iso.split('-').reverse().join('/');

// Devolve [campo, mensagem] do primeiro problema, ou null. Datas em AAAA-MM-DD comparam como texto.
function validar(p, hoje) {
  const inteiro = v => /^\d{1,2}$/.test(v);
  if (!p.chegada) return ['chegada', 'Escolha a data.'];
  if (p.chegada < hoje) return ['chegada', 'Essa data já passou. Escolha outra.'];
  if (p.tipo !== 'Day use') {
    if (!p.saida) return ['saida', 'Escolha a data de saída.'];
    if (p.saida <= p.chegada) return ['saida', 'A saída precisa ser depois da chegada.'];
  }
  if (!inteiro(p.adultos) || +p.adultos < 1) return ['adultos', 'Informe pelo menos 1 adulto.'];
  if (!inteiro(p.criancas)) return ['criancas', 'Informe quantas crianças de 6 a 11 anos, ou 0.'];
  if (!inteiro(p.bebes)) return ['bebes', 'Informe quantas crianças de 0 a 5 anos, ou 0.'];
  if (!p.nome.trim()) return ['nome', 'Escreva seu nome.'];
  return null;
}

function mensagem(p) {
  const dayUse = p.tipo === 'Day use';
  const noites = Math.round((Date.parse(p.saida) - Date.parse(p.chegada)) / 864e5);
  return [
    `Olá! Sou ${p.nome.trim()} e quero reservar pelo site.`, '',
    `*${p.tipo}*`,
    dayUse ? `Data: ${dataBr(p.chegada)}` : `Chegada: ${dataBr(p.chegada)}\nSaída: ${dataBr(p.saida)} (${noites} ${noites === 1 ? 'diária' : 'diárias'})`,
    `Adultos: ${+p.adultos}`,
    +p.criancas && `Crianças de 6 a 11 anos: ${+p.criancas}`,
    +p.bebes && `Crianças de 0 a 5 anos: ${+p.bebes}`,
    p.extras.length && `Incluir: ${p.extras.join(', ')}`,
    p.obs.trim() !== '' && `Observações: ${p.obs.trim()}`,
    '', 'Tem vaga? Qual o valor total?',
  ].filter(l => l || l === '').join('\n');
}

if (typeof document === 'undefined') module.exports = { validar, mensagem };
else {
  const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];

  $$('[data-wa]').forEach(a => { a.href = linkWa(a.dataset.wa); a.target = '_blank'; a.rel = 'noopener'; });

  const menu = $('#menu'), menuBtn = $('.menu-btn');
  const abrirMenu = v => { menu.classList.toggle('aberto', v); menuBtn.setAttribute('aria-expanded', v); };
  menuBtn.onclick = () => abrirMenu(!menu.classList.contains('aberto'));
  menu.onclick = e => e.target.closest('a') && abrirMenu(false);

  $('#voar').onclick = () => $('#voo').beginElement();

  $$('[data-yt]').forEach(b => b.onclick = () => {
    const f = document.createElement('iframe');
    f.src = `https://www.youtube-nocookie.com/embed/${b.dataset.yt}?autoplay=1&rel=0`;
    f.title = b.textContent.trim();
    f.allow = 'autoplay; fullscreen; encrypted-media';
    f.allowFullscreen = true;
    f.referrerPolicy = 'strict-origin-when-cross-origin';
    b.parentElement.querySelector('iframe')?.remove();
    b.parentElement.prepend(f);
  });

  $$('[data-fechar]').forEach(b => b.onclick = () => b.closest('dialog').close());

  const visor = $('#visor'), fotos = $$('#fotos a');
  let atual = 0;
  const mostrar = i => {
    atual = (i + fotos.length) % fotos.length;
    const alt = $('img', fotos[atual]).alt;
    $('img', visor).src = fotos[atual].href;
    $('img', visor).alt = alt;
    $('p', visor).textContent = alt;
  };
  fotos.forEach((a, i) => a.onclick = e => { e.preventDefault(); mostrar(i); visor.showModal(); });
  $$('[data-ir]', visor).forEach(b => b.onclick = () => mostrar(atual + +b.dataset.ir));
  visor.onkeydown = e => { if (e.key === 'ArrowRight') mostrar(atual + 1); if (e.key === 'ArrowLeft') mostrar(atual - 1); };
  visor.onclick = e => e.target === visor && visor.close();

  const video = $('#abertura'), pausar = $('#pausar');
  video.onplaying = () => { video.classList.add('tocando'); pausar.textContent = 'Pausar'; };
  video.onpause = () => { pausar.textContent = 'Reproduzir'; };
  pausar.onclick = () => video.paused ? video.play() : video.pause();
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) video.play().catch(() => {});

  const tour = $('#tour-dialog'), tela = $('.tour-tela'), quadro = $('iframe', tour), faixa = $('.tour-faixa');
  // A faixa cobre o rodapé da tela de carregamento e sai no primeiro toque no tour, para liberar os botões dele.
  // shortcut: no celular o toque não chega aqui, então sai 10 s após o load; em rede muito lenta pode sair antes do fim.
  let relogio;
  quadro.onload = () => { clearTimeout(relogio); relogio = setTimeout(() => { faixa.hidden = true; }, 10000); };
  window.addEventListener('blur', () => { if (document.activeElement === quadro) faixa.hidden = true; });
  $('#abrir-tour').onclick = e => {
    clearTimeout(relogio);
    faixa.hidden = false;
    quadro.src = e.currentTarget.dataset.tour;
    tour.showModal();
    // No iPhone não existe tela cheia para páginas; o dialog já ocupa a janela toda.
    tela.requestFullscreen?.().catch(() => {});
  };
  tour.onclose = () => { quadro.removeAttribute('src'); if (document.fullscreenElement) document.exitFullscreen(); };

  const form = $('#form'), c = form.elements, erro = $('#erro');
  const hoje = () => new Date().toLocaleDateString('sv-SE');
  c.chegada.min = c.saida.min = hoje();
  c.chegada.onchange = () => { c.saida.min = c.chegada.value || hoje(); };
  const ajustarTipo = () => {
    const dayUse = c.tipo.value === 'Day use';
    $('#campo-saida').hidden = dayUse;
    $('#rot-chegada').textContent = dayUse ? 'Data da visita' : 'Chegada';
  };
  c.tipo.onchange = ajustarTipo;
  $$('[data-tipo]').forEach(a => a.addEventListener('click', () => { c.tipo.value = a.dataset.tipo; ajustarTipo(); }));
  ajustarTipo();

  form.onsubmit = e => {
    e.preventDefault();
    const d = new FormData(form), p = { ...Object.fromEntries(d), extras: d.getAll('extras') };
    $$('[aria-invalid]', form).forEach(x => x.removeAttribute('aria-invalid'));
    const problema = validar(p, hoje());
    erro.textContent = problema ? problema[1] : '';
    if (problema) { c[problema[0]].setAttribute('aria-invalid', 'true'); c[problema[0]].focus(); return; }
    const url = linkWa(mensagem(p));
    if (!window.open(url, '_blank')) location.href = url;
  };
}
