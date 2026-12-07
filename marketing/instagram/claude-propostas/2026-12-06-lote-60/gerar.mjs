// Lote 60 a 63 (rodada automática de 06/12/2026), no visual "recorte claro + mapa" aprovado pelo dono em 01/12. Sem linhas de rota.
// 60 dois rótulos (quem treina: lista do rótulo de um refrigerante de cola zero, informada pelo dono em 02/12, ao lado da Kombú)
// 61 kombucha é o nome da bebida · 62 Divina Terra (mapa de Manaus, © OpenStreetMap) · 63 revenda, com a foto real da Dolce Vita.
// Uso: node gerar.mjs  →  ../2026-11-03-direcao-criativa/saida/<post>/<n>.jpg   (SO=60,61 renderiza só esses)
import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import { pathToFileURL, fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const site = path.resolve(here, '../../../..');
const ig = path.join(site, 'marketing/instagram');
const base = path.join(here, '../2026-11-03-direcao-criativa/saida');
const { chromium } = await import(pathToFileURL(path.join(os.homedir(), 'kombu-tools/node_modules/playwright-core/index.mjs')).href)
  .catch(() => import(pathToFileURL(path.join(site, 'scripts/browser/node_modules/playwright/index.mjs')).href));
const url = (p) => pathToFileURL(p).href;
const garrafa = (s) => url(path.join(ig, 'assets/bottles', s + '.webp'));
const marcaEscura = url(path.join(ig, 'assets/brand/kombu-assinatura-mono-escura.png'));
const marcaCreme = url(path.join(ig, 'assets/brand/kombu-assinatura-mono-creme.png'));
const W = 1080, H = 1350, TINTA = '#16352A', VERMELHO = '#C8102E';

let fonts = '';
for (const f of ['Playfair+Display.css', 'Plus+Jakarta+Sans.css']) {
  const css = await fs.readFile(path.join(ig, 'fonts', f), 'utf8');
  fonts += css.replace(/https:\/\/fonts\.gstatic\.com\/[^)]+/g, (u) => url(path.join(ig, 'fonts', u.split('/').pop())));
}
fonts += `@font-face{font-family:'Radley';font-style:italic;src:url(${url(path.join(ig, 'claude-propostas/2026-11-03-direcao-criativa/render/fonts/radley-italic.woff2'))}) format('woff2')}`;

const produto = (src, h, x, baseY = H - 120) => {
  const w = h * 0.36;
  return `<div style="position:absolute;left:${x - w * 0.8}px;top:${baseY - 24}px;width:${w * 1.6}px;height:48px;border-radius:50%;background:radial-gradient(closest-side,rgba(22,53,42,.30),rgba(22,53,42,0))"></div><img src="${src}" style="position:absolute;left:${x - w / 2}px;top:${baseY - h}px;height:${h}px">`;
};
// Garrafa gerada no ChatGPT (dono, 05/12/2026: "usa o chat gpt para gerar a imagem, é a melhor rota"), recortada por
// ../2026-12-05-fotos-reais/matte.py. Medidas do recorte: garrafa de 1241 px (tampa à base), centro em x=230, base em y=1266, recorte de 1303 px.
const produtoGpt = (src, h, x, baseY = H - 120) => { const s = h / 1241; return `<img src="${src}" style="position:absolute;left:${x - 230 * s}px;top:${baseY - 1266 * s}px;height:${1303 * s}px">`; };
const uvaGpt = url(path.join(here, '../2026-12-05-fotos-reais/imagens/uva-gpt-recorte.png'));
const cola = (t) => String(t).replace(/([^\s>])([.,?:])(?=\s|$|<)/g, '$1<span style="margin-left:-.07em">$2</span>');
const titulo = (txt, tam = 100, top = 110, largura = 900) => `<div style="position:absolute;left:84px;top:${top}px;max-width:${largura}px;font:800 ${tam}px/.98 'Plus Jakarta Sans';letter-spacing:-4px;color:${TINTA}">${cola(txt)}</div>`;
const frase = (txt, top, largura = 640, tam = 40) => `<div style="position:absolute;left:88px;top:${top}px;max-width:${largura}px;font:400 italic ${tam}px/1.35 Radley,serif;color:${TINTA}">${txt}</div>`;
const marca = (creme = false) => `<img src="${creme ? marcaCreme : marcaEscura}" style="position:absolute;left:84px;bottom:84px;width:128px">`;
const fonte = (txt, cor = TINTA) => `<div style="position:absolute;right:60px;bottom:40px;max-width:640px;text-align:right;font:500 18px/1.35 'Plus Jakarta Sans';color:${cor};opacity:.7">${txt}</div>`;
const mix = (hex, k, cor) => {
  const a = parseInt(hex.slice(1), 16), b = parseInt(cor.slice(1), 16);
  const m = (sh) => Math.round(((a >> sh) & 255) * (1 - k) + ((b >> sh) & 255) * k);
  return `rgb(${m(16)},${m(8)},${m(0)})`;
};
const PIN = 'M0 0 C-7 -16 -24 -27 -24 -45 A24 24 0 1 1 24 -45 C24 -27 7 -16 0 0Z';
const pinSvg = ([x, y]) => `<svg style="position:absolute;left:${x - 30}px;top:${y - 78}px" width="60" height="80" viewBox="-30 -76 60 80"><path d="${PIN}" fill="${VERMELHO}" stroke="#fff" stroke-width="4"/><circle cx="0" cy="-45" r="9" fill="#fff"/></svg>`;
const etiqueta = ([x, y], nome) => `<div style="position:absolute;left:${x}px;transform:translateX(-50%);top:${y - 156}px;background:#fff;color:${TINTA};border:3px solid ${TINTA};border-radius:999px;padding:10px 22px;font:800 28px 'Plus Jakarta Sans';white-space:nowrap">${nome}</div>`;
const merc = (lat) => Math.log(Math.tan(Math.PI / 4 + (Math.max(-80, Math.min(84, lat)) * Math.PI) / 360)) * 180 / Math.PI;
const proj = ({ lon0, lat0, x0, y0, s }) => ([lon, lat]) => [x0 + (lon - lon0) * s, y0 - (merc(lat) - merc(lat0)) * s];

