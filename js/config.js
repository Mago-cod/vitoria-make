/* =========================================================
   VITÓRIA MAKE — CONFIGURAÇÃO DA LOJA
   Edite SOMENTE este arquivo para trocar dados e produtos.
   ========================================================= */
const LOJA = {
  nome: "Vitória",
  sufixo: "Make",
  slogan: "Sua beleza, do seu jeito",

  // WhatsApp que recebe os pedidos: só números, com 55 + DDD.
  // Ex.: "5581999999999"
  whatsapp: "",            // PREENCHER
  instagram: "",           // PREENCHER — usuário sem @
  cidade: "",              // PREENCHER (opcional) — ex.: "Recife - PE"

  // Mostra a faixa "modo demonstração". Troque para false quando
  // os produtos e preços reais estiverem cadastrados.
  modoDemo: true,

  // Formas de pagamento exibidas no checkout
  pagamentos: ["Pix", "Cartão de crédito", "Cartão de débito", "Dinheiro"],

  // Se ela também permitir retirada em mãos, troque para true
  permiteRetirada: false,

  // Frases da faixa animada do topo
  avisos: [
    "Monte seu carrinho e finalize pelo WhatsApp",
    "Frete calculado no atendimento",
    "Kits, pós, sombras, batons e muito mais"
  ]
};

const CATEGORIAS = [
  { id: "kits",    nome: "Kits",            img: "img/kit.jpg" },
  { id: "rosto",   nome: "Pó, Base & Blush", img: "img/po.jpg" },
  { id: "olhos",   nome: "Sombras & Olhos", img: "img/sombra.jpg" },
  { id: "labios",  nome: "Lábios",          img: "img/batom.jpg" },
  { id: "pinceis", nome: "Pincéis",         img: "img/pinceis.jpg" }
];

/* PRODUTOS — DEMONSTRAÇÃO
   Preços e itens abaixo são ILUSTRATIVOS. Substitua pelos reais.
   Campos:
   id        identificador único (sem espaço)
   nome      nome do produto
   marca     marca
   categoria id de CATEGORIAS
   preco     preço atual (número)
   precoDe   preço antigo para mostrar promoção (opcional)
   img       caminho da foto
   variacoes lista de cores/tons (opcional)
   destaque  "Mais vendido", "Novo", etc. (opcional)
   estoque   false = aparece como "Esgotado"
   descricao texto curto
*/
const PRODUTOS = [
  { id: "kit-make-completa", nome: "Kit Make Completa", marca: "Vitória Make", categoria: "kits", preco: 129.9, precoDe: 159.9, img: "img/kit.jpg", destaque: "Mais vendido", estoque: true,
    descricao: "Kit presenteável com batom, máscara de cílios, pó compacto e pincel." },
  { id: "kit-pinceis-10", nome: "Kit de Pincéis 10 peças", marca: "Max Love", categoria: "pinceis", preco: 59.9, img: "img/pinceis.jpg", estoque: true,
    descricao: "Pincéis para rosto e olhos, cerdas macias e acabamento rosé." },
  { id: "po-compacto", nome: "Pó Compacto Facial", marca: "Ruby Rose", categoria: "rosto", preco: 24.9, img: "img/po.jpg", estoque: true,
    variacoes: ["Translúcido", "Claro", "Médio", "Escuro"], descricao: "Acabamento aveludado e toque seco para o dia a dia." },
  { id: "po-solto", nome: "Pó Solto Facial", marca: "Vult", categoria: "rosto", preco: 39.9, img: "img/po.jpg", destaque: "Novo", estoque: true,
    descricao: "Sela a maquiagem e controla o brilho." },
  { id: "base-matte", nome: "Base Líquida Matte", marca: "Vult", categoria: "rosto", preco: 44.9, img: "img/base.jpg", estoque: true,
    variacoes: ["Tom 01", "Tom 02", "Tom 03", "Tom 04", "Tom 05"], descricao: "Cobertura média, acabamento matte." },
  { id: "base-hd", nome: "Base Líquida HD", marca: "Ruby Rose", categoria: "rosto", preco: 29.9, precoDe: 34.9, img: "img/base.jpg", estoque: true,
    variacoes: ["Bege Claro", "Bege Médio", "Bege Escuro"], descricao: "Textura leve com efeito natural." },
  { id: "blush-compacto", nome: "Blush Compacto", marca: "Dailus", categoria: "rosto", preco: 22.9, img: "img/blush.jpg", estoque: true,
    variacoes: ["Pêssego", "Rosado", "Coral"], descricao: "Cor saudável e fácil de esfumar." },
  { id: "paleta-12", nome: "Paleta de Sombras 12 cores", marca: "Ruby Rose", categoria: "olhos", preco: 39.9, img: "img/sombra.jpg", destaque: "Mais vendido", estoque: true,
    descricao: "Tons nude, rosé e marrom em matte e cintilante." },
  { id: "paleta-nude", nome: "Paleta de Sombras Nude", marca: "Vult", categoria: "olhos", preco: 49.9, precoDe: 59.9, img: "img/sombra.jpg", estoque: true,
    descricao: "Paleta versátil para looks do dia e da noite." },
  { id: "mascara-volume", nome: "Máscara de Cílios Volume", marca: "Maybelline", categoria: "olhos", preco: 49.9, img: "img/mascara.jpg", estoque: true,
    descricao: "Volume e definição em poucas camadas." },
  { id: "mascara-prova-dagua", nome: "Máscara de Cílios à Prova d'Água", marca: "Vult", categoria: "olhos", preco: 29.9, img: "img/mascara.jpg", estoque: false,
    descricao: "Alta fixação e resistência à água." },
  { id: "batom-matte", nome: "Batom Matte", marca: "Ruby Rose", categoria: "labios", preco: 12.9, img: "img/batom.jpg", destaque: "Mais vendido", estoque: true,
    variacoes: ["Nude", "Rosé", "Vermelho"], descricao: "Cor intensa com acabamento matte." },
  { id: "batom-cremoso", nome: "Batom Cremoso", marca: "Vult", categoria: "labios", preco: 21.9, img: "img/batom.jpg", estoque: true,
    variacoes: ["Nude", "Rosé", "Vermelho"], descricao: "Textura confortável e hidratante." },
  { id: "gloss-labial", nome: "Gloss Labial", marca: "Dailus", categoria: "labios", preco: 18.9, img: "img/gloss.jpg", destaque: "Novo", estoque: true,
    variacoes: ["Rosa Cintilante", "Nude"], descricao: "Brilho espelhado sem pegajosidade." },
  { id: "lip-tint", nome: "Lip Tint", marca: "Boca Rosa Beauty", categoria: "labios", preco: 39.9, img: "img/gloss.jpg", estoque: true,
    variacoes: ["Rosé", "Nude"], descricao: "Cor leve e construível para lábios e bochechas." }
];
