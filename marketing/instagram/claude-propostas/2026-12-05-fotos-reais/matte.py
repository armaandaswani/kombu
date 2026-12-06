# Garrafa do ChatGPT (fundo liso) -> PNG transparente com a sombra de contato, por diferença de cor ao fundo.
import sys
import numpy as np
from PIL import Image
src, out = sys.argv[1], sys.argv[2]
a = np.array(Image.open(src).convert('RGB')).astype(float)
H, W = a.shape[:2]
# fundo: mediana das bordas
borda = np.concatenate([a[:30].reshape(-1, 3), a[-30:].reshape(-1, 3), a[:, :30].reshape(-1, 3), a[:, -30:].reshape(-1, 3)])
bg = np.median(borda, 0)
d = np.sqrt(((a - bg) ** 2).sum(-1))
T0, T1 = 5.0, 34.0
alpha = np.clip((d - T0) / (T1 - T0), 0, 1)
# corpo da garrafa: tudo que está dentro do contorno fica opaco (o gargalo transparente leva o fundo junto, que é lilás)
ys, xs = np.where(d > 25)
x0, y0, x1, y1 = xs.min(), ys.min(), xs.max(), ys.max()
cor = np.where(alpha[..., None] > 0.02, (a - bg * (1 - alpha[..., None])) / np.maximum(alpha[..., None], 0.02), bg)
cor = np.clip(cor, 0, 255)
# silhueta da garrafa: por linha, do primeiro ao último pixel bem diferente do fundo (acima da base)
sil = np.zeros((H, W), bool)
forte = d > 25
base = int(sys.argv[3]) if len(sys.argv) > 3 else H
# perto da base a sombra também difere do fundo: ali a silhueta é só o líquido (coral; 4º argumento "roxo" para
# líquido escuro, como Blueberry: pixel com cor, já que a sombra é cinza neutro)
if len(sys.argv) > 4 and sys.argv[4] == 'roxo':
    coral = (np.maximum(a[..., 0], a[..., 2]) - a[..., 1] > 20) & (d > 60)
else:
    coral = (a[..., 0] - a[..., 1] > 50) & (a[..., 0] > 140)
for y in range(H):
    xs_ = np.where(coral[y] if y >= base - 90 else forte[y])[0]
    if len(xs_) and y <= base:
        sil[y, xs_.min():xs_.max() + 1] = True
# fora da silhueta só há sombra: camada preta com alfa = escurecimento do fundo (vale em qualquer cor de fundo)
lum = lambda c: (c * [0.299, 0.587, 0.114]).sum(-1)
a_sombra = np.clip(1 - lum(a) / lum(bg), 0, 1)
a_sombra = np.where(a_sombra < 0.015, 0, a_sombra)
# a sombra some suave antes da borda do recorte (sem quina visível)
m = 24
cx0, cy0, cx1, cy1 = max(0, x0 - m), max(0, y0 - m), min(W, x1 + m), min(H, y1 + m)
yy, xx = np.mgrid[0:H, 0:W]
dist = np.minimum.reduce([xx - cx0, cx1 - 1 - xx, yy - cy0, cy1 - 1 - yy]).astype(float)
a_sombra = a_sombra * np.clip(dist / 60.0, 0, 1)
# 5º argumento (piso, ex. 0.5): o PET transparente do gargalo, quando tem a cor do fundo do ChatGPT, vira um buraco de borda
# reta. Por dentro da silhueta (3 px longe da borda), o alfa é suavizado e não desce do piso; a cor é refeita com esse alfa.
if len(sys.argv) > 5:
    from PIL import ImageFilter
    piso = float(sys.argv[5])
    dentro = sil.copy()
    for k in range(1, 4):
        dentro &= np.roll(sil, k, 0) & np.roll(sil, -k, 0) & np.roll(sil, k, 1) & np.roll(sil, -k, 1)
    suave = np.array(Image.fromarray((alpha * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(4))).astype(float) / 255
    novo = np.where(dentro & (alpha < 0.98), np.maximum(suave, piso), alpha)
    cor = np.where((novo != alpha)[..., None], np.clip((a - bg * (1 - novo[..., None])) / np.maximum(novo, 0.02)[..., None], 0, 255), cor)
    alpha = novo
alpha = np.where(sil, alpha, a_sombra)
cor = np.where(sil[..., None], cor, 0)
rgba = np.dstack([cor, alpha * 255]).astype(np.uint8)
crop = Image.fromarray(rgba, 'RGBA').crop((cx0, cy0, cx1, cy1))
crop.save(out)
print('fundo', bg.round(), 'bbox', (x0, y0, x1, y1), 'recorte', crop.size)
