# Refaz só a opacidade da tampa de um recorte, a partir dos pixels brancos da própria imagem de estúdio do ChatGPT.
# Não muda cor: o pixel que fica opaco recebe o RGB da imagem de estúdio. Pixel já opaco não muda.
# argv: estudio.png recorte.png dx dy saída.png [solidez=0.9]
#   dx, dy: posição do recorte dentro da imagem de estúdio (x_estudio = x_recorte + dx; y igual).
#   Linha da tampa = linha em que os pixels neutros e claros (branco da tampa) cobrem pelo menos `solidez` do vão
#   entre o primeiro e o último; nessas linhas o vão inteiro fica opaco.
# Uso de 07/12/2026: Uva, a fenda transparente no canto de cima da tampa (revisor, rodada 8).
import sys
import numpy as np
from PIL import Image

st = np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(int)
rec = np.array(Image.open(sys.argv[2]).convert('RGBA'))
dx, dy = int(sys.argv[3]), int(sys.argv[4])
solidez = float(sys.argv[6]) if len(sys.argv) > 6 else 0.9
H, W = rec.shape[:2]
mudou = 0
linhas = []
for y in range(H):
    sy = y + dy
    if sy < 0 or sy >= st.shape[0]:
        continue
    x0, x1 = max(0, -dx), min(W, st.shape[1] - dx)
    row = st[sy, x0 + dx:x1 + dx]
    cap = (row.max(1) - row.min(1) < 14) & (row.min(1) > 200)
    xs = np.where(cap)[0]
    if len(xs) < 20:
        continue
    a, b = xs.min(), xs.max()
    if cap[a:b + 1].mean() < solidez:
        continue
    a, b = a + x0, b + x0
    falta = rec[y, a:b + 1, 3] < 255
    if falta.any():
        seg = rec[y, a:b + 1]
        seg[falta, :3] = st[sy, a + dx:b + 1 + dx][falta]
        seg[falta, 3] = 255
        mudou += int(falta.sum())
        linhas.append(y)
Image.fromarray(rec).save(sys.argv[5])
print('pixels que ficaram opacos', mudou, 'linhas', (min(linhas), max(linhas)) if linhas else None, len(linhas))
