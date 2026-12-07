// Garrafas realistas geradas no ChatGPT (dono, 05/12/2026: "usa o chat gpt para gerar a imagem, é a melhor rota";
// 07/12/2026: "faz outras garrafas pelo chatgpt para ficarem realisticas"). Uma tabela só para todos os geradores.
// Cada recorte sai de matte.py; o rótulo foi conferido palavra por palavra contra a foto real (o impresso vale, não o PDF).
// Só entra aqui garrafa aprovada pela autocrítica e pelo revisor. Sabor fora da tabela continua com o render oficial.
//
// Uso num gerador:  import { produtoReal } from '../2026-12-05-fotos-reais/garrafas-reais.mjs';
//   const produto = (src, h, x, baseY = H - 120) => produtoReal(src, h, x, baseY) ?? `...render oficial...`;
// src pode ser o slug ('uva') ou a URL do render (file:///…/assets/bottles/uva.webp): os dois são reconhecidos.
// h é a altura da garrafa (tampa à base), x o centro e baseY a linha da base, como no produto() dos geradores.
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const png = (n) => pathToFileURL(path.join(here, 'imagens', n)).href;

// alt: garrafa em px (tampa à base) no recorte · cx: centro da garrafa · base: linha da base · w × h: tamanho do recorte
// sx: estreitamento horizontal, quando o ChatGPT desenhou a garrafa mais larga que a real (largura do rótulo ÷ altura na foto real)
export const GPT = {
  // 07/12, fundo do rótulo clareado no ChatGPT até o da foto real (#d078d1 43%, real #d47dda 43%; antes 68%).
  // matte.py … 1336 coral 0 106; recorte posto na tela antiga com alinhar.py (posição igual, tabela igual) e
  // tampa refeita com ferramentas/tampa.py (fenda transparente no canto de cima, revisor rodada 8)
  uva: { src: png('uva-gpt-recorte.png'), alt: 1241, cx: 230, base: 1266, w: 509, h: 1303, sx: 1 },
  'flor-fada-blueberry': { src: png('blueberry-gpt-recorte.png'), alt: 1332, cx: 274.5, base: 1357, w: 553, h: 1395, sx: 0.93 },
  // 07/12, fundo cinza #D9D9D9 e cor da bebida corrigida no próprio ChatGPT (revisor: saturada demais na 1ª versão).
  // matte.py … 1480 croma 0.5 126 150 (7º arg: sombra só perto da base) · corpo/altura 0,337, sx 1
  'lavanda-limao': { src: png('lavanda-gpt-recorte.png'), alt: 1399, cx: 271.5, base: 1423, w: 557, h: 1474, sx: 1 },
  // 07/12, v7: fundo do rótulo corrigido no ChatGPT (#fdd06b 58%, real #f3c461 60%; v5 76%) e bebida de novo na da
  // foto real (#f0b557 64% / #e79632 78%; real 63% / 75%). matte.py … 1441 croma 0.5 120 150 reto, posto na tela
  // antiga com alinhar.py · corpo/altura 0,335, sx 1
  maracuja: { src: png('maracuja-gpt-recorte.png'), alt: 1342, cx: 263.5, base: 1366, w: 554, h: 1413, sx: 1 },
  // 07/12, cor da bebida corrigida no ChatGPT; matte.py … 1442 croma 0.5 118 150 · corpo/altura 0,334, sx 1
  'rosas-cardamomo': { src: png('rosas-gpt-recorte.png'), alt: 1305, cx: 263, base: 1330, w: 548, h: 1369, sx: 1 },
  // 07/12, cor e "JASMIM & MANGA" corrigidos no ChatGPT; matte.py … 1464 croma 0.5 126 150
  // corpo/altura 0,314: o ChatGPT afinou a garrafa; sx 1,07 devolve os 0,336 da garrafa real
  'manga-jasmim': { src: png('manga-gpt-recorte.png'), alt: 1358, cx: 328.5, base: 1382, w: 634, h: 1440, sx: 1.07 },
  // 07/12, cor da bebida e rosado do rótulo corrigidos no ChatGPT; matte.py … 1453 croma 0.5 120 150 · corpo/altura 0,330, sx 1
  goiaba: { src: png('goiaba-gpt-recorte.png'), alt: 1341, cx: 244.5, base: 1365, w: 633, h: 1407, sx: 1 },
  // 07/12, v5: o revisor recusou a v2 (bebida abaixo do rótulo apagada); corrigida no ChatGPT até #d4a057 59% /
  // #dcac61 56% (real 33–34°, 59–64%). matte.py … 1483 croma 0.5 120 150 reto · corpo/altura 0,330, sx 1
  'pera-alecrim': { src: png('pera-gpt-recorte.png'), alt: 1420, cx: 298.5, base: 1444, w: 624, h: 1477, sx: 1 },
  // 07/12, v4: bebida (66% / 69%; real #edb361 59% / #ea9b3f 73%) e fundo do rótulo (#e65331 79%, real #eb553b 75%)
  // corrigidos no ChatGPT. matte.py … 1454 croma 0.5 124 150 reto (8º arg: tampa e ombro sem degrau), posto na tela
  // antiga com alinhar.py · corpo/altura 0,316, sx 1,06
  'maca-canela': { src: png('maca-gpt-recorte.png'), alt: 1372, cx: 241, base: 1396, w: 569, h: 1460, sx: 1.06 },
  // 07/12, rosa do rótulo e bebida de baixo corrigidos no ChatGPT (rótulo #f4536e 66%, real #eb5070 66%; bebida
  // #b82631 / #ad212f, real #b72d39 / #b42b43). matte.py … 1486 croma 0.5 132 150 reto · corpo/altura 0,335, sx 1
  'hibisco-anis': { src: png('hibisco-gpt-recorte.png'), alt: 1426, cx: 263, base: 1450, w: 561, h: 1500, sx: 1 },
};

export const slugDe = (src) => {
  if (GPT[src]) return src;
  const m = /assets\/bottles\/([a-z-]+)\.webp$/.exec(String(src));
  return m ? m[1] : null;
};

export const temReal = (src) => Boolean(GPT[slugDe(src)]);

// A mesma sombra de contato dos renders, para a garrafa nova assentar igual na arte (como no post 44, aprovado em 06/12).
// { sombra: false } quando o gerador já desenha a própria sombra (ex.: ../2026-12-02-gpt/gerar-50.mjs).
export const produtoReal = (src, h, x, baseY, { sombra: comSombra = true } = {}) => {
  const k = GPT[slugDe(src)];
  if (!k) return null;
  const e = h / k.alt;
  const w = h * 0.36;
  const sombra = !comSombra ? '' : `<div style="position:absolute;left:${x - w * 0.8}px;top:${baseY - 24}px;width:${w * 1.6}px;height:48px;border-radius:50%;background:radial-gradient(closest-side,rgba(22,53,42,.30),rgba(22,53,42,0))"></div>`;
  return `${sombra}<img src="${k.src}" style="position:absolute;left:${x - k.cx * e * k.sx}px;top:${baseY - k.base * e}px;width:${k.w * e * k.sx}px;height:${k.h * e}px">`;
};
