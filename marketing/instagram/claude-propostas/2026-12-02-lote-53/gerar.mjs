// Lote 53 a 58 (rodada automática de 02/12/2026), no visual "recorte claro + mapa" aprovado pelo dono em 01/12.
// Sem linhas de rota (dono, 02/12: "riscados sem nexo, só clutter").
// 53 "suuuuuco" (mecânica 1 do Banco de referências: palavra esticada atravessa as lâminas) · 54 sempre gelada ·
// 55 quem corre: 30 contra 85 kcal (cena GPT de 02/12, Frutas Vermelhas) · 56 alecrim (Mediterrâneo) ·
// 57 Casa Agridoce (mapa de Manaus, © OpenStreetMap) · 58 parcerias: yoga, pilates e meditação.
// Fontes: kcal da Kombú, tabelas de nov/2024 (14 a 18 kcal em 100 ml); cola 85 kcal em 200 ml (fabricante, 01/12);
// alecrim nativo do Mediterrâneo e "ros marinus = sea-dew" (Wikipedia, Rosemary, lead e Etymology, conferido em 02/12).
// Uso: node gerar.mjs  →  ../2026-11-03-direcao-criativa/saida/<post>/<n>.jpg   (SO=53,55 renderiza só esses)
import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import { pathToFileURL, fileURLToPath } from 'node:url';
import { produtoReal } from '../2026-12-05-fotos-reais/garrafas-reais.mjs';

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

// Garrafa do ChatGPT quando o sabor já tem recorte aprovado (dono, 07/12/2026: "faz outras garrafas pelo chatgpt para ficarem realisticas"); senão, o render oficial.
const produto = (src, h, x, baseY = H - 120) => {
  const real = produtoReal(src, h, x, baseY);
  if (real) return real;
  const w = h * 0.36;
  return `<div style="position:absolute;left:${x - w * 0.8}px;top:${baseY - 24}px;width:${w * 1.6}px;height:48px;border-radius:50%;background:radial-gradient(closest-side,rgba(22,53,42,.30),rgba(22,53,42,0))"></div><img src="${src}" style="position:absolute;left:${x - w / 2}px;top:${baseY - h}px;height:${h}px">`;
};
// Garrafa gerada no ChatGPT (dono, 05/12/2026: "usa o chat gpt para gerar a imagem, é a melhor rota"), recortada por
// ../2026-12-05-fotos-reais/matte.py. Medidas do recorte: garrafa de 1241 px (tampa à base), centro em x=230, base em y=1266, recorte de 1303 px.
const produtoGpt = (src, h, x, baseY = H - 120) => { const s = h / 1241; return `<img src="${src}" style="position:absolute;left:${x - 230 * s}px;top:${baseY - 1266 * s}px;height:${1303 * s}px">`; };
const uvaGpt = url(path.join(here, '../2026-12-05-fotos-reais/imagens/uva-gpt-recorte.png'));
const titulo = (txt, tam = 100, top = 110, largura = 900) => `<div style="position:absolute;left:84px;top:${top}px;max-width:${largura}px;font:800 ${tam}px/.98 'Plus Jakarta Sans';letter-spacing:-4px;color:${TINTA}">${txt}</div>`;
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

// 53 "suuuuuco": o "u" atravessa as duas primeiras lâminas e termina em "co." na segunda.
{
  // 1 e 2 com o mesmo fundo: a palavra parece contínua ao arrastar. A 3 também (revisor 07/12: o menta rompia o
  // carrossel e não é a cor da Goiaba).
  const BG = ['#F9DADF', '#F9DADF', '#F9DADF'];
  const us = 'u'.repeat(6);
  const faixa = (i) => `<div style="position:absolute;left:${84 - i * W}px;top:520px;white-space:nowrap;font:800 300px/1 'Plus Jakarta Sans';letter-spacing:-6px;color:${TINTA}">su${us}co.</div>`;
  posts.push({ id: '53-acha-que-e-suco', bg: BG, slides: [
    `${titulo('Muita gente acha que kombucha é', 96, 110, 900)}${faixa(0)}${marca()}`,
    `${faixa(1)}${titulo('Kombucha não é suco nem chá gelado.', 84, 880, 900)}${marca()}`,
    // Lâmina 3 com o texto do dono (07/12/2026), literal; só "um cultura" virou "uma cultura".
    // Revisor 07/12: espaço entre palavras como no 54 ("Akombucha éum" no celular) e texto em largura cheia com a
    // garrafa no eixo, sem o quadrante vazio embaixo à esquerda.
    `${titulo('<span style="word-spacing:4px">A kombucha é um refrigerante natural saudável<span style="margin-left:-7px">.</span></span>', 92, 110, 920)}${frase('Resultado da fermentação do chá<br>com uma cultura viva de bactérias do bem.<br>Refrescante, naturalmente gaseificada e probiótica.', 470, 960)}${produto(garrafa('goiaba'), 560, 540, 1240)}${marca()}`,
  ] });
}

