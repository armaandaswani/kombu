# Lâmina 2: tira o laranja-vermelho da pele das pernas (revisor, 09/12: matiz 20–22°, saturação 89–96%; alvo 55–65%).
# Só os pixels muito saturados (> 0,72) dentro da caixa das pernas mudam; céu (≤ 0,67), chão (≤ 0,69) e tênis ficam.
# A saturação (HSV) cai pelo fator f sem mexer no brilho: rgb' = max − (max − rgb) × f.
# Uso: pele.py <cena.png> <saida.png> [f=0.67]
import sys
import numpy as np
from PIL import Image, ImageFilter

im = np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(float)
f = float(sys.argv[3]) if len(sys.argv) > 3 else 0.67
mx = im.max(axis=2, keepdims=True)
s = np.where(mx[..., 0] > 0, (mx[..., 0] - im.min(axis=2)) / np.maximum(mx[..., 0], 1), 0)
m = np.clip((s - 0.72) / 0.10, 0, 1)
caixa = np.zeros_like(m); caixa[0:720, 600:] = 1
m = m * caixa
m = np.asarray(Image.fromarray((m * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(2))).astype(float)[..., None] / 255
out = mx - (mx - im) * (1 - m * (1 - f))
print('pixels mudados', int((m[..., 0] > 0.05).sum()))
Image.fromarray(np.clip(out + 0.5, 0, 255).astype(np.uint8)).save(sys.argv[2])
