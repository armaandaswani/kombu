# Estreita a garrafa na horizontal, sem mexer na altura, com uma deformação só em x por faixas:
# a faixa da garrafa encolhe em volta do centro dela e as faixas vizinhas (fundo desfocado e a folga até o copo)
# esticam o mesmo tanto. Fora de [inicio, fim] a imagem fica igual.
# Revisor, 09/12: corpo ÷ altura 0,351 contra 0,332 na foto real (regra da casa: 0,336); fator 0,955.
# Uso: estreitar.py <entrada.png> <saida.png> <inicio> <borda_esq> <borda_dir> <fim> <fator>  (x na imagem de origem)
import sys
import numpy as np
from PIL import Image

im = np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(float)
ini, esq, dir_, fim = map(float, sys.argv[3:7])
f = float(sys.argv[7])
c = (esq + dir_) / 2
meia = (dir_ - esq) / 2 * f
# Pontos de controle destino → origem
dst = np.array([0, ini, c - meia, c + meia, fim, im.shape[1] - 1])
src = np.array([0, ini, esq, dir_, fim, im.shape[1] - 1])
xs = np.interp(np.arange(im.shape[1]), dst, src)
x0 = np.floor(xs).astype(int); x1 = np.minimum(x0 + 1, im.shape[1] - 1); t = (xs - x0)[None, :, None]
out = im[:, x0] * (1 - t) + im[:, x1] * t
Image.fromarray(np.clip(out + 0.5, 0, 255).astype(np.uint8)).save(sys.argv[2])
print('garrafa', esq, dir_, '->', round(c - meia, 1), round(c + meia, 1))
