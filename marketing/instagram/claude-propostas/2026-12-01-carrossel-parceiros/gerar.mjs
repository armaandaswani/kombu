// Carrossel "Onde encontrar a Kombú" com todos os parceiros (dono, 01/12/2026).
// Substitui os slides 2 em diante do post 33-onde-encontrar: um slide por parceiro, cada um num campo de cor
// de rótulo (a cor muda a cada slide), com a foto de perfil do parceiro, o bairro, o endereço e uma garrafa
// oficial em pé. O slide 1 (cena com Hibisco & Anis Estrelado) continua o mesmo, já aprovado.
// O Solar Café Regional fica sem slide próprio e entra só no fechamento, por último (decisão do dono).
// A garrafa de cada slide é ilustrativa: o texto nunca diz que aquele sabor está no parceiro.
// Uso: node gerar.mjs  → ../2026-11-03-direcao-criativa/saida/33-onde-encontrar/<n>.jpg (1080 × 1350)
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const ig = path.resolve(here, '../..');
const site = path.resolve(ig, '../..');
const { chromium } = await import(pathToFileURL(path.join(site, 'scripts/browser/node_modules/playwright/index.mjs')));
const url = (p) => pathToFileURL(p).href;
const cardapio = path.join(here, '../2026-11-30-cardapio-parceiros/img');
const img = (n) => url(path.join(cardapio, n));
const oficial = (s) => url(path.join(ig, 'assets/bottles', s + '.webp'));
const out = path.join(here, '../2026-11-03-direcao-criativa/saida/33-onde-encontrar');

let fonts = '';
for (const f of ['Playfair+Display.css', 'Plus+Jakarta+Sans.css']) {
  const css = await fs.readFile(path.join(ig, 'fonts', f), 'utf8');
  fonts += css.replace(/https:\/\/fonts\.gstatic\.com\/[^)]+/g, (u) => url(path.join(ig, 'fonts', u.split('/').pop())));
}
const rad = path.join(ig, 'claude-propostas/2026-11-03-direcao-criativa/render/fonts');
fonts += `@font-face{font-family:'Radley';font-style:italic;src:url(${url(path.join(rad, 'radley-italic.woff2'))}) format('woff2')}`;
const assinatura = (ink) => url(path.join(ig, 'assets/brand', ink === 'creme' ? 'kombu-assinatura-mono-creme.png' : 'kombu-assinatura-mono-escura.png'));

// Cores medidas no rótulo 2026 (vault, 03 Produto/Sabores): clara / profunda. Ordem quente → fria.
export const SLIDES = [
  { n: 2, sabor: 'maracuja', garrafa: img('t-maracuja.png'), clara: '#F4BD29', funda: '#E8A81A', ink: 'tinta', avatar: null, logo: 't-logo-agridoce.png',
    nome: 'Casa Agridoce', handle: '@casaagridoceam', bairro: 'Adrianópolis', endereco: 'R. Selma Acioly, 296',
    frase: 'Na Casa Agridoce, a Kombú leva o rótulo da casa.' },
  { n: 3, sabor: 'rosas-cardamomo', clara: '#F377A7', funda: '#F05198', ink: 'tinta', avatar: 'logo-dolce-vita.jpg',
    nome: 'Gelateria Dolce Vita', handle: '@ladolcevitagelataria', bairro: 'Nossa Senhora das Graças', endereco: 'Alameda Luís Mendes, 16',
    frase: 'Na Gelateria Dolce&nbsp;Vita, a Kombú acompanha o gelato.' },
  { n: 4, sabor: 'frutas-vermelhas', clara: '#800A1B', funda: '#650715', ink: 'creme', avatar: 'logo-divina-terra.jpg',
    nome: 'Divina Terra', handle: '@divinaterramanaus', bairro: 'São Geraldo', endereco: 'Av. Djalma Batista, 935',
    frase: 'No mercado da Divina&nbsp;Terra, você leva a Kombú para casa.' },
  { n: 5, sabor: 'uva', clara: '#79388B', funda: '#50236C', ink: 'creme', avatar: 'logo-cafeteria-garden.jpg',
    nome: 'Cafeteria Garden', handle: '@cafeteriagarden_', bairro: 'Parque 10', endereco: 'Rua Kagoshima, 125',
    frase: 'Na Cafeteria&nbsp;Garden, a&nbsp;Kombú está no cardápio ao lado dos lanches da casa.' },
  { n: 6, sabor: 'lavanda-limao', clara: '#B084C7', funda: '#8366B1', ink: 'tinta', avatar: 'logo-mesa-verde.jpg',
    nome: 'Restaurante Mesa Verde', handle: '@mesa_verde_restaurante_vegano', bairro: 'Adrianópolis', endereco: 'Av. Mário Ypiranga, 54',
    frase: 'No almoço do Restaurante Mesa Verde, peça uma Kombú junto com o prato.' },
  { n: 7, sabor: 'flor-fada-blueberry', clara: '#658ACD', funda: '#4D76C3', ink: 'tinta', avatar: 'logo-salgados-veganos.jpg',
    nome: 'Salgados Veganos Manaus', handle: '@salgadosveganosmanaus', bairro: 'Dom Pedro', endereco: 'R. Pedro Álvares Cabral, 5',
    frase: 'Na Salgados Veganos Manaus, peça a Kombú com os salgados e as pizzas da casa.' },
  { n: 8, sabor: 'pera-alecrim', clara: '#AEDA72', funda: '#93D063', ink: 'tinta', avatar: 'logo-anntipastti.jpg',
    nome: 'Anntipastti', handle: '@anntipastti', bairro: 'Ponta Negra', endereco: 'Av. Coronel Teixeira, 4981',
    frase: 'Na Anntipastti, a Kombú combina com os antepastos feitos na casa.' },
];
export const FECHO = {
  n: 9,
  titulo: 'A Kombú é feita em Manaus, em pequenos lotes, e por isso está em poucos lugares.',
  solar: 'A Kombú também está no Solar Café Regional, no Tarumã (@solarcaferegional).',
  pergunte: 'Pergunte em cada lugar quais sabores estão disponíveis no dia.',
};

