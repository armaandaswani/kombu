// Lote de feed de 10 a 15/12/2026 no visual aprovado pelo dono em 01/12 ("recorte claro"; ver 2026-12-01-rota).
// 49 Depois do tênis (foto) · 50 Uma lata, um litro (comparação, referência Tao) · 51 O gás nasce sozinho
// (carrossel com trilha de gás contínua) · 52 Depois da aula (foto). As capas 40 e 41 entram intercaladas.
// Números do 50: refrigerante de cola 85 kcal em 200 ml (tabela do fabricante, conferida em 01/12) → lata de
// 350 ml = 149 kcal; Kombú 14 a 15 kcal em 100 ml nos sabores com tabela → 1 litro = 140 a 150 kcal.
// Uso: node gerar-lote.mjs [pasta-base]  →  padrão ../2026-11-03-direcao-criativa/saida/<post>/<n>.jpg
import fs from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const site = path.resolve(here, '../../../..');
const ig = path.join(site, 'marketing/instagram');
const base = process.argv[2] || path.join(here, '../2026-11-03-direcao-criativa/saida');
// Playwright fora do iCloud primeiro (~/kombu-tools; o iCloud tirou do disco o node_modules do repositório em 02/12/2026).
const { chromium } = await import(pathToFileURL(path.join((await import('node:os')).homedir(), 'kombu-tools/node_modules/playwright-core/index.mjs')).href)
  .catch(() => import(pathToFileURL(path.join(site, 'scripts/browser/node_modules/playwright/index.mjs')).href));
const url = (p) => pathToFileURL(p).href;
const garrafa = (s) => url(path.join(ig, 'assets/bottles', s + '.webp'));
const foto = (n) => url(path.join(ig, 'assets/lifestyle', n));
const marcaEscura = url(path.join(ig, 'assets/brand/kombu-assinatura-mono-escura.png'));
const marcaCreme = url(path.join(ig, 'assets/brand/kombu-assinatura-mono-creme.png'));
const W = 1080, H = 1350, TINTA = '#16352A';

let fonts = '';
for (const f of ['Playfair+Display.css', 'Plus+Jakarta+Sans.css']) {
  const css = await fs.readFile(path.join(ig, 'fonts', f), 'utf8');
  fonts += css.replace(/https:\/\/fonts\.gstatic\.com\/[^)]+/g, (u) => url(path.join(ig, 'fonts', u.split('/').pop())));
}
fonts += `@font-face{font-family:'Radley';font-style:italic;src:url(${url(path.join(ig, 'claude-propostas/2026-11-03-direcao-criativa/render/fonts/radley-italic.woff2'))}) format('woff2')}`;

const adesivo = (txt, x, y, ang = -4) => `<div style="position:absolute;left:${x}px;top:${y}px;transform:rotate(${ang}deg);transform-origin:left top;background:#fff;color:${TINTA};border:3px solid ${TINTA};border-radius:999px;padding:12px 28px;font:800 34px 'Plus Jakarta Sans';white-space:nowrap">${txt}</div>`;
const produto = (g, h, x, baseY = H - 120) => {
  const w = h * 0.36;
  return `<div style="position:absolute;left:${x - w * 0.8}px;top:${baseY - 24}px;width:${w * 1.6}px;height:48px;border-radius:50%;background:radial-gradient(closest-side,rgba(22,53,42,.30),rgba(22,53,42,0))"></div><img src="${garrafa(g)}" style="position:absolute;left:${x - w / 2}px;top:${baseY - h}px;height:${h}px">`;
};
const titulo = (txt, tam = 100, top = 110, largura = 900) => `<div style="position:absolute;left:84px;top:${top}px;max-width:${largura}px;font:800 ${tam}px/.98 'Plus Jakarta Sans';letter-spacing:-4px;color:${TINTA}">${txt}</div>`;
const frase = (txt, top, largura = 640) => `<div style="position:absolute;left:88px;top:${top}px;max-width:${largura}px;font:400 italic 40px/1.35 Radley,serif;color:${TINTA}">${txt}</div>`;
const marca = (creme = false) => `<img src="${creme ? marcaCreme : marcaEscura}" style="position:absolute;left:84px;bottom:84px;width:128px">`;

