// Stories da Kombú, desenho novo (02/12/2026), depois do dono recusar o círculo que cortava a garrafa,
// a enquete desenhada sem voto e os textos sem objetivo. Versão 3, depois da revisão independente
// (diretor de criação sem contexto): texto das fotos ancorado acima de y=1580, pontuação encostada,
// algarismos alinhados, garrafas apoiadas num palco com reflexo, garrafa do meio do kit em cor oposta
// ao fundo, nenhum texto repetido na semana.
// Três Stories por dia: abre (foto real ou do ChatGPT) → ensina ou parceiro → kit (leva ao site).
// Cada arte sai em <id>.jpg (endereço escrito, para o publicador sem sticker) e <id>-link.jpg (faixa livre
// para o sticker do Business Suite), com stickers.json (texto, link e altura do centro do sticker).
// Uso: node gerar-stories.mjs [dia ...]   (sem dia, gera todos)
import fs from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';
import { GPT, produtoReal } from '../2026-12-05-fotos-reais/garrafas-reais.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const site = path.resolve(here, '../../../..');
const ig = path.join(site, 'marketing/instagram');
const motor = path.join(ig, 'claude-propostas/2026-11-03-direcao-criativa');
// Playwright fora do iCloud primeiro (~/kombu-tools; o iCloud tirou do disco o node_modules do repositório em 02/12/2026).
const { chromium } = await import(pathToFileURL(path.join((await import('node:os')).homedir(), 'kombu-tools/node_modules/playwright-core/index.mjs')).href)
  .catch(() => import(pathToFileURL(path.join(site, 'scripts/browser/node_modules/playwright/index.mjs')).href));
const url = (p) => pathToFileURL(p).href;
const garrafa = (s) => url(path.join(ig, 'assets/bottles', s + '.webp'));
const cena = (post, n) => url(path.join(motor, 'saida', post, `${n}-luz.png`));
const gpt = (f) => url(path.join(here, '../2026-12-02-gpt/imagens', f));
const W = 1080, H = 1920, TINTA = '#16352A', CREME = '#FBF6EC';
const LIMITE = 1580; // nada de texto abaixo daqui (barra de resposta do Story)

// Tom claro (fundo) e tom escuro (texto e fechamento) de cada sabor.
const TOM = {
  'maracuja': ['#F7E7BE', '#6B4A06'], 'frutas-vermelhas': ['#F3D9DC', '#6E1526'], 'hibisco-anis': ['#F6D8E2', '#7A1E40'],
  'flor-fada-blueberry': ['#E4DDEE', '#33203F'], 'pera-alecrim': ['#E3EDCF', '#2F4313'], 'rosas-cardamomo': ['#F5DDE3', '#7A3346'],
  'maca-canela': ['#F2E3D2', '#5C3613'], 'imunidade': ['#F8E2D0', '#7A3410'], 'goiaba': ['#F9DCDD', '#7E2530'],
  'manga-jasmim': ['#F8EACB', '#6E4A0C'], 'lavanda-limao': ['#E6E3F1', '#3D3470'], 'uva': ['#E8DDEA', '#3E1C45'],
};

let fonts = (await fs.readFile(path.join(ig, 'fonts', 'Plus+Jakarta+Sans.css'), 'utf8')).replace(/https:\/\/fonts\.gstatic\.com\/[^)]+/g, (u) => url(path.join(ig, 'fonts', u.split('/').pop())));
fonts += `@font-face{font-family:'Radley';font-style:italic;src:url(${url(path.join(motor, 'render/fonts/radley-italic.woff2'))}) format('woff2')}`;

const CSS = `*{box-sizing:border-box;margin:0}html,body{width:${W}px;height:${H}px;overflow:hidden}
body{position:relative;font-family:'Plus Jakarta Sans',sans-serif;-webkit-font-smoothing:antialiased;font-kerning:normal}
.olho{font:700 29px/1 'Plus Jakarta Sans';letter-spacing:.2em;text-transform:uppercase}
.tit{font:800 96px/1.02 'Plus Jakarta Sans';letter-spacing:-2.6px;word-spacing:.05em;text-wrap:balance;font-variant-numeric:lining-nums}
.fra{font:400 italic 42px/1.34 Radley,serif;text-wrap:pretty}
.dado{font:600 36px/1.4 'Plus Jakarta Sans';font-variant-numeric:lining-nums tabular-nums;text-wrap:pretty}
.p{margin-left:-.06em}
.url{display:inline-block;border:2.5px solid currentColor;border-radius:999px;padding:18px 40px;font:700 34px/1 'Plus Jakarta Sans';letter-spacing:.01em}`;

// Pontuação encostada na letra (o vão antes do ponto denunciava modelo pronto).
const tp = (s) => String(s).replace(/([^\s<>])([.,;:?])(?=\s|$)/g, '$1<span class="p">$2</span>');