// 54 sempre gelada
{
  const bg = '#E8DDF0';
  const bg2 = bg; // revisor 05/12: o mesmo fundo nas duas lâminas
  posts.push({ id: '54-sempre-gelada', bg: [bg, bg2], slides: [`${titulo('<span style="word-spacing:4px">A Kombú não tem conservante<span style="margin-left:-7px">.</span></span>', 100, 110, 860)}
${frase('Kombucha é chá fermentado por<br>uma cultura viva. Por isso<br>a Kombú fica sempre gelada:', 360, 640)}
<div style="position:absolute;left:84px;top:640px;font:800 210px/1 'Plus Jakarta Sans';letter-spacing:-8px;color:#5E2A72">0 a 5<span style="font-size:120px;vertical-align:top;margin-left:10px">°C</span></div>
${produtoGpt(uvaGpt, 640, 830, 1260)}${marca()}`,
  `${titulo('<span style="word-spacing:4px">A Kombú também não leva corante nem aromatizante artificial<span style="margin-left:-7px">.</span></span>', 88, 110, 900)}
${frase('Ela é gaseificada naturalmente: o gás se forma na fermentação.', 420, 560)}
${produtoGpt(uvaGpt, 640, 830, 1260)}${marca()}`] });
}

// 55 quem corre: foto GPT (Frutas Vermelhas, garrafa em pé, rótulo conferido) recortada em 4:5
{
  const foto = url(path.join(here, '../2026-12-02-gpt/imagens/kombu-gpt-03-story-corrida-sem-cupula.png'));
  // original 916 × 1717: escala para 1080 de largura (1.179) → 2024 de altura; mostra a faixa de y 470 a 1820
  posts.push({ id: '55-quem-corre', slides: [`<img src="${foto}" style="position:absolute;left:0;top:-480px;width:${W}px">
<div style="position:absolute;left:48px;top:32px;width:${W - 96}px;height:300px;border-radius:28px;background:#FBF3E6"></div>
${titulo('Um copo de Kombú tem cerca de 30 kcal.', 64, 62, 900)}
${frase('O mesmo copo de refrigerante de cola tem 85 kcal.', 206, 920, 33)}
<div style="position:absolute;left:88px;top:264px;max-width:880px;font:500 17px/1.35 'Plus Jakarta Sans';color:${TINTA};opacity:.9">Copo de 200 ml. Fontes: tabelas nutricionais da Kombú (nov/2024) e tabela do fabricante do refrigerante de cola.</div>`] });
}

// 56 alecrim: mapa do Mediterrâneo (Natural Earth 1:50m), um pin, sem linha
{
  const land = JSON.parse(await fs.readFile(path.join(here, '../2026-12-01-rota/dados/ne_50m_land.geojson'), 'utf8'));
  const bg = '#DCEEE0', cor = '#2E8B57', geo = [18.0, 35.8], s = 34; // pin no mar Mediterrâneo, ao sul da Itália
  const P = proj({ lon0: geo[0], lat0: geo[1], x0: 330, y0: 880, s });
  let d = '';
  for (const f of land.features) {
    const list = f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates;
    for (const poly of list) {
      const pts = poly[0].map(P);
      const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
      if (Math.max(...xs) < -50 || Math.min(...xs) > W + 50 || Math.max(...ys) < -50 || Math.min(...ys) > H + 50) continue;
      d += 'M' + pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join('L') + 'Z';
    }
  }
  const aqui = P(geo);
  posts.push({ id: '56-alecrim', bg: [bg], slides: [`<svg style="position:absolute;inset:0" width="${W}" height="${H}"><path d="${d}" fill="${mix(bg, 0.22, cor)}"/></svg>${pinSvg(aqui)}${etiqueta(aqui, 'Mediterrâneo')}
${titulo('Alecrim do Mediterrâneo numa kombucha de Manaus.', 88, 110, 900)}${frase('O nome vem do latim ros marinus, orvalho do mar. Na Kombú, ele entra num chá fermentado por uma cultura viva.', 400, 560)}
${produto(garrafa('pera-alecrim'), 560, 860)}${marca()}`] });
}

