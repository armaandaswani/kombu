// Carrosséis com rota contínua, versão luxo (dono, 01/12/2026).
// Pedidos: "cada um pode ser uma cor diferente de fundo", "uma linha levando para o próximo, dando um senso de
// continuidade", "viagem ao redor do mundo, com um pin em cada país", "leva o cliente naturalmente ao lado pela
// curiosidade". Depois: "ficou muito apagado, quase sujo... eu preciso que o design seja luxuoso e incrível".
//
// Sistema visual:
// - cor chapada e viva por lâmina; a luz vem de trás da garrafa (centro mais claro), as bordas nunca escurecem;
// - moldura de fio duplo (ouro nas lâminas escuras, tinta nas claras);
// - garrafa oficial em pé sobre um pedestal, como foto de produto;
// - a rota é UMA linha na largura do carrossel inteiro (n × 1080): cada lâmina mostra a sua fatia, então o traço
//   que sai pela direita entra exato na esquerda da seguinte. Na borda fica um avião (44, ícone Material
//   "flight", Apache 2.0) ou um medalhão com o símbolo da Kombú (33), cortado ao meio;
// - cada parada tem pin e carimbo; no canto, "próxima parada".
//
// Uso: node gerar-rota.mjs [44|33]  →  ../2026-11-03-direcao-criativa/saida/<post>/<n>.jpg (1080 × 1350)
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const ig = path.resolve(here, '../..');
const site = path.resolve(ig, '../..');
const { chromium } = await import(pathToFileURL(path.join(site, 'scripts/browser/node_modules/playwright/index.mjs')));
const url = (p) => pathToFileURL(p).href;
const garrafa = (s) => url(path.join(ig, 'assets/bottles', s + '.webp'));
const logo = (n) => url(path.join(here, '../2026-11-30-cardapio-parceiros/img', n));
const marcaImg = (n) => url(path.join(ig, 'assets/brand', n));
const saida = path.join(here, '../2026-11-03-direcao-criativa/saida');
const esc = (s = '') => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const W = 1080, H = 1350, CREME = '#FFF7ED', TINTA = '#1C1A17', OURO = '#DCAE53';

let fonts = '';
for (const f of ['Playfair+Display.css', 'Plus+Jakarta+Sans.css']) {
  const css = await fs.readFile(path.join(ig, 'fonts', f), 'utf8');
  fonts += css.replace(/https:\/\/fonts\.gstatic\.com\/[^)]+/g, (u) => url(path.join(ig, 'fonts', u.split('/').pop())));
}
const rad = path.join(ig, 'claude-propostas/2026-11-03-direcao-criativa/render/fonts');
fonts += `@font-face{font-family:'Radley';font-style:italic;src:url(${url(path.join(rad, 'radley-italic.woff2'))}) format('woff2')}`;

