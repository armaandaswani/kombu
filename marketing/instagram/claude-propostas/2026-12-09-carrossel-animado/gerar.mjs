// Carrossel "Como servir a Kombú" (09/12/2026), o primeiro com capa animada (dono, 08/12/2026: "pode fazer a mudança
// do carrossel animado"; Worker: worker/carousel-video.mjs, lâmina com "video": true sai de <post>/<n>.mp4).
// Visual: "recorte claro" aprovado pelo dono em 01/12 (fundo claro chapado na cor do sabor, título Plus Jakarta 800,
// frase em Radley itálico, garrafa limpa com sombra de contato). Garrafas: recortes aprovados de garrafas-reais.mjs.
// Texto: texto.md (passe de texto da casa de 09/12). Fatos: vault 03 Produto/Conservação e serviço.md.
//
// Uso (Node, na pasta desta proposta):
//   node gerar.mjs laminas <pasta>          → <pasta>/2.jpg … 6.jpg (as lâminas paradas)
//   node gerar.mjs capa <A|B|C> <pasta>     → projeto hyperframes da capa animada em <pasta> (index.html + assets/)
//   node gerar.mjs folga                    → menor distância (px) entre o que se mexe e a garrafa, por opção
// A capa: A = gás em traço (o motivo do post 51, aprovado), subindo dos dois lados da garrafa;
//         B = limão e lavanda (recortes do ChatGPT, ingredientes/v2-*.png) girando em volta da garrafa;
//         C = os mesmos ingredientes flutuando parados em volta, balançando devagar.
// Em todas: a garrafa fica parada, de pé e inteira; nada passa na frente dela; loop perfeito de T segundos
// (todo movimento tem um número inteiro de ciclos em T); o quadro 0 já é a capa completa (vira o 1.jpg).
import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import { pathToFileURL, fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { produtoReal, GPT } from '../2026-12-05-fotos-reais/garrafas-reais.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const ig = path.resolve(here, '../..');
const url = (p) => pathToFileURL(p).href;
const W = 1080, H = 1350, TINTA = '#16352A', T = 6;
const BG = '#ECE2F4', LAVANDA = '#6C4E9E'; // lilás do sabor, mais fundo (revisor 09/12: o #8366B1 tinha contraste 3,7:1)
const FONTE_JAKARTA = path.join(ig, 'fonts/LDIoaomQNQcsA88c7O9yZ4KMCoOg4Ko20yygg_vb.woff2'); // latin, variável 200–800
const FONTE_RADLEY = path.join(ig, 'claude-propostas/2026-11-03-direcao-criativa/render/fonts/radley-italic.woff2');
const MARCA = path.join(ig, 'assets/brand/kombu-assinatura-mono-escura.png');
const GSAP = path.join(os.homedir(), 'Desktop/Xtras/claude/videos/2026-12-02-story-aniversario-animado/modelo/assets/js/gsap.min.js');
const CENA_COPO = path.join(ig, 'claude-propostas/2026-12-02-stories/cenas/abre-1208-blueberry.png'); // aprovada, publicada em 07/12
const ROTULO_AVISOS = path.join(here, 'rotulo/lavanda-avisos.png'); // recorte do rótulo oficial (pdftoppm -r 1200, pág. 5)

const texto = {
  capaTitulo: 'Como servir a Kombú<br>em quatro passos.',
  capaFrase: 'Ela não tem conservante, e isso muda o jeito de guardar e de servir.',
};
const TAM_TITULO = 88; // um tamanho só de título nas seis lâminas (revisor, 09/12)

// ---------- peças comuns ----------
const fontesCss = (j, r) => `@font-face{font-family:'Plus Jakarta Sans';font-style:normal;font-weight:200 800;src:url(${j}) format('woff2')}
@font-face{font-family:'Radley';font-style:italic;font-weight:400;src:url(${r}) format('woff2')}`;
// O ponto final da Plus Jakarta 800 fica solto da última letra: encosta com margem negativa (como nos posts 53 e 61).
// A vírgula tem a mesma folga: encosta igual (revisor 09/12: 12–13 px contra 5–7 px antes do ponto).
const encosta = (txt, tam) => txt.replace(/,/g, `<span style="margin-left:${-Math.round(tam * 0.07)}px">,</span>`).replace(/\.$/, `<span style="margin-left:${-Math.round(tam * 0.07)}px">.</span>`);
const titulo = (txt, tam, top, largura = 920, ls = -4) => `<div class="t" style="position:absolute;left:84px;top:${top}px;max-width:${largura}px;font:800 ${tam}px/.98 'Plus Jakarta Sans';letter-spacing:${ls}px;word-spacing:5px;color:${TINTA}">${encosta(txt, tam)}</div>`;
const frase = (txt, top, largura = 720) => `<div class="f" style="position:absolute;left:88px;top:${top}px;max-width:${largura}px;font:400 italic 44px/1.32 Radley,serif;color:${TINTA}">${txt}</div>`;
// "Passo N" em texto simples na cor do sabor (o selo com contorno lia como carimbo)
const passo = (n) => `<div style="position:absolute;left:86px;top:92px;color:${LAVANDA};font:800 38px/1 'Plus Jakarta Sans';letter-spacing:-0.5px">Passo ${n}</div>`;
const marca = (src) => `<img src="${src}" style="position:absolute;left:80px;bottom:84px;width:128px">`;

// Geometria da garrafa do ChatGPT (mesma conta do produtoReal), para a capa usar o PNG copiado em assets/.
function garrafaGeo(slug, h, x, baseY) {
  const k = GPT[slug], e = h / k.alt;
  return { left: x - k.cx * e * k.sx, top: baseY - k.base * e, w: k.w * e * k.sx, h: k.h * e, src: k.src, corpo: 0.336 * h, alt: h, x, baseY };
}
const sombraHtml = (h, x, baseY) => { const w = h * 0.36; return `<div style="position:absolute;left:${x - w * 0.8}px;top:${baseY - 24}px;width:${w * 1.6}px;height:48px;border-radius:50%;background:radial-gradient(closest-side,rgba(22,53,42,.30),rgba(22,53,42,0))"></div>`; };

// ---------- capa: posição da garrafa por opção (cada desenho pede um tamanho) ----------
const CAPAS = {
  A: { slug: 'lavanda-limao', h: 620, x: 600, base: 1240 },
  B: { slug: 'lavanda-limao', h: 500, x: 600, base: 1114 },
  C: { slug: 'lavanda-limao', h: 620, x: 540, base: 1236 },
  D: { slug: 'lavanda-limao', h: 620, x: 540, base: 1236 },
};

// Ingredientes (recortes de ingredientes/chatgpt-v1.png, matte de ferramentas/recortar.py): arquivo, tamanho original, tipo
const PECAS = {
  r1: { f: 'v2-01.png', w: 371, h: 386, tipo: 'rodela' }, r2: { f: 'v2-03.png', w: 377, h: 387, tipo: 'rodela' },
  r3: { f: 'v2-06.png', w: 380, h: 387, tipo: 'rodela' }, m1: { f: 'v2-02.png', w: 372, h: 420, tipo: 'metade' },
  l1: { f: 'v2-04.png', w: 165, h: 517, tipo: 'lavanda' }, l2: { f: 'v2-05.png', w: 153, h: 558, tipo: 'lavanda' },
  l3: { f: 'v2-07.png', w: 166, h: 506, tipo: 'lavanda' },
};
const escalaBase = (p) => (p.tipo === 'lavanda' ? 160 / p.h : 114 / p.w); // lavanda com 160 px de altura; limão com 114 px de largura
const ESCALA = { B: 1, C: 1.3, D: 1.15 }; // C e D têm poucas peças: maiores, para a capa não ficar vazia
// B: coroa de 12 peças, limão e lavanda alternados (as repetidas entram espelhadas)
const ITENS_B = ['r1', 'l1', 'm1', 'l2', 'r2', 'l3', 'r3', 'l1', 'r1', 'l2', 'm1', 'l3'].map((id, k) => ({ ...PECAS[id], flip: k >= 6 ? -1 : 1 }));
// C: seis peças paradas no ar, três de cada lado, espelhadas por tipo no eixo da garrafa (x 540):
// meio limão no alto, rodela no meio, ramo de lavanda embaixo; o lado direito é o espelho do esquerdo.
const ITENS_C = ['m1', 'r1', 'l1', 'm1', 'r3', 'l1'].map((id, k) => ({ ...PECAS[id], flip: k >= 3 ? -1 : 1 }));
// D: seis peças subindo devagar como bolhas, três de cada lado: duas na faixa de fora, uma na de dentro,
// que sobe ao lado da garrafa e some mais baixo; todas a 45 px ou mais da garrafa (revisor 09/12: nada roçando).
const ITENS_D = ['r1', 'l1', 'm1', 'r3', 'l3', 'm1'].map((id, k) => ({ ...PECAS[id], flip: k >= 3 ? -1 : 1 }));
const FAIXAS_D = [ // x da faixa, y onde nasce e onde some, fase (no quadro 0 as seis estão visíveis), ondulação, giro
  { x: 190, y0: 1080, y1: 575, fase: 0.15, onda: 9, r0: -12 }, { x: 190, y0: 1080, y1: 575, fase: 0.65, onda: 9, r0: 12 },
  { x: 306, y0: 1190, y1: 685, fase: 0.618, onda: 5, r0: -12 },
  { x: 890, y0: 1080, y1: 575, fase: 0.28, onda: 9, r0: -12 }, { x: 890, y0: 1080, y1: 575, fase: 0.78, onda: 9, r0: 12 },
  { x: 774, y0: 1190, y1: 685, fase: 0.748, onda: 5, r0: -12 },
];

// Órbita (opção B): elipse no plano da imagem, em volta da garrafa; maior embaixo (sensação de profundidade).
const ORB = { cx: 600, cy: 876, rx: 330, ry: 360 };
// Pontos fixos (opção C): em volta da garrafa, longe do corpo dela.
const PONTOS_ESQ = [{ x: 255, y: 690, r0: -14, ph: 0 }, { x: 190, y: 884, r0: 12, ph: 0.5 }, { x: 318, y: 1060, r0: 8, ph: 0.7 }];
const PONTOS = [...PONTOS_ESQ.map((p) => ({ ...p, dir: 1 })), ...PONTOS_ESQ.map((p) => ({ ...p, x: 1080 - p.x, r0: -p.r0, ph: p.ph + Math.PI, dir: -1 }))];

// Gás (opção A): círculos em traço, como no post 51, em fileiras que sobem como as bolhas de um copo:
// cada fileira sai de um ponto embaixo, as bolhas crescem e aceleram enquanto sobem, o caminho ondula devagar.
const CORRENTES = [
  { x: 255, lean: -46, y0: 1385, y1: 540, n: 7, ciclos: 2, r0: 4, r1: 17, amp: 7, onda: 1.1, ph: 0.0, op: 0.75 },
  { x: 345, lean: -24, y0: 1385, y1: 600, n: 6, ciclos: 2, r0: 3, r1: 13, amp: 6, onda: 1.4, ph: 0.35, op: 0.6 },
  { x: 428, lean: -10, y0: 1385, y1: 780, n: 5, ciclos: 3, r0: 3, r1: 9, amp: 4, onda: 1.0, ph: 0.7, op: 0.5 },
  { x: 772, lean: 10, y0: 1385, y1: 760, n: 5, ciclos: 3, r0: 3, r1: 9, amp: 4, onda: 1.2, ph: 0.15, op: 0.5 },
  { x: 855, lean: 24, y0: 1385, y1: 580, n: 6, ciclos: 2, r0: 3, r1: 13, amp: 6, onda: 1.3, ph: 0.55, op: 0.6 },
  { x: 945, lean: 46, y0: 1385, y1: 520, n: 7, ciclos: 2, r0: 4, r1: 17, amp: 7, onda: 1.0, ph: 0.85, op: 0.75 },
];

// Mesmo cálculo no Node (folga) e na página (render): devolve a posição de cada peça no tempo t.
const CALC = `
function estadoB(t, T, ORB, ING, esc) {
  return ING.map((p, k) => {
    const th = Math.PI / 2 + (2 * Math.PI * k) / ING.length + (2 * Math.PI * t) / T;
    const x = ORB.cx + ORB.rx * Math.cos(th), y = ORB.cy + ORB.ry * Math.sin(th);
    const s = esc[k] * (0.84 + 0.24 * (1 + Math.sin(th)) / 2);
    const tx = -ORB.rx * Math.sin(th), ty = ORB.ry * Math.cos(th);
    let rot;
    if (p.tipo === 'lavanda') rot = (Math.atan2(-tx, ty) * 180) / Math.PI + 10 * Math.sin((2 * Math.PI * t) / T + k);
    else if (p.tipo === 'rodela') rot = k * 40 + (360 * t) / T;
    else rot = -20 + 18 * Math.sin((2 * Math.PI * t) / T + k);
    return { x, y, s, rot };
  });
}
function estadoC(t, T, PONTOS, ING, esc) {
  return ING.map((p, k) => {
    // cada lado balança como o espelho do outro, meio ciclo defasado (dir = -1 no lado direito)
    const q = PONTOS[k], f = (2 * Math.PI * t) / T + q.ph;
    const y = q.y + 24 * Math.sin(f), x = q.x + q.dir * 9 * Math.cos(f); // ±24 px: o balanço aparece no celular (revisor 09/12)
    const rot = q.r0 + q.dir * 12 * Math.sin(f + 0.6);
    return { x, y, s: esc[k], rot };
  });
}
function estadoD(t, T, FAIXAS, ING, esc) {
  return ING.map((p, k) => {
    const f = FAIXAS[k], u = (t / T + f.fase) % 1;
    const y = f.y0 - (f.y0 - f.y1) * (0.75 * u + 0.25 * u * u); // sobe acelerando um pouco, como bolha
    const x = f.x + f.onda * Math.sin(2 * Math.PI * (u + f.fase));
    // nasce do tamanho zero e cresce (bolha se formando); no alto encolhe até zero. Opaca o tempo todo,
    // só os primeiros e últimos quadros (peça com menos de 12% do tamanho) fazem a transição.
    const g = Math.min(1, u / 0.16, (1 - u) / 0.16), ge = 1 - (1 - g) * (1 - g);
    const op = Math.min(1, ge * 8);
    const rot = (p.flip || 1) * ((p.tipo === 'rodela' ? 70 * u : 14 * Math.sin(2 * Math.PI * u)) + f.r0); // lado direito espelhado
    return { x, y, s: esc[k] * ge, rot, op };
  });
}
function estadoA(t, T, CORRENTES) {
  const out = [];
  CORRENTES.forEach((c) => {
    for (let j = 0; j < c.n; j++) {
      const u = ((c.ciclos * t) / T + j / c.n) % 1;
      const y = c.y0 - (c.y0 - c.y1) * Math.pow(u, 1.45);
      const x = c.x + c.lean * u + c.amp * Math.sin(2 * Math.PI * (c.onda * u + t / T + c.ph));
      const env = u > 0.86 ? Math.max(0, (1 - u) / 0.14) : 1;
      out.push({ x, y, r: c.r0 + (c.r1 - c.r0) * u, op: c.op * env });
    }
  });
  return out;
}`;
// eslint-disable-next-line no-new-func
const { estadoA, estadoB, estadoC, estadoD } = new Function(`${CALC}; return { estadoA, estadoB, estadoC, estadoD };`)();

// ---------- capa (projeto hyperframes) ----------
async function capa(opcao, pasta) {
  const assets = path.join(pasta, 'assets');
  await fs.mkdir(path.join(assets, 'fonts'), { recursive: true });
  await fs.mkdir(path.join(assets, 'js'), { recursive: true });
  const CAPA = CAPAS[opcao];
  const g0 = garrafaGeo(CAPA.slug, CAPA.h, CAPA.x, CAPA.base);
  // garrafa já no tamanho de tela, em posição inteira: o navegador a desenha 1:1, igual em todos os quadros
  const g = { left: Math.round(g0.left), top: Math.round(g0.top), w: Math.round(g0.w), h: Math.round(g0.h) };
  execFileSync('python3', [path.join(here, 'ferramentas/redimensionar.py'), fileURLToPath(g0.src), path.join(assets, 'garrafa.png'), String(g.w), String(g.h)]);
  await fs.copyFile(MARCA, path.join(assets, 'marca.png'));
  await fs.copyFile(FONTE_JAKARTA, path.join(assets, 'fonts/plus-jakarta.woff2'));
  await fs.copyFile(FONTE_RADLEY, path.join(assets, 'fonts/radley-italic.woff2'));
  await fs.copyFile(GSAP, path.join(assets, 'js/gsap.min.js'));
  let movel = '', dados = '';
  if (opcao === 'A') {
    const B = estadoA(0, T, CORRENTES);
    movel = `<svg id="gas" width="${W}" height="${H}" style="position:absolute;left:0;top:0">${B.map((b, k) => `<circle id="b${k}" cx="0" cy="0" r="4" fill="none" stroke="${TINTA}" stroke-width="3" opacity="0"/>`).join('')}</svg>`;
    dados = `const CORRENTES=${JSON.stringify(CORRENTES)};
function render(t){estadoA(t,T,CORRENTES).forEach((e,k)=>{const c=document.getElementById('b'+k);c.setAttribute('cx',e.x.toFixed(2));c.setAttribute('cy',e.y.toFixed(2));c.setAttribute('r',e.r.toFixed(2));c.setAttribute('opacity',e.op.toFixed(3));});}`;
  } else {
    const ING = { B: ITENS_B, C: ITENS_C, D: ITENS_D }[opcao];
    const esc = ING.map((p) => escalaBase(p) * ESCALA[opcao]);
    for (const f of new Set(ING.map((p) => p.f))) await fs.copyFile(path.join(here, 'ingredientes', f), path.join(assets, f));
    movel = ING.map((p, k) => `<img id="p${k}" src="assets/${p.f}" style="position:absolute;left:0;top:0;width:${p.w}px;height:${p.h}px;transform-origin:50% 50%;filter:drop-shadow(0 16px 14px rgba(22,53,42,.16))">`).join('');
    const fn = { B: `estadoB(t,T,ORB,ING,esc)`, C: `estadoC(t,T,PONTOS,ING,esc)`, D: `estadoD(t,T,FAIXAS_D,ING,esc)` }[opcao];
    dados = `const ING=${JSON.stringify(ING)},esc=${JSON.stringify(esc)},ORB=${JSON.stringify(ORB)},PONTOS=${JSON.stringify(PONTOS)},FAIXAS_D=${JSON.stringify(FAIXAS_D)};
function render(t){${fn}.forEach((e,k)=>{const p=ING[k],el=document.getElementById('p'+k);el.style.transform='translate('+(e.x-p.w/2).toFixed(2)+'px,'+(e.y-p.h/2).toFixed(2)+'px) rotate('+e.rot.toFixed(2)+'deg) scale('+(e.s*p.flip).toFixed(4)+','+e.s.toFixed(4)+')';el.style.opacity=(e.op===undefined?1:e.op).toFixed(3);});}`;
  }
  const html = `<!doctype html>
<html lang="pt-BR">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=${W}, height=${H}" />
    <script src="assets/js/gsap.min.js"></script>
    <style>
      ${fontesCss('assets/fonts/plus-jakarta.woff2', 'assets/fonts/radley-italic.woff2')}
      * { margin: 0; padding: 0; box-sizing: border-box; }
      html, body { width: ${W}px; height: ${H}px; overflow: hidden; background: ${BG}; -webkit-font-smoothing: antialiased; }
      #fundo { position: absolute; inset: 0; background: ${BG}; }
      .camada { position: absolute; inset: 0; }
    </style>
  </head>
  <body>
    <div id="root" data-composition-id="main" data-start="0" data-duration="${T}" data-width="${W}" data-height="${H}">
      <div id="fundo" class="clip" data-start="0" data-duration="${T}" data-track-index="0" style="z-index:1"></div>
      <div id="movel" class="clip camada" data-start="0" data-duration="${T}" data-track-index="1" style="z-index:2" data-layout-allow-overflow data-layout-ignore><div id="movel-in" class="camada">${movel}</div></div>
      <div id="produto" class="clip camada" data-start="0" data-duration="${T}" data-track-index="2" style="z-index:3">${sombraHtml(CAPA.h, CAPA.x, CAPA.base)}<img id="garrafa" src="assets/garrafa.png" style="position:absolute;left:${g.left.toFixed(2)}px;top:${g.top.toFixed(2)}px;width:${g.w.toFixed(2)}px;height:${g.h.toFixed(2)}px"></div>
      <div id="textos" class="clip camada" data-start="0" data-duration="${T}" data-track-index="3" style="z-index:4">${titulo(texto.capaTitulo, TAM_TITULO, 110)}${frase(texto.capaFrase, 316, 720)}${marca('assets/marca.png')}</div>
    </div>
    <script>
      ${CALC}
      const T=${T};
      ${dados}
      render(0);
      const st = { t: 0 };
      const tl = gsap.timeline({ paused: true });
      tl.to(st, { t: T, duration: T, ease: 'none', onUpdate: () => render(st.t) }, 0);
      window.__timelines = window.__timelines || {};
      window.__timelines["main"] = tl;
    </script>
  </body>
</html>
`;
  await fs.writeFile(path.join(pasta, 'index.html'), html);
  console.log('capa', opcao, pasta);
}

// ---------- folga: nada passa na frente da garrafa ----------
function folga() {
  // Silhueta da garrafa em faixas: tampa e gargalo (meia largura 0,095 h), ombro em 4 degraus, corpo (0,168 h).
  const distGarrafa = ({ x: gx, h: gh, base: gb }) => {
    const faixas = [[gb - gh, gb - 0.8 * gh, 0.095 * gh]];
    for (let i = 0; i < 4; i++) faixas.push([gb - (0.8 - 0.03 * i) * gh, gb - (0.77 - 0.03 * i) * gh, (0.095 + ((i + 1) / 4) * 0.073) * gh]);
    faixas.push([gb - 0.68 * gh, gb, 0.168 * gh]);
    const dRet = (px, py, [y1, y2, hw]) => { const dx = Math.max(gx - hw - px, 0, px - (gx + hw)), dy = Math.max(y1 - py, 0, py - y2); return dx || dy ? Math.hypot(dx, dy) : -1; };
    return (px, py) => Math.min(...faixas.map((f) => dRet(px, py, f)));
  };
  const pontosDaPeca = (p, e) => { // contorno aproximado: retângulo girado da peça (8 pontos por lado)
    const w = p.w * e.s, h = p.h * e.s, a = (e.rot * Math.PI) / 180, out = [];
    if (p.tipo === 'rodela') { for (let i = 0; i < 32; i++) out.push([e.x + 0.46 * w * Math.cos(i * Math.PI / 16), e.y + 0.46 * w * Math.sin(i * Math.PI / 16)]); return out; } // rodela é redonda
    for (let i = 0; i <= 8; i++) for (const [u, v] of [[i / 8 - 0.5, -0.5], [i / 8 - 0.5, 0.5], [-0.5, i / 8 - 0.5], [0.5, i / 8 - 0.5]]) {
      const lx = u * w * (p.tipo === 'lavanda' ? 0.7 : 0.92), ly = v * h * 0.95; // margem do PNG
      out.push([e.x + lx * Math.cos(a) - ly * Math.sin(a), e.y + lx * Math.sin(a) + ly * Math.cos(a)]);
    }
    return out;
  };
  const res = {};
  for (const op of ['C', 'D']) {
    const dist = distGarrafa(CAPAS[op]);
    const ING = { B: ITENS_B, C: ITENS_C, D: ITENS_D }[op], esc = ING.map((p) => escalaBase(p) * (ESCALA[op] || 1));
    let topoForte = Infinity, logo = Infinity, min = Infinity, quando = 0, topoMin = Infinity, baixoMax = 0, esqMin = Infinity, dirMax = 0;
    const marca = (px, py) => { topoMin = Math.min(topoMin, py); if (py < H) baixoMax = Math.max(baixoMax, py); esqMin = Math.min(esqMin, px); dirMax = Math.max(dirMax, px); };
    for (let f = 0; f < T * 30; f++) {
      const t = f / 30;
      if (op === 'A') {
        for (const e of estadoA(t, T, CORRENTES)) { if (e.op <= 0) continue; const d = dist(e.x, e.y) - e.r - 2; if (d < min) { min = d; quando = t; } marca(e.x - e.r, e.y - e.r); marca(e.x + e.r, e.y + e.r); }
      } else {
        const st = { B: () => estadoB(t, T, ORB, ING, esc), C: () => estadoC(t, T, PONTOS, ING, esc), D: () => estadoD(t, T, FAIXAS_D, ING, esc) }[op]();
        st.forEach((e, k) => { if (e.op !== undefined && e.op < 0.05) return; for (const [px, py] of pontosDaPeca(ING[k], e)) { if (e.op !== undefined && e.op > 0.5) topoForte = Math.min(topoForte, py); if (px < 230 && py > 1180) logo = Math.min(logo, py); const d = dist(px, py); if (d < min) { min = d; quando = t; } marca(px, py); } });
      }
    }
    res[op] = { folgaGarrafa: Math.round(min), t: quando.toFixed(2), topoMin: Math.round(topoMin), baixoMax: Math.round(baixoMax), esqMin: Math.round(esqMin), dirMax: Math.round(dirMax), garrafaTopo: CAPAS[op].base - CAPAS[op].h, topoComOpacidadeMaiorQue50: Math.round(topoForte), pecaNaAreaDoLogo: logo === Infinity ? 'nenhuma' : Math.round(logo) };
  }
  console.log(JSON.stringify(res, null, 1));
}

// ---------- lâminas paradas 2 a 6 ----------
async function laminas(pasta) {
  const { chromium } = await import(pathToFileURL(path.join(os.homedir(), 'kombu-tools/node_modules/playwright-core/index.mjs')).href);
  const prod = (slug, h, x, base) => produtoReal(slug, h, x, base);
  const mk = url(MARCA);
  const L = [];
  // 2 · Passo 1: geladeira, 0 a 5 °C (o "°C" alto segue o post aprovado da Uva; o número alinha com o topo da garrafa)
  L.push(`${passo(1)}${titulo('Guarde a Kombú<br>na geladeira.', TAM_TITULO, 166, 900)}${frase('Da compra até a hora de servir,<br>ela não sai do frio.', 372, 720)}
<div style="position:absolute;left:80px;top:613px;font:800 172px/1 'Plus Jakarta Sans';letter-spacing:-6px;color:${LAVANDA}">0 a 5<span style="font-size:84px;vertical-align:66px;letter-spacing:-2px;margin-left:8px">°C</span></div>
${prod('lavanda-limao', 600, 840, 1236)}${marca(mk)}`);
  // 3 · Passo 2: não agite. Prova: o painel do rótulo oficial de Lavanda & Limão (PDF de 30/10/2026, pág. 5),
  // em cartão como a foto da lâmina 4 (mesmas margens e mesma base)
  L.push(`${passo(2)}${titulo('Não agite<br>a garrafa.', TAM_TITULO, 166, 900)}${frase('O aviso vem impresso no rótulo.', 372, 720)}
<div style="position:absolute;left:84px;top:490px;width:912px;height:634px;border-radius:28px;overflow:hidden"><img src="${url(ROTULO_AVISOS)}" style="width:100%;height:100%;object-fit:cover;object-position:50% 50%"></div>${marca(mk)}`);
  // 4 · Passo 3: na garrafa ou no copo (cena aprovada do ChatGPT, com copo; foto em cartão como no post 63, sem sombra)
  L.push(`${passo(3)}${titulo('Sirva gelada, na garrafa<br>ou em um copo.', TAM_TITULO, 166, 940, -4.6)}
<div style="position:absolute;left:84px;top:404px;width:912px;height:720px;border-radius:28px;overflow:hidden"><img src="${url(CENA_COPO)}" style="width:100%;height:100%;object-fit:cover;object-position:50% 46%"></div>${marca(mk)}`);
  // 5 · Passo 4: combina com (as duas garrafas que a frase cita, na ordem em que ela cita; borda direita igual à das lâminas 2)
  L.push(`${passo(4)}${titulo('Combine com brunch,<br>doces ou gelato.', TAM_TITULO, 166, 940)}${frase('Lavanda&nbsp;&amp;&nbsp;Limão e Pêra&nbsp;&amp;&nbsp;Alecrim vão bem com saladas e pratos leves.', 372, 720)}
${prod('lavanda-limao', 520, 664, 1232)}${prod('pera-alecrim', 520, 854, 1232)}${marca(mk)}`);
  // 6 · Fecho: salvar e mandar (fileira centrada entre a frase e o logo)
  L.push(`${titulo('Salve para<br>a próxima Kombú.', TAM_TITULO, 110, 900)}${frase('Mande para quem também<br>tem uma na geladeira.', 316, 800)}
${['maracuja', 'hibisco-anis', 'lavanda-limao', 'pera-alecrim', 'flor-fada-blueberry'].map((s, i) => prod(s, 440, 220 + i * 160, 1030)).join('')}${marca(mk)}`);

  const css = fontesCss(url(FONTE_JAKARTA), url(FONTE_RADLEY));
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const page = await browser.newPage({ viewport: { width: W, height: H } });
  await fs.mkdir(pasta, { recursive: true });
  for (let i = 0; i < L.length; i++) {
    const f = path.join(pasta, `.l-${i}.html`);
    await fs.writeFile(f, `<!doctype html><html lang="pt-BR"><meta charset="utf-8"><style>${css}*{margin:0;padding:0;box-sizing:border-box}html,body{width:${W}px;height:${H}px;overflow:hidden}body{position:relative;background:${BG};-webkit-font-smoothing:antialiased}</style><body>${L[i]}</body></html>`);
    await page.goto(url(f), { waitUntil: 'load' });
    await page.evaluate(async () => { await document.fonts.ready; await Promise.all([...document.images].map((im) => im.decode().catch(() => {}))); });
    // conferência: nenhum texto sai da largura útil (84 px de margem)
    const fora = await page.evaluate(() => [...document.querySelectorAll('.t,.f')].filter((e) => e.getBoundingClientRect().right > 1080 - 60 || e.scrollWidth > e.clientWidth + 1).map((e) => e.textContent.slice(0, 30)));
    if (fora.length) console.log('ATENÇÃO texto largo na lâmina', i + 2, fora);
    const fim = await page.evaluate(() => [...document.querySelectorAll('.t')].map((e) => { const r = document.createRange(); r.selectNodeContents(e); return Math.round(Math.max(...[...r.getClientRects()].map((q) => q.right))); }));
    console.log('lâmina', i + 2, 'título termina em x', fim.join(','));
    await page.screenshot({ path: path.join(pasta, `${i + 2}.jpg`), type: 'jpeg', quality: 93 });
    await fs.rm(f);
  }
  await browser.close();
  console.log('laminas ok', pasta);
}

const [cmd, a, b] = process.argv.slice(2);
if (cmd === 'laminas') await laminas(path.resolve(a));
else if (cmd === 'capa') await capa(a, path.resolve(b));
else if (cmd === 'folga') folga();
else if (cmd === 'estados') { // posições quadro a quadro, para ferramentas/medir.py
  const op = a, CAPA = CAPAS[op], g0 = garrafaGeo(CAPA.slug, CAPA.h, CAPA.x, CAPA.base);
  const ING = { C: ITENS_C, D: ITENS_D }[op], esc = ING.map((p) => escalaBase(p) * ESCALA[op]);
  const quadros = [];
  for (let f = 0; f < T * 30; f++) { const t = f / 30; quadros.push(op === 'C' ? estadoC(t, T, PONTOS, ING, esc) : estadoD(t, T, FAIXAS_D, ING, esc)); }
  console.log(JSON.stringify({ ING: ING.map((p) => ({ f: p.f, w: p.w, h: p.h, flip: p.flip, tipo: p.tipo })), garrafa: { left: Math.round(g0.left), top: Math.round(g0.top), w: Math.round(g0.w), h: Math.round(g0.h), src: fileURLToPath(g0.src) }, quadros }));
}
else console.log('uso: node gerar.mjs laminas <pasta> | capa <A|B|C> <pasta> | folga');