// Garrafa apoiada: sombra de contato e reflexo curto no palco.
// Desde 07/12/2026 (dono: "faz outras garrafas pelo chatgpt para ficarem realisticas"), o sabor que tem garrafa real
// aprovada usa o recorte do ChatGPT (garrafas-reais.mjs); h continua sendo a altura da tampa à base. Frutas Vermelhas e
// Imunidade, ainda sem foto, ficam com o render oficial.
const produto = (sabor, h, cx, base, escuro = false) => {
  const w = h / 3;
  const sombra = `<div style="position:absolute;left:${cx - w * 0.8}px;top:${base - 22}px;width:${w * 1.6}px;height:44px;border-radius:50%;background:radial-gradient(closest-side,rgba(0,0,0,${escuro ? .55 : .28}),rgba(0,0,0,0))"></div>`;
  const k = GPT[sabor];
  if (k) {
    // Reflexo: o mesmo recorte espelhado na linha da base (o recorte tem a sombra de contato abaixo da base).
    const e = h / k.alt;
    const reflexoReal = `<img src="${k.src}" style="position:absolute;left:${cx - k.cx * e * k.sx}px;top:${base - 2 - (k.h - k.base) * e}px;width:${k.w * e * k.sx}px;height:${k.h * e}px;transform:scaleY(-1);opacity:${escuro ? .16 : .12};-webkit-mask-image:linear-gradient(to top,rgba(0,0,0,.9),transparent 18%)">`;
    return reflexoReal + sombra + produtoReal(sabor, h, cx, base, { sombra: false });
  }
  const reflexo = `<img src="${garrafa(sabor)}" style="position:absolute;left:${cx - w / 2}px;top:${base - 2}px;height:${h}px;transform:scaleY(-1);opacity:${escuro ? .16 : .12};-webkit-mask-image:linear-gradient(to top,rgba(0,0,0,.9),transparent 18%)">`;
  return reflexo + sombra + `<img src="${garrafa(sabor)}" style="position:absolute;left:${cx - w / 2}px;top:${base - h}px;height:${h}px">`;
};
// Palco: plano de apoio com horizonte suave, no tom do fundo.
const palco = (cor, topo = 1560) => `<div style="position:absolute;left:0;right:0;top:${topo - 70}px;bottom:0;background:linear-gradient(to bottom,transparent,${cor} 70px)"></div>`;

// --- modelos -----------------------------------------------------------------------------------------
// abre / parceiro: foto 4:5 inteira; o bloco de texto é ancorado em y=1580 e a foto sobe até encostar nele
// (o ajuste é medido no navegador, depois das fontes carregarem; ver ancorar()).
function abre(f) {
  const [claro, escuro] = TOM[f.sabor];
  return `<div style="position:absolute;inset:0;background:${claro}"></div>
<img data-foto data-desce="${f.desce || 0}" src="${f.foto ? url(path.join(here, f.foto)) : cena(f.post, f.n)}" style="position:absolute;left:0;top:${f.desce || 0}px;width:${W}px;height:1350px;object-fit:cover;object-position:50% 0%">
<div data-bloco style="position:absolute;left:${f.margem || 84}px;right:${f.margem || 84}px;top:1388px;color:${escuro}">
 <div class="olho">${f.olho}</div>
 <div class="tit" style="font-size:${f.tam || 78}px;margin-top:22px">${tp(f.titulo)}</div>
 ${f.frase ? `<div class="fra" style="font-size:40px;margin-top:18px;max-width:900px">${tp(f.frase)}</div>` : ''}
 ${f.dado ? `<div class="dado" style="margin-top:18px;max-width:900px">${tp(f.dado)}</div>` : ''}
</div>`;
}

// foto: imagem vertical inteira do ChatGPT (garrafa oficial como referência), texto no céu.
function foto(f) {
  return `<img src="${gpt(f.imagem)}" style="position:absolute;inset:0;width:${W}px;height:${H}px;object-fit:cover">
<div style="position:absolute;left:84px;right:84px;top:300px;color:${f.tinta || TINTA}">
 <div class="olho">${f.olho}</div>
 <div class="tit" style="font-size:${f.tam || 100}px;margin-top:28px">${tp(f.titulo)}</div>
 ${f.frase ? `<div class="fra" style="margin-top:28px;max-width:${f.larguraFrase || 860}px">${tp(f.frase)}</div>` : ''}
</div>`;
}

// ensina: fundo claro do sabor, título no alto, garrafa inteira grande no palco.
function ensina(f) {
  const [claro, escuro] = TOM[f.sabor];
  if (f.comparar) return comparar(f);
  if (f.rotulos) return rotulos(f);
  return `<div style="position:absolute;inset:0;background:${claro}"></div>${palco('rgba(0,0,0,.045)')}
<div style="position:absolute;left:84px;right:84px;top:290px;color:${escuro}">
 <div class="olho">${f.olho}</div>
 <div class="tit" style="font-size:${f.tam || 96}px;margin-top:30px">${tp(f.titulo)}</div>
 ${f.frase ? `<div class="fra" style="margin-top:30px;max-width:860px">${tp(f.frase)}</div>` : ''}
</div>
${produto(f.sabor, f.h || 800, W / 2, 1600)}`;
}

