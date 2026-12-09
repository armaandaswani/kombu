# Reduz um PNG com alfa para o tamanho exato em que aparece na capa (pré-multiplicado, Lanczos),
# para o navegador desenhar a garrafa 1:1 em todos os quadros (sem reamostrar no quadro 0).
# Uso: python3 redimensionar.py <entrada.png> <saida.png> <largura> <altura>
import sys
from PIL import Image

ent, sai, w, h = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4])
im = Image.open(ent).convert('RGBA').convert('RGBa')
im.resize((w, h), Image.LANCZOS).convert('RGBA').save(sai)
print('ok', sai, w, h)
