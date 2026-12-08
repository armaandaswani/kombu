// Posts de feed a partir do folheto "Casa Agridoce apresenta Kombú" (dono, 30/11/2026):
// - capa: "<parceiro> apresenta Kombú", uma por parceiro, publicada com o parceiro como collab;
// - sabores: a página de sabores do verso, como post próprio.
// A Casa Agridoce tem garrafas de 300 ml com rótulo próprio; os outros parceiros, as garrafas oficiais de 500 ml.
// Uso: node gerar.mjs            → saida/capa-<parceiro>.jpg e saida/sabores.jpg (1080 × 1350)
//      POST=1 node gerar.mjs     → versão de post: sem "Pergunte quais sabores..." (frase recusada pelo dono em 01/12)
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { produtoReal } from '../2026-12-05-fotos-reais/garrafas-reais.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const ig = path.resolve(here, '../..');
const site = path.resolve(ig, '../..');
const { chromium } = await import(pathToFileURL(path.join(site, 'scripts/browser/node_modules/playwright/index.mjs')));
const url = (p) => pathToFileURL(p).href;
const img = (n) => url(path.join(here, 'img', n));
const oficial = (s) => url(path.join(ig, 'assets/bottles', s + '.webp'));

let fonts = '';
for (const f of ['Playfair+Display.css', 'Plus+Jakarta+Sans.css']) {
  const css = await fs.readFile(path.join(ig, 'fonts', f), 'utf8');
  fonts += css.replace(/https:\/\/fonts\.gstatic\.com\/[^)]+/g, (u) => url(path.join(ig, 'fonts', u.split('/').pop())));
}
const rad = path.join(ig, 'claude-propostas/2026-11-03-direcao-criativa/render/fonts');
fonts += `@font-face{font-family:'Radley';font-style:italic;src:url(${url(path.join(rad, 'radley-italic.woff2'))}) format('woff2')}@font-face{font-family:'Radley';font-style:normal;src:url(${url(path.join(rad, 'radley.woff2'))}) format('woff2')}`;

// Mesma ordem de cor do folheto (quente para frio). [arquivo da garrafa Agridoce, arquivo oficial, nome, linha curta]
const SABORES = [
  ['maracuja', 'maracuja', 'Maracujá', 'Tropical, ácida e refrescante.'],
  ['jasmim-manga', 'manga-jasmim', 'Manga & Jasmim', 'Manga madura com o perfume do jasmim.'],
  ['imunidade', 'imunidade', 'Imunidade', 'Limão, gengibre e cúrcuma.'],
  ['maca-canela', 'maca-canela', 'Maçã & Canela', 'Maçã e canela em pau.'],
  ['goiaba', 'goiaba', 'Goiaba', 'Suave e naturalmente frutada.'],
  ['rosas-cardamomo', 'rosas-cardamomo', 'Rosas & Cardamomo', 'Pétalas de rosa e cardamomo.'],
  ['frutas-vermelhas', 'frutas-vermelhas', 'Frutas Vermelhas', 'Morango, blueberry e cranberry.'],
  ['hibisco-anis-estrelado', 'hibisco-anis', 'Hibisco & Anis Estrelado', 'Floral, ácida e aromática.'],
  ['uva', 'uva', 'Uva', 'Encorpada e refrescante.'],
  ['flor-fada-azul-blueberry', 'flor-fada-blueberry', 'Flor Fada Azul & Blueberry', 'A cor vem da flor e da fruta.'],
  ['lavanda-limao', 'lavanda-limao', 'Lavanda & Limão', 'Cítrica, com o perfume da lavanda.'],
  ['pera-alecrim', 'pera-alecrim', 'Pêra & Alecrim', 'O frescor da pêra com alecrim.'],
];

