// Fila nova do feed da Kombú (dono, 01/12/2026): explicar o que é kombucha, falar com quem treina,
// sabores exóticos e escassez. Lê posts.json e desenha cada slide em 1080 × 1350 em
// ../2026-11-03-direcao-criativa/saida/<post>/<n>.jpg, onde o integrar.mjs busca as artes.
// Um modelo visual por carrossel (mesma cor e mesma tipografia em todos os slides), como pede a
// skill social (marketingskills, carousel-frameworks.md).
// Uso: node gerar.mjs [id-do-post]
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const ig = path.resolve(here, '../..');
const site = path.resolve(ig, '../..');
const { chromium } = await import(pathToFileURL(path.join(site, 'scripts/browser/node_modules/playwright/index.mjs')));
const url = (p) => pathToFileURL(p).href;
const garrafa = (s) => url(path.join(ig, 'assets/bottles', s + '.webp'));
const saida = path.join(here, '../2026-11-03-direcao-criativa/saida');
const esc = (s = '') => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const br = (s = '') => esc(s).replace(/\n/g, '<br>');

let fonts = '';
for (const f of ['Playfair+Display.css', 'Plus+Jakarta+Sans.css']) {
  const css = await fs.readFile(path.join(ig, 'fonts', f), 'utf8');
  fonts += css.replace(/https:\/\/fonts\.gstatic\.com\/[^)]+/g, (u) => url(path.join(ig, 'fonts', u.split('/').pop())));
}
const rad = path.join(ig, 'claude-propostas/2026-11-03-direcao-criativa/render/fonts');
fonts += `@font-face{font-family:'Radley';font-style:italic;src:url(${url(path.join(rad, 'radley-italic.woff2'))}) format('woff2')}`;
const assinatura = (claro) => url(path.join(ig, 'assets/brand', claro ? 'kombu-assinatura-mono-creme.png' : 'kombu-assinatura-mono-escura.png'));

