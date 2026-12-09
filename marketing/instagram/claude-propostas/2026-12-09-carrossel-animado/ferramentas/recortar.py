# Recorta ingredientes gerados no ChatGPT sobre fundo cinza liso (#D9D9D9) em PNGs com alfa, um por peça.
# Uso (python com numpy):
#   ~/.claude/skills/analisar-video/.venv/bin/python recortar.py <entrada.png> <pasta_saida> <prefixo> [lim_baixo=14] [lim_alto=42] [area_min=1500]
# Saída: <pasta_saida>/<prefixo>-NN.png (peça recortada, cor sem o cinza da borda) e <pasta_saida>/<prefixo>-prancha.jpg
# (cada peça sobre fundo escuro e sobre o lilás da capa, para conferir a borda).
import sys
from collections import deque

import numpy as np
from PIL import Image, ImageFilter

entrada, pasta, prefixo = sys.argv[1], sys.argv[2], sys.argv[3]
lo = float(sys.argv[4]) if len(sys.argv) > 4 else 14.0
hi = float(sys.argv[5]) if len(sys.argv) > 5 else 42.0
area_min = int(sys.argv[6]) if len(sys.argv) > 6 else 1500

img = np.asarray(Image.open(entrada).convert('RGB')).astype(np.float32)
H, W, _ = img.shape
borda = np.concatenate([img[:20].reshape(-1, 3), img[-20:].reshape(-1, 3), img[:, :20].reshape(-1, 3), img[:, -20:].reshape(-1, 3)])
fundo = np.median(borda, axis=0)
dist = np.sqrt(((img - fundo) ** 2).sum(axis=2))
alfa = np.clip((dist - lo) / (hi - lo), 0, 1)

# Tudo o que fica dentro do contorno da peça é opaco: o albedo branco do limão é quase da cor do fundo cinza e saía
# semitransparente (anel cinza sobre fundo escuro, 09/12). "Fora" = o que se liga à borda passando por alfa < 0.35;
# o resto é peça, com alfa 1, menos uma faixa de 2 px junto ao contorno, que guarda o alfa suave da borda.
masc = alfa >= 0.35
fora = np.zeros_like(masc)
q = deque()
for y in range(H):
    for x in (0, W - 1):
        if not masc[y, x] and not fora[y, x]:
            fora[y, x] = True; q.append((y, x))
for x in range(W):
    for y in (0, H - 1):
        if not masc[y, x] and not fora[y, x]:
            fora[y, x] = True; q.append((y, x))
while q:
    y, x = q.popleft()
    for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
        ny, nx = y + dy, x + dx
        if 0 <= ny < H and 0 <= nx < W and not masc[ny, nx] and not fora[ny, nx]:
            fora[ny, nx] = True; q.append((ny, nx))
dentro = ~fora
faixa = np.asarray(Image.fromarray((fora * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(5))) > 0
alfa = np.where(dentro & ~faixa, 1.0, np.where(dentro, alfa, 0.0))
masc = dentro

# Peças: componentes ligados da máscara.
rot = np.zeros((H, W), dtype=np.int32)
pecas = []
n = 0
ys, xs = np.nonzero(masc)
for y0, x0 in zip(ys, xs):
    if rot[y0, x0]:
        continue
    n += 1
    rot[y0, x0] = n
    q = deque([(y0, x0)])
    pts = []
    while q:
        y, x = q.popleft()
        pts.append((y, x))
        for dy in (-1, 0, 1):
            for dx in (-1, 0, 1):
                ny, nx = y + dy, x + dx
                if 0 <= ny < H and 0 <= nx < W and masc[ny, nx] and not rot[ny, nx]:
                    rot[ny, nx] = n; q.append((ny, nx))
    if len(pts) >= area_min:
        a = np.array(pts)
        pecas.append((n, len(pts), a[:, 0].min(), a[:, 0].max(), a[:, 1].min(), a[:, 1].max()))

# Cor sem o cinza do fundo na borda semitransparente: C = (I - (1 - a) * fundo) / a.
a3 = np.maximum(alfa, 1e-3)[..., None]
cor = np.clip((img - (1 - alfa[..., None]) * fundo) / a3, 0, 255)

saidas = []
pad = 14
for k, (lab, area, y1, y2, x1, x2) in enumerate(sorted(pecas, key=lambda p: (p[4], p[2])), 1):
    y1, y2, x1, x2 = max(0, y1 - pad), min(H, y2 + pad + 1), max(0, x1 - pad), min(W, x2 + pad + 1)
    perto = Image.fromarray(((rot[y1:y2, x1:x2] == lab) * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(9))
    a = alfa[y1:y2, x1:x2] * (np.asarray(perto) > 0)
    rgba = np.dstack([cor[y1:y2, x1:x2], a * 255]).astype(np.uint8)
    f = f'{pasta}/{prefixo}-{k:02d}.png'
    Image.fromarray(rgba, 'RGBA').save(f)
    saidas.append(f)
    print(f, f'{x2 - x1}x{y2 - y1}', 'area', area)

# Prancha de conferência: cada peça sobre escuro e sobre o lilás.
if saidas:
    cel = 320
    prancha = Image.new('RGB', (cel * len(saidas), cel * 2), 'white')
    for i, f in enumerate(saidas):
        p = Image.open(f)
        p.thumbnail((cel - 20, cel - 20))
        for j, bg in enumerate(((26, 26, 26), (236, 226, 244))):
            c = Image.new('RGB', (cel, cel), bg)
            c.paste(p, ((cel - p.width) // 2, (cel - p.height) // 2), p)
            prancha.paste(c, (i * cel, j * cel))
    prancha.save(f'{pasta}/{prefixo}-prancha.jpg', quality=88)
    print('prancha', f'{pasta}/{prefixo}-prancha.jpg', 'fundo medido', fundo.round(1).tolist())
else:
    print('nenhuma peça acima de', area_min, 'px; fundo medido', fundo.round(1).tolist())
