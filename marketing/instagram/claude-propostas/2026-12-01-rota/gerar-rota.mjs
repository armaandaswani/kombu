// Carrosséis com rota contínua (dono, 01/12/2026): "cada um pode ser uma cor diferente de fundo",
// "uma linha levando para o próximo, dando um senso de continuidade", "uma dinâmica de viagem ao redor
// do mundo, com um pin em cada país", "algo contínuo... que leva o cliente naturalmente ao lado pela curiosidade".
//
// A rota é UMA linha desenhada numa tela da largura do carrossel inteiro (n × 1080). Cada lâmina mostra a
// sua fatia, então o traço que sai pela borda direita entra exatamente na borda esquerda da seguinte.
// Na borda entre duas lâminas fica um avião (44) ou uma moto (33), cortado ao meio: só fica inteiro
// quando a pessoa arrasta. No canto, "próxima parada" diz para onde a rota vai.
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
const saida = path.join(here, '../2026-11-03-direcao-criativa/saida');
const esc = (s = '') => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const W = 1080, H = 1350, CREME = '#FFF7ED', TINTA = '#191C1C';

let fonts = '';
for (const f of ['Playfair+Display.css', 'Plus+Jakarta+Sans.css']) {
  const css = await fs.readFile(path.join(ig, 'fonts', f), 'utf8');
  fonts += css.replace(/https:\/\/fonts\.gstatic\.com\/[^)]+/g, (u) => url(path.join(ig, 'fonts', u.split('/').pop())));
}
const rad = path.join(ig, 'claude-propostas/2026-11-03-direcao-criativa/render/fonts');
fonts += `@font-face{font-family:'Radley';font-style:italic;src:url(${url(path.join(rad, 'radley-italic.woff2'))}) format('woff2')}`;
const assinatura = (ink) => url(path.join(ig, 'assets/brand', ink === CREME ? 'kombu-assinatura-mono-creme.png' : 'kombu-assinatura-mono-escura.png'));

const CSS = `${fonts}
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:${W}px;height:${H}px;overflow:hidden}
body{position:relative;font-family:'Plus Jakarta Sans',sans-serif;-webkit-font-smoothing:antialiased}
.k{font:400 italic 38px 'Radley',serif;opacity:.92}
h1{font:600 104px/1.04 'Playfair Display',serif;letter-spacing:-1px;text-wrap:balance}
h2{font:600 72px/1.1 'Playfair Display',serif;letter-spacing:-.6px;text-wrap:balance}
p{font-size:36px;line-height:1.45;text-wrap:pretty}
.marca{position:absolute;left:84px;bottom:56px;width:150px}
.g{position:absolute;filter:drop-shadow(-16px 28px 26px rgba(0,0,0,.32))}
.sombra{position:absolute;height:28px;border-radius:50%;background:radial-gradient(closest-side,rgba(0,0,0,.4),rgba(0,0,0,0));filter:blur(5px)}
.rota{position:absolute;top:0;height:${H}px;pointer-events:none}
.veiculo{position:absolute;font-size:74px;line-height:1;transform-origin:50% 50%}
.prox{position:absolute;right:56px;top:158px;text-align:right}
.prox small{display:block;font:600 21px/1 'Plus Jakarta Sans';letter-spacing:4px;text-transform:uppercase;opacity:.72}
.prox span{display:block;font:400 italic 34px/1.25 'Radley',serif;margin-top:8px}
.bloco{position:absolute;left:84px;right:84px;top:300px}
.ingr h1{font-size:120px}
.ingr p{margin-top:34px;max-width:560px}
.ingr .na{position:absolute;left:0;top:760px;font:600 34px/1.3 'Plus Jakarta Sans';max-width:520px}
.capa h1{margin-top:20px;max-width:760px}
.capa p{margin-top:30px;max-width:520px}
.globo{position:absolute;right:-180px;bottom:-220px;width:980px;height:980px;opacity:.16}
.fecho{position:absolute;left:110px;right:110px;top:280px;bottom:470px;display:flex;flex-direction:column;justify-content:center;text-align:center;align-items:center}
.fecho .fio{width:110px;height:3px;background:#DCAE53;margin:40px auto}
.fecho .cta{font-weight:600;font-size:36px;max-width:780px;margin-top:26px}
.prat{position:absolute;left:70px;right:70px;bottom:170px;display:flex;justify-content:space-between;align-items:flex-end;border-bottom:3px solid #DCAE53}
.prat img{height:250px;filter:drop-shadow(0 8px 8px rgba(0,0,0,.3))}
.centro{left:50%;transform:translateX(-50%)}
/* parceiros (33) */
.topo{position:absolute;left:0;right:0;top:300px;display:flex;flex-direction:column;align-items:center;text-align:center}
.avatar{width:230px;height:230px;border-radius:50%;overflow:hidden;background:#fff;box-shadow:0 0 0 6px var(--anel),0 18px 40px rgba(0,0,0,.22)}
.avatar img{width:100%;height:100%;object-fit:cover}
.avatar.logo img{object-fit:contain;padding:34px;background:${CREME}}
.nome{font:600 70px/1.06 'Playfair Display',serif;letter-spacing:-.6px;margin-top:40px;max-width:900px;text-wrap:balance}
.end{position:absolute;left:96px;right:470px;top:860px;font-size:32px;line-height:1.5}
.end b{display:block;font:600 40px/1.2 'Playfair Display',serif;margin-bottom:14px}
.garrafa{position:absolute;right:120px;bottom:120px;height:540px;filter:drop-shadow(-18px 26px 26px rgba(0,0,0,.30))}
.chao{position:absolute;left:0;right:0;bottom:0;height:120px;background:rgba(0,0,0,.08)}
.mapa-av{position:absolute;width:112px;height:112px;border-radius:50%;overflow:hidden;background:#fff;box-shadow:0 0 0 5px ${CREME},0 12px 24px rgba(0,0,0,.28)}
.mapa-av img{width:100%;height:100%;object-fit:cover}
.mapa-av.logo img{object-fit:contain;padding:16px;background:${CREME}}
`;

