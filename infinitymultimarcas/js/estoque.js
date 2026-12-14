// vitrine de estoque da página inicial
(async function () {
  const grade = document.getElementById('grade');
  const modal = document.getElementById('modal');
  const ZAP_LOJA = { id: '', nome: 'Júlio', whatsapp: '5544998401644' };
  let veiculos = [], vendedores = [], tipo = '', busca = '';

  try {
    [veiculos, vendedores] = await Promise.all([
      fetch('api/veiculos').then(r => r.json()),
      fetch('api/vendedores').then(r => r.json()),
    ]);
  } catch {
    grade.innerHTML = `<div class="vazio"><strong>Estoque indisponível agora</strong>Chame no WhatsApp que a gente manda a lista atualizada.</div>`;
    return;
  }
  if (!vendedores.length) vendedores = [ZAP_LOJA];

  const nomeCarro = v => [v.marca, v.modelo, v.versao, v.ano].filter(Boolean).join(' ');
  const vendedorDe = v => vendedores.find(s => s.id === v.vendedorId) || vendedores[0];
  const msg = v => `Olá! Vi no site da Infinity Car o ${nomeCarro(v)} (cód. ${v.id.slice(-5).toUpperCase()}) e gostaria de saber o valor e as condições.`;
  const km = n => n == null ? '' : n.toLocaleString('pt-BR') + ' km';

  function specs(v) {
    return [
      v.ano && `<li><svg><use href="#i-cal"/></svg>${esc(v.ano)}</li>`,
      v.km != null && `<li><svg><use href="#i-km"/></svg>${km(v.km)}</li>`,
      v.cambio && `<li><svg><use href="#i-cambio"/></svg>${esc(v.cambio)}</li>`,
      v.combustivel && `<li><svg><use href="#i-gas"/></svg>${esc(v.combustivel)}</li>`,
    ].filter(Boolean).join('');
  }

  function render() {
    const q = busca.toLowerCase();
    const lista = veiculos.filter(v => (!tipo || v.tipo === tipo) && (!q || nomeCarro(v).toLowerCase().includes(q)));
    if (!lista.length) {
      grade.innerHTML = `<div class="vazio" style="grid-column:1/-1"><strong>${veiculos.length ? 'Nada com esse filtro' : 'Estoque sendo atualizado'}</strong>
        Chegam carros toda semana. Diga o que você procura no WhatsApp e avisamos quando entrar.<br><br>
        <a class="btn btn-zap" target="_blank" rel="noopener" href="${zapLink(vendedores[0].whatsapp, 'Olá! Estou procurando um veículo. Vocês têm algo em estoque?')}"><svg><use href="#i-zap"/></svg>Falar com vendedor</a></div>`;
      return;
    }
    grade.innerHTML = lista.map(v => `
      <article class="card">
        <button class="foto" data-abrir="${v.id}" aria-label="Ver fotos e detalhes do ${esc(nomeCarro(v))}">
          ${v.fotos[0] ? `<img src="${esc(v.fotos[0])}" alt="" loading="lazy">` : ''}
          ${v.status === 'reservado' ? '<span class="selo reservado">Reservado</span>' : v.destaque ? '<span class="selo">Destaque</span>' : ''}
          ${v.fotos.length > 1 ? `<span class="qtd-fotos">${v.fotos.length} fotos</span>` : ''}
        </button>
        <div class="info">
          <span class="marca">${esc(v.marca)}</span>
          <h3>${esc(v.modelo)}</h3>
          <p class="versao">${esc(v.versao)}</p>
          <ul class="specs">${specs(v)}</ul>
          <a class="btn btn-zap" target="_blank" rel="noopener" href="${zapLink(vendedorDe(v).whatsapp, msg(v))}"><svg><use href="#i-zap"/></svg>Consultar valor</a>
        </div>
      </article>`).join('');
  }

  function abrir(v) {
    const ficha = [['Ano', v.ano], ['Km', km(v.km)], ['Câmbio', v.cambio], ['Combustível', v.combustivel], ['Cor', v.cor], ['Portas', v.portas]]
      .filter(([, x]) => x).map(([k, x]) => `<div><dt>${k}</dt><dd>${esc(x)}</dd></div>`).join('');
    const dono = vendedorDe(v);
    const outros = vendedores.filter(s => s !== dono);
    modal.innerHTML = `
      <button class="fechar" aria-label="Fechar">×</button>
      <div class="modal">
        <div class="galeria">
          ${v.fotos.length ? `<img class="principal" src="${esc(v.fotos[0])}" alt="${esc(nomeCarro(v))}">` : '<div class="principal"></div>'}
          ${v.fotos.length > 1 ? `<div class="miniaturas">${v.fotos.map((f, i) => `<button ${i ? '' : 'aria-current="true"'} data-foto="${esc(f)}" aria-label="Foto ${i + 1}"><img src="${esc(f)}" alt=""></button>`).join('')}</div>` : ''}
        </div>
        <div class="dados">
          <span class="rotulo">${esc(v.marca)}${v.status === 'reservado' ? ' · Reservado' : ''}</span>
          <h2 id="m-titulo">${esc(v.modelo)}</h2>
          <p class="versao" style="color:var(--cinza);margin:6px 0 0">${esc(v.versao)}</p>
          <dl class="ficha">${ficha}</dl>
          ${v.opcionais.length ? `<ul class="opcionais">${v.opcionais.map(o => `<li>${esc(o)}</li>`).join('')}</ul>` : ''}
          ${v.descricao ? `<p style="white-space:pre-line">${esc(v.descricao)}</p>` : ''}
          <div class="vendedores-zap">
            <a class="btn btn-zap" target="_blank" rel="noopener" href="${zapLink(dono.whatsapp, msg(v))}"><svg><use href="#i-zap"/></svg>Consultar valor com ${esc(dono.nome)}</a>
            ${outros.map(s => `<a class="btn btn-line btn-sm" target="_blank" rel="noopener" href="${zapLink(s.whatsapp, msg(v))}">Falar com ${esc(s.nome)}</a>`).join('')}
            <a class="btn btn-line btn-sm" href="financiamento?veiculo=${encodeURIComponent(nomeCarro(v))}">Simular financiamento</a>
          </div>
        </div>
      </div>`;
    modal.showModal();
  }

  document.querySelector('.filtros').addEventListener('click', e => {
    const b = e.target.closest('button[data-tipo]'); if (!b) return;
    tipo = b.dataset.tipo;
    document.querySelectorAll('.filtros button').forEach(x => x.setAttribute('aria-pressed', x === b));
    render();
  });
  document.getElementById('busca').addEventListener('input', e => { busca = e.target.value.trim(); render(); });
  grade.addEventListener('click', e => {
    const b = e.target.closest('[data-abrir]');
    if (b) abrir(veiculos.find(v => v.id === b.dataset.abrir));
  });
  modal.addEventListener('click', e => {
    if (e.target === modal || e.target.closest('.fechar')) return modal.close();
    const t = e.target.closest('[data-foto]');
    if (t) {
      modal.querySelector('.principal').src = t.dataset.foto;
      modal.querySelectorAll('[data-foto]').forEach(x => x.toggleAttribute('aria-current', x === t));
    }
  });
  render();
})();