// Parceiros (vault, Onde encontrar a Kombú). avatar = foto de perfil do Instagram do parceiro (150 px,
// baixada com OK do dono em 30/11/2026), num círculo com o nome embaixo; sem logo nem avatar, só o nome.
// O Solar Café Regional fica fora: sem destaque próprio (decisão do dono).
export const PARCEIROS = [
  { id: 'casa-agridoce', nome: 'Casa Agridoce', handle: '@casaagridoceam', logo: 't-logo-agridoce.png', agridoce: true },
  { id: 'divina-terra', avatar: 'logo-divina-terra.jpg', nome: 'Divina Terra', handle: '@divinaterramanaus' },
  { id: 'dolce-vita', avatar: 'logo-dolce-vita.jpg', nome: 'Gelateria Dolce Vita', handle: '@ladolcevitagelataria' },
  { id: 'cafeteria-garden', avatar: 'logo-cafeteria-garden.jpg', nome: 'Cafeteria Garden', handle: '@cafeteriagarden_' },
  { id: 'salgados-veganos', avatar: 'logo-salgados-veganos.jpg', nome: 'Salgados Veganos Manaus', handle: '@salgadosveganosmanaus' },
  { id: 'mesa-verde', avatar: 'logo-mesa-verde.jpg', nome: 'Restaurante Mesa Verde', handle: '@mesa_verde_restaurante_vegano' },
  // Anntipastti: só a Manga & Jasmim (dono, 01/12/2026: "não trabalha com a de peras, faz o deles a de manga e jasmim").
  { id: 'anntipastti', avatar: 'logo-anntipastti.jpg', nome: 'Anntipastti', handle: '@anntipastti', so: ['manga-jasmim'] },
];

// Frase da capa: a do folheto, escolhida pelo dono para a gráfica e igual à bio do Instagram.
const TAG = process.env.TAG ?? 'Refrigerante probiótico, natural e saudável.';
const LEMA = 'Kombucha é um chá fermentado: levemente ácido, refrescante e com gás natural da própria fermentação. Feita em Manaus com frutas, flores e especiarias.';

const ramo = (w = 300) => `<svg class="ramo" width="${w}" viewBox="0 0 230 24" aria-hidden="true"><g fill="none" stroke="#B8913F" stroke-width="1.1" stroke-linecap="round"><path d="M4 12H92M138 12H226"/></g><rect x="111.5" y="8.5" width="7" height="7" transform="rotate(45 115 12)" fill="#B8913F"/><circle cx="101" cy="12" r="1.6" fill="#B8913F"/><circle cx="129" cy="12" r="1.6" fill="#B8913F"/></svg>`;
const garrafa = (s, agridoce) => (agridoce ? img(`t-${s[0]}.png`) : oficial(s[1]));
// 07/12/2026 (dono: "faz outras garrafas pelo chatgpt para ficarem realisticas"): na prateleira das garrafas oficiais entra o
// recorte real do ChatGPT (garrafas-reais.mjs), do mesmo tamanho e na mesma base do render; Frutas Vermelhas e Imunidade
// seguem com o render (sem garrafa real aprovada). O slot tem a largura do render (1/3 da altura), para o espaçamento não mudar.
const naPrateleira = (s, agridoce, uma) => {
  if (agridoce) return `<img src="${garrafa(s, true)}" alt="">`;
  // Garrafa única (Anntipastti): revisor 07/12 recusou a de 265 px ("a marca parece pequena", rótulo ilegível). Agora
  // 400 px, sem o ornamento, com avatar menor e o bloco de texto mais alto (.capa.uma).
  const h = uma ? 400 : 225;
  const w = Math.round(h / 3);
  const real = produtoReal(s[1], h, w / 2, h, { sombra: false });
  return real ? `<div class="slot" style="width:${w}px;height:${h}px">${real}</div>` : `<img src="${oficial(s[1])}" alt="">`;
};

