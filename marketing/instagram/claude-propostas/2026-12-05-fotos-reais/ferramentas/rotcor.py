# Cor do fundo do rótulo (rev): mediana dos pixels "de rótulo" numa caixa, após WB pela tampa. argv: img tampa_box caixa hmin hmax smin
import sys, colorsys
import numpy as np
from PIL import Image
im = np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(float)
x0, y0, x1, y1 = map(int, sys.argv[2].split(','))
t = np.median(im[y0:y1, x0:x1].reshape(-1, 3), 0); k = t.max() / t
bx0, by0, bx1, by1 = map(int, sys.argv[3].split(','))
p = np.clip(im[by0:by1, bx0:bx1].reshape(-1, 3) * k, 0, 255)
hmin, hmax, smin = float(sys.argv[4]), float(sys.argv[5]), float(sys.argv[6])
mx = p.max(1); mn = p.min(1); s = (mx - mn) / np.maximum(mx, 1)
r, g, b = p.T
h = np.zeros(len(p))
m = mx > mn
d = np.where(m, mx - mn, 1)
h = np.where(mx == r, ((g - b) / d) % 6, np.where(mx == g, (b - r) / d + 2, (r - g) / d + 4)) * 60
if hmin > hmax: sel = ((h >= hmin) | (h <= hmax)) & (s >= smin / 100) & m
else: sel = (h >= hmin) & (h <= hmax) & (s >= smin / 100) & m
c = np.median(p[sel], 0)
hh, ss, vv = colorsys.rgb_to_hsv(*(c / 255))
print(sys.argv[1].split('/')[-1], 'n', int(sel.sum()), 'de', len(p), '#%02x%02x%02x' % tuple(c.astype(int)), 'matiz %.0f sat %.0f%% v %.2f' % (hh * 360, ss * 100, vv))