const CSS = `${fonts}
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:${W}px;height:${H}px;overflow:hidden}
body{position:relative;font-family:'Plus Jakarta Sans',sans-serif;-webkit-font-smoothing:antialiased;color:var(--ink)}
.fundo{position:absolute;inset:0;background:radial-gradient(62% 52% at var(--lx,74%) var(--ly,66%),var(--luz) 0%,var(--base) 78%)}
.moldura{position:absolute;inset:30px;border:2px solid var(--fio);border-radius:4px}
.moldura::after{content:"";position:absolute;inset:8px;border:1px solid var(--fio);opacity:.55;border-radius:2px}
.rota{position:absolute;top:0;height:${H}px}
.marco{position:absolute;width:78px;height:78px;margin:-39px 0 0 -39px}
.prox{position:absolute;right:72px;top:142px;text-align:right}
.prox i{display:block;font:400 italic 28px/1 'Radley',serif;opacity:.85}
.prox b{display:block;font:600 44px/1.1 'Playfair Display',serif;margin-top:8px;letter-spacing:-.3px}
.carimbo{position:absolute;left:76px;top:218px;transform:rotate(-3deg);transform-origin:left top;border:3px solid var(--ink);outline:1.5px solid var(--ink);outline-offset:4px;padding:10px 20px 11px;text-align:left}
.carimbo small{display:block;font:600 17px/1 'Plus Jakarta Sans';letter-spacing:4px;text-transform:uppercase;opacity:.8}
.carimbo b{display:block;font:800 27px/1.1 'Plus Jakarta Sans';letter-spacing:3px;text-transform:uppercase;margin-top:6px}
.marca{position:absolute;left:84px;bottom:66px;width:150px}
/* pedestal e garrafa */
.podio{position:absolute;bottom:0;height:var(--ph,190px);background:linear-gradient(90deg,color-mix(in srgb,var(--base) 70%,#000) 0%,color-mix(in srgb,var(--luz) 70%,#fff) 46%,color-mix(in srgb,var(--base) 78%,#000) 100%)}
.podio::before{content:"";position:absolute;left:0;right:0;top:-46px;height:92px;border-radius:50%;background:radial-gradient(60% 70% at 50% 40%,color-mix(in srgb,var(--luz) 55%,#fff),color-mix(in srgb,var(--luz) 85%,#000))}
.podio::after{content:"";position:absolute;left:0;right:0;top:-46px;height:92px;border-radius:50%;box-shadow:inset 0 -3px 0 color-mix(in srgb,var(--base) 60%,#000)}
.g{position:absolute;filter:drop-shadow(-14px 22px 24px rgba(0,0,0,.28))}
.sombra{position:absolute;height:34px;border-radius:50%;background:radial-gradient(closest-side,rgba(0,0,0,.38),rgba(0,0,0,0));filter:blur(4px)}
/* textos */
.col{position:absolute;left:84px;top:330px;width:590px;display:flex;flex-direction:column}
.col h1{font:600 124px/1 'Playfair Display',serif;letter-spacing:-2px;text-wrap:balance}
.col p{font-size:34px;line-height:1.5;margin-top:34px;max-width:540px;text-wrap:pretty}
.col .na{margin-top:40px;font:600 32px/1.3 'Plus Jakarta Sans';max-width:520px}
.col .na::before{content:"";display:block;width:64px;height:3px;background:var(--fio);margin-bottom:22px}
.capa .k{font:400 italic 40px 'Radley',serif;opacity:.92}
.capa h1{font-size:108px;line-height:1.02;margin-top:18px;max-width:900px}
.capa p{max-width:450px}
.globo{position:absolute;right:-300px;top:560px;width:1000px;height:1000px;opacity:.42}
.fecho{position:absolute;left:110px;right:110px;top:330px;text-align:center;display:flex;flex-direction:column;align-items:center}
.fecho h2{font:600 86px/1.06 'Playfair Display',serif;letter-spacing:-1px;text-wrap:balance}
.fecho p{font-size:34px;line-height:1.5;margin-top:34px;max-width:780px}
.fecho .cta{font-weight:700;margin-top:22px}
.prat{position:absolute;left:96px;right:96px;bottom:170px;display:flex;justify-content:space-between;align-items:flex-end;border-bottom:4px solid var(--fio)}
.prat img{height:270px;filter:drop-shadow(0 10px 10px rgba(0,0,0,.28))}
.centro{left:50%;transform:translateX(-50%)}
/* parceiros */
.med{width:var(--m,220px);height:var(--m,220px);border-radius:50%;overflow:hidden;background:#fff;box-shadow:0 0 0 6px ${CREME},0 0 0 8px var(--fio),0 18px 36px rgba(0,0,0,.25)}
.med img{width:100%;height:100%;object-fit:cover}
.med.logo img{object-fit:contain;padding:16%;background:${CREME}}
.parc .nome{font:600 78px/1.04 'Playfair Display',serif;letter-spacing:-1px;margin-top:46px;text-wrap:balance}
.parc .end{margin-top:34px;font-size:32px;line-height:1.5}
.parc .end b{display:block;font:600 40px/1.2 'Playfair Display',serif;margin-bottom:10px}
.estacao{position:absolute;margin:-46px 0 0 -46px;--m:92px}
`;

// Curva suave (Catmull-Rom → Bézier) pelos pontos, em coordenadas do carrossel inteiro.
function caminho(pts) {
  let d = `M${pts[0][0]},${pts[0][1]}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${c1[0].toFixed(1)},${c1[1].toFixed(1)} ${c2[0].toFixed(1)},${c2[1].toFixed(1)} ${p2[0]},${p2[1]}`;
  }
  return d;
}

const PIN = 'M0 0 C-6 -15 -22 -25 -22 -42 A22 22 0 1 1 22 -42 C22 -25 6 -15 0 0 Z';
const AVIAO = 'M21 16v-2l-8-5V3.5c0-.83-.67-1.5-1.5-1.5S10 2.67 10 3.5V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z';

