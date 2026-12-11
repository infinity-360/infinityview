const WPP = '5544999225263';
const $ = s => document.querySelector(s);
$('#ano').textContent = new Date().getFullYear();

// menu mobile
const burger = $('.burger'), nav = $('#nav');
burger.onclick = () => burger.setAttribute('aria-expanded', nav.classList.toggle('open'));
nav.onclick = e => { if (e.target.tagName === 'A') { nav.classList.remove('open'); burger.setAttribute('aria-expanded', false); } };

// carrinho do pedido
const cart = [];
const cartEl = $('#cart'), nameIn = $('#itemName'), qtyIn = $('#itemQty');
function render() {
  cartEl.innerHTML = cart.length ? '' : '<li class="cart__empty">Nenhum produto adicionado ainda.</li>';
  cart.forEach((it, i) => {
    const li = document.createElement('li');
    li.innerHTML = `<b>${it.q}x</b><span></span><button type="button" aria-label="Remover">×</button>`;
    li.querySelector('span').textContent = it.n; // textContent: evita HTML injetado
    li.querySelector('button').onclick = () => { cart.splice(i, 1); render(); };
    cartEl.append(li);
  });
}
function add(n, q) {
  n = n.trim(); q = Math.max(1, parseInt(q) || 1);
  if (!n) return nameIn.focus();
  const ex = cart.find(c => c.n.toLowerCase() === n.toLowerCase());
  ex ? ex.q += q : cart.push({ n, q });
  render();
}
$('#addItem').onclick = () => { add(nameIn.value, qtyIn.value); nameIn.value = ''; qtyIn.value = 1; nameIn.focus(); };
nameIn.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); $('#addItem').click(); } };
$('#quick').onclick = e => { if (e.target.tagName === 'BUTTON') { nameIn.value = e.target.textContent + ' - '; nameIn.focus(); } };

// clicar numa categoria já sugere o item
document.querySelectorAll('.cat').forEach(c => c.addEventListener('click', () => { nameIn.value = c.dataset.cat + ': '; setTimeout(() => nameIn.focus({ preventScroll: true }), 600); }));

// entrega x retirada
const addrBox = $('#addrBox');
document.querySelectorAll('input[name=tipo]').forEach(r => r.onchange = () => addrBox.hidden = r.value !== 'Entrega' || !r.checked);

$('#orderForm').onsubmit = e => {
  e.preventDefault();
  if (nameIn.value.trim()) add(nameIn.value, qtyIn.value), nameIn.value = '';
  const nome = $('#nome').value.trim(), tipo = document.querySelector('input[name=tipo]:checked').value;
  const end = $('#end').value.trim(), err = $('#err');
  err.textContent = !cart.length ? 'Adicione pelo menos um produto.' : !nome ? 'Informe seu nome.' :
    tipo === 'Entrega' && !end ? 'Informe o endereço de entrega.' : '';
  if (err.textContent) return;
  const pet = $('#pet').value.trim(), obs = $('#obs').value.trim();
  const msg = [
    '🐾 *NOVO PEDIDO - SITE RAÇÕES MARTINI*', '',
    ...cart.map(c => `• ${c.q}x ${c.n}`), '',
    `👤 *Nome:* ${nome}`, pet ? `🐶 *Pet:* ${pet}` : null,
    `📦 *Receber:* ${tipo}`, tipo === 'Entrega' ? `📍 *Endereço:* ${end}` : null,
    `💳 *Pagamento:* ${document.querySelector('input[name=pag]:checked').value}`,
    obs ? `📝 *Obs:* ${obs}` : null
  ].filter(l => l !== null).join('\n');
  window.open(`https://wa.me/${WPP}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
};

// animação ao rolar
const io = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && (e.target.classList.add('in'), io.unobserve(e.target))), { threshold: .12 });
document.querySelectorAll('.section h2, .perk, .cat, .card, .ig a, .quote, .tour').forEach(el => { el.classList.add('reveal'); io.observe(el); });
