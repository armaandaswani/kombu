# Prancha antes | depois de vários slides. argv: saída.jpg largura antes1::depois1 antes2::depois2 ...
import sys
from PIL import Image, ImageDraw
out, w = sys.argv[1], int(sys.argv[2])
pares = [p.split('::') for p in sys.argv[3:]]
linhas = []
for a, b in pares:
    A, B = Image.open(a).convert('RGB'), Image.open(b).convert('RGB')
    h = round(A.height * w / A.width)
    linhas.append((A.resize((w, h)), B.resize((w, h))))
H = sum(l[0].height for l in linhas) + 12 * (len(linhas) - 1)
img = Image.new('RGB', (2 * w + 12, H), 'white')
y = 0
for A, B in linhas:
    img.paste(A, (0, y)); img.paste(B, (w + 12, y)); y += A.height + 12
img.save(out, quality=88)
print(img.size)