// comparativo de calorias: barras na proporção real (30 e 85 kcal), fonte embaixo.
function comparar(f) {
  const [claro, escuro] = TOM[f.sabor];
  const L = 912;
  const barra = (top, rot, pre, kcal, forte) => `<div style="position:absolute;left:84px;top:${top}px;width:${L}px;color:${escuro};opacity:${forte ? 1 : .62}">
  <div style="display:flex;justify-content:space-between;align-items:baseline">
   <div style="font:700 38px/1 'Plus Jakarta Sans'">${rot}</div>
   <div style="font:800 ${forte ? 120 : 96}px/1 'Plus Jakarta Sans';letter-spacing:-3px;font-variant-numeric:lining-nums">${pre ? `<span style="font-size:36px;letter-spacing:0;margin-right:12px;font-weight:700">${pre}</span>` : ''}${kcal}<span style="font-size:40px;letter-spacing:0;margin-left:10px">kcal</span></div></div>
  <div style="margin-top:22px;height:26px;border-radius:13px;background:rgba(0,0,0,.07)"><div style="height:26px;border-radius:13px;width:${Math.round(L * kcal / (f.outro ? f.outro[1] : 85))}px;background:${escuro};opacity:${forte ? 1 : .55}"></div></div></div>`;
  return `<div style="position:absolute;inset:0;background:${claro}"></div>${palco('rgba(0,0,0,.045)')}
<div style="position:absolute;left:84px;right:84px;top:290px;color:${escuro}"><div class="olho">${f.olho}</div>
 <div class="tit" style="font-size:${f.tam || 84}px;margin-top:28px">${tp(f.titulo)}</div></div>
${barra(640, 'Kombú', 'cerca de', 30, true)}${barra(850, ...(f.outro || ['Refrigerante de cola', 85]).slice(0, 1), f.outro ? 'cerca de' : '', (f.outro || [0, 85])[1], false)}
${f.outro ? produto(f.sabor, 470, W / 2, 1600) : produto(f.sabor, 540, 250, 1600)}
<div style="position:absolute;${f.outro ? 'left:84px;top:1050px;width:912px;text-align:center;' : 'left:470px;top:1290px;width:526px;'}color:${escuro};font:500 24px/1.45 'Plus Jakarta Sans';opacity:.85">${f.fonte}</div>`;
}

// rótulos (10/12/2026): lista do rótulo de um refrigerante de cola zero (dono, 02/12) ao lado da Kombú, garrafa inteira no palco.
function rotulos(f) {
  const [claro, escuro] = TOM[f.sabor];
  const item = (t, forte) => `<div style="font:${forte ? 700 : 500} ${forte ? 36 : 33}px/1.22 'Plus Jakarta Sans';margin-top:20px;opacity:${forte ? 1 : .62}">${t}</div>`;
  const col = (x, nome, itens, forte) => `<div style="position:absolute;left:${x}px;top:${f.topoListas || 540}px;width:426px;color:${escuro}">
 <div style="font:800 24px/1 'Plus Jakarta Sans';letter-spacing:.1em;text-transform:uppercase;white-space:nowrap;opacity:${forte ? 1 : .62}">${nome}</div>${itens.map((t) => item(t, forte)).join('')}</div>`;
  return `<div style="position:absolute;inset:0;background:${claro}"></div>${palco('rgba(0,0,0,.045)')}
<div style="position:absolute;left:84px;right:84px;top:290px;color:${escuro}"><div class="olho">${f.olho}</div>
 <div class="tit" style="font-size:${f.tam || 96}px;margin-top:28px">${tp(f.titulo)}</div></div>
${col(84, f.rotulos[0][0], f.rotulos[0][1], false)}${col(570, f.rotulos[1][0], f.rotulos[1][1], true)}
<div style="position:absolute;left:84px;top:${f.topoFonte || 1250}px;width:520px;color:${escuro};font:500 24px/1.45 'Plus Jakarta Sans';opacity:.85">${f.fonte}</div>
${produto(f.sabor, f.h || 560, 800, 1600)}`;
}

// kit: fundo escuro do sabor, texto creme, faixa do sticker, três garrafas no palco (a do meio em cor oposta).
function kit(f, comLink) {
  const [, escuro] = TOM[f.sabor];
  const [a, meio, b] = f.garrafas;
  return `<div style="position:absolute;inset:0;background:${escuro}"></div>${palco('rgba(255,255,255,.06)')}
<div style="position:absolute;left:84px;right:84px;top:290px;color:${CREME};text-align:center">
 <div class="olho" style="opacity:.85">${f.olho}</div>
 <div class="tit" style="font-size:${f.tam || 100}px;margin-top:30px">${tp(f.titulo)}</div>
 <div class="fra" style="margin:30px auto 0;max-width:820px">${tp(f.frase)}</div>
</div>
${comLink ? '' : `<div style="position:absolute;left:0;right:0;top:${f.stickerY - 38}px;text-align:center;color:${CREME}"><span class="url">kombukombucha.com.br</span></div>`}
${produto(a, 520, 300, 1590, true)}${produto(b, 520, 780, 1590, true)}${produto(meio, 590, 540, 1600, true)}`;
}

