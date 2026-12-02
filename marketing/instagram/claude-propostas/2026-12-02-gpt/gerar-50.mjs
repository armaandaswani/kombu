// Post 50 refeito (02/12/2026, pedido do dono): o comparativo deixa de ser só caloria contra refrigerante comum
// e passa a ser o rótulo do refrigerante de cola ZERO ao lado da Kombú. Contra o zero, caloria não ganha
// (ele tem zero), então o argumento é o que vai na garrafa.
// Foto da capa: ChatGPT (conta do dono), garrafa oficial como referência; rótulo conferido palavra por palavra.
// Ingredientes do zero: página da Coca-Cola Brasil e Open Food Facts (7894900702217), conferidos em 02/12/2026.
// Caramelo IV = INS 150d, processo sulfito-amônia (Idec; ficha técnica citada pela Unisepe).
// Uso: node gerar-50.mjs  →  ../2026-11-03-direcao-criativa/saida/50-uma-lata-um-litro/<n>.jpg
import fs from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const site = path.resolve(here, '../../../..');
const ig = path.join(site, 'marketing/instagram');
const motor = path.join(ig, 'claude-propostas/2026-11-03-direcao-criativa');
const out = path.join(motor, 'saida', '50-uma-lata-um-litro');
// Playwright fora do iCloud primeiro (~/kombu-tools; o iCloud tirou do disco o node_modules do repositório em 02/12/2026).
const { chromium } = await import(pathToFileURL(path.join((await import('node:os')).homedir(), 'kombu-tools/node_modules/playwright-core/index.mjs')).href)
  .catch(() => import(pathToFileURL(path.join(site, 'scripts/browser/node_modules/playwright/index.mjs')).href));
const url = (p) => pathToFileURL(p).href;
const W = 1080, H = 1350;

let fonts = (await fs.readFile(path.join(ig, 'fonts', 'Plus+Jakarta+Sans.css'), 'utf8')).replace(/https:\/\/fonts\.gstatic\.com\/[^)]+/g, (u) => url(path.join(ig, 'fonts', u.split('/').pop())));
fonts += `@font-face{font-family:'Radley';font-style:italic;src:url(${url(path.join(motor, 'render/fonts/radley-italic.woff2'))}) format('woff2')}`;
const CSS = `*{box-sizing:border-box;margin:0}html,body{width:${W}px;height:${H}px;overflow:hidden}body{position:relative;font-family:'Plus Jakarta Sans',sans-serif;-webkit-font-smoothing:antialiased}
.olho{font:700 26px/1 'Plus Jakarta Sans';letter-spacing:.2em;text-transform:uppercase}
.tit{font:800 92px/1 'Plus Jakarta Sans';letter-spacing:-3.5px;text-wrap:balance}
.fra{font:400 italic 40px/1.32 Radley,serif;text-wrap:pretty}
.li{font:600 36px/1.25 'Plus Jakarta Sans';padding:20px 0;border-top:1.5px solid currentColor}
.fonte{font:500 20px/1.45 'Plus Jakarta Sans'}`;

const MARROM = '#3A2814', AMARELO = '#F6E3B0', PRETO = '#121212', CREME = '#F4EEE3';
const slides = [];

// 1. Capa: a foto, e o convite a comparar.
slides.push(`<img src="${url(path.join(here, 'imagens/kombu-gpt-01-comparativo-maracuja.png'))}" style="position:absolute;inset:0;width:${W}px;height:${H}px;object-fit:cover">
<div style="position:absolute;left:84px;top:96px;width:900px;color:${MARROM}">
 <div class="tit" style="font-size:104px">Leia os dois rótulos.</div>
 <div class="fra" style="margin-top:22px;max-width:700px">Um refrigerante de cola zero e uma Kombú, lado a lado.</div>
</div>`);

// 2. O rótulo do zero, como ele é.
const zero = ['Água gaseificada', 'Extrato de noz de cola', 'Corante caramelo IV', 'Aroma natural', 'Ciclamato de sódio, acessulfame de potássio e aspartame (edulcorantes)', 'Ácido fosfórico (acidulante)', 'Benzoato de sódio (conservador)'];
slides.push(`<div style="position:absolute;inset:0;background:${PRETO}"></div>
<div style="position:absolute;left:84px;right:84px;top:96px;color:${CREME}">
 <div class="olho" style="opacity:.7">Refrigerante de cola zero</div>
 <div class="tit" style="margin-top:26px">O que diz o rótulo.</div>
 <div style="margin-top:44px">${zero.map((t, i) => `<div class="li" style="border-color:rgba(244,238,227,.16);${t.startsWith('Corante') ? 'color:#F2B860' : ''}${i === zero.length - 1 ? ';border-bottom:1.5px solid rgba(244,238,227,.16)' : ''}">${t}</div>`).join('')}</div>
 <div class="fra" style="font-size:34px;margin-top:34px;color:#F2B860">O corante caramelo IV é feito com amônia e sulfito.</div>
</div>
<div class="fonte" style="position:absolute;left:84px;right:84px;bottom:64px;color:${CREME};opacity:.5">Ingredientes de um refrigerante de cola sem açúcar vendido no Brasil, conforme a página do fabricante, conferida em 02/12/2026. Caramelo IV: INS 150d, processo sulfito-amônia.</div>`);

// 3. A Kombú.
const kombu = ['Chá fermentado por uma cultura viva', 'Fruta de verdade', 'Gaseificada naturalmente', 'Sem conservantes', 'Sem corantes ou aromatizantes artificiais'];
slides.push(`<div style="position:absolute;inset:0;background:${AMARELO}"></div>
<div style="position:absolute;left:84px;top:96px;width:600px;color:${MARROM}">
 <div class="olho" style="opacity:.75">Kombú Maracujá</div>
 <div class="tit" style="margin-top:26px">E a Kombú.</div>
 <div style="margin-top:44px">${kombu.map((t, i) => `<div class="li" style="border-color:rgba(58,40,20,.18)${i === kombu.length - 1 ? ';border-bottom:1.5px solid rgba(58,40,20,.18)' : ''}">${t}</div>`).join('')}</div>
 <div class="fra" style="margin-top:34px">Uma bebida probiótica e 100% natural.</div>
</div>
<div style="position:absolute;left:${850 - 180}px;top:${1280 - 30}px;width:380px;height:60px;border-radius:50%;background:radial-gradient(closest-side,rgba(58,40,20,.32),rgba(58,40,20,0))"></div>
<img src="${url(path.join(ig, 'assets/bottles/maracuja.webp'))}" style="position:absolute;left:${850 - 990 / 3 / 2}px;top:${1280 - 990}px;height:990px">`);

await fs.mkdir(out, {recursive: true});
const browser = await chromium.launch({channel: 'chrome', headless: true});
const page = await browser.newPage({viewport: {width: W, height: H}});
for (const [i, corpo] of slides.entries()) {
  const arq = path.join(out, `${i + 1}.html`);
  await fs.writeFile(arq, `<!doctype html><html><head><meta charset="utf-8"><style>${fonts}${CSS}</style></head><body>${corpo}</body></html>`);
  await page.goto(url(arq), {waitUntil: 'load'});
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({path: path.join(out, `${i + 1}.jpg`), type: 'jpeg', quality: 92});
  await fs.rm(arq);
}
await browser.close();
console.log('ok', slides.length, 'lâminas em', out);
