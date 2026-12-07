# Largura da silhueta (d>25) por linha a partir do topo da tampa, para achar onde a tampa termina.
import sys
import numpy as np
from PIL import Image
a = np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(float)
borda = np.concatenate([a[:30].reshape(-1, 3), a[-30:].reshape(-1, 3), a[:, :30].reshape(-1, 3), a[:, -30:].reshape(-1, 3)])
bg = np.median(borda, 0)
d = np.sqrt(((a - bg) ** 2).sum(-1))
f = d > 25
y0 = int(np.where(f.sum(1) > 20)[0].min())
out = []
for y in range(y0, y0 + 220, 4):
    xs = np.where(f[y])[0]
    lum = a[y, xs.min():xs.max() + 1].mean() if len(xs) else 0
    out.append(f'{y - y0}:{(xs.max() - xs.min() + 1) if len(xs) else 0}/{lum:.0f}')
print('bg', bg.round(), 'y0', y0)
print(' '.join(out))
