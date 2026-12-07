# Põe um recorte novo na tela do recorte antigo, com a garrafa no mesmo lugar (a tabela garrafas-reais.mjs não muda).
# argv: antigo.png novo.png saída.png  — acha o deslocamento que mais sobrepõe as silhuetas (alfa > 0,9)
import sys
import numpy as np
from PIL import Image
old = Image.open(sys.argv[1]).convert('RGBA'); new = Image.open(sys.argv[2]).convert('RGBA')
A = np.asarray(old)[..., 3] > 230
B = np.asarray(new)[..., 3] > 230
H, W = A.shape
best = None
for dy in range(-30, 31):
    for dx in range(-60, 61):
        # B colocado em (dx, dy) na tela de A
        y0, x0 = max(0, dy), max(0, dx)
        y1, x1 = min(H, dy + B.shape[0]), min(W, dx + B.shape[1])
        if y1 <= y0 or x1 <= x0:
            continue
        a = A[y0:y1, x0:x1]
        b = B[y0 - dy:y1 - dy, x0 - dx:x1 - dx]
        inter = (a & b).sum(); uni = A.sum() + B.sum() - inter
        iou = inter / uni
        if best is None or iou > best[0]:
            best = (iou, dx, dy)
iou, dx, dy = best
out = Image.new('RGBA', old.size, (0, 0, 0, 0))
out.paste(new, (dx, dy))
out.save(sys.argv[3])
fora = B.sum() - (np.asarray(out)[..., 3] > 230).sum()
print('dx', dx, 'dy', dy, 'IoU %.4f' % iou, 'px de garrafa cortados pela tela', int(fora))
