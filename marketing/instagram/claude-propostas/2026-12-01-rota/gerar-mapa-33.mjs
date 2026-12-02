// Post 33 "Roteiro da Kombú" no visual aprovado pelo dono em 01/12 ("recorte claro + mapa", igual ao post 44).
// Mapa de Manaus com o Rio Negro e as avenidas (dados © OpenStreetMap, licença ODbL: o crédito vai em cada lâmina).
// O roteiro segue a geografia e termina no Solar Café Regional (o dono quer o Solar sempre por último).
// Pin de cada parceiro: rua do endereço no OSM, no ponto mais perto do centro do bairro; sem a rua no OSM
// (Rua Kagoshima, Rua Lacuruna), o pin fica no centro do bairro.
// Uso: node gerar-mapa-33.mjs [pasta-de-saída]  →  padrão: ../2026-11-03-direcao-criativa/saida/33-onde-encontrar/<n>.jpg
import fs from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const site = path.resolve(here, '../../../..');
const ig = path.join(site, 'marketing/instagram');
const out = process.argv[2] || path.join(here, '../2026-11-03-direcao-criativa/saida/33-onde-encontrar');
// Playwright fora do iCloud primeiro (~/kombu-tools; o iCloud tirou do disco o node_modules do repositório em 02/12/2026).
const { chromium } = await import(pathToFileURL(path.join((await import('node:os')).homedir(), 'kombu-tools/node_modules/playwright-core/index.mjs')).href)
  .catch(() => import(pathToFileURL(path.join(site, 'scripts/browser/node_modules/playwright/index.mjs')).href));
const url = (p) => pathToFileURL(p).href;
const garrafa = (s) => url(path.join(ig, 'assets/bottles', s + '.webp'));
const img = (n) => url(path.join(here, '../2026-11-30-cardapio-parceiros/img', n));
const marca = url(path.join(ig, 'assets/brand/kombu-assinatura-mono-escura.png'));
const W = 1080, H = 1350, TINTA = '#16352A', VERMELHO = '#C8102E';

let fonts = '';
for (const f of ['Playfair+Display.css', 'Plus+Jakarta+Sans.css']) {
  const css = await fs.readFile(path.join(ig, 'fonts', f), 'utf8');
  fonts += css.replace(/https:\/\/fonts\.gstatic\.com\/[^)]+/g, (u) => url(path.join(ig, 'fonts', u.split('/').pop())));
}
fonts += `@font-face{font-family:'Radley';font-style:italic;src:url(${url(path.join(ig, 'claude-propostas/2026-11-03-direcao-criativa/render/fonts/radley-italic.woff2'))}) format('woff2')}`;

const osm = JSON.parse(await fs.readFile(path.join(here, 'dados/manaus-osm.json'), 'utf8')).elements;
const vias = osm.filter((e) => e.type === 'way' && e.geometry && /^(trunk|primary|secondary)$/.test(e.tags.highway || ''));
const rio = osm.filter((e) => e.type === 'way' && e.tags.waterway === 'river');
const bairro = (re) => { const n = osm.find((e) => e.type === 'node' && re.test(e.tags.name || '')); return n ? [n.lon, n.lat] : null; };
const naRua = (reRua, perto) => {
  let best = null, bd = 1e9;
  for (const w of osm.filter((e) => e.type === 'way' && reRua.test(e.tags.name || '') && e.geometry)) {
    for (const g of w.geometry) { const d = (g.lon - perto[0]) ** 2 + (g.lat - perto[1]) ** 2; if (d < bd) { bd = d; best = [g.lon, g.lat]; } }
  }
  return best || perto;
};
const coronelOeste = () => { // Ponta Negra: ponta oeste da Av. Coronel Teixeira (orla)
  let best = null;
  for (const w of osm.filter((e) => e.type === 'way' && /Avenida Coronel Teixeira/i.test(e.tags.name || '') && e.geometry)) for (const g of w.geometry) if (!best || g.lon < best[0]) best = [g.lon, g.lat];
  return best;
};

