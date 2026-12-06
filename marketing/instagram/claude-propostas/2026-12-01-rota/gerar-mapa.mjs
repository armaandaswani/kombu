// Post 44 na direção escolhida pelo dono (01/12): "recorte claro" + "mapa mundi no background, imersivo".
// A rota segue a geografia, sempre para leste: Manaus → África Ocidental → Índia → Sudeste Asiático →
// sul da China → Fuzhou → de volta a Manaus pelo Pacífico. Capa: mundo inteiro com a rota toda.
// Lâminas: recorte do mapa da região, pin no lugar real; a linha entra na altura em que saiu da anterior.
// Mapa: Natural Earth 1:50m (domínio público, dados/ne_50m_land.geojson). Aprovado pelo dono em 01/12/2026 ("ok").
// Uso: node gerar-mapa.mjs [pasta-de-saída]  →  padrão: ../2026-11-03-direcao-criativa/saida/44-sabores-exoticos/<n>.jpg
import fs from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const site = '/Users/armaandaswani/Desktop/Kombucha/Kombu New Site';
const ig = path.join(site, 'marketing/instagram');
const out = process.argv[2] || path.join(here, '../2026-11-03-direcao-criativa/saida/44-sabores-exoticos');
// Playwright fora do iCloud primeiro (~/kombu-tools; o iCloud tirou do disco o node_modules do repositório em 02/12/2026).
const { chromium } = await import(pathToFileURL(path.join((await import('node:os')).homedir(), 'kombu-tools/node_modules/playwright-core/index.mjs')).href)
  .catch(() => import(pathToFileURL(path.join(site, 'scripts/browser/node_modules/playwright/index.mjs')).href));
const url = (p) => pathToFileURL(p).href;
const garrafa = (s) => url(path.join(ig, 'assets/bottles', s + '.webp'));
const marca = url(path.join(ig, 'assets/brand/kombu-assinatura-mono-escura.png'));
const W = 1080, H = 1350, TINTA = '#16352A', VERMELHO = '#C8102E';

let fonts = '';
for (const f of ['Playfair+Display.css', 'Plus+Jakarta+Sans.css']) {
  const css = await fs.readFile(path.join(ig, 'fonts', f), 'utf8');
  fonts += css.replace(/https:\/\/fonts\.gstatic\.com\/[^)]+/g, (u) => url(path.join(ig, 'fonts', u.split('/').pop())));
}
fonts += `@font-face{font-family:'Radley';font-style:italic;src:url(${url(path.join(ig, 'claude-propostas/2026-11-03-direcao-criativa/render/fonts/radley-italic.woff2'))}) format('woff2')}`;

const land = JSON.parse(await fs.readFile(path.join(here, 'dados/ne_50m_land.geojson'), 'utf8'));
const polys = [];
for (const f of land.features) {
  const g = f.geometry;
  const list = g.type === 'Polygon' ? [g.coordinates] : g.coordinates;
  for (const p of list) polys.push(p[0]);
}
const merc = (lat) => Math.log(Math.tan(Math.PI / 4 + (Math.max(-80, Math.min(84, lat)) * Math.PI) / 360)) * 180 / Math.PI;

