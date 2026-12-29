/*
  VITRINE DA JM TEND TUDO: é o único arquivo que muda no dia a dia.
  Para incluir um produto, copie um bloco { ... }, e coloque as fotos na pasta img/.
  fotos: nome do arquivo sem .webp + descrição da imagem. A primeira é a que aparece na prateleira.
  largo: true faz o produto ocupar dois espaços.
*/
const PRATELEIRAS = [
  { id: "mesa", nome: "Mesa posta", produtos: [
    { nome: "Fruteira de vidro", texto: "Centro de mesa em vidro trabalhado, no formato de folhas. Vem em mais de uma cor.",
      fotos: [["fruteira-1", "Fruteira de vidro verde em formato de folhas"], ["fruteira-2", "A mesma fruteira com frutas"], ["fruteira-3", "Fruteira verde vista de cima na loja"]] },
    { nome: "Prato Nadir Opaline Pétalas", texto: "Prato branco com borda ondulada, nas versões raso e fundo.",
      fotos: [["prato-1", "Prato branco Nadir sobre sousplat de fibra"]] },
    { nome: "Jogo de xícaras com pires", texto: "Seis xícaras com pires, em vidro trabalhado com detalhes dourados.",
      fotos: [["xicaras-1", "Xícaras de vidro com borda dourada e pires"]] },
  ] },
  { id: "bebidas", nome: "Café, chá e suco", produtos: [
    { nome: "Bule de cerâmica 400 ml", texto: "Acabamento fosco em duas cores. Tem azul com creme e rosa com creme.",
      fotos: [["bule-1", "Bule de cerâmica azul e creme"], ["bule-2", "Bule de cerâmica rosa e creme"]] },
    { nome: "Garrafa térmica Prisma 1 L", texto: "Formato geométrico, acabamento fosco e cabo com detalhe amadeirado. O bico não respinga.",
      fotos: [["garrafa-1", "Garrafa térmica verde ao lado de uma xícara de café"], ["garrafa-2", "Garrafa térmica preta na loja"]] },
    { nome: "Jarra Azure 1,6 L", texto: "Vidro borossilicato canelado, que aguenta variação de temperatura, com tampa em inox.",
      fotos: [["jarra-1", "Jarra de vidro canelado com água e limão"]] },
  ] },
  { id: "cozinha", nome: "Cozinha", produtos: [
    { nome: "Kit de frigideiras Lehaví", texto: "Duas frigideiras com revestimento nanocerâmico antiaderente e cabo amadeirado, mais espátula de silicone.", largo: true,
      fotos: [["frigideira-1", "Duas frigideiras verdes e espátula sobre a bancada"], ["frigideira-2", "Frente e fundo das frigideiras do kit"]] },
    { nome: "Escorredor dobrável Stolf", texto: "Escorredor de louça em madeira teca. Dobra para guardar.",
      fotos: [["escorredor-1", "Escorredor de madeira com pratos ao lado da pia"]] },
  ] },
  { id: "casa", nome: "Casa e lavanderia", produtos: [
    { nome: "Umidificador de ar Ventisol", texto: "Para os dias quentes e secos. Silencioso e econômico.",
      fotos: [["umidificador-1", "Umidificador branco soltando vapor na sala"]] },
    { nome: "Varal de chão Secalux", texto: "Resistente à umidade, para área interna ou externa coberta. Aberto: 1,23 m x 56 cm, com 87 cm de altura. Branco ou preto.",
      fotos: [["varal-1", "Varal de chão com toalhas na lavanderia"], ["varal-2", "Medidas do varal: 1,23 m por 56 cm, 87 cm de altura"]] },
    { nome: "Cesto dobrável 40 x 70 cm", texto: "Tela que deixa a roupa respirar e alças reforçadas. Serve também para brinquedos.",
      fotos: [["cesto-1", "Cesto preto de tela com roupas"]] },
  ] },
];
