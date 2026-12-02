// Carrossel de anúncio pago "O verbete" (dono, 02/12/2026: "posts that explain naturally what is kombucha, the
// benefits, how you can drink it and where to find it - a carrosel, that I pretend to pay for ads").
// Conceito e texto: diretor de criação (skill creative-director), revisado; regras de anúncio pago: nenhuma
// alegação de saúde (nem "probiótico"), números com fonte na arte, sem preço, sem "!".
// Fotos: ChatGPT (conta do dono) com a garrafa oficial como referência; rótulo conferido palavra por palavra.
// Uso: node gerar-anuncio.mjs  →  saida/<n>.jpg (1080×1350)
import fs from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const site = path.resolve(here, '../../../..');
const ig = path.join(site, 'marketing/instagram');
const motor = path.join(ig, 'claude-propostas/2026-11-03-direcao-criativa');
// Playwright fora do iCloud primeiro (~/kombu-tools; o iCloud tirou do disco o node_modules do repositório em 02/12/2026).
const { chromium } = await import(pathToFileURL(path.join((await import('node:os')).homedir(), 'kombu-tools/node_modules/playwright-core/index.mjs')).href)
  .catch(() => import(pathToFileURL(path.join(site, 'scripts/browser/node_modules/playwright/index.mjs')).href));
const url = (p) => pathToFileURL(p).href;
const W = 1080, H = 1350;

let fonts = (await fs.readFile(path.join(ig, 'fonts', 'Plus+Jakarta+Sans.css'), 'utf8')).replace(/https:\/\/fonts\.gstatic\.com\/[^)]+/g, (u) => url(path.join(ig, 'fonts', u.split('/').pop())));
fonts += `@font-face{font-family:'Radley';font-style:italic;src:url(${url(path.join(motor, 'render/fonts/radley-italic.woff2'))}) format('woff2')}`;
const CSS = `*{box-sizing:border-box;margin:0}html,body{width:${W}px;height:${H}px;overflow:hidden}
body{position:relative;font-family:'Plus Jakarta Sans',sans-serif;-webkit-font-smoothing:antialiased;font-kerning:normal}
.olho{font:700 26px/1 'Plus Jakarta Sans';letter-spacing:.2em;text-transform:uppercase}
.tit{font:800 82px/1.02 'Plus Jakarta Sans';letter-spacing:-2.4px;word-spacing:.05em;text-wrap:balance;font-variant-numeric:lining-nums}
.apoio{font:400 italic 38px/1.32 Radley,serif;text-wrap:pretty}
.verbete{font:400 italic 120px/1 Radley,serif;letter-spacing:-1px}
.classe{font:400 italic 30px/1 Radley,serif;opacity:.8;margin-top:6px}
.fonte{font:500 25px/1.4 'Plus Jakarta Sans';font-variant-numeric:lining-nums}
.p{margin-left:-.06em}
.url{display:inline-block;border:2.5px solid currentColor;border-radius:999px;padding:16px 36px;font:700 30px/1 'Plus Jakarta Sans'}`;
const tp = (s) => String(s).replace(/([^\s<>])([.,;:?])(?=\s|$)/g, '$1<span class="p">$2</span>');

const CARTOES = JSON.parse(await fs.readFile(path.join(here, 'cartoes.json'), 'utf8'));

function cartao(c) {
  const sombra = c.veu ? `<div style="position:absolute;left:0;right:0;top:0;height:${c.veu}px;background:linear-gradient(${c.veuCor || 'rgba(255,255,255,.55)'},transparent)"></div>` : '';
  // desce: foto mais baixa, com faixa no tom da parede em cima (tampa colada na borda, revisão de 02/12).
  const faixa = c.desce ? `<div style="position:absolute;left:0;right:0;top:0;height:${c.desce + 70}px;background:linear-gradient(90deg,${c.fundoTopo.join(',')})"></div>` : '';
  const ajuste = [c.zoom ? `transform:scale(${c.zoom});transform-origin:${c.origem || '70% 85%'}` : '', c.filtro ? `filter:${c.filtro}` : '', c.desce ? '-webkit-mask-image:linear-gradient(to bottom,transparent,#000 70px)' : ''].filter(Boolean).join(';');
  return `${faixa}<img src="${url(path.join(here, 'imagens', c.img))}" style="position:absolute;left:0;top:${c.desce || 0}px;width:${W}px;height:${H}px;object-fit:cover;object-position:50% ${c.y ?? 50}%;${ajuste}">${sombra}
<div style="position:absolute;left:${c.esquerda ?? 84}px;right:${c.direita ?? 84}px;top:${c.topo ?? 92}px;color:${c.tinta}">
 ${c.verbete ? `<div class="verbete">${c.verbete}</div><div class="classe">${c.classe}</div><div style="height:2px;width:120px;background:currentColor;opacity:.5;margin:30px 0 30px"></div>` : ''}
 ${c.olho ? `<div class="olho" style="margin-bottom:24px;opacity:.85">${c.olho}</div>` : ''}
 <div class="tit" style="font-size:${c.tam || 82}px">${tp(c.titulo)}</div>
 ${c.apoio ? `<div class="apoio" style="margin-top:22px;max-width:${c.larguraApoio || 820}px;${c.tamApoio ? "font-size:" + c.tamApoio + "px" : ""}">${tp(c.apoio)}</div>` : ''}
 ${c.url ? `<div style="margin-top:30px"><span class="url">${c.url}</span></div>` : ''}
</div>
${c.extra || ''}
${c.fonte ? `<div class="fonte" style="position:absolute;left:${c.fonteLeft || 84}px;right:84px;${c.fonteTop ? "top:" + c.fonteTop : "bottom:" + (c.fonteY ?? 40)}px;color:${c.corFonte || c.tinta};opacity:.75">${c.fonte}</div>` : ''}`;
}

await fs.mkdir(path.join(here, 'saida'), {recursive: true});
const browser = await chromium.launch({channel: 'chrome', headless: true});
const page = await browser.newPage({viewport: {width: W, height: H}});
for (const [i, c] of CARTOES.entries()) {
  const arq = path.join(here, 'saida', `${i + 1}.html`);
  await fs.writeFile(arq, `<!doctype html><html><head><meta charset="utf-8"><style>${fonts}${CSS}</style></head><body>${cartao(c)}</body></html>`);
  await page.goto(url(arq), {waitUntil: 'load'});
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({path: path.join(here, 'saida', `${i + 1}.jpg`), type: 'jpeg', quality: 93});
  await fs.rm(arq);
}
await browser.close();
console.log('ok', CARTOES.length, 'cartões');