// --- os dias (nenhuma frase se repete na semana) ----------------------------------------------------
const KIT = {olho: 'Para provar em casa', stickerY: 830, sticker: 'MONTAR MEU KIT', link: 'https://www.kombukombucha.com.br/experimente'};
const DIAS = {
  '2026-12-03': [
    {id: 'abre-1203', tipo: 'abre', post: '09-hibisco', n: 2, sabor: 'hibisco-anis', olho: 'O que é kombucha', titulo: 'Chá fermentado por uma cultura viva.', frase: 'Levemente ácida, refrescante e gaseificada naturalmente.'},
    {id: 'ensina-1203', tipo: 'ensina', sabor: 'maracuja', olho: '100% natural', titulo: 'Fruta, chá e fermentação.', frase: 'Sem conservantes, corantes ou aromatizantes artificiais.'},
    {id: 'kit-1203', tipo: 'kit', sabor: 'frutas-vermelhas', ...KIT, titulo: 'Monte o seu kit de Kombú.', frase: 'Você escolhe os sabores no site. Entrega em Manaus.', garrafas: ['maracuja', 'pera-alecrim', 'manga-jasmim']},
  ],
  '2026-12-04': [
    {id: 'abre-1204', tipo: 'abre', post: '12-como-comprar', n: 1, sabor: 'maracuja', olho: 'Kombucha não é suco', titulo: 'Ela nasce do chá, não da fruta espremida.'},
    {id: 'ensina-1204', tipo: 'ensina', comparar: true, sabor: 'pera-alecrim', olho: 'Por copo de 200 ml', titulo: 'Menos da metade das calorias do refrigerante de cola.', fonte: 'Fonte: tabelas nutricionais da Kombú e do fabricante do refrigerante, por 200 ml.'},
    {id: 'kit-1204', tipo: 'kit', sabor: 'flor-fada-blueberry', ...KIT, titulo: 'Receba a Kombú em casa.', frase: 'Kits a partir de 5 garrafas de 500 ml, com entrega em Manaus.', garrafas: ['imunidade', 'maracuja', 'hibisco-anis']},
  ],
  '2026-12-05': [
    {id: 'abre-1205', tipo: 'foto', imagem: 'kombu-gpt-03-story-corrida-sem-cupula.png', sabor: 'frutas-vermelhas', tinta: '#2A2140', olho: 'Quando tomar', titulo: 'Para qualquer hora do dia.', frase: 'Café da manhã, pós-treino, almoço ou noite.', larguraFrase: 600},
    {id: 'ensina-1205', tipo: 'ensina', sabor: 'rosas-cardamomo', olho: 'Ingrediente', titulo: 'Cardamomo, uma das especiarias mais caras do mundo.', tam: 86, frase: 'Importado e nativo do sul da Índia, está na nossa Rosas & Cardamomo.', h: 740},
    {id: 'kit-1205', tipo: 'kit', sabor: 'uva', ...KIT, titulo: 'Escolha os seus sabores.', frase: 'Monte o seu kit no site e receba em casa.', garrafas: ['maracuja', 'rosas-cardamomo', 'pera-alecrim']},
  ],
  '2026-12-06': [
    {id: 'abre-1206', tipo: 'abre', post: '14-lavanda-limao', n: 2, sabor: 'lavanda-limao', olho: 'Fermentação natural', titulo: 'Uma bebida probiótica.', frase: 'Fermentada por uma cultura viva de bactérias e leveduras.'},
    {id: 'parceiro-1206', tipo: 'abre', post: '31-mesa-verde', n: 1, desce: 90, sabor: 'pera-alecrim', partner: '@mesa_verde_restaurante_vegano', olho: 'Onde provar', titulo: 'Mesa Verde, no Adrianópolis.', dado: 'Av. Mário Ypiranga, 54. Domingo a sexta, 11h às 14h30.'},
    {id: 'kit-1206', tipo: 'kit', sabor: 'hibisco-anis', ...KIT, titulo: 'Sabores para a semana toda.', frase: 'Kits montados por você no site, a partir de 5 garrafas.', garrafas: ['goiaba', 'manga-jasmim', 'imunidade']},
  ],
  '2026-12-07': [
    {id: 'abre-1207', tipo: 'abre', post: '11-imunidade', n: 2, sabor: 'imunidade', olho: 'Artesanal da Amazônia', titulo: 'Feita em Manaus desde 2017.', frase: 'Em pequenos lotes.'},
    {id: 'parceiro-1207', tipo: 'abre', post: '30-salgados-veganos', n: 1, sabor: 'goiaba', partner: '@salgadosveganosmanaus', olho: 'Onde provar', titulo: 'Salgados Veganos Manaus, no Dom Pedro.', dado: 'R. Pedro Álvares Cabral, 5. Segunda a quarta, 9h às 16h30. Quinta a sábado, 9h às 21h30.'},
    {id: 'kit-1207', tipo: 'kit', sabor: 'lavanda-limao', ...KIT, titulo: 'Do site para a sua geladeira.', frase: 'Escolha os sabores e receba em Manaus.', garrafas: ['manga-jasmim', 'maca-canela', 'goiaba']},
  ],
  '2026-12-08': [
    {id: 'abre-1208', tipo: 'abre', post: '07-flor-fada-azul', n: 1, foto: 'cenas/abre-1208-blueberry.png', sabor: 'flor-fada-blueberry', olho: 'O que é kombucha', titulo: 'O gás nasce na fermentação.', frase: 'Ele se forma enquanto a cultura viva fermenta o chá. Nenhum gás é adicionado.'},
    {id: 'ensina-1208', tipo: 'ensina', sabor: 'maracuja', olho: 'Para quem treina', titulo: 'Cerca de 30 kcal por copo de 200 ml.', tam: 90, frase: 'Valor das tabelas nutricionais da Kombú, nos oito sabores medidos.', h: 760},
    {id: 'kit-1208', tipo: 'kit', sabor: 'pera-alecrim', ...KIT, olho: 'Onde comprar', titulo: 'Misture sabores no mesmo kit.', frase: 'São 5 garrafas ou mais, com entrega em Manaus.', garrafas: ['maracuja', 'hibisco-anis', 'manga-jasmim']},
  ],
  '2026-12-09': [
    // 07/12: o texto antigo ("Kombucha é o nome da bebida") saiu com o post 61, que o dono achou forçado; entra a definição dele no 53/3.
    {id: 'abre-1209', tipo: 'abre', post: '05-frutas-vermelhas', n: 1, foto: 'cenas/abre-1209-hibisco.png', desce: 0, sabor: 'hibisco-anis', olho: 'Em poucas palavras', titulo: 'A kombucha é um refrigerante natural saudável.', frase: 'Ela é feita a partir da fermentação do chá com\u00a0uma\u00a0cultura de bactérias do bem.'},
    {id: 'ensina-1209', tipo: 'ensina', sabor: 'manga-jasmim', olho: 'Ingrediente', titulo: 'O jasmim perfuma o chá há cerca de mil anos.', tam: 86, frase: 'A tradição vem de Fuzhou, na China. A flor também está na nossa Manga & Jasmim.', h: 740},
    {id: 'kit-1209', tipo: 'kit', sabor: 'maca-canela', ...KIT, titulo: 'Um kit com os seus sabores.', frase: 'Peça no site, a partir de 5 garrafas, com entrega em Manaus.', garrafas: ['hibisco-anis', 'flor-fada-blueberry', 'pera-alecrim']},
  ],
  '2026-12-10': [
    {id: 'abre-1210', tipo: 'abre', post: '08-revenda', n: 1, foto: 'cenas/abre-1210-revenda.png', desce: -150, sabor: 'goiaba', olho: 'Por que está sempre gelada', titulo: 'A Kombú não tem conservante.', dado: 'Por isso ela fica entre 0 e 5 °C, da produção ao seu copo.'},
    {id: 'ensina-1210', tipo: 'ensina', comparar: true, outro: ['Suco de laranja', 70], sabor: 'hibisco-anis', olho: 'Muita gente acha que é suco', titulo: 'O suco de laranja tem mais que o dobro das calorias da Kombú.', tam: 76, fonte: 'Fonte: tabelas nutricionais da Kombú e Tabela TACO, por copo de 200 ml.'},
    {id: 'kit-1210', tipo: 'kit', sabor: 'lavanda-limao', ...KIT, titulo: 'Tenha a Kombú sempre na geladeira.', frase: 'Monte o kit com cinco garrafas ou mais.', garrafas: ['rosas-cardamomo', 'maracuja', 'pera-alecrim']},
  ],
  '2026-12-11': [
    // 07/12: cena antiga (garrafa em render, chá gelado da cor da garrafa) levou 37/55; entra a cena do ChatGPT com a garrafa real (Job E v4, bebida editada no ChatGPT, 31 px cortados de cada lado para a foto sangrar até o topo com a tampa em y 259).
    {id: 'abre-1211', tipo: 'abre', post: '15-maca-canela', n: 1, foto: 'cenas/abre-1211-maca.png', desce: 0, sabor: 'maca-canela', olho: 'O que é kombucha', titulo: 'Chá gelado e kombucha são bebidas diferentes.', frase: 'Na fermentação, a cultura viva deixa o chá ácido e naturalmente gaseificado.'},
    {id: 'ensina-1211', tipo: 'ensina', sabor: 'flor-fada-blueberry', olho: 'Ingrediente', titulo: 'A flor fada azul muda de cor com a acidez.', tam: 86, frase: 'É azul na água e fica roxa com limão. Na Kombú, ela encontra a acidez da fermentação e o blueberry.', h: 800},
    {id: 'kit-1211', tipo: 'kit', sabor: 'frutas-vermelhas', ...KIT, stickerY: 930, titulo: 'Peça a Kombú da sua semana de treino.', tam: 88, frase: 'Cerca de 30 kcal por copo de 200 ml. Kits a partir de cinco garrafas de 500 ml, com entrega em Manaus.', garrafas: ['maracuja', 'pera-alecrim', 'rosas-cardamomo']},
  ],
  '2026-12-12': [
    // 08/12 (rodada do piloto): foto real do dono (05/12) e a frase dele "a kombucha ajuda na ação detox"; a do meio do dia é a frase dele de 02/12.
    {id: 'abre-1212', tipo: 'abre', foto: 'cenas/abre-1212-rosas.png', desce: 0, sabor: 'rosas-cardamomo', olho: 'Chá fermentado', titulo: 'A kombucha ajuda na ação detox.', frase: 'Refrescante, naturalmente gaseificada e probiótica.'},
    {id: 'ensina-1212', tipo: 'ensina', sabor: 'manga-jasmim', olho: 'Em pequenos lotes', titulo: 'A única kombucha artesanal premium de Manaus.', tam: 86, frase: 'Produzida localmente.', h: 840},
    {id: 'kit-1212', tipo: 'kit', sabor: 'goiaba', ...KIT, olho: 'Kit de 5 garrafas ou mais', titulo: 'Para a geladeira de quem treina.', frase: 'São cerca de 30 kcal em cada copo de 200 ml, sem conservantes.', garrafas: ['maca-canela', 'pera-alecrim', 'lavanda-limao']},
  ],
  '2026-12-13': [
    // 09/12 (rodada do piloto): cena nova do ChatGPT (Uva na quadra de beach tennis, garrafa de estúdio como referência);
    // o quadro do meio é o ingrediente de longe com estrutura nova (sem "está na nossa"); fonte do anis no AUTOPILOTO.
    {id: 'abre-1213', tipo: 'abre', foto: 'cenas/abre-1213-uva.png', desce: 0, sabor: 'uva', olho: 'Para quem nunca provou', titulo: 'O primeiro gole é ácido e levemente gaseificado.', frase: 'A acidez e o gás vêm do chá fermentado por uma cultura viva.'},
    // 09/12: o quadro do anis estrelado foi recusado pelo revisor nas 3 voltas (servia a um suco, não explicava kombucha); entra o parceiro, que abre aos domingos.
    {id: 'parceiro-1213', tipo: 'abre', post: '31-mesa-verde', n: 1, desce: 90, sabor: 'pera-alecrim', partner: '@mesa_verde_restaurante_vegano', olho: 'Onde provar', titulo: 'Mesa Verde, no Adrianópolis.', dado: 'Av. Mário Ypiranga, 54. Domingo a sexta, 11h às 14h30.'},
    {id: 'kit-1213', tipo: 'kit', sabor: 'imunidade', ...KIT, stickerY: 930, titulo: 'Monte no site um kit de cinco kombuchas.', tam: 92, frase: 'Cerca de 30 kcal por copo de 200 ml. O mesmo copo de suco de laranja tem cerca\u00a0de\u00a070.', garrafas: ['maracuja', 'flor-fada-blueberry', 'pera-alecrim']},
  ],
  '2026-12-14': [
    // 10/12 (rodada do piloto): foto real do dono (Hibisco & Anis, 05/12; a de Maracujá saiu porque as sementes no fundo parecem resíduo de suco) na moldura do 1212 (cenas/moldura.py, fonte y 230, cartão de 820 px);
    // explica com um alimento que todo mundo conhece; o meio é o comparativo de rótulos do dono (02/12); o kit fecha com a troca.
    {id: 'abre-1214', tipo: 'abre', foto: 'cenas/abre-1214-hibisco.png', desce: 0, margem: 176, sabor: 'hibisco-anis', olho: 'O que é kombucha', titulo: 'A kombucha é fermentada, como o iogurte.', frase: 'No iogurte, uma cultura viva fermenta o leite. Na\u00a0kombucha, outra cultura viva fermenta o chá.'},
    {id: 'ensina-1214', tipo: 'ensina', sabor: 'lavanda-limao', olho: 'Para quem treina', titulo: 'Leia os dois rótulos.', rotulos: [
      ['Refrigerante de cola zero', ['Corante caramelo IV', 'Ácido fosfórico', 'Ciclamato', 'Acessulfame de potássio', 'Aspartame', 'Benzoato de sódio']],
      ['Kombú', ['Ácida e refrescante', 'Gás natural da fermentação', 'Sem conservantes', 'Sem aditivos', 'Bebida probiótica']]],
      topoFonte: 1440, fonte: 'Aditivos listados no rótulo de um refrigerante de cola zero vendido no Brasil, conferido em 02/12/2026, e informações da Kombú.'},
    {id: 'kit-1214', tipo: 'kit', sabor: 'flor-fada-blueberry', ...KIT, titulo: 'Troque o refrigerante da semana por kombucha.', tam: 92, frase: 'Monte a sua seleção de sabores no site e receba em casa, em Manaus.', garrafas: ['goiaba', 'manga-jasmim', 'rosas-cardamomo']},
  ],
  '2026-12-15': [
    // 12/12 (rodada do piloto): sem cena nova de foto (cota); abre com o benefício permitido em quadro de garrafa (a cena de hibisco fica para o dia 16, para não repetir o sabor do 14).
    {id: 'abre-1215', tipo: 'ensina', sabor: 'goiaba', olho: 'Bebida probiótica', titulo: 'Fermentada por uma cultura viva.', frase: 'Sem conservantes, corantes ou aromatizantes artificiais.', h: 800},
    {id: 'ensina-1215', tipo: 'ensina', sabor: 'pera-alecrim', olho: 'Quando tomar', titulo: 'A qualquer hora do dia.', frase: 'No café da manhã, depois do treino, no almoço ou no jantar. Sempre gelada.', h: 800},
    {id: 'kit-1215', tipo: 'kit', sabor: 'uva', ...KIT, titulo: 'Cinco garrafas, os sabores que você escolher.', tam: 92, frase: 'Peça no site e receba em Manaus.', garrafas: ['hibisco-anis', 'maracuja', 'maca-canela']},
  ],
  '2026-12-16': [
    {id: 'abre-1216', tipo: 'abre', post: '18-feita-em-manaus', n: 1, sabor: 'hibisco-anis', olho: 'Artesanal', titulo: 'Kombucha de Manaus, em pequenos lotes desde 2017.', tam: 70},
    {id: 'parceiro-1216', tipo: 'abre', post: '30-salgados-veganos', n: 1, sabor: 'goiaba', partner: '@salgadosveganosmanaus', olho: 'Onde provar', titulo: 'Salgados Veganos Manaus, no Dom Pedro.', dado: 'R. Pedro Álvares Cabral, 5. Segunda a quarta, 9h às 16h30. Quinta a sábado, 9h às 21h30.'},
    {id: 'kit-1216', tipo: 'kit', sabor: 'rosas-cardamomo', ...KIT, titulo: 'O seu kit chega em Manaus.', frase: 'Escolha no site cinco garrafas ou mais, com os sabores de que mais gosta.', garrafas: ['pera-alecrim', 'flor-fada-blueberry', 'manga-jasmim']},
  ],
  '2026-12-17': [
    // 13/12 (rodada do piloto): sem cena nova de foto (cota); explica o processo, mostra os ingredientes de longe e fecha no site. Sem parceiro (Mesa Verde no 13, Salgados Veganos no 16).
    {id: 'abre-1217', tipo: 'ensina', sabor: 'maracuja', olho: 'O que é kombucha', titulo: 'Chá, cultura viva e tempo.', frase: 'A cultura fermenta o chá e forma, sozinha, a acidez e o gás.', h: 800},
    {id: 'ensina-1217', tipo: 'ensina', sabor: 'hibisco-anis', olho: 'Pequenos lotes', titulo: 'Especiarias e flores de longe, frutas daqui.', tam: 88, frase: 'Cardamomo, anis-estrelado, jasmim, hibisco, lavanda e alecrim, em Manaus.', h: 780},
    {id: 'kit-1217', tipo: 'kit', sabor: 'maca-canela', ...KIT, titulo: 'Do site até a sua porta.', frase: 'Kits de 5 garrafas ou mais, com os sabores que você escolher.', garrafas: ['flor-fada-blueberry', 'hibisco-anis', 'maracuja']},
  ],
  '2026-12-18': [
    // 14/12 (rodada do piloto): cena nova do Codex (Frutas Vermelhas na orla, corrida desfocada); parceiro Divina Terra (endereço do post 62); kit no site.
    {id: 'abre-1218', tipo: 'abre', foto: 'cenas/abre-1218-frutas.png', desce: 0, margem: 145, sabor: 'frutas-vermelhas', olho: 'O que é kombucha', titulo: 'Muita gente acha que kombucha é suco.', tam: 76, frase: 'É chá fermentado por uma cultura viva. Um copo de 200 ml de Kombú tem cerca de 30 kcal, menos da metade do suco de laranja (Tabela TACO).'},
    {id: 'parceiro-1218', tipo: 'ensina', sabor: 'manga-jasmim', partner: '@divinaterramanaus', olho: 'Onde provar', titulo: 'Divina Terra, no São Geraldo.', frase: 'Loja de produtos naturais e suplementos que vende a Kombú, na Av. Djalma Batista, 935.', h: 880},
    {id: 'kit-1218', tipo: 'kit', sabor: 'lavanda-limao', ...KIT, olho: 'Kits no site', titulo: 'Uma Kombú para cada treino da semana.', tam: 92, frase: 'Monte o seu kit com cinco garrafas ou mais, com entrega em Manaus.', garrafas: ['hibisco-anis', 'goiaba', 'flor-fada-blueberry']},
  ],
  '2026-12-19': [
    // 15/12 (rodada do piloto): cena do feed 19 (Goiaba no mármore), por que fica gelada; comparativo com o refrigerante de cola; kit no site. Sem parceiro (dia alternado, Divina Terra no 18).
    {id: 'abre-1219', tipo: 'abre', post: '19-como-servir', n: 2, sabor: 'goiaba', olho: 'O que é kombucha', titulo: 'A Kombú fica gelada porque não tem conservante.', tam: 72, dado: 'Ela é um chá fermentado por uma cultura viva e fica entre 0 e 5\u00a0°C até o seu copo.'},
    {id: 'ensina-1219', tipo: 'ensina', comparar: true, sabor: 'hibisco-anis', olho: 'Para quem treina', titulo: 'No mesmo copo, cerca de 55\u00a0kcal a menos que o refrigerante de cola.', tam: 76, fonte: 'Por copo de 200 ml. Fonte: tabelas nutricionais da Kombú e do fabricante do refrigerante.'},
    {id: 'kit-1219', tipo: 'kit', sabor: 'flor-fada-blueberry', ...KIT, titulo: 'O primeiro kit de kombucha da sua casa.', tam: 92, frase: 'São cinco garrafas ou mais, que você monta no site e recebe em Manaus.', garrafas: ['rosas-cardamomo', 'manga-jasmim', 'uva']},
  ],
  '2026-12-20': [
    // 16/12 (rodada do piloto): sem cena nova de foto (cota); a frase do dono de 02/12 abre o dia; parceiro que abre aos domingos (Mesa Verde, como no 13); kit no site.
    {id: 'abre-1220', tipo: 'ensina', sabor: 'maca-canela', olho: 'Em pequenos lotes', titulo: 'A única kombucha artesanal premium de Manaus.', tam: 88, frase: 'Produzida localmente.', h: 840},
    {id: 'parceiro-1220', tipo: 'abre', post: '31-mesa-verde', n: 1, desce: 90, sabor: 'pera-alecrim', partner: '@mesa_verde_restaurante_vegano', olho: 'Onde provar', titulo: 'Mesa Verde, no Adrianópolis.', dado: 'Av. Mário Ypiranga, 54. Domingo a sexta, 11h às 14h30.'},
    {id: 'kit-1220', tipo: 'kit', sabor: 'imunidade', ...KIT, titulo: 'Uma Kombú para cada dia da semana.', tam: 92, frase: 'Monte o seu kit no site, com cinco garrafas ou mais, e receba em Manaus.', garrafas: ['uva', 'maracuja', 'rosas-cardamomo']},
  ],
  '2026-12-21': [
    // 17/12 (rodada do piloto): sem cena nova de foto (cota); calorias com número (Maracujá tem tabela), parceiro que abre às segundas (Salgados Veganos), kit no site.
    {id: 'abre-1221', tipo: 'ensina', sabor: 'maracuja', olho: 'Para quem treina', titulo: 'Um copo de Kombú tem cerca de 30 kcal.', tam: 90, frase: 'Valor das tabelas nutricionais da Kombú, por copo de 200 ml.', h: 780},
    {id: 'parceiro-1221', tipo: 'abre', post: '30-salgados-veganos', n: 1, sabor: 'goiaba', partner: '@salgadosveganosmanaus', olho: 'Onde provar', titulo: 'Salgados Veganos Manaus, no Dom Pedro.', dado: 'R. Pedro Álvares Cabral, 5. Segunda a quarta, 9h às 16h30. Quinta a sábado, 9h às 21h30.'},
    {id: 'kit-1221', tipo: 'kit', sabor: 'uva', ...KIT, titulo: 'Kombucha em casa, quando você quiser.', tam: 92, frase: 'Monte o kit no site, com cinco garrafas ou mais, e receba em Manaus.', garrafas: ['maracuja', 'goiaba', 'pera-alecrim']},
  ],
};