const CSS = `${fonts}
*{box-sizing:border-box;margin:0;padding:0}
:root{--tinta:#2C3A20;--oliva:#55602B;--ouro:#B8913F;--suave:#4A4F3E}
html,body{width:1080px;height:1350px}
body{color:var(--tinta);background:#EADED8 url(${img('papel.jpg')}) center/cover;position:relative;overflow:hidden}
.ramo{display:block;margin:0 auto}
.capa{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;text-align:center;padding-top:70px}
.capa .agri{height:300px}
.capa .nome{font-family:'Playfair Display',serif;font-weight:600;font-size:76px;line-height:1.05;color:var(--oliva);max-width:880px;margin-top:70px;text-wrap:balance}
.capa .avatar{width:220px;height:220px;border-radius:50%;overflow:hidden;box-shadow:0 0 0 5px #F3EADF,0 0 0 7px var(--ouro),0 10px 24px rgba(60,40,30,.25);margin-top:10px}.capa .avatar img{width:100%;height:100%;object-fit:cover}
.capa .nome.curto{font-size:50px;margin-top:30px}
.capa .apresenta{font-family:'Radley',serif;font-style:italic;font-size:34px;color:var(--oliva);margin:22px 0 14px}
.capa .kombu{height:88px}
.capa .tag{font-family:'Playfair Display',serif;font-weight:700;font-size:40px;line-height:1.2;margin:34px 90px 0}
.capa .lema{font-family:'Radley',serif;font-style:italic;font-size:27px;line-height:1.5;color:var(--suave);margin:12px 110px 26px;text-wrap:balance}
.capa .prateleira{position:absolute;left:60px;right:60px;bottom:235px;height:240px;display:flex;justify-content:space-between;align-items:flex-end}
.capa .prateleira img{height:220px;filter:drop-shadow(0 5px 4px rgba(60,40,30,.28))}
.capa .prateleira.of img{height:225px}
.capa.uma{padding-top:40px}.capa.uma .avatar{width:180px;height:180px}
.capa .prateleira.uma{justify-content:center;left:422px;right:422px;height:410px;bottom:180px}.capa .prateleira.uma img{height:400px}
.capa .sob.uma{bottom:44px;padding:0 150px}.capa .sob.uma h2{line-height:1.25;text-wrap:balance}
.capa .prateleira .slot{position:relative;flex:none}
.capa .prateleira::after{content:'';position:absolute;left:-12px;right:-12px;bottom:-1px;height:2px;background:var(--ouro)}
.capa .sob{position:absolute;left:0;right:0;bottom:112px;text-align:center}
.capa .sob h2{font-family:'Playfair Display',serif;font-weight:700;font-size:38px}
.capa .sob p{font-family:'Radley',serif;font-style:italic;font-size:27px;color:var(--suave);margin-top:8px}
.sab{position:absolute;inset:0;padding:56px 60px 0;text-align:center}
.sab .kk{height:64px;display:block;margin:0 auto 12px}
.sab h2{font-family:'Playfair Display',serif;font-weight:700;font-size:72px;line-height:1}
.sab .sub{font-family:'Radley',serif;font-style:italic;font-size:28px;color:var(--suave);margin-top:10px}
.sab .shelves{margin-top:34px}
.sab .shelf{display:grid;grid-template-columns:repeat(4,1fr);column-gap:22px}
.sab .shelf+.shelf{margin-top:26px}
.sab .gar{height:158px;display:flex;justify-content:center;align-items:flex-end;position:relative}
.sab .gar::after{content:'';position:absolute;left:-10px;right:-10px;bottom:-1px;height:2px;background:var(--ouro)}
.sab .gar img{height:158px;filter:drop-shadow(0 5px 4px rgba(60,40,30,.28))}
.sab figcaption{padding-top:14px}
.sab h4{font-family:'Playfair Display',serif;font-weight:700;font-size:25px;line-height:1.15}
.sab figcaption p{font-family:'Radley',serif;font-style:italic;font-size:21px;line-height:1.3;color:var(--suave);margin-top:4px}
.sab .pe{position:absolute;left:70px;right:70px;bottom:52px;border-top:2px solid var(--ouro);padding-top:20px;display:flex;justify-content:space-between;align-items:center;text-align:left}
.sab .pe .pergunte{font-family:'Radley',serif;font-style:italic;font-size:26px;color:var(--suave)}
.sab .pe .nao{font-family:'Plus Jakarta Sans',sans-serif;font-size:19px;color:var(--suave);margin-top:8px}
.sab .pe .k{height:60px}
`;

