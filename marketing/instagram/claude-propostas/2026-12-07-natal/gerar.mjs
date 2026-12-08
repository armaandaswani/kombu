// Natal 2026 (dono, 07/12/2026): dia 25 "uma arte pro natal - use o chat gpt para criar algo legal, interativo, imersivo,
// que converse com os nossos clientes" e dia 24 no lugar do post 61 ("o texto me parece forçado").
// Também pediu variedade: "os posts estão ficando legal mas estão caindo na mesmice de sempre".
//   vespera (24/12): cena do ChatGPT (ceia, Rosas & Cardamomo servida na taça) + o número que importa a quem treina.
//   especiarias (25/12): carrossel interativo. Capa com a ceia do ChatGPT; uma lâmina por especiaria de Natal que está
//   num sabor com garrafa real (anis-estrelado, cardamomo, canela); fecho "Comente 1, 2 ou 3".
// Uso: node gerar.mjs [vespera|especiarias]  →  saida/<peça>/<n>.jpg (1080 × 1350)
// As cenas do ChatGPT ficam em cenas/ (capa.png, vespera.png); sem a cena, a lâmina não sai.
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { produtoReal } from '../2026-12-05-fotos-reais/garrafas-reais.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const ig = path.resolve(here, '../..');
const site = path.resolve(ig, '../..');
const { chromium } = await import(pathToFileURL(path.join(os.homedir(), 'kombu-tools/node_modules/playwright-core/index.mjs')).href)
  .catch(() => import(pathToFileURL(path.join(site, 'scripts/browser/node_modules/playwright/index.mjs')).href));
const url = (p) => pathToFileURL(p).href;
const W = 1080, H = 1350;
const VERDE = '#16352A', CREME = '#F3EADF', OURO = '#C9A24E';
const marcaCreme = url(path.join(ig, 'assets/brand/kombu-assinatura-mono-creme.png'));

let fonts = '';
for (const f of ['Playfair+Display.css', 'Plus+Jakarta+Sans.css']) {
  const css = await fs.readFile(path.join(ig, 'fonts', f), 'utf8');
  fonts += css.replace(/https:\/\/fonts\.gstatic\.com\/[^)]+/g, (u) => url(path.join(ig, 'fonts', u.split('/').pop())));
}
fonts += `@font-face{font-family:'Radley';font-style:italic;src:url(${url(path.join(ig, 'claude-propostas/2026-11-03-direcao-criativa/render/fonts/radley-italic.woff2'))}) format('woff2')}`;

const cena = (n) => url(path.join(here, 'cenas', n));
const marca = () => `<img src="${marcaCreme}" style="position:absolute;left:84px;bottom:72px;width:128px">`;
// Texto sobre a foto: véu escuro só no alto, para a leitura; a foto continua inteira embaixo.
const veu = (alto = 620) => `<div style="position:absolute;left:0;right:0;top:0;height:${alto}px;background:linear-gradient(to bottom,rgba(8,14,11,.72),rgba(8,14,11,.38) 60%,rgba(8,14,11,0))"></div>`;
const titulo = (txt, tam, top, cor = CREME, largura = 900) => `<div style="position:absolute;left:84px;top:${top}px;max-width:${largura}px;font:800 ${tam}px/1 'Plus Jakarta Sans';letter-spacing:-3px;color:${cor};text-wrap:balance">${txt}</div>`;
const frase = (txt, top, largura = 820, tam = 38, cor = CREME) => `<div style="position:absolute;left:88px;top:${top}px;max-width:${largura}px;font:400 italic ${tam}px/1.35 Radley,serif;color:${cor};text-wrap:pretty">${txt}</div>`;
const fundoFoto = (n) => `<img src="${cena(n)}" style="position:absolute;inset:0;width:${W}px;height:${H}px;object-fit:cover;object-position:50% 50%">`;
// Brilho quente atrás da garrafa nas lâminas escuras (luz de vela), sem desenho decorativo.
const brilho = (x, y) => `<div style="position:absolute;left:${x - 420}px;top:${y - 520}px;width:840px;height:1040px;border-radius:50%;background:radial-gradient(closest-side,rgba(201,162,78,.30),rgba(201,162,78,0))"></div>`;
const sombra = (x, y, w) => `<div style="position:absolute;left:${x - w}px;top:${y - 22}px;width:${w * 2}px;height:44px;border-radius:50%;background:radial-gradient(closest-side,rgba(0,0,0,.45),rgba(0,0,0,0))"></div>`;