const B = {
  adri: bairro(/^Adrian[óo]polis$/), nsg: bairro(/^Nossa Senhora das Gra[çc]as$/), sg: bairro(/^S[ãa]o Geraldo$/),
  p10: bairro(/^Parque Dez de Novembro$/), dp: bairro(/^Dom Pedro$/), tar: bairro(/^Tarum[ãa]$/),
};
const PARC = [
  { nome: 'Casa Agridoce', handle: '@casaagridoceam', end: 'R. Selma Acioly, 296', bairro: 'Adrianópolis', geo: naRua(/Selma Acioly/i, B.adri), garrafa: img('t-maracuja.png'), logo: 't-logo-agridoce.png', bg: '#FCEFC9', cor: '#E8A81A' },
  { nome: 'Restaurante Mesa Verde', handle: '@mesa_verde_restaurante_vegano', end: 'Av. Mário Ypiranga, 54', bairro: 'Adrianópolis', geo: naRua(/M[áa]rio Ypiranga/i, B.adri), garrafa: garrafa('lavanda-limao'), avatar: 'logo-mesa-verde.jpg', bg: '#ECE3F6', cor: '#8366B1' },
  { nome: 'Gelateria Dolce Vita', handle: '@ladolcevitagelataria', end: 'Alameda Luís Mendes, 16', bairro: 'Nossa Senhora das Graças', geo: naRua(/Lu[ií]s Mendes/i, B.nsg), garrafa: garrafa('rosas-cardamomo'), avatar: 'logo-dolce-vita.jpg', bg: '#FADDE8', cor: '#F05198' },
  { nome: 'Divina Terra', handle: '@divinaterramanaus', end: 'Av. Djalma Batista, 935', bairro: 'São Geraldo', geo: naRua(/^Avenida Djalma Batista$/i, B.sg), garrafa: garrafa('frutas-vermelhas'), avatar: 'logo-divina-terra.jpg', bg: '#F6D8DB', cor: '#9B1B2E' },
  { nome: 'Cafeteria Garden', handle: '@cafeteriagarden_', end: 'Rua Kagoshima, 125', bairro: 'Parque 10', geo: B.p10, garrafa: garrafa('uva'), avatar: 'logo-cafeteria-garden.jpg', bg: '#E8DDF0', cor: '#79388B' },
  { nome: 'Salgados Veganos Manaus', handle: '@salgadosveganosmanaus', end: 'R. Pedro Álvares Cabral, 5', bairro: 'Dom Pedro', geo: naRua(/Pedro [ÁA]lvares Cabral/i, B.dp), garrafa: garrafa('flor-fada-blueberry'), avatar: 'logo-salgados-veganos.jpg', bg: '#DEE6F7', cor: '#4D76C3' },
  { nome: 'Anntipastti', handle: '@anntipastti', end: 'Av. Coronel Teixeira, 4981', bairro: 'Ponta Negra', geo: coronelOeste(), garrafa: garrafa('manga-jasmim'), avatar: 'logo-anntipastti.jpg', bg: '#FDEBCB', cor: '#F2A93F' },
  { nome: 'Solar Café Regional', handle: '@solarcaferegional', end: 'R. Lacuruna', bairro: 'Tarumã', geo: B.tar, garrafa: garrafa('goiaba'), avatar: 'logo-solar.jpg', bg: '#F9DADF', cor: '#D54068' },
];
for (const p of PARC) if (!p.geo) throw new Error('sem coordenada: ' + p.nome);

