// "O dia / A solução" (dono, 09/12/2026): mecânica do carrossel da Kibon adaptada ao calor de Manaus.
// "calor é um problema seríssimo. Assim conseguumos trabalhar a associação da marca como solucao ao calor e etc.
//  Interessante para associar a atividades fisicas nesse estilo tambem"
// Cada lâmina tem duas fotos do ChatGPT, uma sobre a outra, com corte seco: em cima o calor, embaixo a Kombú em pé.
// O esporte (corrida, beach tennis) entra nas lâminas 2 e 3 como cenário do calor, nunca como o problema: com
// "O treino / A solução" a Kombú viraria recuperação (IN MAPA 41/2019; revisor, 09/12).
// Duas palavras por metade, alinhadas à esquerda, em área livre da cena. A legenda explica a bebida.
// Uso: node gerar.mjs [calor|dia]  →  saida/<par>/<n>.jpg (1080 × 1350)
// Cenas em cenas/<id>-cima.png e cenas/<id>-baixo.png (1536 × 1024); sem as duas, a lâmina não sai.
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const ig = path.resolve(here, '../..');
const site = path.resolve(ig, '../..');
const { chromium } = await import(pathToFileURL(path.join(os.homedir(), 'kombu-tools/node_modules/playwright-core/index.mjs')).href)
  .catch(() => import(pathToFileURL(path.join(site, 'scripts/browser/node_modules/playwright/index.mjs')).href));
const url = (p) => pathToFileURL(p).href;
const W = 1080, H = 1350, CORTE = 620; // metade de cima: 0–620; de baixo: 620–1350
const ASPECTO = 1536 / 1024;
const CREME = '#F8F1E7', VERDE = '#16352A';
const Y_CIMA = 200, Y_BAIXO = CORTE + 200; // mesmo lugar em todas as lâminas: o terço de cima de cada metade
// Cor do texto, regra fixa (revisor, 09/12): em cima é sempre dia claro e quente → verde-escuro #16352A (o do feed); embaixo é sempre sombra → creme. Contraste de pelo menos 3:1 nas duas.

let fonts = '';
for (const f of ['Playfair+Display.css']) {
  const css = await fs.readFile(path.join(ig, 'fonts', f), 'utf8');
  fonts += css.replace(/https:\/\/fonts\.gstatic\.com\/[^)]+/g, (u) => url(path.join(ig, 'fonts', u.split('/').pop())));
}

// Par de palavras: o do dono ("O dia / A solução", igual ao da Kibon) e o da casa, que muda só o de cima.
const PARES = { calor: ['O calor', 'A solução'], dia: ['O dia', 'A solução'] };

// z: zoom sobre o enquadramento "cover"; ax/ay: âncora (0 = esquerda/topo, 1 = direita/base).
// nevoa: true na metade toda; número = some até essa fração da altura (só o céu, acima do horizonte).
// garrafa: onde a garrafa está na cena, em fração da imagem (centro x, topo da tampa, base). Com ela, z/ax/ay
// saem do ALVO, e a garrafa fica na mesma caixa nas três lâminas (revisor, 09/12: o fundo e o texto ficam
// parados e a garrafa pulava 21 px e 4% de altura entre as lâminas). Medido em grade nas cenas finais.
const ALVO = { cx: 707, topo: 678.5, altura: 620 };
const LAMINAS = [
  // 1: termômetro a 34 °C. ay 0 tira do quadro o tufo de árvore no corte; a névoa quente esconde o azul frio do canto.
  { id: 'a1', cima: { z: 1, ax: 0.5, ay: 0, nevoa: true }, baixo: { garrafa: { fx: 0.67397, topo: 0.10137, base: 0.90548 } } },
  // 2: ay 0.5. A névoa fica no céu e some antes do horizonte (y ≈ 420).
  { id: 'a2', cima: { z: 1, ax: 0.5, ay: 0.5, nevoa: 0.62 }, baixo: { garrafa: { fx: 0.65662, topo: 0.07945, base: 0.91370 } } },
  // 3: ay 0.75 sobe a raquete e a bola 25 px, longe do corte (revisor, 09/12: estavam a 30 px dele).
  { id: 'a3', cima: { z: 1, ax: 0.5, ay: 0.75, nevoa: 0.6 }, baixo: { garrafa: { fx: 0.64795, topo: 0.09452, base: 0.93014 } } },
];