function marco(c, ink, base) {
  if (c.marco === 'aviao') return `<svg viewBox="0 0 24 24" width="78" height="78"><g transform="rotate(90 12 12)"><path d="${AVIAO}" fill="${ink}"/></g></svg>`;
  const simb = ink === CREME ? 'kombu-simbolo-mono-escuro.png' : 'kombu-simbolo-mono-creme.png';
  return `<div style="width:78px;height:78px;border-radius:50%;background:${ink};box-shadow:0 0 0 4px ${base};display:flex;align-items:center;justify-content:center"><img src="${marcaImg(simb)}" style="width:52px"></div>`;
}

// Uma lâmina: fundo, moldura, fatia da rota (pins de todas as paradas), marcos nas bordas, carimbo, próxima parada.
function lamina(c, i) {
  const s = c.slides[i];
  const n = c.slides.length;
  const ink = s.ink;
  const off = -i * W;
  const fio = s.fio || (ink === CREME ? OURO : TINTA);
  const pins = c.slides.map((t, j) => t.pin ? `<g transform="translate(${j * W + t.pin[0]},${t.pin[1]})"><path d="${PIN}" fill="${t.ink}"/><circle cx="0" cy="-42" r="8.5" fill="${t.base}"/></g>` : '').join('');
  const svg = `<svg class="rota" style="left:${off}px;width:${n * W}px" viewBox="0 0 ${n * W} ${H}"><path d="${c.rota}" fill="none" stroke="${ink}" stroke-width="3.2" stroke-linecap="round" stroke-dasharray="14 12" opacity=".95"/>${pins}</svg>`;
  const marcos = c.bordas.map((b) => `<div class="marco" style="left:${off + b[0]}px;top:${b[1]}px">${marco(c, ink, s.base)}</div>`).join('');
  const carimbo = s.carimbo ? `<div class="carimbo"><small>${esc(s.carimbo[0])}</small><b>${esc(s.carimbo[1])}</b></div>` : '';
  const prox = s.prox ? `<div class="prox"><i>${esc(s.prox[0])}</i><b>${esc(s.prox[1])}</b></div>` : '';
  const vars = `--ink:${ink};--base:${s.base};--luz:${s.luz};--fio:${fio}${s.luzPos ? `;--lx:${s.luzPos[0]};--ly:${s.luzPos[1]}` : ''}`;
  return `<body style="${vars}"><div class="fundo"></div>${s.antes || ''}<div class="moldura"></div>${svg}${marcos}${carimbo}${prox}${s.html}</body>`;
}

// Garrafas em pé sobre um pedestal (da direita para a esquerda).
function palco(lista, alturas, { right = 96, base = 1168, largura } = {}) {
  const ws = alturas.map((h) => h * 0.36);
  const gap = 18;
  const total = ws.reduce((a, b) => a + b, 0) + gap * (ws.length - 1);
  const podW = largura || total + 150;
  const podRight = right - (podW - total) / 2 + 0;
  let html = `<div class="podio" style="right:${podRight}px;width:${podW}px;--ph:${H - base}px"></div>`;
  let r = right;
  lista.forEach((g, i) => {
    const h = alturas[i], w = ws[i];
    html += `<div class="sombra" style="right:${r - 12}px;top:${base - 16}px;width:${w + 24}px"></div><img class="g" src="${String(g).startsWith('file:') ? g : garrafa(g)}" style="right:${r}px;top:${base - h + 6}px;height:${h}px">`;
    r += w + gap;
  });
  return html;
}