const TINTA = '#191C1C', CREME = '#FFF7ED';
const CSS = `${fonts}
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:1080px;height:1350px;overflow:hidden}
body{position:relative;font-family:'Plus Jakarta Sans',sans-serif;-webkit-font-smoothing:antialiased}
.topo{position:absolute;left:0;right:0;top:120px;display:flex;flex-direction:column;align-items:center;text-align:center}
.avatar{width:230px;height:230px;border-radius:50%;overflow:hidden;background:#fff;box-shadow:0 0 0 6px var(--anel),0 18px 40px rgba(0,0,0,.22)}
.avatar img{width:100%;height:100%;object-fit:cover}
.logo-agri{width:230px;height:230px;border-radius:50%;object-fit:contain;padding:34px;background:#FFF7ED;box-shadow:0 0 0 6px var(--anel),0 18px 40px rgba(0,0,0,.22)}
.nome{font:600 70px/1.06 'Playfair Display',serif;letter-spacing:-.6px;margin-top:46px;max-width:900px;text-wrap:balance}
.bairro{font:400 italic 36px 'Radley',serif;margin-top:16px;opacity:.92}
.frase{position:absolute;left:96px;right:470px;top:760px;font:600 40px/1.3 'Playfair Display',serif;text-wrap:balance}
.end{position:absolute;left:96px;right:470px;top:1060px;font-size:26px;line-height:1.5;opacity:.88}
.end b{font-weight:600}
.garrafa{position:absolute;right:120px;bottom:120px;height:560px;filter:drop-shadow(-18px 26px 26px rgba(0,0,0,.30))}
.sombra{position:absolute;right:104px;bottom:106px;width:250px;height:30px;border-radius:50%;background:radial-gradient(closest-side,rgba(0,0,0,.42),rgba(0,0,0,0));filter:blur(5px)}
.chao{position:absolute;left:0;right:0;bottom:0;height:120px;background:rgba(0,0,0,.08)}
.marca{position:absolute;left:96px;bottom:48px;width:150px}
.fecho{position:absolute;inset:0;display:flex;flex-direction:column;justify-content:center;padding:0 120px 140px;text-align:center;color:#1B2F18;background:${CREME}}
.fecho h1{font:600 64px/1.15 'Playfair Display',serif;letter-spacing:-.6px;text-wrap:balance}
.fecho .fio{width:120px;height:2px;background:#DCAE53;margin:56px auto}
.fecho p{font-size:32px;line-height:1.55}
.fecho p+p{margin-top:18px}
.fecho .marca{left:50%;transform:translateX(-50%);bottom:64px}
`;

const parceiro = (s) => {
  const ink = s.ink === 'creme' ? CREME : TINTA;
  const topo = s.logo ? `<img class="logo-agri" src="${img(s.logo)}" alt="${s.nome}">` : `<div class="avatar"><img src="${img(s.avatar)}" alt=""></div>`;
  return `<body style="color:${ink};background:radial-gradient(130% 90% at 30% 20%,${s.clara},${s.funda});--anel:${s.ink === 'creme' ? CREME : '#FFFFFF'}">
<div class="chao"></div>
<div class="topo">${topo}<h1 class="nome">${s.nome}</h1><p class="bairro">${s.bairro}</p></div>
<p class="frase">${s.frase}</p>
<p class="end"><b>${s.handle}</b><br>${s.endereco}, ${s.bairro}</p>
<div class="sombra"></div><img class="garrafa" src="${s.garrafa || oficial(s.sabor)}" alt="">
<img class="marca" src="${assinatura(s.ink)}" alt="Kombú"></body>`;
};
const fecho = () => `<body><section class="fecho"><h1>${FECHO.titulo}</h1><div class="fio"></div><p>${FECHO.solar}</p><p>${FECHO.pergunte}</p><img class="marca" src="${assinatura('tinta')}" alt="Kombú"></section></body>`;

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  await fs.mkdir(out, { recursive: true });
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const page = await browser.newPage({ viewport: { width: 1080, height: 1350 } });
  const pecas = [...SLIDES.map((s) => [s.n, parceiro(s)]), [FECHO.n, fecho()]];
  for (const [n, corpo] of pecas) {
    const file = path.join(here, `.${n}.html`);
    await fs.writeFile(file, `<!doctype html><html lang="pt-BR"><meta charset="utf-8"><style>${CSS}</style>${corpo}</html>`);
    await page.goto(url(file), { waitUntil: 'load' });
    await page.evaluate(async () => { await document.fonts.ready; await Promise.all([...document.images].map((i) => i.decode().catch(() => {}))); });
    await page.screenshot({ path: path.join(out, n + '.jpg'), type: 'jpeg', quality: 92 });
    await fs.rm(file);
    console.log('ok', n);
  }
  await browser.close();
}