const html =(f, comLink) => {
  const corpo = f.tipo === 'foto' ? foto(f) : f.tipo === 'abre' ? abre(f) : f.tipo === 'ensina' ? ensina(f) : kit(f, comLink);
  return `<!doctype html><html><head><meta charset="utf-8"><style>${fonts}${CSS}</style></head><body>${corpo}</body></html>`;
};

// Ancora o bloco de texto da foto em y=LIMITE e sobe a foto para encostar na faixa (corta o alto da foto).
const ancorar = (limite) => {
  const bloco = document.querySelector('[data-bloco]'), foto = document.querySelector('[data-foto]');
  if (!bloco || !foto) return null;
  const h = bloco.getBoundingClientRect().height, topo = limite - h;
  bloco.style.top = topo + 'px';
  const desce = +foto.dataset.desce || 0, alt = Math.min(1350, topo - 40 - desce);
  foto.style.height = alt + 'px';
  return {topoTexto: Math.round(topo), corteEmbaixo: Math.round(1350 - alt)};
};

const pedidos = process.argv.slice(2);
const browser = await chromium.launch({channel: 'chrome', headless: true});
const page = await browser.newPage({viewport: {width: W, height: H}});
for (const [dia, frames] of Object.entries(DIAS)) {
  if (pedidos.length && !pedidos.includes(dia)) continue;
  const out = path.join(here, 'saida', dia);
  await fs.mkdir(out, {recursive: true});
  const stickers = [];
  for (const f of frames) {
    for (const comLink of [false, true]) {
      const arq = path.join(out, `${f.id}${comLink ? '-link' : ''}.html`);
      await fs.writeFile(arq, html(f, comLink));
      await page.goto(url(arq), {waitUntil: 'load'});
      await page.evaluate(() => document.fonts.ready);
      const m = await page.evaluate(ancorar, LIMITE);
      if (m && !comLink) console.log(' ', f.id, 'texto a partir de y=' + m.topoTexto, 'corte embaixo', m.corteEmbaixo, 'px');
      await page.screenshot({path: arq.replace(/\.html$/, '.jpg'), type: 'jpeg', quality: 92});
      await fs.rm(arq);
    }
    if (f.tipo === 'kit') stickers.push({id: f.id, texto: f.sticker, link: f.link, centroY: +(f.stickerY / H).toFixed(3)});
  }
  await fs.writeFile(path.join(out, 'stickers.json'), JSON.stringify(stickers, null, 1) + '\n');
  await fs.writeFile(path.join(out, 'textos.json'), JSON.stringify(frames.map(({id, tipo, olho, titulo, frase, dado, fonte, partner, sabor}) => ({id, tipo, olho, titulo, frase, dado, fonte, partner, sabor})), null, 1) + '\n');
  console.log('ok', dia);
}
await browser.close();
