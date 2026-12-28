/*
  CATÁLOGO E ESTOQUE DA HRS BIKE SHOP
  É o único arquivo que precisa mudar no dia a dia.

  estoque: [loja 1, loja 2]
    número  -> quantidade na loja (0 = não tem nessa loja)
    null    -> quantidade não informada; o site mostra "consulte"
  preco: em reais, com ponto nos centavos (899.90). null -> "Preço no WhatsApp"
  aPartir: true mostra "a partir de"

  Preços: divulgados no Instagram @hrs_bike_shop e @hrs_e_bike entre out. e dez. de 2026.
*/
const PRODUTOS = [
  { id: "horus-29-aluminio", nome: "Horus aro 29 alumínio", categoria: "aro29",
    specs: "24 velocidades, freio a disco, suspensão dianteira", preco: null, aPartir: false,
    foto: "horus-29-aluminio", estoque: [null, null] },
  { id: "horus-29-aco", nome: "Horus aro 29 aço carbono", categoria: "aro29",
    specs: "21 velocidades, freio a disco", preco: null, aPartir: false,
    foto: "horus-29-aco", estoque: [null, null] },
  { id: "egypt-aco", nome: "Egypt aço carbono", categoria: "grau",
    specs: "Freio a disco, várias cores", preco: 899.90, aPartir: true,
    foto: "egypt-aco", estoque: [null, null] },
  { id: "egypt-aluminio", nome: "Egypt alumínio", categoria: "grau",
    specs: "Cabeamento interno, gancheira ultra reforçada", preco: 1700, aPartir: true,
    foto: "egypt-aluminio", recorte: true, estoque: [null, null] },
  { id: "gios-completa", nome: "Gios completa", categoria: "grau",
    specs: "Aro 26, freio hidráulico", preco: 2600, aPartir: false,
    foto: "gios", recorte: true, estoque: [null, null] },
  { id: "hupi-naja", nome: "HUPI Naja", categoria: "grau",
    specs: "Quadro de alumínio, gancheira reforçada, aro 26 ao 29", preco: 3000, aPartir: true,
    foto: "naja", recorte: true, estoque: [null, null] },
  { id: "infantil-16", nome: "Infantil aro 16", categoria: "infantil",
    specs: "Com ou sem rodinhas, várias cores", preco: 489.90, aPartir: true,
    foto: "infantil-fila", estoque: [null, null] },
  { id: "infantil-20", nome: "Infantil aro 20", categoria: "infantil",
    specs: "Várias cores, com ou sem cestinha", preco: 499.90, aPartir: true,
    foto: "infantil-bmx", estoque: [null, null] },
  { id: "route-cestinha", nome: "Route com cestinha", categoria: "infantil",
    specs: "Aro 24, cestinha dianteira", preco: null, aPartir: false,
    foto: "infantil-24", estoque: [null, null] },
  { id: "beach-creme", nome: "Route Beach creme", categoria: "beach",
    specs: "Cestinha, bagageiro e selim com molas", preco: null, aPartir: false,
    foto: "beach", estoque: [null, null] },
  { id: "beach-rosa", nome: "Beach preta e rosa", categoria: "beach",
    specs: "Cestinha, selim com molas e descanso lateral", preco: null, aPartir: false,
    foto: "beach-rosa", estoque: [null, null] },
  { id: "scooter-cestinha", nome: "Scooter elétrica com cestinha", categoria: "eletrica",
    specs: "Banco e bagageiro", preco: 3990, aPartir: true,
    foto: "scooter-basica", recorte: true, estoque: [null, null] },
  { id: "scooter-urbana", nome: "Scooter elétrica urbana", categoria: "eletrica",
    specs: "Várias cores, aceita sua usada na troca", preco: null, aPartir: false,
    foto: "scooter", estoque: [null, null] },
];

const CATEGORIAS = { aro29: "Aro 29", grau: "Bike do grau", infantil: "Infantil", beach: "Beach", eletrica: "Elétrica" };

const LOJAS = [
  { nome: "Loja 1", endereco: "Av. Maringá, 1683", whats: "554431263700" },
  { nome: "Loja 2", endereco: "Av. Dep. Borsari Neto, 627", whats: "554431010432" },
];

if (typeof module !== "undefined") module.exports = { PRODUTOS, CATEGORIAS, LOJAS };
