// Cardápio Iba Burger — edite aqui preços, itens e links. Fonte: ibaburger.com.br (bebidas/sobremesa: instadelivery.com.br/ibaburger)
const WHATSAPP = '5544991170432';
// shortcut: link de busca do iFood, troque pelo link direto da loja (ifood.com.br/delivery/maringa-pr/...) quando tiver
const IFOOD_URL = 'https://www.ifood.com.br/busca?q=iba%20burger%20maring%C3%A1';
const PEDIDO_MINIMO = 35;

const IMG = f => `https://files.menudino.com/merchants/8f876a3e-5a21-4a53-afed-191bc13219ac/items/images/large/${f}.webp`;
const ID = f => `https://instadelivery-public.nyc3.cdn.digitaloceanspaces.com/itens/${f}.jpeg`;
const brl = v => v.toLocaleString('pt-BR', {style: 'currency', currency: 'BRL'});

const MENU = [
  {id: 'promocoes', nome: 'Promoções', icone: '🔥', items: [
    {n: 'CHICKEN SUPREME BURGER', d: 'Empanado de peito de frango, tomate, picles de pepino e alface americana crocante. Finalizado com nossa maionese caseira exclusiva, em pão branco com gergelim selado na manteiga.', p: 23.90, de: 32, img: IMG('261aa88f-76e4-4cc7-85d9-0e5470f15465_20250805185542')},
  ]},
  {id: 'burgers', nome: 'Burgers', icone: '🍔', items: [
    {n: 'BURGER INCONFUNDÍVEL', d: 'Burger de 150g, queijo prato derretido, cebola caramelizada, bacon crocante e rúcula fresquinha. Regado com nosso molho especial Iba, em pão australiano selado na manteiga.', p: 36, tag: 'Mais pedido', img: IMG('1ec9f356-cc77-4422-a115-3b49b14f6093_20250805185536')},
    {n: 'BURGER IMPROVÁVEL', d: 'Hambúrguer de 150g, queijo muçarela empanado, chutney de abacaxi e fatias crocantes de bacon. Finalizado com o molho especial Iba, em pão brioche selado na manteiga.', p: 49, img: IMG('898543c0-50e8-40db-b176-119946251722_20250805185535')},
    {n: 'BURGER BRAVO', d: 'Hambúrguer de 150g, queijo prato derretido, chimichurri argentino, pimenta jalapeño e bacon crocante. Molho especial Iba, em pão de malte selado na manteiga.', p: 36, tag: 'Picante', img: IMG('cdcc25b9-2af9-4d82-a009-905b5a99af28_20250805185534')},
    {n: 'BURGER BARBARO', d: 'Hambúrguer de 150g, queijo prato derretido, pulled pork e anéis de cebola. Molho especial Iba, em pão brioche selado na manteiga.', p: 44, img: IMG('9b603b5e-1e35-4c86-9edf-194fbfe2e7ec_20250805185533')},
    {n: 'BURGER BENDITO', d: 'Hambúrguer de 150g, queijo provolone derretido, ovo, bacon crocante e rúcula. Molho especial Iba, em pão de malte selado na manteiga.', p: 38, img: IMG('80d96274-7317-4ac3-9e0e-73085500f1e2_20250805185534')},
    {n: 'BURGER APETITOSO', d: 'Cheese salada. Hambúrguer de 150g, queijo prato, tomate, cebola, picles de pepino e alface americana. Maionese caseira exclusiva, em pão com gergelim selado na manteiga.', p: 33, img: IMG('8a9cf44b-64a0-4ba6-bff6-545156fecc11_20250805185531')},
    {n: 'BURGER AUTÊNTICO', d: 'Cheese bacon. Hambúrguer de 150g, queijo prato derretido e fatias de bacon crocantes. Molho especial Iba, em pão brioche selado na manteiga.', p: 30, img: IMG('6f1e6fd6-b6c3-42c3-96cb-97a1e48ef82e_20250805185532')},
    {n: 'BURGER AUTÊNTICO CHEDDAR', d: 'Cheese bacon com molho cheddar cremoso e bacon crocante. Molho especial Iba, em pão brioche selado na manteiga.', p: 36, img: IMG('e4804cc3-4669-4964-8a04-a6f7f5a31849_20251008011107')},
    {n: 'BURGER ATEMPORAL', d: 'Cheese burger. Hambúrguer de 150g, queijo prato derretido e molho especial Iba, em pão brioche selado na manteiga.', p: 28, img: IMG('f6ade63e-9f94-4ab4-b156-ef4c7305dcf8_20250805185532')},
    {n: 'BURGER APETITOSO – ZERO LACTOSE', d: 'Cheese salada com queijo prato zero lactose, tomate, cebola, picles e alface americana. Maionese caseira, em pão branco com gergelim.', p: 37, tag: 'Zero lactose', img: IMG('9e044676-3844-4fac-ac28-1caea5f9a949_20250805185531')},
    {n: 'BURGER APETITOSO – ZERO LACTOSE E SEM GLÚTEN', d: 'Cheese salada com queijo prato zero lactose, tomate, cebola, picles e alface americana. Maionese caseira, em pão sem glúten.', p: 49, tag: 'Sem glúten', img: IMG('9e044676-3844-4fac-ac28-1caea5f9a949_20250805185531')},
  ]},
  {id: 'sandubas', nome: 'Sandubas', icone: '🥪', items: [
    {n: 'CHICKEN SUPREME BURGER', d: 'Empanado de peito de frango, tomate, picles de pepino e alface americana crocante. Maionese caseira exclusiva, em pão branco com gergelim selado na manteiga.', p: 23.90, de: 32, img: IMG('261aa88f-76e4-4cc7-85d9-0e5470f15465_20250805185542')},
  ]},
  {id: 'combos', nome: 'Combos', icone: '🍟', items: [
    {n: 'COMBO FAMÍLIA 01', d: '3 Autêntico (cheese bacon) ou Apetitoso (cheese salada) + 3 batatas fritas.', p: 118, img: IMG('63c2cdaa-ff8a-4765-9e2a-71f650a73802_20250603004122')},
    {n: 'COMBO FAMÍLIA 02', d: '4 Autêntico (cheese bacon) ou Apetitoso (cheese salada) + 4 batatas fritas.', p: 155, img: IMG('69808e1f-4c4a-4f88-b5a5-90bc54d0c9f3_20250603004122')},
    {n: 'COMBO SABOROSOS', d: '1 Burger Inconfundível ou Bravo + 1 Burger Apetitoso + 2 refri lata 350ml ou água 500ml + 2 batatas fritas 170g.', p: 91, tag: 'Para 2', img: IMG('80948c63-9c87-4a05-9bf9-c1f0278c913f_20250805185541')},
    {n: 'COMBO CLÁSSICOS', d: '2 Burger Autêntico ou Atemporal + 2 refri lata 350ml ou água 500ml + 2 batatas fritas 170g.', p: 82, tag: 'Para 2', img: IMG('983e4e6c-710d-495d-84d3-d50834024307_20250805185540')},
    {n: 'COMBO INCONFUNDÍVEL', d: '1 Burger Inconfundível + 1 batata frita + 1 refri ou água.', p: 48, img: IMG('fd61c519-cb5b-439c-9467-5cd31a587b09_20250805185541')},
    {n: 'COMBO BÁRBARO', d: '1 Burger Bárbaro + 1 batata frita + 1 refri ou água.', p: 56, img: IMG('c7364e60-7c1a-45fb-a549-74c752690197_20250805185539')},
    {n: 'COMBO IMPROVÁVEL', d: '1 Burger Improvável + 1 batata frita + 1 refri ou água.', p: 61, img: IMG('67ffcdcc-dce7-4cbd-ab7d-b6b09602d8f2_20250805185540')},
    {n: 'COMBO BRAVO', d: '1 Burger Bravo + 1 batata frita + 1 refri ou água.', p: 48, img: IMG('0e5a351c-8656-42e2-a358-0581c7933c59_20250805185539')},
    {n: 'COMBO APETITOSO', d: '1 Burger Apetitoso + 1 batata frita + 1 refri ou água.', p: 46, img: IMG('c407f1c0-1771-4fca-9a44-30ab0f80f0e8_20250805185537')},
    {n: 'COMBO AUTÊNTICO', d: '1 Burger Autêntico + 1 batata frita + 1 refri ou água.', p: 43, img: IMG('c5a0e694-31f4-468f-b0e6-64f71bdf5221_20250805185538')},
    {n: 'COMBO ATEMPORAL', d: '1 Burger Atemporal + 1 batata frita + 1 refri ou água.', p: 40, img: IMG('ad532109-bded-4135-81e5-591106261fe7_20250805185538')},
    {n: 'COMBO APETITOSO – ZERO LACTOSE', d: '1 Burger Apetitoso Zero Lactose + 1 batata frita + 1 refri ou água.', p: 49, img: IMG('084cbdf3-1594-4032-ac47-8c7683b19156_20250805185537')},
  ]},
  {id: 'acompanhamentos', nome: 'Acompanhamentos', icone: '🧀', items: [
    {n: 'PULLED BALL', d: 'Bolinhas de pulled pork com catupiry. Porção com 5 unidades. Acompanha molho Iba.', p: 25, img: IMG('0fe8e795-5e81-48f4-9b23-11ba24c42a8b_20250805185518')},
    {n: 'CHEESE PILLOWS', d: 'Almofadinhas de queijo gouda empanadas, 8 unidades. Acompanha molho Iba.', p: 23, img: IMG('38da7589-fa7e-4a2b-9d49-4a65960f2509_20250805185517')},
    {n: 'CHICKEN SUPREME NUGGETS', d: 'Empanados de peito de frango, casquinha fina e saborosa. Acompanha molho Iba.', p: 17, img: IMG('6fac0175-83fe-4b89-8349-5d0e0f12c446_20250805185517')},
    {n: 'ANÉIS DE CEBOLA', d: 'Anéis de cebola empanados. Porção com 8 unidades, aprox. 130g.', p: 12, img: IMG('d37e311a-481d-42b7-aa57-6ca99acedd57_20250805185514')},
    {n: 'BATATA FRITA', d: 'Corte fininho, sequinhas e crocantes. Porção de 170g.', p: 10, img: IMG('fb5ca564-5e2c-45e7-8d7a-e6f323b910c2_20250805185515')},
  ]},
  {id: 'bebidas', nome: 'Bebidas', icone: '🥤', items: [
    {n: 'Coca-Cola lata 350ml', p: 7, img: ID('17823455396a3c6f4359c76')},
    {n: 'Coca-Cola Zero lata 350ml', p: 7, img: ID('17823456106a3c6f8a80584')},
    {n: 'Guaraná Antarctica lata 350ml', p: 7, img: ID('17823457866a3c703a95d20')},
    {n: 'Guaraná Antarctica Zero lata 350ml', p: 7, img: ID('17823457176a3c6ff5dc3e6')},
    {n: 'Sprite lata 350ml', p: 7, img: 'https://instadelivery-public.nyc3.digitaloceanspaces.com/images/QgZtkryKM5yPDA5nt1eL2hNbK15p9rrRgMJ5OQID.jpg'},
    {n: 'Sprite Zero lata 350ml', p: 7, img: ID('17823459006a3c70acf287b')},
    {n: 'Fanta Uva lata 350ml', p: 7, img: ID('17823459996a3c710f9dab0')},
    {n: 'Fanta Laranja lata 350ml', p: 7, img: ID('17823460396a3c7137e3722')},
    {n: 'Coca-Cola 600ml', p: 10, img: ID('17913051926ac525e8886f8')},
    {n: 'Guaraná 600ml', p: 10, img: ID('17913052936ac5264d99cb6')},
    {n: 'Coca-Cola 200ml', p: 4, img: ID('17830314686a46e6ac8a156')},
    {n: 'Guaraná 200ml', p: 4, img: ID('17842285576a592acdd1066')},
    {n: 'Sprite 200ml', p: 4, img: ID('17842282176a592979b4044')},
    {n: 'H2OH!', p: 8, img: ID('17849447056a64184193dbb')},
    {n: 'Suco Del Valle Goiaba', p: 8, img: ID('17823463016a3c723da12d4')},
    {n: 'Água sem gás Cristal 500ml', p: 5, img: ID('17823463676a3c727fe2d10')},
    {n: 'Água com gás Cristal 500ml', p: 5, img: ID('17823463996a3c729f4305a')},
    {n: 'Monster Tradicional', p: 10, de: 15, img: ID('17823461476a3c71a35deee')},
    {n: 'Monster Ultra', p: 10, de: 15, img: ID('17823462136a3c71e5a3b74')},
    {n: 'Energético Furioso 250ml', p: 5, img: ID('17840502956a56727799949')},
    {n: 'Soda italiana', p: 14, img: ID('17824245416a3da3dd41bf5')},
    {n: 'Limonada artesanal', p: 14, img: ID('17824245846a3da4087c1b0')},
  ]},
  {id: 'cervejas', nome: 'Cervejas e Chopp', icone: '🍺', aviso: 'Venda proibida para menores de 18 anos.', items: [
    {n: 'Heineken long neck 330ml', p: 11, img: ID('17824242746a3da2d22ee54')},
    {n: 'Original 300ml', p: 7, img: ID('17824244116a3da35be9caf')},
    {n: 'Brahma lata', p: 5, img: ID('17856195976a6e648d7a357')},
    {n: 'Chopp 300ml', p: 13, img: ID('17849450626a6419a644efa')},
    {n: 'Chopp 500ml', p: 15, img: ID('17849450876a6419bf4ae0c')},
    {n: 'Chopp de vinho 300ml', p: 15, img: ID('17849451576a641a059d818')},
    {n: 'Chopp de vinho 500ml', p: 18, img: ID('17849451866a641a22a93f6')},
  ]},
  {id: 'sobremesas', nome: 'Sobremesas', icone: '🍰', items: [
    {n: 'Torta de caramelo', p: 22, img: ID('17830314256a46e681d6a91')},
  ]},
];