const ESPECIARIAS = [
  ['1', 'hibisco-anis', 'Hibisco & Anis Estrelado', 'O anis-estrelado é o fruto seco de uma árvore do sul da China e do Vietnã. É a mesma estrela do vinho quente de Natal.'],
  ['2', 'rosas-cardamomo', 'Rosas & Cardamomo', 'O cardamomo vem do sul da Índia. Nos países nórdicos, perfuma o pão de Natal.'],
  ['3', 'maca-canela', 'Maçã & Canela', 'A canela é a casca de uma árvore. No Brasil, é ela que cobre a rabanada da ceia.'],
];

const laminaEspeciaria = ([n, sabor, nome, txt]) => `${brilho(800, 860)}
<div style="position:absolute;left:84px;top:96px;font:700 200px/1 'Playfair Display',serif;color:${OURO}">${n}</div>
${titulo(nome, 64, 330, CREME, 560)}
${frase(txt, 500, 520, 36)}
${sombra(800, 1230, 150)}${produtoReal(sabor, 820, 800, 1230, { sombra: false })}${marca()}`;

const PECAS = {
  vespera: [
    `${fundoFoto('vespera.png')}${veu(640)}${titulo('Na ceia, cerca de 30 kcal por taça.', 88, 110)}${frase('Em 200 ml, o refrigerante de cola tem 85 kcal.', 300, 900)}${marca()}`,
  ],
  especiarias: [
    `${fundoFoto('capa.png')}${veu(600)}${titulo('Qual Kombú vai na sua mesa de Natal?', 88, 110)}${frase('Anis-estrelado, cardamomo e canela: as especiarias da ceia também estão na Kombú.', 330, 760)}`,
    ...ESPECIARIAS.map(laminaEspeciaria),
    `${titulo('Qual vai na sua mesa?', 96, 110, CREME, 900)}${frase('Comente 1, 2 ou 3.', 330, 800, 48, OURO)}
${frase('Kombucha é chá fermentado por uma cultura viva, gaseificada naturalmente. Cada taça de 200 ml tem cerca de 30 kcal.', 430, 820, 34)}
${ESPECIARIAS.map(([n, sabor], i) => { const x = 260 + i * 280; return `${sombra(x, 1170, 105)}${produtoReal(sabor, 560, x, 1170, { sombra: false })}<div style="position:absolute;left:${x - 40}px;top:1196px;width:80px;text-align:center;font:700 56px/1 'Playfair Display',serif;color:${OURO}">${n}</div>`; }).join('')}`,
  ],
};
const FUNDO = { vespera: ['#111'], especiarias: ['#111', VERDE, VERDE, VERDE, VERDE] };

const so = process.argv[2];
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const page = await browser.newPage({ viewport: { width: W, height: H } });
for (const [nome, laminas] of Object.entries(PECAS)) {
  if (so && so !== nome) continue;
  const dir = path.join(here, 'saida', nome);
  await fs.mkdir(dir, { recursive: true });
  for (let i = 0; i < laminas.length; i++) {
    const f = path.join(here, `.n-${nome}-${i}.html`);
    await fs.writeFile(f, `<!doctype html><html lang="pt-BR"><meta charset="utf-8"><style>${fonts}*{margin:0;padding:0;box-sizing:border-box}html,body{width:${W}px;height:${H}px;overflow:hidden}body{position:relative;background:${FUNDO[nome][i]};-webkit-font-smoothing:antialiased}</style><body>${laminas[i]}</body></html>`);
    await page.goto(url(f), { waitUntil: 'load' });
    await page.evaluate(async () => { await document.fonts.ready; await Promise.all([...document.images].map((im) => im.decode().catch(() => {}))); });
    await page.screenshot({ path: path.join(dir, `${i + 1}.jpg`), type: 'jpeg', quality: 93 });
    await fs.rm(f);
  }
  console.log('ok', nome, laminas.length);
}
await browser.close();