const CSS = (p) => `${fonts}
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:1080px;height:1350px;overflow:hidden}
body{position:relative;font-family:'Plus Jakarta Sans',sans-serif;-webkit-font-smoothing:antialiased;color:${p.ink};background:radial-gradient(130% 95% at 22% 12%,${p.clara},${p.funda})}
.k{font:400 italic 38px 'Radley',serif;opacity:.92}
h1{font:600 84px/1.06 'Playfair Display',serif;letter-spacing:-1px;text-wrap:balance}
h2{font:600 70px/1.1 'Playfair Display',serif;letter-spacing:-.6px;text-wrap:balance}
p{font-size:36px;line-height:1.45;text-wrap:pretty}
.marca{position:absolute;left:84px;bottom:64px;width:150px}
.g{position:absolute;filter:drop-shadow(-16px 28px 26px rgba(0,0,0,.32))}
.sombra{position:absolute;height:28px;border-radius:50%;background:radial-gradient(closest-side,rgba(0,0,0,.4),rgba(0,0,0,0));filter:blur(5px)}
.fio{width:110px;height:3px;background:#DCAE53;margin:44px 0}
/* capa */
.capa{position:absolute;left:84px;right:84px;top:120px}
.capa h1{margin-top:22px;max-width:700px;font-size:${p.capaTam || 104}px}
.capa p{margin-top:30px;max-width:560px}
/* capa com cena */
.cena{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.veu{position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,0) 30%,rgba(0,0,0,.72) 78%)}
.capa.foto{top:auto;bottom:215px;color:#FFF7ED}
.capa.foto h1{max-width:900px}
.capa.foto p{max-width:500px}
.capa.foto .marca{left:0}
/* parte */
.parte{position:absolute;left:84px;right:84px;top:140px}
.parte h2{margin-top:14px;font-size:124px;line-height:1.02;max-width:900px}
.parte p{margin-top:40px;font-size:42px;max-width:600px}
/* número */
.num{position:absolute;left:84px;right:84px;top:130px}
.num h2{margin:18px 0 50px;max-width:820px}
.linha-num{display:flex;align-items:baseline;gap:34px;padding:30px 40px;border-radius:28px;margin-bottom:24px;background:rgba(255,255,255,.10)}
.linha-num.dest{background:#FFF7ED;color:#191C1C}
.linha-num b{font:600 116px/1 'Playfair Display',serif;letter-spacing:-2px;min-width:380px;white-space:nowrap}
.linha-num span{font-size:36px;line-height:1.3}
.nota{position:absolute;left:84px;right:84px;bottom:240px;font-size:26px;opacity:.85}
.num.tres h2{margin-bottom:30px}.num.tres .linha-num{padding:18px 36px;margin-bottom:16px}.num.tres .linha-num b{font-size:96px;min-width:330px}
/* lista */
.lista{position:absolute;left:84px;right:84px;top:140px}
.lista ul{list-style:none;margin-top:46px}
.lista li{font-size:40px;line-height:1.3;padding:24px 0;border-top:2px solid currentColor;border-color:rgba(255,255,255,.28)}
.lista.escura li{border-color:rgba(25,28,28,.22)}
.lista li:last-child{border-bottom:2px solid rgba(255,255,255,.28)}
.lista.escura li:last-child{border-bottom-color:rgba(25,28,28,.22)}
.lista p{margin-top:40px;font-size:32px}
/* ingrediente */
.ingr{position:absolute;left:84px;right:84px;top:130px}
.ingr h1{font-size:120px;margin-top:10px}
.ingr p{margin-top:40px;max-width:560px}
.ingr .na{position:absolute;left:0;top:930px;font:600 34px/1.3 'Plus Jakarta Sans';max-width:520px}
/* fecho */
.fecho{position:absolute;left:110px;right:110px;top:0;bottom:180px;display:flex;flex-direction:column;justify-content:center;text-align:center;align-items:center}
.fecho p{margin-top:0}
.fecho .cta{font-weight:600;font-size:38px;max-width:760px}
.fecho+.marca{left:50%;transform:translateX(-50%)}
.prat{position:absolute;left:70px;right:70px;bottom:170px;display:flex;justify-content:space-between;align-items:flex-end;border-bottom:3px solid #DCAE53;padding-bottom:0}.prat img{height:250px;filter:drop-shadow(0 8px 8px rgba(0,0,0,.3))}
.fecho.alto{bottom:470px}
/* linha do tempo */
.tempo{position:absolute;left:84px;right:84px;top:130px}
.tempo .item{display:grid;grid-template-columns:230px 1fr;gap:30px;align-items:baseline;padding:34px 0;border-top:2px solid rgba(25,28,28,.18)}
.tempo .item b{font:600 76px/1 'Playfair Display',serif}
.tempo .item span{font-size:36px;line-height:1.4}
`;

function bottles(lista = [], h = 700, right = 90, base = 1240) {
  // Garrafas oficiais em pé, lado a lado da direita para a esquerda.
  let html = '';
  const w = h * 0.36;
  lista.forEach((s, i) => {
    const r = right + i * (w * 0.78);
    html += `<div class="sombra" style="right:${r - 10}px;top:${base - 18}px;width:${w * 1.15}px"></div><img class="g" src="${garrafa(s)}" style="right:${r}px;top:${base - h}px;height:${h}px">`;
  });
  return html;
}