// Curva suave (Catmull-Rom → Bézier) pelos pontos da rota, em coordenadas do carrossel inteiro.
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

const PIN = 'M0 0 C-6 -14 -21 -24 -21 -40 A21 21 0 1 1 21 -40 C21 -24 6 -14 0 0 Z';

// Uma lâmina: fundo, fatia da rota, pins (com nome), veículo nas bordas, "próxima parada" e o conteúdo.
function lamina(c, i) {
  const s = c.slides[i];
  const n = c.slides.length;
  const ink = s.ink || CREME;
  const off = -i * W;
  const pins = c.slides.map((t, j) => t.pin ? `<g transform="translate(${j * W + t.pin.x},${t.pin.y})"><path d="${PIN}" fill="${t.ink || CREME}"/><circle cx="0" cy="-40" r="8" fill="${t.fundo[1]}"/></g>` : '').join('');
  const nomes = c.slides.map((t, j) => t.pin && t.pin.nome ? `<text x="${j * W + (t.pin.nomeX ?? 84)}" y="${t.pin.y + (t.pin.nomeDy ?? 62)}" fill="${t.ink || CREME}" style="font:400 italic 40px Radley,serif">${esc(t.pin.nome)}</text>` : '').join('');
  const svg = `<svg class="rota" style="left:${off}px;width:${n * W}px" viewBox="0 0 ${n * W} ${H}" xmlns="http://www.w3.org/2000/svg">
<path d="${c.rota}" fill="none" stroke="${ink}" stroke-width="7" stroke-linecap="round" stroke-dasharray="1 19" opacity=".9"/>${pins}${nomes}</svg>`;
  const veiculos = c.bordas.map((b, j) => `<div class="veiculo" style="left:${off + b.x - 37}px;top:${b.y - 37}px;transform:rotate(${b.rot}deg)${c.espelho ? ' scaleX(-1)' : ''}">${c.veiculo}</div>`).join('');
  const prox = s.prox ? `<div class="prox" style="color:${ink}"><small>${esc(s.prox[0])}</small><span>${esc(s.prox[1])}</span></div>` : '';
  return `<body style="color:${ink};background:radial-gradient(130% 95% at 22% 12%,${s.fundo[0]},${s.fundo[1]});--anel:${ink === CREME ? CREME : '#FFFFFF'}">${s.antes || ''}${svg}${veiculos}${prox}${s.html}</body>`;
}

