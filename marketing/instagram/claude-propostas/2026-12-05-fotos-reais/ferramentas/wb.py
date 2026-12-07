# Cor da bebida com o branco corrigido pela tampa (que é branca): argv = foto, caixa da tampa, caixa da bebida.
import sys, colorsys
import numpy as np
from PIL import Image
im = np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(float)
def med(c):
    x0, y0, x1, y1 = map(int, c.split(','))
    return np.median(im[y0:y1, x0:x1].reshape(-1, 3), 0)
tampa, beb = med(sys.argv[2]), med(sys.argv[3])
k = tampa.max() / tampa
c = np.clip(beb * k, 0, 255)
h, s, v = colorsys.rgb_to_hsv(*(c / 255))
print('tampa', tampa.astype(int), 'bebida', beb.astype(int), '-> corrigida', c.astype(int), '#%02x%02x%02x' % tuple(c.astype(int)), 'matiz %.0f sat %.0f%% v %.2f' % (h * 360, s * 100, v))
