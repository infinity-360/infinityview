const real = v => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

// Limite por produto: soma das duas lojas; quantidade não informada não limita.
const limite = p => p.estoque.includes(null) ? Infinity : p.estoque[0] + p.estoque[1];

function textoEstoque(q) {
  if (q === null) return ["", "Consulte"];
  return q > 0 ? ["tem", q === 1 ? "1 unidade" : `${q} unidades`] : ["zero", "Esgotado"];
}

function textoPreco(p) {
  if (p.preco === null) return "Preço no WhatsApp";
  return (p.aPartir ? "<small>a partir de</small> " : "") + real(p.preco);
}

// Descarta itens salvos que saíram do catálogo ou passaram do estoque atual.
function limpar(sacola, produtos) {
  const ok = {};
  for (const p of produtos) {
    const q = Math.min(Math.floor(Number(sacola?.[p.id])) || 0, limite(p));
    if (q > 0) ok[p.id] = q;
  }
  return ok;
}

function mensagem(sacola, produtos, loja) {
  const linhas = produtos.filter(p => sacola[p.id]).map(p => {
    const preco = p.preco === null ? "" : ` (${p.aPartir ? "a partir de " : ""}${real(p.preco)})`;
    return `- ${sacola[p.id]}x ${p.nome}${preco}`;
  });
  return `Oi! Montei este pedido no site:\n${linhas.join("\n")}\n\nTem disponível na ${loja}?`;
}

if (typeof module !== "undefined") module.exports = { limite, textoEstoque, limpar, mensagem };

if (typeof document !== "undefined") {
  const $ = s => document.querySelector(s);
  const grade = $("#grade"), filtros = $("#filtros"), dialogo = $("#sacola"), itens = $("#itens"), enviar = $("#enviar");
  let sacola = {};
  try { sacola = limpar(JSON.parse(localStorage.getItem("hrs-sacola")), PRODUTOS); } catch {}

  const foto = (p, alt) => `<img class="${p.recorte ? "recorte" : ""}" src="img/${p.foto}.webp" alt="${alt}" loading="lazy">`;

  function mostrarGrade() {
    const cat = location.hash.slice(1) in CATEGORIAS ? location.hash.slice(1) : "";
    for (const b of filtros.children) b.setAttribute("aria-pressed", b.value === cat);
    grade.innerHTML = PRODUTOS.filter(p => !cat || p.categoria === cat).map(p => `
      <li class="produto">
        ${foto(p, p.nome)}
        <h3>${p.nome}</h3>
        <p class="specs">${p.specs}</p>
        <p class="preco">${textoPreco(p)}</p>
        <dl class="estoque">${LOJAS.map((l, i) => {
          const [classe, texto] = textoEstoque(p.estoque[i]);
          return `<div><dt>Estoque na ${l.nome}</dt><dd class="${classe}">${texto}</dd></div>`;
        }).join("")}</dl>
        <button class="botao" type="button" data-id="${p.id}" ${limite(p) ? "" : "disabled"}>${limite(p) ? "Colocar na sacola" : "Esgotado"}</button>
      </li>`).join("");
  }

  function mostrarSacola() {
    const lista = PRODUTOS.filter(p => sacola[p.id]);
    $("#total").textContent = lista.reduce((n, p) => n + sacola[p.id], 0);
    $("#vazia").hidden = lista.length > 0;
    $("#pedido").hidden = !lista.length;
    itens.innerHTML = lista.map(p => `
      <li>${foto(p, "")}
        <div><strong>${p.nome}</strong><br>${textoPreco(p)}</div>
        <div class="qtd">
          <button type="button" data-id="${p.id}" data-soma="-1" aria-label="Tirar um ${p.nome}">−</button>
          <span>${sacola[p.id]}</span>
          <button type="button" data-id="${p.id}" data-soma="1" aria-label="Mais um ${p.nome}" ${sacola[p.id] >= limite(p) ? "disabled" : ""}>+</button>
        </div>
      </li>`).join("");
    const loja = LOJAS[$("input[name=loja]:checked").value];
    enviar.href = `https://wa.me/${loja.whats}?text=${encodeURIComponent(mensagem(sacola, PRODUTOS, loja.nome))}`;
  }

  function somar(id, n) {
    sacola = limpar({ ...sacola, [id]: (sacola[id] || 0) + n }, PRODUTOS);
    try { localStorage.setItem("hrs-sacola", JSON.stringify(sacola)); } catch {}
    mostrarSacola();
  }

  filtros.innerHTML = [["", "Todas"], ...Object.entries(CATEGORIAS)].map(([v, t]) => `<button type="button" value="${v}">${t}</button>`).join("");
  filtros.onclick = e => {
    if (!e.target.matches("button")) return;
    history.replaceState(null, "", e.target.value ? "#" + e.target.value : location.pathname);
    mostrarGrade();
  };
  addEventListener("hashchange", mostrarGrade);

  $("#opcoes").innerHTML = LOJAS.map((l, i) => `<label><input type="radio" name="loja" value="${i}" ${i ? "" : "checked"}><span><strong>${l.nome}</strong>, ${l.endereco}</span></label>`).join("");
  $("#opcoes").onchange = mostrarSacola;

  grade.onclick = e => {
    const id = e.target.dataset.id;
    if (!id) return;
    somar(id, 1);
    dialogo.showModal();
  };
  itens.onclick = e => {
    const { id, soma } = e.target.dataset;
    if (!id) return;
    somar(id, Number(soma));
    (itens.querySelector(`[data-id="${id}"][data-soma="${soma}"]:enabled`) || $("#fechar")).focus();
  };
  $("#abrir").onclick = () => dialogo.showModal();
  $("#fechar").onclick = () => dialogo.close();
  dialogo.onclick = e => { if (e.target === dialogo) dialogo.close(); };

  mostrarGrade();
  mostrarSacola();
}