function slide(p, s) {
  const claro = p.inkClaro;
  const marca = `<img class="marca" src="${assinatura(claro)}">`;
  switch (s.tipo) {
    case 'capa':
      if (s.cena) return `<img class="cena" src="${url(path.join(ig, s.cena))}"><div class="veu"></div><div class="capa foto">${s.kicker ? `<div class="k">${br(s.kicker)}</div>` : ''}<h1>${br(s.title)}</h1>${s.sub ? `<p>${br(s.sub)}</p>` : ''}</div><img class="marca" src="${assinatura(true)}">`;
      return `<div class="capa">${s.kicker ? `<div class="k">${br(s.kicker)}</div>` : ''}<h1>${br(s.title)}</h1>${s.sub ? `<p>${br(s.sub)}</p>` : ''}</div>${bottles(s.garrafas || [p.garrafa], s.alt || 980, 60, 1430)}${marca}`;
    case 'parte':
      return `<div class="parte">${s.kicker ? `<div class="k">${br(s.kicker)}</div>` : ''}<h2>${br(s.title)}</h2><p>${br(s.text)}</p></div>${bottles([s.garrafa || p.garrafa], 900, 50, 1470)}${marca}`;
    case 'numero':
      return `<div class="num${s.itens.length > 2 ? ' tres' : ''}">${s.kicker ? `<div class="k">${br(s.kicker)}</div>` : ''}<h2>${br(s.title)}</h2>${s.itens.map((i) => `<div class="linha-num${i.dest ? ' dest' : ''}"><b>${esc(i.valor)}</b><span>${br(i.rotulo)}</span></div>`).join('')}${s.text ? `<p style="margin-top:26px">${br(s.text)}</p>` : ''}</div>${s.nota ? `<div class="nota">${br(s.nota)}</div>` : ''}${marca}`;
    case 'lista':
      return `<div class="lista${claro ? '' : ' escura'}">${s.kicker ? `<div class="k">${br(s.kicker)}</div>` : ''}<h2 style="margin-top:18px">${br(s.title)}</h2><ul>${s.itens.map((i) => `<li>${br(i)}</li>`).join('')}</ul>${s.text ? `<p>${br(s.text)}</p>` : ''}</div>${marca}`;
    case 'ingrediente':
      return `<div class="ingr"><div class="k">${br(s.origem)}</div><h1>${br(s.nome)}</h1><p>${br(s.text)}</p><div class="na">${br(s.na)}</div></div>${bottles([s.garrafa], 620, 90, 1230)}${marca}`;
    case 'tempo':
      return `<div class="tempo">${s.kicker ? `<div class="k" style="margin-bottom:30px">${br(s.kicker)}</div>` : ''}${s.itens.map((i) => `<div class="item"><b>${esc(i.ano)}</b><span>${br(i.texto)}</span></div>`).join('')}</div>${marca}`;
    case 'fecho':
      return `<div class="fecho${s.prateleira ? ' alto' : ''}"><h2>${br(s.title)}</h2><div class="fio" style="margin:46px auto"></div>${s.text ? `<p style="margin-bottom:34px">${br(s.text)}</p>` : ''}<p class="cta">${br(s.cta)}</p></div>${s.prateleira ? `<div class="prat">${s.prateleira.map((g) => `<img src="${garrafa(g)}">`).join('')}</div>` : ''}<img class="marca" style="left:50%;transform:translateX(-50%)" src="${assinatura(claro)}">`;
    default:
      throw Error('tipo desconhecido: ' + s.tipo);
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { posts } = JSON.parse(await fs.readFile(path.join(here, 'posts.json'), 'utf8'));
  const so = process.argv[2];
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const page = await browser.newPage({ viewport: { width: 1080, height: 1350 } });
  for (const p of posts.filter((p) => !so || p.id === so)) {
    const dir = path.join(saida, p.id);
    await fs.mkdir(dir, { recursive: true });
    for (const [i, s] of p.slides.entries()) {
      const file = path.join(here, `.${p.id}-${i + 1}.html`);
      await fs.writeFile(file, `<!doctype html><html lang="pt-BR"><meta charset="utf-8"><style>${CSS(p)}</style><body>${slide(p, s)}</body></html>`);
      await page.goto(url(file), { waitUntil: 'load' });
      await page.evaluate(async () => { await document.fonts.ready; await Promise.all([...document.images].map((i) => i.decode().catch(() => {}))); });
      await page.screenshot({ path: path.join(dir, `${i + 1}.jpg`), type: 'jpeg', quality: 92 });
      await fs.rm(file);
    }
    console.log('ok', p.id, p.slides.length);
  }
  await browser.close();
}