// Lata genérica (sem marca), desenhada em vetor
const lata = (x, baseY, h = 470) => {
  const w = h * 0.56, top = baseY - h;
  return `<div style="position:absolute;left:${x - w * 0.8}px;top:${baseY - 22}px;width:${w * 1.6}px;height:44px;border-radius:50%;background:radial-gradient(closest-side,rgba(22,53,42,.30),rgba(22,53,42,0))"></div>
<svg style="position:absolute;left:${x - w / 2}px;top:${top}px" width="${w}" height="${h}" viewBox="0 0 100 ${(100 * h) / w}">
<defs><linearGradient id="metal" x1="0" x2="1"><stop offset="0" stop-color="#8E979D"/><stop offset=".35" stop-color="#E9EDEF"/><stop offset=".6" stop-color="#C3C9CD"/><stop offset="1" stop-color="#7D868C"/></linearGradient>
<linearGradient id="faixa" x1="0" x2="1"><stop offset="0" stop-color="#3F474C"/><stop offset=".4" stop-color="#6B747A"/><stop offset="1" stop-color="#353C40"/></linearGradient></defs>
<rect x="3" y="10" width="94" height="${(100 * h) / w - 20}" rx="8" fill="url(#metal)"/>
<rect x="3" y="${(100 * h) / w * 0.3}" width="94" height="${(100 * h) / w * 0.4}" fill="url(#faixa)"/>
<ellipse cx="50" cy="10" rx="47" ry="8" fill="#D5DADD" stroke="#8E979D" stroke-width="1.5"/><ellipse cx="50" cy="10" rx="30" ry="4.5" fill="#B7BEC2"/>
<ellipse cx="50" cy="${(100 * h) / w - 10}" rx="47" ry="8" fill="#7D868C"/></svg>`;
};

const posts = [];

// 49 Depois do tênis (foto real, um adesivo)
posts.push({ id: '49-depois-do-tenis', slides: [`<img src="${foto('tenis-500ml.png')}" style="position:absolute;left:0;top:0;width:${W}px;height:${H}px;object-fit:cover">
${adesivo('Depois do tênis', 84, 96)}${marca(true)}`] });

// 50 Uma lata, um litro (comparação)
{
  const bg = '#FCEFC9';
  posts.push({ id: '50-uma-lata-um-litro', bg: [bg], slides: [`${titulo('Uma lata de refrigerante<br>de cola tem as calorias de<br>1 litro de Kombú.', 80, 110, 960)}
${lata(250, 1040, 420)}
<div style="position:absolute;left:470px;top:760px;font:800 120px/1 'Plus Jakarta Sans';color:${TINTA}">=</div>
${produto('maracuja', 440, 700, 1040)}${produto('frutas-vermelhas', 440, 880, 1040)}
<div style="position:absolute;left:110px;top:1070px;width:300px;text-align:center;color:${TINTA}"><div style="font:800 56px/1 'Plus Jakarta Sans';letter-spacing:-2px">149 kcal</div><div style="font:400 italic 30px Radley,serif;margin-top:8px">1 lata de cola, 350 ml</div></div>
<div style="position:absolute;left:560px;top:1070px;width:460px;text-align:center;color:${TINTA}"><div style="font:800 56px/1 'Plus Jakarta Sans';letter-spacing:-2px">140 a 150 kcal</div><div style="font:400 italic 30px Radley,serif;margin-top:8px">2 garrafas de Kombú, 1 litro</div></div>
<div style="position:absolute;right:60px;bottom:40px;max-width:560px;text-align:right;font:500 18px/1.35 'Plus Jakarta Sans';color:${TINTA};opacity:.65">Fontes: tabela do fabricante do refrigerante de cola (85 kcal em 200 ml) e tabelas nutricionais da Kombú (14 a 15 kcal em 100 ml).</div><img src="${marcaEscura}" style="position:absolute;left:84px;bottom:44px;width:128px">`] });
}

