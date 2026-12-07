# Medidas do recorte para a tabela: topo da tampa, base, centro do corpo (x), tamanho do recorte.
import sys
import numpy as np
from PIL import Image
im = Image.open(sys.argv[1]).convert('RGBA')
al = np.asarray(im)[..., 3] > 200
rows = np.where(al.sum(1) > 10)[0]
topo, fundo = int(rows.min()), int(rows.max())
larg = al.sum(1)
y = int(np.argmax(larg))
xs = np.where(al[y])[0]
cx = (xs.min() + xs.max()) / 2
print({'w': im.width, 'h': im.height, 'topo': topo, 'base_opaca': fundo, 'cx': cx, 'linha_mais_larga': y})
