// Catálogo da vitrine. Para incluir um produto: salve a foto quadrada em img/ e copie uma linha.
// c = categoria (precisa existir em CATEGORIAS), n = nome, d = detalhe, f = arquivo da foto
const CATEGORIAS = {
  casa: "Casa e cozinha",
  perfumaria: "Perfumaria e beleza",
  flores: "Flores e decoração",
  bolsas: "Bolsas e malas",
  bones: "Bonés e calçados",
  natal: "Natal",
};

const PRODUTOS = [
  { c: "casa", n: "Panela de pressão Panelux", d: "Classic, 4,5 litros", f: "panela.webp" },
  { c: "casa", n: "Travessas Marinex Opaline", d: "Vidro temperado, 3 peças", f: "refratarios.webp" },
  { c: "casa", n: "Jogo de talheres Home", d: "17 peças", f: "talheres.webp" },
  { c: "casa", n: "Conjunto de banheiro Lyor", d: "Porta-sabonete líquido e saboneteira", f: "banheiro.webp" },
  { c: "casa", n: "Taças com lavanda", d: "Vidro decorado", f: "coposlavanda.webp" },
  { c: "casa", n: "Taças e copos de vidro", d: "Vários modelos", f: "tacas.webp" },
  { c: "casa", n: "Potes e garrafas de vidro", d: "Vários tamanhos", f: "potes.webp" },
  { c: "casa", n: "Bomboniere de vidro", d: "Com tampa trabalhada", f: "bomboniere.webp" },
  { c: "casa", n: "Garrafas para água", d: "Vários tamanhos", f: "garrafas.webp" },
  { c: "casa", n: "Panos de microfibra", d: "Super soft e multiuso", f: "panos.webp" },
  { c: "casa", n: "Rodos, vassouras e limpeza", d: "Tudo para a faxina", f: "limpeza.webp" },

  { c: "perfumaria", n: "Perfumes Lattafa Asad", d: "Bourbon e Elixir", f: "asad.webp" },
  { c: "perfumaria", n: "Perfumes Lattafa Yara", d: "Mais de uma versão", f: "yara.webp" },
  { c: "perfumaria", n: "Perfumes masculinos", d: "Vários modelos", f: "perfumes.webp" },
  { c: "perfumaria", n: "Natura Kaiak", d: "Clássico, Urbe e Oceano", f: "kaiak.webp" },
  { c: "perfumaria", n: "Sabonetes Natura Tododia", d: "Caixa com 5 unidades", f: "tododia.webp" },
  { c: "perfumaria", n: "Body splash", d: "Brand Collection", f: "splash.webp" },
  { c: "perfumaria", n: "Linha capilar Silicon Mix", d: "Máscaras e shampoos", f: "capilar.webp" },
  { c: "perfumaria", n: "Cuidados com o corpo", d: "Avon Care e Natura Chronos", f: "corporal.webp" },

  { c: "flores", n: "Vaso de rosas", d: "Flor artificial, tamanho GG", f: "rosas.webp" },
  { c: "flores", n: "Vaso de flores", d: "Flor artificial, tamanho G", f: "gerberas.webp" },
  { c: "flores", n: "Arranjos e aromatizadores", d: "Para sala, quarto e lavabo", f: "vasos.webp" },

  { c: "bolsas", n: "Malas de viagem rosé", d: "Tamanhos P, M e G", f: "malasg.webp" },
  { c: "bolsas", n: "Malas de viagem pretas", d: "Tamanhos P, M e G", f: "malasp.webp" },
  { c: "bolsas", n: "Mala de bordo vermelha", d: "Tamanho P", f: "malav.webp" },
  { c: "bolsas", n: "Bolsas femininas", d: "Vários modelos e cores", f: "bolsas.webp" },

  { c: "bones", n: "Bonés adulto", d: "Vários modelos", f: "bones.webp" },
  { c: "bones", n: "Bonés infantis", d: "Bichinhos, astronauta e brilho", f: "bonesinf.webp" },
  { c: "bones", n: "Sandálias e chinelos", d: "Com pedraria e pingentes", f: "chinelos.webp" },
  { c: "bones", n: "Babuches infantis", d: "Vários personagens", f: "clogs.webp" },

  { c: "natal", n: "Árvore de Natal com luzes", d: "Consulte os tamanhos", f: "arvore.webp" },
  { c: "natal", n: "Guirlanda decorada", d: "Laços e flores", f: "guirlanda.webp" },
  { c: "natal", n: "Lanterna natalina", d: "Casinha com luz e glitter", f: "lanterna.webp" },
  { c: "natal", n: "Festões metalizados", d: "Várias cores", f: "festao.webp" },
];
