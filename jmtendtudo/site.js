const zap = texto => "https://wa.me/5544999898711?text=" + encodeURIComponent(texto);
const perguntar = p => zap(`Oi! Vi no site e quero saber o preço: ${p.nome}. Tem disponível em qual loja?`);
const foto = ([arquivo, alt], extra = "") => `<img src="img/${arquivo}.webp" alt="${alt}" ${extra}>`;
const todos = PRATELEIRAS.flatMap(s => s.produtos);

document.querySelector("#prateleiras").innerHTML = PRATELEIRAS.map(s => `
  <section class="prateleira" id="${s.id}" aria-labelledby="t-${s.id}">
    <h3 id="t-${s.id}">${s.nome}</h3>
    <ul>${s.produtos.map(p => `
      <li class="${p.largo ? "largo" : ""}">
        <button class="foto" type="button" data-n="${todos.indexOf(p)}" aria-label="Ampliar fotos: ${p.nome}">${foto(p.fotos[0], 'loading="lazy"')}</button>
        <h4>${p.nome}</h4>
        <p>${p.texto}</p>
        <div class="borda"><a class="etiqueta" href="${perguntar(p)}" target="_blank" rel="noopener" aria-label="Consultar preço no WhatsApp: ${p.nome}">Consultar preço</a></div>
      </li>`).join("")}</ul>
  </section>`).join("");

const janela = document.querySelector("#detalhe");
document.querySelector("#prateleiras").addEventListener("click", e => {
  const botao = e.target.closest(".foto");
  if (!botao) return;
  const p = todos[botao.dataset.n];
  janela.querySelector(".fotos").innerHTML = p.fotos.map(f => foto(f)).join("");
  janela.querySelector("h2").textContent = p.nome;
  janela.querySelector("p").textContent = p.texto;
  janela.querySelector(".etiqueta").href = perguntar(p);
  janela.showModal();
  janela.querySelector(".fotos").scrollLeft = 0;
});
janela.addEventListener("click", e => { if (e.target === janela) janela.close(); });