const merc = (lat) => Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360)) * 180 / Math.PI;
const proj = ({ lon0, lat0, x0, y0, s }) => ([lon, lat]) => [x0 + (lon - lon0) * s, y0 - (merc(lat) - merc(lat0)) * s];
const mix = (hex, k, cor) => {
  const a = parseInt(hex.slice(1), 16), b = parseInt(cor.slice(1), 16);
  const m = (sh) => Math.round(((a >> sh) & 255) * (1 - k) + ((b >> sh) & 255) * k);
  return `rgb(${m(16)},${m(8)},${m(0)})`;
};
function mapaSvg(P, bg, cor, s) {
  const lin = (w) => w.geometry.map((g) => P([g.lon, g.lat]));
  const dentro = (pts) => pts.some(([x, y]) => x > -100 && x < W + 100 && y > -100 && y < H + 100);
  const path = (pts) => 'M' + pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join('L');
  const largura = { trunk: 5, primary: 3.6, secondary: 2.2 };
  let ruas = '';
  for (const v of vias) { const pts = lin(v); if (dentro(pts)) ruas += `<path d="${path(pts)}" stroke-width="${largura[v.tags.highway]}"/>`; }
  let agua = '';
  const larguraRio = Math.max(40, 0.022 * s); // Rio Negro em Manaus: ~2,5 km
  for (const r of rio) { const pts = lin(r); if (dentro(pts)) agua += `<path d="${path(pts)}"/>`; }
  return `<svg style="position:absolute;inset:0" width="${W}" height="${H}">
<g fill="none" stroke="${mix(bg, 0.30, cor)}" stroke-width="${larguraRio}" stroke-linecap="round" stroke-linejoin="round">${agua}</g>
<g fill="none" stroke="${mix(bg, 0.34, cor)}" stroke-linecap="round" stroke-linejoin="round">${ruas}</g></svg>`;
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
const pinSvg = ([x, y]) => `<svg style="position:absolute;left:${x - 30}px;top:${y - 78}px" width="60" height="80" viewBox="-30 -76 60 80"><path d="${PIN}" fill="${VERMELHO}" stroke="#fff" stroke-width="4"/><circle cx="0" cy="-45" r="9" fill="#fff"/></svg>`;
const etiqueta = ([x, y], nome) => `<div style="position:absolute;left:${x}px;transform:translateX(-50%);top:${y - 156}px;background:#fff;color:${TINTA};border:3px solid ${TINTA};border-radius:999px;padding:10px 22px;font:800 28px 'Plus Jakarta Sans';white-space:nowrap">${nome}</div>`;
const produto = (src, h, x, baseY = H - 120) => {
  const w = h * 0.36;
  return `<div style="position:absolute;left:${x - w * 0.8}px;top:${baseY - 24}px;width:${w * 1.6}px;height:48px;border-radius:50%;background:radial-gradient(closest-side,rgba(22,53,42,.30),rgba(22,53,42,0))"></div><img src="${src}" style="position:absolute;left:${x - w / 2}px;top:${baseY - h}px;height:${h}px">`;
};
const reta = (pts) => 'M' + pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join('L');
const linhaSvg = (d, w = 6) => `<svg style="position:absolute;inset:0" width="${W}" height="${H}"><path d="${d}" fill="none" stroke="${TINTA}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const credito = `<div style="position:absolute;right:40px;bottom:30px;font:500 17px 'Plus Jakarta Sans';color:${TINTA};opacity:.6">© OpenStreetMap</div>`;
const medalha = (p, d = 150) => `<div style="width:${d}px;height:${d}px;border-radius:50%;overflow:hidden;background:#fff;border:4px solid ${TINTA}"><img src="${img(p.logo || p.avatar)}" style="width:100%;height:100%;object-fit:${p.logo ? 'contain' : 'cover'};${p.logo ? 'padding:16%' : ''}"></div>`;

const PIN_XY = [330, 880];
const BG_CAPA = '#DCEEE0', COR_CAPA = '#2E8B57';
const laminas = [];

// capa: a cidade, o rio e os 8 pontos, sem linhas (dono, 02/12/2026: os riscados da capa e do fim eram clutter)
{
  const lons = PARC.map((p) => p.geo[0]), lats = PARC.map((p) => p.geo[1]);
  const lonC = (Math.min(...lons) + Math.max(...lons)) / 2, latC = (Math.min(...lats) + Math.max(...lats)) / 2;
  const s = 820 / (Math.max(...lons) - Math.min(...lons));
  const P = proj({ lon0: lonC, lat0: latC, x0: 520, y0: 860, s });
  const pts = PARC.map((p) => P(p.geo));
  const pontos = pts.map(([x, y]) => `<div style="position:absolute;left:${x - 10}px;top:${y - 10}px;width:20px;height:20px;border-radius:50%;background:${VERMELHO};box-shadow:0 0 0 4px #fff"></div>`).join('');
  const saidaY = Math.round(Math.min(1180, Math.max(640, pts[0][1] + 40)));
  const saida = curva([pts[0], [(pts[0][0] + W) / 2, (pts[0][1] + saidaY) / 2 + 6], [W + 10, saidaY]]);
  laminas.push({ bg: BG_CAPA, saidaY, html: `${mapaSvg(P, BG_CAPA, COR_CAPA, s)}${pontos}
<div style="position:absolute;left:84px;top:110px;font:800 100px/.98 'Plus Jakarta Sans';letter-spacing:-4px;color:${TINTA};max-width:900px">8 lugares em Manaus para provar kombucha.</div>
<div style="position:absolute;left:88px;top:448px;font:400 italic 38px Radley,serif;color:${TINTA}">Um roteiro pelos bairros da cidade.</div>
${produto(garrafa('maracuja'), 420, 360, H - 110)}${credito}` });
}

// uma lâmina por parceiro
let entradaY = laminas[0].saidaY;
PARC.forEach((p, i) => {
  const s = 26000;
  const P = proj({ lon0: p.geo[0], lat0: p.geo[1], x0: PIN_XY[0], y0: PIN_XY[1], s });
  const aqui = P(p.geo);
  const prox = i < PARC.length - 1 ? P(PARC[i + 1].geo) : [W + 400, aqui[1] - 100];
  const dx = prox[0] - aqui[0], dy = prox[1] - aqui[1];
  let saidaY = dx > 20 ? aqui[1] + (dy / dx) * (W + 10 - aqui[0]) : aqui[1] + Math.sign(dy) * 260;
  saidaY = Math.max(640, Math.min(1180, saidaY));
  const d = curva([[-10, entradaY], [aqui[0] * 0.5, (entradaY + aqui[1]) / 2 + 30], aqui, [aqui[0] + (W - aqui[0]) * 0.5, (aqui[1] + saidaY) / 2 - 30], [W + 10, saidaY]]);
  laminas.push({ bg: p.bg, html: `${mapaSvg(P, p.bg, p.cor, s)}${linhaSvg(d)}${pinSvg(aqui)}${etiqueta(aqui, p.bairro)}
<div style="position:absolute;left:84px;top:110px;max-width:700px;color:${TINTA};display:flex;flex-direction:column;gap:28px"><div style="font:800 ${p.nome.length > 12 ? 84 : 104}px/.98 'Plus Jakarta Sans';letter-spacing:-4px">${p.nome}</div><div style="padding-left:4px"><div style="font:700 34px 'Plus Jakarta Sans'">${p.handle}</div><div style="font:400 italic 36px/1.4 Radley,serif;margin-top:6px">${p.end}</div></div></div>
<div style="position:absolute;right:84px;top:110px">${medalha(p)}</div>
${produto(p.garrafa, 540, 860)}${credito}` });
  entradaY = saidaY;
});

// fecho: a cidade inteira de novo, a linha chega e fecha o roteiro
{
  const lons = PARC.map((p) => p.geo[0]), lats = PARC.map((p) => p.geo[1]);
  const lonC = (Math.min(...lons) + Math.max(...lons)) / 2, latC = (Math.min(...lats) + Math.max(...lats)) / 2;
  const s = 820 / (Math.max(...lons) - Math.min(...lons));
  const P = proj({ lon0: lonC, lat0: latC, x0: 540, y0: 900, s });
  const pts = PARC.map((p) => P(p.geo));
  const fim = pts[pts.length - 1];
  const chegada = curva([[-10, entradaY], [180, entradaY - 40], [fim[0] - 120, fim[1] + 60], fim]);
  const pontos = pts.map(([x, y]) => `<div style="position:absolute;left:${x - 10}px;top:${y - 10}px;width:20px;height:20px;border-radius:50%;background:${VERMELHO};box-shadow:0 0 0 4px #fff"></div>`).join('');
  laminas.push({ bg: BG_CAPA, html: `${mapaSvg(P, BG_CAPA, COR_CAPA, s)}${pontos}
<div style="position:absolute;left:84px;top:110px;font:800 96px/.98 'Plus Jakarta Sans';letter-spacing:-4px;color:${TINTA};max-width:900px">Qual dessas paradas fica no seu caminho?</div>
<div style="position:absolute;left:88px;top:440px;font:400 italic 36px/1.4 Radley,serif;color:${TINTA};max-width:760px">A Kombú é feita em Manaus, em pequenos lotes, desde 2017.</div>${credito}` });
}

const browser = await chromium.launch({ channel: 'chrome', headless: true });
const page = await browser.newPage({ viewport: { width: W, height: H } });
await fs.mkdir(out, { recursive: true });
for (let i = 0; i < laminas.length; i++) {
  const l = laminas[i];
  const f = path.join(here, `.m33-${i}.html`);
  await fs.writeFile(f, `<!doctype html><html lang="pt-BR"><meta charset="utf-8"><style>${fonts}*{margin:0;padding:0;box-sizing:border-box}html,body{width:${W}px;height:${H}px;overflow:hidden}body{position:relative;background:${l.bg};-webkit-font-smoothing:antialiased}</style><body>${l.html}<img src="${marca}" style="position:absolute;left:84px;bottom:84px;width:128px"></body></html>`);
  await page.goto(url(f), { waitUntil: 'load' });
  await page.evaluate(async () => { await document.fonts.ready; await Promise.all([...document.images].map((im) => im.decode().catch(() => {}))); });
  await page.screenshot({ path: path.join(out, `${i + 1}.jpg`), type: 'jpeg', quality: 93 });
  await fs.rm(f);
}
await browser.close();
console.log('ok', laminas.length, out);
console.log(PARC.map((p) => `${p.nome}: ${p.geo[1].toFixed(4)}, ${p.geo[0].toFixed(4)}`).join('\n'));
