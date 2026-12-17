(() => {
  const body = document.body;
  const intro = document.getElementById('intro');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let seen = false;
  try { seen = sessionStorage.getItem('eb-intro') === '1'; } catch (e) {}

  const start = () => {
    body.classList.remove('is-loading');
    body.classList.add('is-ready');
  };
  const closeIntro = () => {
    if (intro.classList.contains('is-done')) return;
    intro.classList.add('is-done');
    try { sessionStorage.setItem('eb-intro', '1'); } catch (e) {}
    setTimeout(start, 250);
    setTimeout(() => intro.classList.add('is-gone'), 1000);
  };

  if (seen || reduce) {
    intro.classList.add('is-gone');
    start();
  } else {
    setTimeout(closeIntro, 2500);
    intro.addEventListener('click', closeIntro);
    addEventListener('keydown', closeIntro, { once: true });
  }

  // header sólido ao rolar
  const top = document.getElementById('top');
  const onScroll = () => top.classList.toggle('is-solid', scrollY > 40);
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // menu mobile
  const burger = document.getElementById('burger');
  const nav = document.getElementById('nav');
  const toggle = (open) => {
    nav.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', open);
    body.style.overflow = open ? 'hidden' : '';
  };
  burger.addEventListener('click', () => toggle(!nav.classList.contains('open')));
  nav.addEventListener('click', (e) => { if (e.target.tagName === 'A') toggle(false); });

  // entrada dos blocos
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
    });
  }, { rootMargin: '0px 0px -8% 0px' });
  document.querySelectorAll('.reveal').forEach((el) => io.observe(el));

  // categorias: troca a foto ao passar o mouse
  const preview = document.getElementById('catPreview');
  document.querySelectorAll('.cat').forEach((cat, i) => {
    if (i === 0) cat.classList.add('is-on');
    cat.addEventListener('mouseenter', () => {
      if (cat.classList.contains('is-on')) return;
      document.querySelectorAll('.cat.is-on').forEach((c) => c.classList.remove('is-on'));
      cat.classList.add('is-on');
      preview.classList.add('swap');
      setTimeout(() => { preview.src = cat.dataset.img; preview.classList.remove('swap'); }, 250);
    });
  });

  // parallax leve na faixa
  const band = document.querySelector('.band img');
  if (band && !reduce) {
    addEventListener('scroll', () => {
      const r = band.parentElement.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) return;
      band.style.transform = `translateY(${(r.top / innerHeight - 0.5) * -60}px)`;
    }, { passive: true });
  }

  document.getElementById('ano').textContent = new Date().getFullYear();
})();