const garrafas = (lista, h, right, base) => {
  let html = '';
  let r = right;
  lista.forEach((g, i) => {
    const hh = Array.isArray(h) ? h[i] : h;
    if (i > 0) r += (Array.isArray(h) ? h[i - 1] : h) * 0.36 * 0.82;
    html += `<div class="sombra" style="right:${r - 10}px;top:${base - 18}px;width:${hh * 0.36 * 1.15}px"></div><img class="g" src="${garrafa(g)}" style="right:${r}px;top:${base - hh}px;height:${hh}px">`;
  });
  return html;
};

// ---------- 44: volta ao mundo em 5 ingredientes ----------
function post44() {
  const { posts } = JSON.parse(require44);
  const p = posts.find((x) => x.id === '44-sabores-exoticos');
  const ing = p.slides.filter((s) => s.tipo === 'ingrediente');
  const fecho = p.slides.find((s) => s.tipo === 'fecho');
  const cores = [['#2F7D57', '#123B28'], ['#C46A2B', '#6A2C10'], ['#B23A33', '#561414'], ['#9A7419', '#4A3607'], ['#3A5DB0', '#16234F'], ['#A02A63', '#4C0F2E'], ['#1F6E70', '#0A3335']];
  const lugar = ['Índia', 'China', 'Fuzhou, China', 'Sudeste Asiático', 'África Ocidental'];
  const marca = `<img class="marca" src="${assinatura(CREME)}">`;
  const globo = `<svg class="globo" viewBox="0 0 100 100"><g fill="none" stroke="${CREME}" stroke-width=".35"><circle cx="50" cy="50" r="48"/><ellipse cx="50" cy="50" rx="16" ry="48"/><ellipse cx="50" cy="50" rx="33" ry="48"/><line x1="2" y1="50" x2="98" y2="50"/><ellipse cx="50" cy="50" rx="48" ry="16"/><ellipse cx="50" cy="50" rx="48" ry="33"/></g></svg>`;
  const slides = [];
  slides.push({ fundo: cores[0], pin: { x: 120, y: 176, nome: 'Manaus, a partida' }, prox: ['primeira parada', 'Índia'],
    antes: globo,
    html: `<div class="bloco capa"><div class="k">Sabores exóticos</div><h1>Uma volta ao mundo em 5 ingredientes</h1><p>Especiarias e flores com séculos de história. Na Kombú, elas se juntam a frutas daqui.</p></div>${garrafas(['rosas-cardamomo', 'hibisco-anis'], [700, 600], 70, 1300)}${marca}` });
  ing.forEach((s, i) => {
    slides.push({ fundo: cores[i + 1], pin: { x: 120, y: [168, 184, 162, 180, 170][i], nome: s.origem },
      prox: i < ing.length - 1 ? ['próxima parada', lugar[i + 1]] : ['última parada', 'de volta a Manaus'],
      html: `<div class="bloco ingr"><h1>${esc(s.nome)}</h1><p>${esc(s.text)}</p><div class="na">${esc(s.na)}</div></div>${garrafas([s.garrafa], 620, 90, 1230)}${marca}` });
  });
  slides.push({ fundo: cores[6], pin: { x: 120, y: 176, nome: 'De volta a Manaus' },
    html: `<div class="fecho"><h2>${esc(fecho.title)}</h2><div class="fio"></div><p>${esc(fecho.text)}</p><p class="cta">${esc(fecho.cta)}</p></div><div class="prat">${fecho.prateleira.map((g) => `<img src="${garrafa(g)}">`).join('')}</div><img class="marca centro" src="${assinatura(CREME)}">` });
  const pts = [], bordas = [];
  slides.forEach((s, j) => {
    pts.push([j * W + s.pin.x, s.pin.y]);
    if (j < slides.length - 1) {
      const y = 104;
      pts.push([(j + 1) * W, y]);
      bordas.push({ x: (j + 1) * W, y, rot: 45 });
    }
  });
  return { id: '44-sabores-exoticos', slides, rota: caminho(pts), bordas, veiculo: '✈️' };
}

let require44;
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const so = process.argv[2];
  require44 = await fs.readFile(path.join(here, '../2026-12-01-fila-nova/posts.json'), 'utf8');
  const carrosseis = [];
  if (!so || so === '44') carrosseis.push(post44());
  if (!so || so === '33') carrosseis.push(await montar33());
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
      await page.screenshot({ path: path.join(dir, `${i + 1}.jpg`), type: 'jpeg', quality: 92 });
      await fs.rm(file);
    }
    console.log('ok', c.id, c.slides.length);
  }
  await browser.close();
}

