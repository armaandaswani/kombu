# Mede a garrafa na metade de baixo de uma lâmina final (1080×1350): largura do corpo na altura do rótulo,
# topo da tampa e base, e a razão corpo ÷ altura (meta da casa 0,336).
# A garrafa e o copo são claros sobre a folhagem escura; a largura é a faixa clara contínua em volta de cx.
# A base é a última linha em que a coluna central ainda é bebida (saturada e clara), antes da mesa.
# Uso: medir-garrafa.py <lamina.jpg> [cx=715]
import sys
import numpy as np
from PIL import Image

im = np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(float)
cx = int(sys.argv[2]) if len(sys.argv) > 2 else 715
L = im.mean(axis=2)
mx, mn = im.max(axis=2), im.min(axis=2)
sat = np.where(mx > 0, (mx - mn) / np.maximum(mx, 1), 0)

def faixa(y, lim=95):
    row = L[y]
    if row[cx] < lim: return None
    e = cx
    while e > 0 and row[e - 1] >= lim: e -= 1
    d = cx
    while d < im.shape[1] - 1 and row[d + 1] >= lim: d += 1
    return e, d

# Tampa: primeira linha abaixo do corte (620) com a coluna central clara e pouco saturada (branca).
topo = next(y for y in range(625, 1000) if L[y, cx - 5:cx + 6].mean() > 170 and sat[y, cx - 5:cx + 6].mean() < 0.25)
larguras = []
for y in range(topo + 200, topo + 420, 10):
    f = faixa(y)
    if f: larguras.append((y, f[0], f[1], f[1] - f[0] + 1))
corpo = int(np.median([w for *_, w in larguras])) if larguras else None
print('tampa y', topo)
for y, e, d, w in larguras: print(f'  y {y}: x {e}–{d}, largura {w}')
print('corpo (mediana)', corpo)
# Base: descendo pela coluna central, a última linha de bebida antes de a cor virar madeira (perfil de L muda bruscamente).
col = L[topo:1340, cx - 3:cx + 4].mean(axis=1)
dif = np.abs(np.diff(np.convolve(col, np.ones(5) / 5, mode='same')))
cand = [topo + i for i in np.argsort(dif)[::-1] if topo + i > topo + 450][:5]
print('bordas fortes candidatas à base', sorted(cand))