// 57 Casa Agridoce: mapa de Manaus (OSM), pin na R. Selma Acioly, sem linha
{
  const osm = JSON.parse(await fs.readFile(path.join(here, '../2026-12-01-rota/dados/manaus-osm.json'), 'utf8')).elements;
  const vias = osm.filter((e) => e.type === 'way' && e.geometry && /^(trunk|primary|secondary)$/.test(e.tags.highway || ''));
  const rio = osm.filter((e) => e.type === 'way' && e.tags.waterway === 'river');
  const adri = osm.find((e) => e.type === 'node' && /^Adrian[óo]polis$/.test(e.tags.name || ''));
  const perto = [adri.lon, adri.lat];
  let geo = perto, bd = 1e9;
  for (const w of osm.filter((e) => e.type === 'way' && /Selma Acioly/i.test(e.tags.name || '') && e.geometry))
    for (const g of w.geometry) { const dd = (g.lon - perto[0]) ** 2 + (g.lat - perto[1]) ** 2; if (dd < bd) { bd = dd; geo = [g.lon, g.lat]; } }
  const bg = '#FCEFC9', cor = '#E8A81A', s = 26000;
  const P = proj({ lon0: geo[0], lat0: geo[1], x0: 330, y0: 900, s });
  const lin = (w) => w.geometry.map((g) => P([g.lon, g.lat]));
  const dentro = (pts) => pts.some(([x, y]) => x > -100 && x < W + 100 && y > -100 && y < H + 100);
  const caminho = (pts) => 'M' + pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join('L');
  const larg = { trunk: 5, primary: 3.6, secondary: 2.2 };
  let ruas = '', agua = '';
  for (const v of vias) { const pts = lin(v); if (dentro(pts)) ruas += `<path d="${caminho(pts)}" stroke-width="${larg[v.tags.highway]}"/>`; }
  for (const r of rio) { const pts = lin(r); if (dentro(pts)) agua += `<path d="${caminho(pts)}"/>`; }
  const aqui = P(geo);
  const logo = url(path.join(here, '../2026-11-30-cardapio-parceiros/img/t-logo-agridoce.png'));
  posts.push({ id: '57-casa-agridoce', bg: [bg], geo, slides: [`<svg style="position:absolute;inset:0" width="${W}" height="${H}">
<g fill="none" stroke="${mix(bg, 0.30, cor)}" stroke-width="${Math.max(40, 0.022 * s)}" stroke-linecap="round" stroke-linejoin="round">${agua}</g>
<g fill="none" stroke="${mix(bg, 0.34, cor)}" stroke-linecap="round" stroke-linejoin="round">${ruas}</g></svg>${pinSvg(aqui)}${etiqueta(aqui, 'Adrianópolis')}
<div style="position:absolute;left:84px;top:110px;max-width:700px;color:${TINTA};display:flex;flex-direction:column;gap:28px"><div style="font:800 104px/.98 'Plus Jakarta Sans';letter-spacing:-4px">Casa Agridoce</div><div style="padding-left:4px"><div style="font:700 34px 'Plus Jakarta Sans'">@casaagridoceam</div><div style="font:400 italic 36px/1.4 Radley,serif;margin-top:6px">R. Selma Acioly, 296</div><div style="font:400 italic 36px/1.4 Radley,serif;margin-top:18px;max-width:520px">Um café em Adrianópolis onde você prova a Kombú.</div></div></div>
<div style="position:absolute;right:84px;top:110px;width:150px;height:150px;border-radius:50%;overflow:hidden;background:#fff;border:4px solid ${TINTA}"><img src="${logo}" style="width:100%;height:100%;object-fit:contain;padding:16%"></div>
${produto(garrafa('maca-canela'), 540, 860)}<div style="position:absolute;right:40px;bottom:30px;font:500 17px 'Plus Jakarta Sans';color:${TINTA};opacity:.6">© OpenStreetMap</div>${marca()}`] });
}

// 58 parcerias: yoga, pilates e meditação (3º público do rodízio)
{
  const bg = '#ECE3F6';
  const passo = (n, txt, top) => `<div style="position:absolute;left:84px;top:${top}px;display:flex;gap:28px;align-items:baseline;color:${TINTA};max-width:620px"><div style="width:56px;flex:none;font:800 72px/1 'Plus Jakarta Sans';color:#8366B1">${n}</div><div style="font:400 italic 40px/1.3 Radley,serif">${txt}</div></div>`;
  posts.push({ id: '58-parcerias-yoga', bg: [bg, '#FBF3E6'], slides: [`${titulo('Você dá aula de yoga, pilates ou meditação em Manaus?', 88, 110, 900)}
${frase('A Kombú quer conhecer o seu trabalho. Conte a sua ideia em kombukombucha.com.br/parcerias.', 520, 540)}
${produto(garrafa('lavanda-limao'), 640, 830)}${marca()}`,
  `${titulo('Como funciona a parceria com a Kombú.', 92, 110, 900)}
${passo('1', 'Você conta a sua ideia em kombukombucha.com.br/parcerias.', 420)}${passo('2', 'Conversamos sobre o seu trabalho.', 600)}${passo('3', 'Definimos o formato da parceria.', 780)}
${produto(garrafa('lavanda-limao'), 560, 900)}${marca()}`] });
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
