// comum a todas as páginas públicas
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const zapLink = (numero, texto) => `https://wa.me/${numero}?text=${encodeURIComponent(texto)}`;

document.querySelectorAll('[data-zap]').forEach(a => {
  a.href = zapLink(a.href.split('wa.me/')[1], a.dataset.zap);
});

const menuBtn = document.querySelector('.menu-btn');
if (menuBtn) {
  const menu = document.getElementById('menu');
  menuBtn.addEventListener('click', () => {
    const aberto = menu.classList.toggle('aberto');
    menuBtn.setAttribute('aria-expanded', aberto);
  });
  menu.addEventListener('click', e => { if (e.target.tagName === 'A') { menu.classList.remove('aberto'); menuBtn.setAttribute('aria-expanded', false); } });
}
const ano = document.getElementById('ano');
if (ano) ano.textContent = new Date().getFullYear();
