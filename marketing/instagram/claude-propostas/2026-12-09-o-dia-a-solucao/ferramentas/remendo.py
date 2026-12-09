# Troca o círculo laranja borrado do rótulo (cena do ChatGPT) pelo círculo da garrafa de estúdio aprovada,
# na escala e na luz da cena. Só esse círculo muda; o resto da imagem fica byte a byte.
# Uso: remendo.py <cena.png> <estudio.png> <cx,cy,r da cena> <cx,cy,r do estúdio> <saida.png> <zoom-antes-depois.png>
import sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

cena = Image.open(sys.argv[1]).convert('RGB')
est = Image.open(sys.argv[2]).convert('RGB')
cx, cy, r = map(float, sys.argv[3].split(','))
ex, ey, er = map(float, sys.argv[4].split(','))
m = 1.25  # margem: leva um pouco do fundo do rótulo junto, para a borda sumir
src = est.crop((round(ex - er * m), round(ey - er * m), round(ex + er * m), round(ey + er * m)))
d = round(2 * r * m)
src = src.resize((d, d), Image.LANCZOS)

# Luz da cena: casa a média do laranja do anel (fora da flor) da cena com a do estúdio, canal por canal.
def anel(img, x, y, raio):
    a = np.asarray(img).astype(float)
    yy, xx = np.mgrid[0:a.shape[0], 0:a.shape[1]]
    dist = np.hypot(xx - x, yy - y)
    sel = (dist > raio * 0.75) & (dist < raio * 0.95)
    return a[sel].mean(0)
alvo = anel(cena, cx, cy, r)
fonte = anel(src, d / 2, d / 2, r)
ganho = alvo / np.maximum(fonte, 1)
srcf = np.clip(np.asarray(src).astype(float) * ganho, 0, 255).astype(np.uint8)
src = Image.fromarray(srcf)

mask = Image.new('L', (d, d), 0)
ImageDraw.Draw(mask).ellipse((d / 2 - r * 0.98, d / 2 - r * 0.98, d / 2 + r * 0.98, d / 2 + r * 0.98), fill=255)
mask = mask.filter(ImageFilter.GaussianBlur(0.8))
saida = cena.copy()
saida.paste(src, (round(cx - d / 2), round(cy - d / 2)), mask)
saida.save(sys.argv[5])
print('ganho RGB', np.round(ganho, 3))

z0 = (round(cx - 60), round(cy - 45), round(cx + 60), round(cy + 45))
a, b = cena.crop(z0), saida.crop(z0)
w, h = a.size
prancha = Image.new('RGB', (w * 2 + 4, h), 'white')
prancha.paste(a, (0, 0)); prancha.paste(b, (w + 4, 0))
prancha.resize((prancha.width * 4, prancha.height * 4), Image.LANCZOS).save(sys.argv[6])