const posts = [];

// 60 dois rótulos: lista do rótulo de um refrigerante de cola zero (dono, 02/12/2026) ao lado da Kombú.
{
  const bg = '#F7E7BE', fundo = '#6B4A06';
  const item = (t, forte) => `<div style="font:${forte ? 700 : 500} ${forte ? 36 : 32}px/1.25 'Plus Jakarta Sans';margin-top:18px;color:${TINTA};opacity:${forte ? 1 : .62}">${t}</div>`;
  const col = (x, w, nome, itens, forte) => `<div style="position:absolute;left:${x}px;top:420px;width:${w}px">
<div style="font:800 22px/1 'Plus Jakarta Sans';letter-spacing:.08em;white-space:nowrap;text-transform:uppercase;color:${forte ? fundo : TINTA};opacity:${forte ? 1 : .62}">${nome}</div><div style="height:6px"></div>${itens.map((t) => item(t, forte)).join('')}</div>`;
  posts.push({ id: '60-dois-rotulos', bg: [bg], slides: [`${titulo('Quem treina também lê o rótulo da bebida.', 88, 110, 920)}
${col(84, 430, 'Refrigerante de cola zero', ['Corante caramelo IV', 'Ácido fosfórico', 'Ciclamato', 'Acessulfame de potássio', 'Aspartame', 'Benzoato de sódio'], false)}
${col(566, 430, 'Kombú', ['Chá fermentado por uma cultura viva', 'Fruta de verdade', 'Sem conservantes', 'Sem aditivos', 'Bebida probiótica'], true)}
${produto(garrafa('maracuja'), 380, 800, 1250)}${marca()}<div style="position:absolute;left:84px;top:1000px;max-width:420px;font:500 19px/1.4 'Plus Jakarta Sans';color:${TINTA};opacity:.7">Lista do rótulo de um refrigerante de cola zero vendido no Brasil, conferida em 02/12/2026, e informações da Kombú.</div>`] });
}

// 61 kombucha é o nome da bebida
{
  const bg = '#F5DDE3';
  posts.push({ id: '61-nome-da-bebida', bg: [bg], slides: [`${titulo('Kombucha é o nome da bebida. Kombú é a nossa.', 96, 110, 900)}
${frase('É um chá fermentado por uma cultura viva, ácido, refrescante e com gás natural da fermentação. A Kombú é feita em Manaus desde 2017, em pequenos lotes.', 470, 560)}
${produto(garrafa('rosas-cardamomo'), 640, 830)}${marca()}`] });
}