// Projeção de uma lâmina: o ponto (lon0, lat0) cai em (x0, y0) com s px por grau.
function proj({ lon0, lat0, x0, y0, s, wrap = 0 }) {
  return ([lon, lat]) => {
    let l = lon;
    if (wrap && l < wrap) l += 360;
    return [x0 + (l - lon0) * s, y0 - (merc(lat) - merc(lat0)) * s];
  };
}
function mapaSvg(P, terra, opts = {}) {
  let d = '';
  for (const ring of polys) {
    const pts = ring.map(P);
    const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
    if (Math.max(...xs) < -50 || Math.min(...xs) > W + 50 || Math.max(...ys) < -50 || Math.min(...ys) > H + 50) continue;
    // evita traço atravessando a tela quando o anel cruza a costura do mapa
    let seg = `M${pts[0][0].toFixed(1)},${pts[0][1].toFixed(1)}`;
    for (let i = 1; i < pts.length; i++) {
      const jump = Math.abs(pts[i][0] - pts[i - 1][0]) > W / 2;
      seg += `${jump ? 'M' : 'L'}${pts[i][0].toFixed(1)},${pts[i][1].toFixed(1)}`;
    }
    d += seg + 'Z';
  }
  return `<svg style="position:absolute;inset:0" width="${W}" height="${H}"><path d="${d}" fill="${terra}" stroke="${opts.costa || 'none'}" stroke-width="1.2" stroke-linejoin="round"/></svg>`;
}
function curva(pts) {
  let d = `M${pts[0][0].toFixed(1)},${pts[0][1].toFixed(1)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
    d += ` C${(p1[0] + (p2[0] - p0[0]) / 6).toFixed(1)},${(p1[1] + (p2[1] - p0[1]) / 6).toFixed(1)} ${(p2[0] - (p3[0] - p1[0]) / 6).toFixed(1)},${(p2[1] - (p3[1] - p1[1]) / 6).toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`;
  }
  return d;
}
const PIN = 'M0 0 C-7 -16 -24 -27 -24 -45 A24 24 0 1 1 24 -45 C24 -27 7 -16 0 0Z';
const pinSvg = ([x, y], tam = 1) => `<svg style="position:absolute;left:${x - 30 * tam}px;top:${y - 78 * tam}px" width="${60 * tam}" height="${80 * tam}" viewBox="-30 -76 60 80"><path d="${PIN}" fill="${VERMELHO}" stroke="#fff" stroke-width="4"/><circle cx="0" cy="-45" r="9" fill="#fff"/></svg>`;
const etiqueta = ([x, y], nome, lado = 'cima') => `<div style="position:absolute;${lado === 'cima' ? `left:${x}px;transform:translateX(-50%);top:${y - 156}px` : lado === 'dir' ? `left:${x + 34}px;top:${y - 96}px` : `right:${W - x + 34}px;top:${y - 96}px`};background:#fff;color:${TINTA};border:3px solid ${TINTA};border-radius:999px;padding:10px 22px;font:800 28px 'Plus Jakarta Sans';white-space:nowrap">${nome}</div>`;
// Garrafa gerada no ChatGPT a partir da foto real (dono, 05/12/2026: "usa o chat gpt para gerar a imagem, pelo browser, é a melhor rota"),
// recortada por ../2026-12-05-fotos-reais/matte.py (modo roxo). O render de Flor Fada Azul & Blueberry tem o rótulo antigo.
// Na fila final ela vai 9 px à esquerda: os renders ficam ~6 px à esquerda do x nominal, e assim os vãos ficam iguais (revisor, 06/12/2026).
// Medidas do recorte: garrafa de 1332 px (tampa à base), centro em x=274.5, base em y=1357, recorte de 553 × 1395 px.
// O ChatGPT fez a garrafa 7% mais larga que a real (largura do rótulo ÷ altura: 0,360 contra 0,334 na foto de 05/12): sx = 0,93.
const GPT = { 'flor-fada-blueberry': { src: url(path.join(here, '../2026-12-05-fotos-reais/imagens/blueberry-gpt-recorte.png')), alt: 1332, cx: 274.5, base: 1357, w: 553, h: 1395, sx: 0.93 } };
const produto = (g, h, x, baseY = H - 120) => {
  const w = h * 0.36;
  const sombra = `<div style="position:absolute;left:${x - w * 0.8}px;top:${baseY - 24}px;width:${w * 1.6}px;height:48px;border-radius:50%;background:radial-gradient(closest-side,rgba(22,53,42,.30),rgba(22,53,42,0))"></div>`;
  const k = GPT[g];
  if (k) { const e = h / k.alt; return `${sombra}<img src="${k.src}" style="position:absolute;left:${x - k.cx * e * k.sx}px;top:${baseY - k.base * e}px;width:${k.w * e * k.sx}px;height:${k.h * e}px">`; }
  return `${sombra}<img src="${garrafa(g)}" style="position:absolute;left:${x - w / 2}px;top:${baseY - h}px;height:${h}px">`;
};
const tinta = (hex, k, cor = TINTA) => { // terra: o fundo misturado com a cor do sabor (sem cinza)
  const a = parseInt(hex.slice(1), 16), b = parseInt(cor.slice(1), 16);
  const m = (sh) => Math.round(((a >> sh) & 255) * (1 - k) + ((b >> sh) & 255) * k);
  return `rgb(${m(16)},${m(8)},${m(0)})`;
};
const linhaSvg = (d, w = 6) => `<svg style="position:absolute;inset:0" width="${W}" height="${H}"><path d="${d}" fill="none" stroke="${TINTA}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

// Paradas, na ordem da viagem para leste
const MANAUS = [-60.02, -3.12];
const PARADAS = [
  { lugar: 'África Ocidental', geo: [-17.45, 14.69], nome: 'Hibisco', frase: 'No Senegal, a bebida de hibisco se chama bissap e é a bebida nacional.', garrafa: 'hibisco-anis', bg: '#F7D9DF', cor: '#C50768', s: 13 },
  { lugar: 'Sul da Índia', geo: [76.6, 10.1], nome: 'Cardamomo', frase: 'Nativo das florestas do sul da Índia e uma das especiarias mais caras do mundo.', garrafa: 'rosas-cardamomo', bg: '#F9E4EC', cor: '#F05198', s: 15 },
  { lugar: 'Sudeste Asiático', geo: [100.5, 13.75], nome: 'Flor fada azul', frase: 'Na água, ela deixa a bebida azul. Com limão, fica roxa.', garrafa: 'flor-fada-blueberry', bg: '#DFE6F8', cor: '#4D76C3', s: 26 },
  { lugar: 'Sul da China', geo: [107.5, 22.8], nome: 'Anis-estrelado', frase: 'É o fruto de uma árvore e entra no tempero chinês cinco especiarias.', garrafa: 'hibisco-anis', bg: '#ECE2F4', cor: '#8366B1', s: 30 },
  { lugar: 'Fuzhou, China', geo: [119.3, 26.08], nome: 'Jasmim', frase: 'Em Fuzhou, a flor do jasmim perfuma o chá há cerca de mil anos.', garrafa: 'manga-jasmim', bg: '#FBEFD0', cor: '#E8A81A', s: 30 },
];
const PIN_XY = [330, 860];   // onde o pin de cada parada cai na lâmina
const BG_CAPA = '#DCEEE0', BG_FIM = '#DCEEE0';

const laminas = [];

// --- capa: o mundo inteiro, rota completa, primeira perna sai pela direita
{
  const s = 3.05;
  const P = proj({ lon0: 30, lat0: 10, x0: 540, y0: 830, s, wrap: -150 });
  const todos = [MANAUS, ...PARADAS.map((p) => p.geo)];
  const pts = todos.map(P);
  // volta pelo Pacífico: de Fuzhou até a borda direita, e da borda esquerda até Manaus
  const fz = pts[pts.length - 1], mn = pts[0];
  const volta1 = curva([fz, [fz[0] + 90, fz[1] - 40], [W + 20, 760]]);
  const volta2 = curva([[-20, 760], [mn[0] - 120, mn[1] - 40], mn]);
  const ida = curva(pts);
  const saida = curva([mn, [mn[0] + 60, mn[1] + 150], [700, 1180], [W + 10, 1150]]);
  const pontos = pts.slice(1).map(([x, y]) => `<div style="position:absolute;left:${x - 9}px;top:${y - 9}px;width:18px;height:18px;border-radius:50%;background:${VERMELHO};box-shadow:0 0 0 4px #fff"></div>`).join('');
  laminas.push({ bg: BG_CAPA, saidaY: 1150, html: `${mapaSvg(P, tinta(BG_CAPA, 0.22, '#2E8B57'))}${linhaSvg(ida, 4)}${linhaSvg(volta1, 4)}${linhaSvg(volta2, 4)}${linhaSvg(saida, 6)}${pontos}${pinSvg(mn)}${etiqueta(mn, 'Manaus', 'esq')}
<div style="position:absolute;left:84px;top:110px;font:800 104px/.98 'Plus Jakarta Sans';letter-spacing:-4px;color:${TINTA};max-width:920px">Uma volta ao mundo em 5 ingredientes.</div>
<div style="position:absolute;left:88px;top:448px;font:400 italic 38px Radley,serif;color:${TINTA}">Especiarias e flores que se juntam a frutas daqui.</div>
${produto('rosas-cardamomo', 440, 930, H - 110)}` });
}

// --- uma lâmina por parada
let entradaY = 1150;
PARADAS.forEach((p, i) => {
  const P = proj({ lon0: p.geo[0], lat0: p.geo[1], x0: PIN_XY[0], y0: PIN_XY[1], s: p.s });
  const aqui = P(p.geo);
  const prox = i < PARADAS.length - 1 ? P(PARADAS[i + 1].geo) : P([MANAUS[0] + 360, MANAUS[1]]);
  // saída: na direção da próxima parada, cortando a borda direita (dentro de uma faixa que não pega o texto)
  const dx = prox[0] - aqui[0], dy = prox[1] - aqui[1];
  let saidaY = aqui[1] + (dy / Math.max(dx, 1)) * (W + 10 - aqui[0]);
  saidaY = Math.max(620, Math.min(1180, saidaY));
  const d = curva([[-10, entradaY], [aqui[0] * 0.5, (entradaY + aqui[1]) / 2 + 30], aqui, [aqui[0] + (W - aqui[0]) * 0.5, (aqui[1] + saidaY) / 2 - 30], [W + 10, saidaY]]);
  laminas.push({ bg: p.bg, html: `${mapaSvg(P, tinta(p.bg, 0.22, p.cor))}${linhaSvg(d)}${pinSvg(aqui)}${etiqueta(aqui, p.lugar)}
<div style="position:absolute;left:84px;top:110px;font:800 124px/.95 'Plus Jakarta Sans';letter-spacing:-5px;color:${TINTA}">${p.nome}</div>
<div style="position:absolute;left:88px;top:262px;max-width:600px;font:400 italic 40px/1.35 Radley,serif;color:${TINTA}">${p.frase}</div>
${produto(p.garrafa, 560, 860)}` });
  entradaY = saidaY;
});

// --- de volta a Manaus
{
  const P = proj({ lon0: MANAUS[0], lat0: MANAUS[1], x0: 640, y0: 880, s: 13 });
  const mn = P(MANAUS);
  const d = curva([[-10, entradaY], [240, (entradaY + mn[1]) / 2 - 60], mn]);
  laminas.push({ bg: BG_FIM, html: `${mapaSvg(P, tinta(BG_FIM, 0.22, '#2E8B57'))}${linhaSvg(d)}${pinSvg(mn)}${etiqueta(mn, 'De volta a Manaus')}
<div style="position:absolute;left:84px;top:110px;font:800 104px/.98 'Plus Jakarta Sans';letter-spacing:-4px;color:${TINTA};max-width:900px">Qual você provaria primeiro?</div>
<div style="position:absolute;left:88px;top:360px;max-width:640px;font:400 italic 38px/1.35 Radley,serif;color:${TINTA}">Todos viram kombucha aqui em Manaus, com frutas daqui. Conte nos comentários.</div>
${['hibisco-anis', 'rosas-cardamomo', 'flor-fada-blueberry', 'manga-jasmim'].map((g, k) => produto(g, 330, 640 + k * 118 - (GPT[g] ? 9 : 0), H - 120)).join('')}` });
}

const browser = await chromium.launch({ channel: 'chrome', headless: true });
const page = await browser.newPage({ viewport: { width: W, height: H } });
await fs.mkdir(out, { recursive: true });
for (let i = 0; i < laminas.length; i++) {
  const l = laminas[i];
  const f = path.join(here, `.m-${i}.html`);
  await fs.writeFile(f, `<!doctype html><html lang="pt-BR"><meta charset="utf-8"><style>${fonts}*{margin:0;padding:0;box-sizing:border-box}html,body{width:${W}px;height:${H}px;overflow:hidden}body{position:relative;background:${l.bg};-webkit-font-smoothing:antialiased}</style><body>${l.html}<img src="${marca}" style="position:absolute;left:84px;bottom:84px;width:128px"></body></html>`);
  await page.goto(url(f), { waitUntil: 'load' });
  await page.evaluate(async () => { await document.fonts.ready; await Promise.all([...document.images].map((im) => im.decode().catch(() => {}))); });
  await page.screenshot({ path: path.join(out, `${i + 1}.jpg`), type: 'jpeg', quality: 93 });
  await fs.rm(f);
}
await browser.close();
console.log('ok', laminas.length, out);