// ---------- 44: volta ao mundo em 5 ingredientes ----------
function post44(posts) {
  const p = posts.find((x) => x.id === '44-sabores-exoticos');
  const ing = p.slides.filter((s) => s.tipo === 'ingrediente');
  const fecho = p.slides.find((s) => s.tipo === 'fecho');
  const COR = [
    { base: '#0B6A4C', luz: '#22A076', ink: CREME },
    { base: '#E07B22', luz: '#F7AD4F', ink: TINTA },
    { base: '#BE1E2D', luz: '#E2504D', ink: CREME },
    { base: '#EDB923', luz: '#FADB72', ink: TINTA },
    { base: '#2340A8', luz: '#4A6FD8', ink: CREME },
    { base: '#B0124F', luz: '#DB3E7D', ink: CREME },
    { base: '#0B6A4C', luz: '#22A076', ink: CREME },
  ];
  const curto = ['Índia', 'China', 'Fuzhou, China', 'Sudeste Asiático', 'África Ocidental'];
  const marcaDe = (ink) => `<img class="marca" src="${marcaImg(ink === CREME ? 'kombu-assinatura-mono-creme.png' : 'kombu-assinatura-mono-escura.png')}">`;
  const globo = `<svg class="globo" viewBox="0 0 100 100"><g fill="none" stroke="${OURO}" stroke-width=".28"><circle cx="50" cy="50" r="48"/><ellipse cx="50" cy="50" rx="17" ry="48"/><ellipse cx="50" cy="50" rx="34" ry="48"/><line x1="2" y1="50" x2="98" y2="50"/><ellipse cx="50" cy="50" rx="48" ry="17"/><ellipse cx="50" cy="50" rx="48" ry="34"/></g></svg>`;
  const slides = [];
  slides.push({ ...COR[0], pin: [118, 176], carimbo: ['partida', 'Manaus'], prox: ['primeira parada', 'Índia'], antes: globo,
    html: `<div class="col capa" style="width:912px"><div class="k">Sabores exóticos</div><h1 style="font-size:94px;white-space:nowrap">Uma volta ao mundo<br>em 5 ingredientes</h1><p>Especiarias e flores com séculos de história. Na Kombú, elas se juntam a frutas daqui.</p></div>${palco(['rosas-cardamomo', 'hibisco-anis'], [600, 520], { right: 90 })}${marcaDe(CREME)}` });
  ing.forEach((s, i) => {
    const cor = COR[i + 1];
    slides.push({ ...cor, pin: [118, [168, 184, 162, 180, 170][i]], carimbo: [`parada ${i + 1} de 5`, s.origem.replace('Tradição de ', '')],
      prox: i < ing.length - 1 ? ['próxima parada', curto[i + 1]] : ['última parada', 'Manaus'],
      html: `<div class="col"><h1>${esc(s.nome)}</h1><p>${esc(s.text)}</p><div class="na">${esc(s.na)}</div></div>${palco([s.garrafa], [740])}${marcaDe(cor.ink)}` });
  });
  slides.push({ ...COR[6], pin: [118, 176], carimbo: ['chegada', 'De volta a Manaus'], luzPos: ['50%', '62%'],
    html: `<div class="fecho"><h2>${esc(fecho.title)}</h2><p>${esc(fecho.text)}</p><p class="cta">${esc(fecho.cta)}</p></div><div class="prat">${fecho.prateleira.map((g) => `<img src="${garrafa(g)}">`).join('')}</div><img class="marca centro" style="bottom:66px" src="${marcaImg('kombu-assinatura-mono-creme.png')}">` });
  const pts = [], bordas = [];
  slides.forEach((s, j) => {
    pts.push([j * W + s.pin[0], s.pin[1]]);
    if (j < slides.length - 1) { pts.push([(j + 1) * W, 108]); bordas.push([(j + 1) * W, 108]); }
  });
  return { id: '44-sabores-exoticos', slides, rota: caminho(pts), bordas, marco: 'aviao' };
}

