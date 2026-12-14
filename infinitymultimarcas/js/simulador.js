// simulador da área do cliente
(async function () {
  const $ = id => document.getElementById(id);
  const brl = n => n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  const lerValor = el => Number(el.value.replace(/\D/g, '')) || 0;
  const formatar = el => { const n = lerValor(el); el.value = n ? n.toLocaleString('pt-BR') : ''; };

  let cfg = { taxaBanco: 1.99, taxaProprio: 2.9, entradaMinProprio: 30, maxParcelasProprio: 24 };
  try { cfg = await fetch('api/config').then(r => r.json()); } catch { /* usa padrão */ }

  let modo = 'banco';
  const taxaPorModo = { banco: cfg.taxaBanco, proprio: cfg.taxaProprio };
  const veiculoUrl = new URLSearchParams(location.search).get('veiculo');
  if (veiculoUrl) $('veiculo').value = veiculoUrl.slice(0, 120);

  function ajustarModo() {
    const p = $('prazo');
    if (modo === 'banco') { p.min = 12; p.max = 60; p.step = 6; p.value = 48; }
    else { p.min = 1; p.max = cfg.maxParcelasProprio; p.step = 1; p.value = Math.min(12, cfg.maxParcelasProprio); }
    $('taxa').value = taxaPorModo[modo];
    $('taxa-info').textContent = modo === 'banco'
      ? 'A taxa real depende do banco e do seu cadastro.'
      : `Taxa de referência da loja: ${cfg.taxaProprio.toLocaleString('pt-BR')}% a.m.`;
    $('r-rotulo').textContent = modo === 'banco' ? 'Parcela estimada' : 'Valor de cada promissória';
    $('t-titulo').textContent = modo === 'banco' ? 'Compare os prazos' : 'Suas notas promissórias';
    calcular();
  }

  let ultimo = null;
  function calcular() {
    const valor = lerValor($('valor')), entrada = lerValor($('entrada'));
    const prazo = +$('prazo').value, taxa = +$('taxa').value;
    taxaPorModo[modo] = taxa;
    $('prazo-txt').textContent = modo === 'banco' ? `${prazo} meses` : `${prazo} ${prazo > 1 ? 'notas' : 'nota'}`;
    $('taxa-txt').textContent = taxa.toLocaleString('pt-BR', { minimumFractionDigits: 2 }) + '%';

    const minEnt = modo === 'proprio' ? valor * cfg.entradaMinProprio / 100 : 0;
    $('entrada-info').textContent = valor && entrada
      ? `${Math.round(entrada / valor * 100)}% do valor` + (modo === 'proprio' ? ` · mínimo ${cfg.entradaMinProprio}% na promissória` : '')
      : modo === 'proprio' ? `Entrada mínima de ${cfg.entradaMinProprio}% na promissória` : '';

    let erro = '';
    if (!valor) erro = '';
    else if (entrada >= valor) erro = 'A entrada precisa ser menor que o valor do veículo.';
    else if (modo === 'proprio' && entrada < minEnt) erro = `Na promissória a entrada mínima é ${brl(minEnt)} (${cfg.entradaMinProprio}%).`;
    $('erro').textContent = erro;

    const ok = valor > 0 && !erro;
    const saldo = ok ? valor - entrada : 0;
    const head = $('t-head'), body = $('t-body');

    if (modo === 'banco') {
      const p = Fin.parcela(saldo, taxa, prazo);
      mostrar(p, prazo, saldo, entrada, entrada + p * prazo, ok);
      head.innerHTML = '<tr><th>Prazo</th><th>Parcela</th><th>Total pago</th></tr>';
      body.innerHTML = ok ? [12, 24, 36, 48, 60].map(n => {
        const pn = Fin.parcela(saldo, taxa, n);
        return `<tr data-n="${n}" class="${n === prazo ? 'sel' : ''}"><td>${n}x</td><td>${brl(pn)}</td><td>${brl(entrada + pn * n)}</td></tr>`;
      }).join('') : '<tr><td colspan="3">Informe o valor do veículo.</td></tr>';
      ultimo = ok && { modo, valor, entrada, prazo, taxa, parcela: p };
    } else {
      const r = Fin.promissorias(saldo, 0, taxa, prazo);
      mostrar(r.parcela, prazo, saldo, entrada, entrada + r.parcela * prazo, ok);
      head.innerHTML = '<tr><th>Nota</th><th>Vencimento</th><th>Valor</th></tr>';
      body.innerHTML = ok ? r.notas.map(n =>
        `<tr><td>${n.numero}/${prazo}</td><td>${n.vencimento.toLocaleDateString('pt-BR')}</td><td>${brl(n.valor)}</td></tr>`).join('')
        : '<tr><td colspan="3">Informe o valor do veículo e a entrada.</td></tr>';
      ultimo = ok && { modo, valor, entrada, prazo, taxa, parcela: r.parcela };
    }
    $('aviso').textContent = modo === 'banco'
      ? 'Simulação pela Tabela Price, sem IOF, seguro e tarifas de cadastro. Valores finais dependem da aprovação do banco.'
      : 'Financiamento próprio Infinity Car: entrada no ato e notas promissórias mensais. Condições finais sujeitas à análise da loja.';
    atualizarEnvio();
  }

  function mostrar(parcela, n, saldo, entrada, total, ok) {
    $('r-parcela').textContent = ok ? brl(parcela) : 'R$ 0';
    $('r-x').textContent = ok ? `em ${n}x` : '';
    $('r-fin').textContent = ok ? brl(saldo) : '—';
    $('r-ent').textContent = ok ? brl(entrada) : '—';
    $('r-total').textContent = ok ? brl(total) : '—';
  }

  function texto(nome) {
    const s = ultimo, v = $('veiculo').value.trim();
    if (!s) return `Olá ${nome}! Quero simular um financiamento${v ? ' do ' + v : ''}.`;
    return `Olá ${nome}! Fiz uma simulação no site da Infinity Car:\n` +
      (v ? `Veículo: ${v}\n` : '') +
      `Modalidade: ${s.modo === 'banco' ? 'Financiamento bancário' : 'Financiamento próprio (promissória)'}\n` +
      `Valor: ${brl(s.valor)} | Entrada: ${brl(s.entrada)}\n` +
      `${s.prazo}x de ${brl(s.parcela)} (taxa ${s.taxa.toLocaleString('pt-BR')}% a.m.)\nPodemos conversar?`;
  }
  function atualizarEnvio() {
    $('enviar-julio').href = zapLink('5544998401644', texto('Júlio'));
    $('enviar-luciana').href = zapLink('5544991804033', texto('Luciana'));
    $('salvar').disabled = !ultimo;
  }

  // simulações salvas ficam só no aparelho do cliente
  const CHAVE = 'ic_simulacoes';
  const lerSalvas = () => { try { return JSON.parse(localStorage.getItem(CHAVE)) || []; } catch { return []; } };
  function listarSalvas() {
    const l = lerSalvas();
    $('salvas').hidden = !l.length;
    $('lista-salvas').innerHTML = l.map((s, i) => `<li><span><strong>${esc(s.veiculo || 'Veículo')}</strong> · ${s.modo === 'banco' ? 'Banco' : 'Promissória'} · ${s.prazo}x de ${brl(s.parcela)}</span>
      <span><button data-carregar="${i}">abrir</button> <button data-apagar="${i}">excluir</button></span></li>`).join('');
  }
  $('salvar').addEventListener('click', () => {
    if (!ultimo) return;
    const l = lerSalvas(); l.unshift({ ...ultimo, veiculo: $('veiculo').value.trim(), em: Date.now() });
    localStorage.setItem(CHAVE, JSON.stringify(l.slice(0, 10)));
    listarSalvas();
  });
  $('lista-salvas').addEventListener('click', e => {
    const l = lerSalvas();
    if (e.target.dataset.apagar) { l.splice(+e.target.dataset.apagar, 1); localStorage.setItem(CHAVE, JSON.stringify(l)); listarSalvas(); }
    if (e.target.dataset.carregar) {
      const s = l[+e.target.dataset.carregar];
      modo = s.modo; document.querySelectorAll('[data-modo]').forEach(b => b.setAttribute('aria-selected', b.dataset.modo === modo));
      $('veiculo').value = s.veiculo; $('valor').value = s.valor.toLocaleString('pt-BR'); $('entrada').value = s.entrada.toLocaleString('pt-BR');
      taxaPorModo[modo] = s.taxa; ajustarModo(); $('prazo').value = s.prazo; calcular();
      window.scrollTo({ top: 0 });
    }
  });

  document.querySelectorAll('[data-modo]').forEach(b => b.addEventListener('click', () => {
    modo = b.dataset.modo;
    document.querySelectorAll('[data-modo]').forEach(x => x.setAttribute('aria-selected', x === b));
    ajustarModo();
  }));
  ['valor', 'entrada'].forEach(id => $(id).addEventListener('input', e => { formatar(e.target); calcular(); }));
  ['prazo', 'taxa', 'veiculo'].forEach(id => $(id).addEventListener('input', calcular));
  $('t-body').addEventListener('click', e => { const tr = e.target.closest('tr[data-n]'); if (tr) { $('prazo').value = tr.dataset.n; calcular(); } });
  $('form').addEventListener('submit', e => e.preventDefault());

  ajustarModo();
  listarSalvas();
})();
