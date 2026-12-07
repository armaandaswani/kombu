# Acha a linha da base (última linha com líquido de cor) e o topo da tampa (primeira linha diferente do fundo).
import sys
import numpy as np
from PIL import Image
a = np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(float)
borda = np.concatenate([a[:30].reshape(-1, 3), a[-30:].reshape(-1, 3), a[:, :30].reshape(-1, 3), a[:, -30:].reshape(-1, 3)])
bg = np.median(borda, 0)
d = np.sqrt(((a - bg) ** 2).sum(-1))
cr = a.max(-1) - a.min(-1)
liq = (cr > 60).sum(1)
base = int(np.where(liq > 20)[0].max())
topo = int(np.where((d > 25).sum(1) > 20)[0].min())
print('fundo', bg.round(), 'topo', topo, 'base', base, 'altura', base - topo)
