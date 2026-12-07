# Compara o rótulo de duas imagens de estúdio do ChatGPT (antes, depois) e da foto real com branco corrigido.
# argv: antes.png depois.png real-wb.jpg caixa-rotulo-real(x0,y0,x1,y1) hmin hmax smin saída.jpg
# Acha a tampa (pixels quase brancos no topo) e a faixa do rótulo (linhas que mudaram entre antes e depois).
import sys, colorsys
import numpy as np
from PIL import Image

def carrega(f):
    return np.asarray(Image.open(f).convert('RGB')).astype(float)

def hsv(p):
    mx = p.max(1); mn = p.min(1); s = (mx - mn) / np.maximum(mx, 1); d = np.where(mx > mn, mx - mn, 1)
    r, g, b = p.T
    h = np.where(mx == r, ((g - b) / d) % 6, np.where(mx == g, (b - r) / d + 2, (r - g) / d + 4)) * 60
    return h, s

def cor(p, hmin, hmax, smin):
    h, s = hsv(p)
    sel = ((h >= hmin) & (h <= hmax)) if hmin <= hmax else ((h >= hmin) | (h <= hmax))
    sel &= s >= smin
    m = np.median(p[sel], 0)
    hh, ss, vv = colorsys.rgb_to_hsv(*(m / 255))
    return '#%02x%02x%02x %3.0f° %2.0f%% v%.2f n%d' % (*m.astype(int), hh * 360, ss * 100, vv, sel.sum())

a, b, r = carrega(sys.argv[1]), carrega(sys.argv[2]), carrega(sys.argv[3])
hmin, hmax, smin = float(sys.argv[5]), float(sys.argv[6]), float(sys.argv[7]) / 100
d = np.abs(a - b).max(-1) > 40
linhas = np.where(d.mean(1) > 0.05)[0]
cols = np.where(d[linhas].mean(0) > 0.05)[0]
y0, y1, x0, x1 = linhas.min(), linhas.max(), cols.min(), cols.max()
print('faixa que mudou: y', y0, y1, 'x', x0, x1)
for nome, im in (('antes', a), ('depois', b)):
    # tampa: pixels claros e neutros acima da faixa
    t = im[:y0]
    mask = (t.min(-1) > 200) & (t.max(-1) - t.min(-1) < 25)
    ys, xs = np.where(mask)
    tampa = np.median(t[mask], 0)
    k = tampa.max() / tampa
    p = np.clip(im[y0:y1, x0:x1].reshape(-1, 3) * k, 0, 255)
    print(nome, 'tampa', tampa.astype(int), 'rótulo', cor(p, hmin, hmax, smin))
rx0, ry0, rx1, ry1 = map(int, sys.argv[4].split(','))
print('real   rótulo', cor(r[ry0:ry1, rx0:rx1].reshape(-1, 3), hmin, hmax, smin))
# prancha: real | antes | depois, na mesma altura
alt = 900
def faixa(im, box):
    x0_, y0_, x1_, y1_ = box
    c = Image.fromarray(im[y0_:y1_, x0_:x1_].astype(np.uint8))
    return c.resize((round(c.width * alt / c.height), alt), Image.LANCZOS)
pecas = [faixa(r, (rx0, ry0, rx1, ry1)), faixa(a, (x0, y0, x1, y1)), faixa(b, (x0, y0, x1, y1))]
out = Image.new('RGB', (sum(p.width for p in pecas) + 40, alt), 'white')
x = 0
for p in pecas:
    out.paste(p, (x, 0)); x += p.width + 20
out.save(sys.argv[8], quality=90)