async function montar33() {
  // Dados dos parceiros: os mesmos do carrossel aprovado (logos, @, endereço), com a Anntipastti na
  // Manga & Jasmim (dono, 01/12: "não trabalha com a de peras, faz o deles a de manga e jasmim").
  const src = await fs.readFile(path.join(here, '../2026-12-01-carrossel-parceiros/gerar.mjs'), 'utf8');
  const bloco = src.slice(src.indexOf('export const SLIDES = ['), src.indexOf('];', src.indexOf('export const SLIDES = [')) + 2);
  const img = (n) => logo(n);
  const oficial = (s) => garrafa(s);
  const SLIDES = new Function('img', 'oficial', bloco.replace('export const SLIDES =', 'return') )(img, oficial);
  const ann = SLIDES.find((s) => s.handle === '@anntipastti');
  Object.assign(ann, { sabor: 'manga-jasmim', clara: '#F6C66B', funda: '#F2A93F', ink: 'tinta', garrafa: undefined });
  const corDe = (s) => (s.ink === 'creme' ? CREME : TINTA);
  const slides = [];
  // capa: mapa com os 8 parceiros numa faixa, a rota sobe pela direita e sai para a lâmina 2
  const posAv = SLIDES.map((s, k) => [118 + k * 122, 1050 + (k % 2 ? -62 : 62)]);
  const avs = SLIDES.map((s, k) => `<div class="mapa-av${s.logo ? ' logo' : ''}" style="left:${posAv[k][0] - 56}px;top:${posAv[k][1] - 56}px"><img src="${img(s.logo || s.avatar)}"></div>`).join('');
  slides.push({ fundo: ['#C50768', '#6E033A'], ink: CREME, prox: ['primeira parada', SLIDES[0].bairro],
    html: `<div class="bloco capa" style="top:150px"><div class="k">Roteiro da Kombú</div><h1>8 lugares em Manaus para provar kombucha</h1><p>De Adrianópolis ao Tarumã. Siga a rota.</p></div>${avs}<img class="marca" style="bottom:auto;top:1190px" src="${assinatura(CREME)}">` });
  SLIDES.forEach((s, k) => {
    const ink = corDe(s);
    const prox = k < SLIDES.length - 1 ? ['próxima parada', SLIDES[k + 1].bairro] : ['última parada', 'o seu bairro'];
    const topo = `<div class="avatar${s.logo ? ' logo' : ''}"><img src="${img(s.logo || s.avatar)}" alt=""></div>`;
    slides.push({ fundo: [s.clara, s.funda], ink, pin: { x: 120, y: [170, 182, 164, 178, 168, 184, 166, 176][k], nome: s.bairro }, prox,
      html: `<div class="chao"></div><div class="topo">${topo}<h2 class="nome">${esc(s.nome)}</h2></div><p class="end"><b>${esc(s.handle)}</b>${esc(s.endereco)}<br>${esc(s.bairro)}</p><div class="sombra" style="right:104px;bottom:106px;width:240px"></div><img class="garrafa" src="${s.garrafa || garrafa(s.sabor)}" alt=""><img class="marca" src="${assinatura(ink)}">` });
  });
  slides.push({ fundo: [CREME, '#F1E6D4'], ink: TINTA, pin: { x: 120, y: 176, nome: 'Chegada' },
    html: `<div class="fecho" style="color:#1B2F18"><h2>Qual dessas paradas fica no seu caminho?</h2><div class="fio"></div><p>A Kombú é feita em Manaus, em pequenos lotes, desde 2017.</p></div><img class="marca centro" src="${assinatura(TINTA)}">` });
  // rota: capa (faixa dos avatares, sobe pela direita), depois uma parada por lâmina
  const pts = posAv.map(([x, y]) => [x, y]);
  pts.push([1010, 760], [1040, 300]);
  const bordas = [];
  for (let j = 0; j < slides.length - 1; j++) {
    const y = j === 0 ? 150 : 104;
    pts.push([(j + 1) * W, y]);
    bordas.push({ x: (j + 1) * W, y, rot: 0 });
    pts.push([(j + 1) * W + slides[j + 1].pin.x, slides[j + 1].pin.y]);
  }
  return { id: '33-onde-encontrar', slides, rota: caminho(pts), bordas, veiculo: '🛵', espelho: true };
}