// Névoa de ar quente sobre o céu (revisor, 09/12: "céu branco-quente e enevoado, sem azul saturado"). Screen clareia sem acinzentar; some antes do totem, para o visor manter o contraste.
const NEVOA = (ate) => `<div style="position:absolute;inset:0;background:linear-gradient(to right,rgba(255,234,208,.55) 0%,rgba(255,230,200,.5) 40%,rgba(255,230,200,0) 57%);mix-blend-mode:screen${typeof ate === 'number' ? `;-webkit-mask-image:linear-gradient(to bottom,#000 0%,#000 ${Math.round(ate * 80)}%,transparent ${Math.round(ate * 100)}%)` : ''}"></div>`;
const existe = (p) => fs.access(p).then(() => true, () => false);
function foto(arq, top, alto, { z = 1, ax = 0.5, ay = 0.5, nevoa = false, garrafa = null }) {
  const base = Math.max(W, alto * ASPECTO);
  if (garrafa) {
    // A garrafa ocupa (base − topo) da altura da imagem; o zoom a leva à altura do ALVO, e a âncora põe o centro e a tampa no lugar.
    z = ALVO.altura / (base / ASPECTO * (garrafa.base - garrafa.topo));
    const w = base * z, h = w / ASPECTO;
    const left = ALVO.cx - garrafa.fx * w, dy = ALVO.topo - CORTE - garrafa.topo * h;
    ax = W - w < 0 ? left / (W - w) : 0.5; ay = alto - h < 0 ? dy / (alto - h) : 0.5;
    if (ax < -0.02 || ax > 1.02 || ay < -0.02 || ay > 1.02) throw new Error(`${path.basename(arq)}: ALVO fora do alcance (ax ${ax.toFixed(3)}, ay ${ay.toFixed(3)})`);
    ax = Math.min(1, Math.max(0, ax)); ay = Math.min(1, Math.max(0, ay));
  }
  const w = base * z, h = w / ASPECTO;
  const left = (W - w) * ax, dy = (alto - h) * ay;
  return `<div style="position:absolute;left:0;top:${top}px;width:${W}px;height:${alto}px;overflow:hidden"><img src="${url(arq)}" style="position:absolute;left:${left}px;top:${dy}px;width:${w}px;height:${h}px">${nevoa ? NEVOA(nevoa) : ""}</div>`;
}
// Alinhamento ótico: o pé do "A" itálico sai 13 px à esquerda do "O" (revisor, 09/12); a tinta das duas linhas começa em x 89.
const rotulo = (txt, centroY, cor = CREME) => `<div style="position:absolute;left:${txt.startsWith('A') ? 97 : 84}px;top:${centroY}px;transform:translateY(-50%);font:italic 600 100px/1 'Playfair Display',serif;letter-spacing:-1px;color:${cor};${cor === CREME ? "text-shadow:0 1px 10px rgba(0,0,0,.22)" : ""}">${txt}</div>`;

const so = process.argv[2];
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const page = await browser.newPage({ viewport: { width: W, height: H } });
for (const [nome, [cimaTxt, baixoTxt]] of Object.entries(PARES)) {
  if (so && so !== nome) continue;
  const dir = path.join(here, 'saida', nome);
  let feitas = 0;
  for (const [i, l] of LAMINAS.entries()) {
    const cima = path.join(here, 'cenas', `${l.id}-cima.png`), baixo = path.join(here, 'cenas', `${l.id}-baixo.png`);
    if (!(await existe(cima)) || !(await existe(baixo))) continue;
    await fs.mkdir(dir, { recursive: true });
    const html = `${foto(cima, 0, CORTE, l.cima)}${foto(baixo, CORTE, H - CORTE, l.baixo)}${rotulo(cimaTxt, l.yCima ?? Y_CIMA, VERDE)}${rotulo(baixoTxt, l.yBaixo ?? Y_BAIXO)}`;
    const f = path.join(here, `.n-${nome}-${i}.html`);
    await fs.writeFile(f, `<!doctype html><html lang="pt-BR"><meta charset="utf-8"><style>${fonts}*{margin:0;padding:0;box-sizing:border-box}html,body{width:${W}px;height:${H}px;overflow:hidden}body{position:relative;background:#111;-webkit-font-smoothing:antialiased}</style><body>${html}</body></html>`);
    await page.goto(url(f), { waitUntil: 'load' });
    await page.evaluate(async () => { await document.fonts.ready; await Promise.all([...document.images].map((im) => im.decode().catch(() => {}))); });
    await page.screenshot({ path: path.join(dir, `${i + 1}.jpg`), type: 'jpeg', quality: 93 });
    await fs.rm(f);
    feitas++;
  }
  if (feitas) console.log('ok', nome, feitas);
}
await browser.close();
