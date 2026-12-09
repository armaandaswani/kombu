# Lâmina 3: a metade de cima saiu lavada (revisor, 09/12: nenhum tom abaixo de 118 no percentil 5; a raquete
# parece marrom-cinza empoeirada). Aplica uma curva gama só no chão (abaixo do horizonte), com transição suave:
# os escuros (raquete, sombras na areia) descem bem mais que os claros (areia ao sol). O céu não muda.
# Uso: contraste.py <cena.png> <saida.png> <y_inicio> <y_fim_da_transicao> [gama=1.5]
import sys
import numpy as np
from PIL import Image

im = np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(float) / 255
y0, y1 = int(sys.argv[3]), int(sys.argv[4])
gama = float(sys.argv[5]) if len(sys.argv) > 5 else 1.5
m = np.clip((np.arange(im.shape[0]) - y0) / max(1, y1 - y0), 0, 1)[:, None, None]
out = im * (1 - m) + (im ** gama) * m
p = lambda a: np.percentile(a[y1:].mean(axis=2) * 255, [5, 50, 95]).round()
print('chão p5/p50/p95 antes', p(im), 'depois', p(out))
Image.fromarray(np.clip(out * 255 + 0.5, 0, 255).astype(np.uint8)).save(sys.argv[2])
