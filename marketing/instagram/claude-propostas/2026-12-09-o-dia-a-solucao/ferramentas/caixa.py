# Caixa da garrafa na imagem de estúdio (fundo cinza-claro liso): colunas e linhas onde a cor foge do fundo.
# Imprime a caixa, a largura do corpo por faixa de altura e a linha de baixo do rótulo (onde a saturação do
# rótulo verde cai para a da bebida). Uso: caixa.py <estudio.png>
import sys
import numpy as np
from PIL import Image

im = np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(float)
fundo = np.median(np.concatenate([im[:40].reshape(-1, 3), im[-40:].reshape(-1, 3)]), axis=0)
d = np.abs(im - fundo).sum(axis=2) > 40
ys, xs = np.where(d)
print('fundo', fundo.round(), 'caixa x', xs.min(), xs.max(), 'y', ys.min(), ys.max())
for y in range(ys.min(), ys.max(), 40):
    c = np.where(d[y])[0]
    if len(c): print(f'  y {y}: x {c.min()}–{c.max()}  largura {c.max() - c.min() + 1}  rgb no meio {im[y, (c.min() + c.max()) // 2].round()}')
