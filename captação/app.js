const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pct = (a, b) => (b ? Math.round((a / b) * 100) : 0);
let dados = [], filtro = 'todos';
// sem servidor (GitHub Pages): base em dados.json, sem botões de prospecção, formulário vai para o WhatsApp
let estatico = false, base = null;
const sem = s => (s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

const TIPO = {
  proprio: { nome: 'Com site', cor: 'var(--s-proprio)' },
  rede: { nome: 'Só rede social', cor: 'var(--s-rede)' },
  nenhum: { nome: 'Sem site', cor: 'var(--s-nenhum)' },
};

// tooltip compartilhado: qualquer elemento com data-tip
const tip = $('#tip');
document.addEventListener('pointermove', e => {
  const alvo = e.target.closest('[data-tip]');
  if (!alvo) return (tip.hidden = true);
  tip.innerHTML = alvo.dataset.tip;
  tip.hidden = false;
  tip.style.left = Math.min(e.clientX + 14, innerWidth - tip.offsetWidth - 8) + 'px';
  tip.style.top = e.clientY + 14 + 'px';
});

fetch('/api/config').then(r => r.json()).then(c => {
  $('#fonte').textContent = c.googleAtivo
    ? 'Busca ao vivo no Google ativa.'
    : 'Modo demonstração: buscando na base já levantada (Maringá e Apucarana).';
}).catch(() => {
  estatico = true;
  $('#fonte').textContent = 'Base levantada em Maringá e Apucarana.';
});

async function buscar(categoria, cidade) {
  if (!estatico) {
    const r = await fetch('/api/busca?' + new URLSearchParams({ categoria, cidade }));
    const j = await r.json();
    if (!r.ok) throw new Error(j.erro);
    return j;
  }
  base ??= await fetch('dados.json').then(r => r.json());
  const c = sem(categoria), ci = sem(cidade);
  const resultados = base.filter(n => (!c || sem(n.categoria).includes(c) || sem(n.nome).includes(c)) && (!ci || sem(n.cidade).includes(ci)));
  return { fonte: 'base levantada', resultados };
}

$('#busca').addEventListener('submit', async e => {
  e.preventDefault();
  const f = new FormData(e.target);
  $('#fonte').textContent = 'Buscando…';
  try {
    const j = await buscar(f.get('categoria').trim(), f.get('cidade').trim());
    dados = j.resultados;
    $('#fonte').textContent = `${dados.length} negócios encontrados · fonte: ${j.fonte}`;
    render();
    $('#painel').hidden = false;
    $('#painel').scrollIntoView({ behavior: 'smooth' });
  } catch (err) {
    $('#fonte').textContent = 'Não foi possível buscar: ' + err.message;
  }
});

document.querySelectorAll('.chip').forEach(b => b.addEventListener('click', () => {
  document.querySelectorAll('.chip').forEach(x => x.classList.toggle('ativo', x === b));
  filtro = b.dataset.f;
  renderLista();
}));

function render() {
  const n = dados.length;
  const semSite = dados.filter(d => d.siteTipo === 'nenhum').length;
  const rede = dados.filter(d => d.siteTipo === 'rede').length;
  const desat = dados.filter(d => d.perfil === 'desatualizado').length;
  const notas = dados.filter(d => d.nota);
  const media = notas.length ? (notas.reduce((s, d) => s + d.nota, 0) / notas.length).toFixed(1).replace('.', ',') : '–';
  $('#kpis').innerHTML = [
    [n, 'negócios encontrados'],
    [pct(semSite + rede, n) + '%', 'sem site próprio'],
    [pct(desat, n) + '%', 'com perfil desatualizado'],
    [media, 'nota média no Google'],
  ].map(([v, t]) => `<div class="kpi"><b>${v}</b><span>${t}</span></div>`).join('');

  // presença digital: barra segmentada + legenda com valores (identidade nunca só pela cor)
  const cont = Object.keys(TIPO).map(k => ({ k, v: dados.filter(d => d.siteTipo === k).length }));
  $('#g-presenca').innerHTML =
    `<div class="seg" role="img" aria-label="${cont.map(c => `${TIPO[c.k].nome}: ${c.v}`).join(', ')}">` +
    cont.filter(c => c.v).map(c => `<div style="flex:${c.v};background:${TIPO[c.k].cor}" data-tip="<b>${TIPO[c.k].nome}</b><br>${c.v} negócios · ${pct(c.v, n)}%"></div>`).join('') +
    '</div><div class="legenda">' +
    cont.map(c => `<div><i style="background:${TIPO[c.k].cor}"></i><b>${TIPO[c.k].nome}</b> <span>${c.v} · ${pct(c.v, n)}%</span></div>`).join('') + '</div>';

  // distribuição de score em faixas
  const faixas = [[0, 39], [40, 59], [60, 69], [70, 84], [85, 100]].map(([a, b]) => ({ rot: `${a}–${b}`, v: dados.filter(d => d.score >= a && d.score <= b).length }));
  const max = Math.max(1, ...faixas.map(f => f.v));
  $('#g-score').innerHTML =
    `<div class="colunas" role="img" aria-label="${faixas.map(f => `${f.rot}: ${f.v}`).join(', ')}">` +
    faixas.map(f => `<div class="col" data-tip="<b>Nota ${f.rot}</b><br>${f.v} negócios"><span class="v">${f.v}</span><div class="b" style="height:${(f.v / max) * 100}%"></div></div>`).join('') +
    '</div><div class="eixo">' + faixas.map(f => `<span>${f.rot}</span>`).join('') + '</div>';

  // problemas mais comuns
  const freq = {};
  dados.forEach(d => d.problemas.forEach(p => { const k = p.replace(/há \d+ ano\(s\)/, 'há 1+ ano'); freq[k] = (freq[k] || 0) + 1; }));
  const top = Object.entries(freq).sort((a, b) => b[1] - a[1]).slice(0, 8);
  $('#g-problemas').innerHTML = top.length ? top.map(([p, v]) =>
    `<div class="hbar" data-tip="<b>${esc(p)}</b><br>${v} de ${n} negócios"><span>${esc(p)}</span><div class="trilho"><div class="b" style="width:${pct(v, n)}%"></div></div><span class="pct">${pct(v, n)}%</span></div>`).join('')
    : '<p class="nota">Nenhum problema encontrado.</p>';

  renderLista();
}

function statusDe(s) {
  if (s < 40) return { cor: 'var(--critico)', txt: '✕ Crítico' };
  if (s < 70) return { cor: 'var(--alerta)', txt: '! Desatualizado' };
  return { cor: 'var(--bom)', txt: '✓ Em dia' };
}

function whatsDoNegocio(tel) {
  const d = (tel || '').replace(/\D/g, '');
  return d.length === 11 && d[2] === '9' ? '55' + d : ''; // só celular tem WhatsApp provável
}

function abordagem(d) {
  const falta = d.problemas.slice(0, 3).map(p => p.toLowerCase()).join(', ');
  return `Olá! Vi o perfil do ${d.nome} no Google e notei: ${falta}. Isso faz clientes escolherem o concorrente. Sou da Infinity 360, aqui da região, e posso te mostrar em 10 minutos como resolver. Posso te mandar um diagnóstico gratuito?`;
}

function renderLista() {
  const lista = dados.filter(d => filtro === 'todos' || d.siteTipo === filtro || d.perfil === filtro);
  if (!lista.length) return ($('#lista').innerHTML = '<p class="vazio">Nenhum negócio neste filtro.</p>');
  $('#lista').innerHTML = lista.map((d, i) => {
    const st = statusDe(d.score);
    const w = whatsDoNegocio(d.telefone);
    return `<article class="item">
      <div class="anel" style="--p:${d.score};--c:${st.cor}" aria-label="Nota do perfil ${d.score} de 100"><span>${d.score}</span></div>
      <div>
        <h3>${esc(d.nome)}</h3>
        <div class="meta"><span class="status" style="color:${st.cor}">${st.txt}</span> · ${esc(d.categoria)} · ${esc(d.endereco)}</div>
        <div class="meta">${d.telefone ? esc(d.telefone) + ' · ' : ''}${d.nota ? '★ ' + String(d.nota).replace('.', ',') + ' (' + d.avaliacoes + ')' : 'sem avaliações'} · <b>${TIPO[d.siteTipo].nome}</b>${d.site ? ' (' + esc(d.site) + ')' : ''}</div>
        <div class="tags">${d.problemas.map(p => `<span class="tag${/site|reivindicado/.test(p) ? ' forte' : ''}">${esc(p)}</span>`).join('')}</div>
      </div>
      <div class="acoes">
        ${d.mapsUrl ? `<a class="btn btn-linha" href="${esc(d.mapsUrl)}" target="_blank" rel="noopener">Ver no Maps</a>` : ''}
        ${estatico ? '' : `${w ? `<a class="btn btn-linha" href="https://wa.me/${w}?text=${encodeURIComponent(abordagem(d))}" target="_blank" rel="noopener">WhatsApp</a>` : ''}
        <button class="btn btn-linha" data-copiar="${dados.indexOf(d)}">Copiar abordagem</button>`}
      </div>
    </article>`;
  }).join('');
}

$('#lista').addEventListener('click', async e => {
  const b = e.target.closest('[data-copiar]');
  if (!b) return;
  await navigator.clipboard.writeText(abordagem(dados[b.dataset.copiar]));
  b.textContent = 'Copiado!';
  setTimeout(() => (b.textContent = 'Copiar abordagem'), 1500);
});

$('#exportar').addEventListener('click', () => {
  const col = ['score', 'perfil', 'nome', 'categoria', 'cidade', 'telefone', 'endereco', 'nota', 'avaliacoes', 'siteTipo', 'site', 'problemas', 'mapsUrl'];
  const linhas = dados.map(d => col.map(c => `"${String(Array.isArray(d[c]) ? d[c].join(', ') : d[c] ?? '').replace(/"/g, '""')}"`).join(';'));
  const blob = new Blob(['﻿' + col.join(';') + '\n' + linhas.join('\n')], { type: 'text/csv;charset=utf-8' });
  const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: 'radar-local.csv' });
  a.click();
});

$('#contato').addEventListener('submit', async e => {
  e.preventDefault();
  const dadosForm = Object.fromEntries(new FormData(e.target));
  const msg = $('#contato-msg');
  if (estatico) {
    if (!dadosForm.nome.trim() || dadosForm.whatsapp.replace(/\D/g, '').length < 10) return (msg.textContent = 'Informe nome e WhatsApp com DDD.');
    const texto = `Olá, Infinity 360! Quero meu diagnóstico grátis.\nNome: ${dadosForm.nome}\nNegócio: ${dadosForm.empresa}\nWhatsApp: ${dadosForm.whatsapp}\nCidade: ${dadosForm.cidade}`;
    open('https://wa.me/5544999750719?text=' + encodeURIComponent(texto), '_blank', 'noopener');
    return (msg.textContent = 'Abrimos o WhatsApp com seus dados. É só enviar!');
  }
  try {
    const r = await fetch('/api/contato', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(dadosForm) });
    const j = await r.json();
    if (!r.ok) throw new Error(j.erro);
    msg.textContent = 'Recebido! Vamos te chamar no WhatsApp.';
    e.target.reset();
  } catch (err) {
    msg.textContent = err.message;
  }
});
