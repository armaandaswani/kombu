# Acha o círculo laranja do ícone do rótulo (acima e à direita das folhas) numa região da imagem.
# Uso: icone.py <img> <x0,y0,x1,y1> [saida_zoom.png]
# Imprime o tamanho da imagem e a caixa do maior componente laranja saturado dentro da região.
import sys
import numpy as np
from PIL import Image


im = Image.open(sys.argv[1]).convert('RGB')
print('tamanho', im.size)
x0, y0, x1, y1 = map(int, sys.argv[2].split(','))
reg = np.asarray(im.crop((x0, y0, x1, y1))).astype(float) / 255
r, g, b = reg[..., 0], reg[..., 1], reg[..., 2]
mx, mn = reg.max(-1), reg.min(-1)
s = np.where(mx > 0, (mx - mn) / np.maximum(mx, 1e-6), 0)
h = np.zeros_like(mx)
d = np.maximum(mx - mn, 1e-6)
h = np.where(mx == r, ((g - b) / d) % 6, np.where(mx == g, (b - r) / d + 2, (r - g) / d + 4)) * 60
mask = (h > 8) & (h < 26) & (s > 0.62) & (mx > 0.55)
from collections import deque
H, Wd = mask.shape; lab = np.zeros(mask.shape, int); n = 0
for yy in range(H):
    for xx in range(Wd):
        if mask[yy, xx] and not lab[yy, xx]:
            n += 1; q = deque([(yy, xx)]); lab[yy, xx] = n
            while q:
                cy, cx = q.popleft()
                for ny, nx in ((cy+1,cx),(cy-1,cx),(cy,cx+1),(cy,cx-1)):
                    if 0 <= ny < H and 0 <= nx < Wd and mask[ny, nx] and not lab[ny, nx]:
                        lab[ny, nx] = n; q.append((ny, nx))
if n:
    sizes = np.bincount(lab.ravel())[1:]
    k = int(np.argmax(sizes)) + 1
    ys, xs = np.where(lab == k)
    print('circulo', x0 + xs.min(), y0 + ys.min(), x0 + xs.max(), y0 + ys.max(), 'px', int(sizes[k - 1]))
else:
    print('nenhum')
if len(sys.argv) > 3:
    z = im.crop((x0, y0, x1, y1))
    z.resize((z.width * 4, z.height * 4), Image.LANCZOS).save(sys.argv[3])