const capa = (p) => {
  const ml = p.agridoce ? 300 : 500;
  const topo = p.logo ? `<img class="agri" src="${img(p.logo)}" alt="${p.nome}">`
    : p.avatar ? `<div class="avatar"><img src="${img(p.avatar)}" alt=""></div><h1 class="nome curto">${p.nome}</h1>`
    : `<h1 class="nome">${p.nome}</h1>`;
  return `<section class="capa${p.so ? ' uma' : ''}">${topo}<p class="apresenta">apresenta</p><img class="kombu" src="${img('k-assinatura.png')}" alt="Kombú">
<h2 class="tag">${TAG}</h2><p class="lema">${LEMA}</p>${p.so ? '' : ramo(330)}
<div class="prateleira${p.agridoce ? '' : ' of'}${p.so ? ' uma' : ''}">${(p.so ? SABORES.filter((s) => p.so.includes(s[1])) : SABORES).map((s) => naPrateleira(s, p.agridoce, p.so)).join('')}</div>
<div class="sob${p.so ? ' uma' : ''}"><h2>${p.so ? `A escolha da casa é a ${SABORES.find((s) => s[1] === p.so[0])[2].replace(/ /g, ' ')}, em garrafa de ${ml} ml.` : `Doze sabores, em garrafas de ${ml} ml.`}</h2>${process.env.POST === '1' ? '' : '<p>Pergunte quais sabores estão disponíveis no dia.</p>'}</div></section>`;
};

const sabores = () => {
  const prat = [0, 4, 8].map((i) => `<div class="shelf">${SABORES.slice(i, i + 4).map((s) => `<figure><div class="gar"><img src="${oficial(s[1])}" alt=""></div><figcaption><h4>${s[2]}</h4><p>${s[3]}</p></figcaption></figure>`).join('')}</div>`).join('');
  return `<section class="sab"><img class="kk" src="${img('k-k.png')}" alt="Kombú"><h2>Sabores</h2><p class="sub">Kombucha artesanal em garrafas de 500 ml.</p>
<div class="shelves">${prat}</div>
<div class="pe"><div><p class="pergunte">Sirva gelada e veja onde encontrar no link da bio.</p><p class="nao">Sem conservantes, corantes ou aromatizantes artificiais.</p></div><img class="k" src="${img('k-assinatura.png')}" alt="Kombú"></div></section>`;
};

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const out = path.join(here, 'saida');
  await fs.mkdir(out, { recursive: true });
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const page = await browser.newPage({ viewport: { width: 1080, height: 1350 } });
  const so = process.argv[2];
  const pecas = [...PARCEIROS.map((p) => [`capa-${p.id}`, capa(p)]), ['sabores', sabores()]].filter(([n]) => !so || n === so);
  for (const [nome, corpo] of pecas) {
    const file = path.join(out, nome + '.html');
    await fs.writeFile(file, `<!doctype html><html lang="pt-BR"><meta charset="utf-8"><style>${CSS}</style><body>${corpo}</body></html>`);
    await page.goto(url(file), { waitUntil: 'load' });
    await page.evaluate(async () => { await document.fonts.ready; await Promise.all([...document.images].map((i) => i.decode().catch(() => {}))); });
    await page.screenshot({ path: path.join(out, nome + '.jpg'), type: 'jpeg', quality: 92 });
    await fs.rm(file);
    console.log('ok', nome);
  }
  await browser.close();
}