// 51 O gás nasce sozinho (3 lâminas, trilha de gás contínua de baixo para cima, da esquerda para a direita)
{
  const BG = ['#DDF0EF', '#E9E2F5', '#DCEEE0'];
  let s = 17; const r = () => { s = (s * 9301 + 49297) % 233280; return s / 233280; };
  let bolas = '';
  for (let k = 0; k < 120; k++) {
    const t = k / 119; // 0 → 1 ao longo do carrossel inteiro
    const x = 120 + t * (3 * W - 240) + (r() - 0.5) * 120;
    const y = 1180 - Math.sin(t * Math.PI * 3) * 220 - t * 380 + (r() - 0.5) * 90;
    const rad = 5 + r() * 16;
    bolas += `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${rad.toFixed(1)}" fill="none" stroke="${TINTA}" stroke-width="3" opacity="${(0.35 + r() * 0.5).toFixed(2)}"/>`;
  }
  const trilha = (i) => `<svg style="position:absolute;top:0;left:${-i * W}px" width="${3 * W}" height="${H}">${bolas}</svg>`;
  posts.push({ id: '51-o-gas-nasce-sozinho', bg: BG, slides: [
    `${trilha(0)}${titulo('A Kombú é gaseificada naturalmente.', 104, 110, 860)}${produto('maracuja', 560, 780)}${marca()}`,
    `${trilha(1)}${titulo('O gás se forma na fermentação.', 104, 110, 900)}${frase('Uma cultura viva transforma o chá e, no caminho, forma o gás da bebida.', 360, 620)}${marca()}`,
    `${trilha(2)}${titulo('A mesma fermentação deixa a kombucha probiótica e levemente ácida.', 80, 110, 920)}${frase('Chá fermentado, feito em Manaus desde 2017.', 500, 640)}${produto('flor-fada-blueberry', 560, 800)}${marca()}`,
  ] });
}

// 52 Depois da aula (foto real, um adesivo)
posts.push({ id: '52-depois-da-aula', slides: [`<img src="${foto('yoga-500ml.png')}" style="position:absolute;left:0;top:0;width:${W}px;height:${H}px;object-fit:cover">
${adesivo('Depois da aula', 84, 96)}${marca(true)}`] });

const browser = await chromium.launch({ channel: 'chrome', headless: true });
const page = await browser.newPage({ viewport: { width: W, height: H } });
// 50 agora sai de ../2026-12-02-gpt/gerar-50.mjs (comparativo com o refrigerante zero, dono 02/12/2026).
// SO=51,52 node gerar-lote.mjs renderiza só esses posts.
const so = (process.env.SO || '').split(',').filter(Boolean);
for (const p of posts) {
  if (p.id.startsWith('50-') || (so.length && !so.includes(p.id.split('-')[0]))) continue;
  const dir = path.join(base, p.id);
  await fs.mkdir(dir, { recursive: true });
  for (let i = 0; i < p.slides.length; i++) {
    const bg = (p.bg && p.bg[i]) || '#111';
    const f = path.join(here, `.l-${p.id}-${i}.html`);
    await fs.writeFile(f, `<!doctype html><html lang="pt-BR"><meta charset="utf-8"><style>${fonts}*{margin:0;padding:0;box-sizing:border-box}html,body{width:${W}px;height:${H}px;overflow:hidden}body{position:relative;background:${bg};-webkit-font-smoothing:antialiased}</style><body>${p.slides[i]}</body></html>`);
    await page.goto(url(f), { waitUntil: 'load' });
    await page.evaluate(async () => { await document.fonts.ready; await Promise.all([...document.images].map((im) => im.decode().catch(() => {}))); });
    await page.screenshot({ path: path.join(dir, `${i + 1}.jpg`), type: 'jpeg', quality: 93 });
    await fs.rm(f);
  }
  console.log('ok', p.id, p.slides.length);
}
await browser.close();
