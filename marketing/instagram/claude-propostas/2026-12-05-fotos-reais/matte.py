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
elif len(sys.argv) > 4 and sys.argv[4] == 'croma':
    # qualquer líquido com cor (dourado, palha, laranja, salmão) sobre fundo cinza neutro: a sombra é cinza, sem croma
    coral = (a.max(-1) - a.min(-1) > 30) & (d > 40)
elif len(sys.argv) > 4 and sys.argv[4] == 'coral':
    # coral (Uva) sobre fundo lilás: o mesmo de baixo, mas sem o filete magenta que o lilás deixa colado na base
    coral = (a[..., 0] - a[..., 1] > 50) & (a[..., 0] > 140) & (a[..., 0] - a[..., 2] > 40)
else:
    coral = (a[..., 0] - a[..., 1] > 50) & (a[..., 0] > 140)
for y in range(H):
    xs_ = np.where(coral[y] if y >= base - 90 else forte[y])[0]
    if len(xs_) and y <= base:
        sil[y, xs_.min():xs_.max() + 1] = True
# 8º argumento "reto" (Maçã v2, 07/12/2026): o PET do ombro, iluminado, fica perto da cor do fundo e algumas linhas saíam
# mais estreitas, um degrau na borda. Do gargalo (linha mais estreita logo abaixo da tampa) até o corpo cheio, a garrafa
# só alarga: cada linha fica pelo menos tão larga quanto a de cima. Sem este argumento o recorte sai igual ao de antes.
reto = len(sys.argv) > 8 and sys.argv[8] == 'reto'
if reto and len(sys.argv) > 6:
    lin = [y for y in range(y0 + int(sys.argv[6]) + 1, base - 90) if sil[y].any()]
    lr = {y: [np.where(sil[y])[0].min(), np.where(sil[y])[0].max()] for y in lin}
    # gargalo: a mediana das 80 primeiras linhas abaixo da tampa; começa na 1ª linha que já é gargalo (o anel logo
    # abaixo da tampa é mais largo e não conta)
    nl, nr = np.median([lr[y][0] for y in lin[:80]]), np.median([lr[y][1] for y in lin[:80]])
    ys = next(y for y in lin if lr[y][0] >= nl - 2 and lr[y][1] <= nr + 2)
    wmax = max(lr[y][1] - lr[y][0] for y in lin)
    yb = next(y for y in lin if y > ys and lr[y][1] - lr[y][0] >= 0.98 * wmax)
    seg = [y for y in lin if ys <= y <= yb]
    for lado in (0, 1):
        val = [lr[y][lado] for y in seg]
        ok, m = [], val[0]
        for v in val:
            # borda que entrou (mais estreita que uma linha de cima) é falha de detecção, não forma da garrafa
            bom = v <= m + 1 if lado == 0 else v >= m - 1
            ok.append(bom)
            if bom:
                m = min(m, v) if lado == 0 else max(m, v)
        idx = np.arange(len(seg))
        novo = np.interp(idx, idx[ok], np.array(val)[ok]).round().astype(int)
        for y, v in zip(seg, novo):
            lr[y][lado] = v
    for y in seg:
        sil[y, :] = False
        sil[y, lr[y][0]:lr[y][1] + 1] = True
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
# 7º argumento (px acima da linha da base): só ali fica a sombra de contato. Quando o fundo do ChatGPT tem textura,
# ela vira uma névoa cinza em volta da tampa e do ombro (Lavanda v2, 07/12/2026); acima dessa faixa a sombra é zerada.
if len(sys.argv) > 7:
    a_sombra[:max(0, base - int(sys.argv[7]))] = 0
# 5º argumento (piso, ex. 0.5): o PET transparente do gargalo, quando tem a cor do fundo do ChatGPT, vira um buraco de borda
# reta. Por dentro da silhueta (3 px longe da borda), o alfa é suavizado e não desce do piso; a cor é refeita com esse alfa.
if len(sys.argv) > 5 and float(sys.argv[5]) > 0:
    from PIL import ImageFilter
    piso = float(sys.argv[5])
    dentro = sil.copy()
    for k in range(1, 4):
        dentro &= np.roll(sil, k, 0) & np.roll(sil, -k, 0) & np.roll(sil, k, 1) & np.roll(sil, -k, 1)
    suave = np.array(Image.fromarray((alpha * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(4))).astype(float) / 255
    novo = np.where(dentro & (alpha < 0.98), np.maximum(suave, piso), alpha)
    cor = np.where((novo != alpha)[..., None], np.clip((a - bg * (1 - novo[..., None])) / np.maximum(novo, 0.02)[..., None], 0, 255), cor)
    alpha = novo
# 6º argumento (tampa, em px a partir do topo): a tampa branca é opaca na vida real. Sobre fundo claro ela fica perto
# da cor do fundo e o alfa sai parcial, e as linhas do mapa apareciam através dela (revisor, 07/12/2026). Nessas
# linhas a silhueta vira um bloco opaco com a cor original; linha estreita demais (faixa da tampa quase da cor do
# fundo) herda a largura mediana da tampa, menos no topo arredondado.
if len(sys.argv) > 6:
    N = int(sys.argv[6])
    linhas = [y for y in range(y0, y0 + N + 1) if forte[y].any()]
    L = int(np.median([np.where(forte[y])[0].min() for y in linhas]))
    R = int(np.median([np.where(forte[y])[0].max() for y in linhas]))
    topo = None
    for y in range(y0, y0 + N + 1):
        xs_ = np.where(forte[y])[0]
        if reto:
            # com "reto": a tampa é um cilindro; abaixo do topo arredondado os lados são retos (a sombra à direita
            # entrava na silhueta e a lateral iluminada sumia, riscos horizontais); no topo arredondado, a linha real,
            # sem passar de L–R. O topo só alarga de cima para baixo (linha que encolhe é falha de detecção). Antes de
            # 07/12 à tarde, linha com 90% da largura já ia até L–R e o fundo cinza do ChatGPT virava uma cunha opaca
            # nos cantos de cima (revisor, rodada 7: Maçã 57/1 e Hibisco 63/2); o recorte da Pêra v5 é dessa versão.
            l, r = L, R
            if y < y0 + 0.3 * N:
                if len(xs_):
                    l, r = max(xs_.min(), L), min(xs_.max(), R)
                elif topo is None:
                    continue
                else:
                    l, r = topo
                if topo is not None:
                    l, r = min(l, topo[0]), max(r, topo[1])
                topo = (l, r)
        elif len(xs_) and (xs_.max() - xs_.min() >= 0.8 * (R - L) or y < y0 + 0.3 * N):
            l, r = xs_.min(), xs_.max()
        else:
            l, r = L, R
        sil[y, :] = False
        sil[y, l:r + 1] = True
        alpha[y, l:r + 1] = 1
        cor[y, l:r + 1] = a[y, l:r + 1]
alpha = np.where(sil, alpha, a_sombra)
cor = np.where(sil[..., None], cor, 0)
rgba = np.dstack([cor, alpha * 255]).astype(np.uint8)
crop = Image.fromarray(rgba, 'RGBA').crop((cx0, cy0, cx1, cy1))
crop.save(out)
print('fundo', bg.round(), 'bbox', (x0, y0, x1, y1), 'recorte', crop.size)