// 62 Divina Terra: mapa de Manaus (OSM), pin na Av. Djalma Batista perto do São Geraldo, sem linha
{
  const osm = JSON.parse(await fs.readFile(path.join(here, '../2026-12-01-rota/dados/manaus-osm.json'), 'utf8')).elements;
  const vias = osm.filter((e) => e.type === 'way' && e.geometry && /^(trunk|primary|secondary)$/.test(e.tags.highway || ''));
  const rio = osm.filter((e) => e.type === 'way' && e.tags.waterway === 'river');
  const sg = osm.find((e) => e.type === 'node' && /^São Geraldo$/.test(e.tags.name || ''));
  const perto = [sg.lon, sg.lat];
  let geo = perto, bd = 1e9;
  for (const w of osm.filter((e) => e.type === 'way' && /Djalma Batista/i.test(e.tags.name || '') && e.geometry))
    for (const g of w.geometry) { const dd = (g.lon - perto[0]) ** 2 + (g.lat - perto[1]) ** 2; if (dd < bd) { bd = dd; geo = [g.lon, g.lat]; } }
  const bg = '#E4DDEE', cor = '#5B3F86', s = 26000;
  const P = proj({ lon0: geo[0], lat0: geo[1], x0: 330, y0: 900, s });
  const lin = (w) => w.geometry.map((g) => P([g.lon, g.lat]));
  const dentro = (pts) => pts.some(([x, y]) => x > -100 && x < W + 100 && y > -100 && y < H + 100);
  const caminho = (pts) => 'M' + pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join('L');
  const larg = { trunk: 5, primary: 3.6, secondary: 2.2 };
  let ruas = '', agua = '';
  for (const v of vias) { const pts = lin(v); if (dentro(pts)) ruas += `<path d="${caminho(pts)}" stroke-width="${larg[v.tags.highway]}"/>`; }
  for (const r of rio) { const pts = lin(r); if (dentro(pts)) agua += `<path d="${caminho(pts)}"/>`; }
  const aqui = P(geo);
  const logo = url(path.join(here, '../2026-11-30-cardapio-parceiros/img/logo-divina-terra.jpg'));
  posts.push({ id: '62-divina-terra', bg: [bg], geo, slides: [`<svg style="position:absolute;inset:0" width="${W}" height="${H}">
<g fill="none" stroke="${mix(bg, 0.30, cor)}" stroke-width="${Math.max(40, 0.022 * s)}" stroke-linecap="round" stroke-linejoin="round">${agua}</g>
<g fill="none" stroke="${mix(bg, 0.34, cor)}" stroke-linecap="round" stroke-linejoin="round">${ruas}</g></svg><div style="position:absolute;left:0;right:0;top:0;height:640px;background:linear-gradient(to bottom,${bg} 80%,transparent)"></div>${pinSvg(aqui)}${etiqueta(aqui, 'São Geraldo')}
<div style="position:absolute;left:84px;top:110px;max-width:700px;color:${TINTA};display:flex;flex-direction:column;gap:28px"><div style="font:800 104px/.98 'Plus Jakarta Sans';letter-spacing:-4px">Divina Terra</div><div style="padding-left:4px"><div style="font:700 34px 'Plus Jakarta Sans'">@divinaterramanaus</div><div style="font:400 italic 36px/1.4 Radley,serif;margin-top:6px">Av. Djalma Batista, 935</div><div style="font:400 italic 36px/1.4 Radley,serif;margin-top:18px;max-width:520px">A Kombú, chá fermentado por uma cultura viva, está no São Geraldo.</div></div></div>
<div style="position:absolute;right:84px;top:110px;width:150px;height:150px;border-radius:50%;overflow:hidden;background:#fff;border:4px solid ${TINTA}"><img src="${logo}" style="width:100%;height:100%;object-fit:cover"></div>
${produto(garrafa('flor-fada-blueberry'), 540, 860)}<div style="position:absolute;right:40px;bottom:30px;font:500 17px 'Plus Jakarta Sans';color:${TINTA};opacity:.6">© OpenStreetMap</div>${marca()}`] });
}

// 63 revenda: foto real da Kombú na Gelateria Dolce Vita (assets/kombu-dolce-vita-real.jpg, 1368 × 1824)
{
  const bg = '#FBF3E6';
  const foto = url(path.join(site, 'assets/kombu-dolce-vita-real.jpg'));
  posts.push({ id: '63-revenda', bg: [bg, bg], slides: [`<img src="${foto}" style="position:absolute;left:${(W - 735) / 2}px;top:60px;height:980px;border-radius:24px">
<div style="position:absolute;left:84px;right:84px;top:1090px;text-align:center">
<div style="font:800 50px/1.02 'Plus Jakarta Sans';letter-spacing:-1.5px;text-align:center;color:${TINTA}">${cola('A Kombú está na Gelateria Dolce Vita.')}</div>
<div style="font:400 italic 36px/1.35 Radley,serif;color:${TINTA};margin-top:18px">Ela também está na Divina Terra, na Casa Agridoce e na Cafeteria Garden.</div></div>`,
  `${titulo('Você quer vender a Kombú no seu café, empório ou studio?', 88, 110, 900)}
${frase('Os parceiros recebem o cardápio de mesa com o próprio logo e treinamento da equipe. Conheça a revenda em<br><span style="font-size:32px">kombukombucha.com.br/revenda.</span>', 520, 500)}
${produto(garrafa('hibisco-anis'), 570, 860)}${marca()}`] });
}


const browser = await chromium.launch({ channel: 'chrome', headless: true });
const page = await browser.newPage({ viewport: { width: W, height: H } });
const so = (process.env.SO || '').split(',').filter(Boolean);
for (const p of posts) {
  if (so.length && !so.includes(p.id.split('-')[0])) continue;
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
  console.log('ok', p.id, p.slides.length, p.geo ? p.geo.map((v) => v.toFixed(4)).join(',') : '');
}
await browser.close();
