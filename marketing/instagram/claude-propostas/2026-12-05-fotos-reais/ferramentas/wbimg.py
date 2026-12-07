# Foto real com o branco corrigido pela tampa (a tampa é branca): argv = foto, caixa da tampa, saída, [largura]
import sys
import numpy as np
from PIL import Image
im = Image.open(sys.argv[1]).convert('RGB')
a = np.asarray(im).astype(float)
x0, y0, x1, y1 = map(int, sys.argv[2].split(','))
t = np.median(a[y0:y1, x0:x1].reshape(-1, 3), 0)
k = t.max() / t
out = Image.fromarray(np.clip(a * k, 0, 255).astype(np.uint8))
if len(sys.argv) > 4:
    w = int(sys.argv[4]); out = out.resize((w, round(out.height * w / out.width)), Image.LANCZOS)
out.save(sys.argv[3], quality=92)
print('tampa', t.astype(int), 'k', k.round(3))