// ---------- 33: roteiro da Kombú pelos parceiros ----------
async function post33() {
  // Dados dos parceiros: os mesmos do carrossel aprovado (logos, @, endereço). Anntipastti na Manga & Jasmim
  // (dono, 01/12: "não trabalha com a de peras, faz o deles a de manga e jasmim").
  const src = await fs.readFile(path.join(here, '../2026-12-01-carrossel-parceiros/gerar.mjs'), 'utf8');
  const ini = src.indexOf('export const SLIDES = [');
  const bloco = src.slice(ini, src.indexOf('];', ini) + 2);
  const SLIDES = new Function('img', 'oficial', bloco.replace('export const SLIDES =', 'return'))(logo, garrafa);
  Object.assign(SLIDES.find((s) => s.handle === '@anntipastti'), { sabor: 'manga-jasmim', clara: '#F8CF79', funda: '#F2A93F', ink: 'tinta', garrafa: undefined });
  const marcaDe = (ink) => `<img class="marca" src="${marcaImg(ink === CREME ? 'kombu-assinatura-mono-creme.png' : 'kombu-assinatura-mono-escura.png')}">`;
  const slides = [];
  const estY = 196;
  const estX = SLIDES.map((s, k) => 118 + k * 122);
  const estacoes = SLIDES.map((s, k) => `<div class="estacao" style="left:${estX[k]}px;top:${estY}px"><div class="med${s.logo ? ' logo' : ''}"><img src="${logo(s.logo || s.avatar)}"></div></div>`).join('');
  slides.push({ base: '#B8085E', luz: '#E2408E', ink: CREME,
    html: `${estacoes}<div class="col capa" style="top:340px;width:912px"><div class="k">Roteiro da Kombú</div><h1 style="font-size:90px;white-space:nowrap">8 lugares em Manaus<br>para provar kombucha</h1><p>De Adrianópolis ao Tarumã. Siga a rota.</p></div>${palco(['maracuja', 'frutas-vermelhas'], [560, 480], { right: 90 })}${marcaDe(CREME)}` });
  SLIDES.forEach((s, k) => {
    const ink = s.ink === 'creme' ? CREME : TINTA;
    slides.push({ base: s.funda, luz: s.clara, ink, pin: [118, [170, 182, 164, 178, 168, 184, 166, 176][k]],
      carimbo: [`parada ${k + 1} de 8`, s.bairro],
      prox: k < SLIDES.length - 1 ? ['próxima parada', SLIDES[k + 1].bairro] : ['e a próxima', 'é a sua'],
      html: `<div class="col parc" style="top:350px"><div class="med${s.logo ? ' logo' : ''}"><img src="${logo(s.logo || s.avatar)}" alt=""></div><div class="nome">${esc(s.nome)}</div><div class="end"><b>${esc(s.handle)}</b>${esc(s.endereco)}<br>${esc(s.bairro)}</div></div>${palco([s.garrafa || s.sabor], [700])}${marcaDe(ink)}` });
  });
  slides.push({ base: '#B8085E', luz: '#E2408E', ink: CREME, pin: [118, 176], carimbo: ['chegada', 'Manaus'], luzPos: ['50%', '62%'],
    html: `<div class="fecho"><h2>Qual dessas paradas fica no seu caminho?</h2><p>A Kombú é feita em Manaus, em pequenos lotes, desde 2017.</p></div><div class="prat">${['maracuja', 'rosas-cardamomo', 'frutas-vermelhas', 'uva', 'manga-jasmim', 'flor-fada-blueberry', 'goiaba'].map((g) => `<img src="${garrafa(g)}">`).join('')}</div><img class="marca centro" style="bottom:66px" src="${marcaImg('kombu-assinatura-mono-creme.png')}">` });
  const pts = estX.map((x) => [x, estY]);
  const bordas = [];
  for (let j = 0; j < slides.length - 1; j++) {
    const y = j === 0 ? estY : 108;
    pts.push([(j + 1) * W, y]);
    bordas.push([(j + 1) * W, y]);
    pts.push([(j + 1) * W + slides[j + 1].pin[0], slides[j + 1].pin[1]]);
  }
  return { id: '33-onde-encontrar', slides, rota: caminho(pts), bordas, marco: 'medalhao' };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const so = process.argv[2];
  const { posts } = JSON.parse(await fs.readFile(path.join(here, '../2026-12-01-fila-nova/posts.json'), 'utf8'));
  const carrosseis = [];
  if (!so || so === '44') carrosseis.push(post44(posts));
  if (!so || so === '33') carrosseis.push(await post33());
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const page = await browser.newPage({ viewport: { width: W, height: H } });
  for (const c of carrosseis) {
    const dir = path.join(saida, c.id);
    await fs.mkdir(dir, { recursive: true });
    for (let i = 0; i < c.slides.length; i++) {
      const file = path.join(here, `.${c.id}-${i + 1}.html`);
      await fs.writeFile(file, `<!doctype html><html lang="pt-BR"><meta charset="utf-8"><style>${CSS}</style>${lamina(c, i)}</html>`);
      await page.goto(url(file), { waitUntil: 'load' });
      await page.evaluate(async () => { await document.fonts.ready; await Promise.all([...document.images].map((im) => im.decode().catch(() => {}))); });
      await page.screenshot({ path: path.join(dir, `${i + 1}.jpg`), type: 'jpeg', quality: 93 });
      await fs.rm(file);
    }
    console.log('ok', c.id, c.slides.length);
  }
  await browser.close();
}
