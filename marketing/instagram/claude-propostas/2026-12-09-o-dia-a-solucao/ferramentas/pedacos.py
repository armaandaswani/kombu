# Pêra & Alecrim: devolve os pedaços de pera da garrafa de estúdio aprovada à garrafa da cena, e escurece a bebida
# abaixo do rótulo (revisor, 09/12: "a garrafa não tem os pedaços de pera"; bebida V 83 contra 72 na real).
# Os pedaços são manchas mais claras que a bebida em volta: o passa-alta (imagem − desfoque largo) da faixa de baixo
# da garrafa de estúdio guarda só eles. Ele é reduzido para a escala da cena e somado sobre a bebida da cena,
# que mantém gotas, contraluz e rótulo intactos. O rótulo (y < 742 na cena) não é tocado.
# Uso: pedacos.py <cena.png> <estudio.png> <saida.png> [ganho=1.0] [escurecer=0.88]
import sys
import numpy as np
from PIL import Image, ImageFilter

cena = np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(float)
est_img = Image.open(sys.argv[2]).convert('RGB')
ganho = float(sys.argv[4]) if len(sys.argv) > 4 else 1.0
escurecer = float(sys.argv[5]) if len(sys.argv) > 5 else 0.88

# Coordenadas lidas em grade (09/12). Estúdio 1024×1536: corpo x 278–740, rótulo termina em y 1131, pés em y 1421.
# Cena a2-baixo 1536×1024: corpo x 865–1150, rótulo termina em y 740, pés em y 895, base em y 937.
E = 0.617                       # 285 / 462, largura do corpo cena ÷ estúdio
ex0, ex1, ey0, ey1 = 300, 718, 1150, 1425   # miolo da garrafa de estúdio, longe das bordas do cilindro e dos pés
cx = lambda x: 865 + (x - 278) * E
cy = lambda y: 750 + (y - 1195) * E

# 1) Escurecer a bebida abaixo do rótulo, com bordas suaves.
H, W, _ = cena.shape
yy, xx = np.mgrid[0:H, 0:W]
def rampa(v, a, b, f):  # 0 fora de [a, b], 1 dentro, com transição de f px
    return np.clip(np.minimum((v - a) / f, (b - v) / f), 0, 1)
m_esc = rampa(xx, 866, 1149, 5) * rampa(yy, 741, 930, 6)
cena = cena * (1 - m_esc[..., None] * (1 - escurecer))

# 2) Passa-alta dos pedaços no estúdio.
crop = est_img.crop((ex0, ey0, ex1, ey1))
a = np.asarray(crop).astype(float)
b = np.asarray(crop.filter(ImageFilter.GaussianBlur(28))).astype(float)
delta = a - b
lum = delta.mean(axis=2)
delta = delta * (lum > 0)[..., None]                  # só o que é mais claro: os pedaços
h, w = a.shape[:2]
my = rampa(np.arange(h)[:, None], 0, h - 1, 25)
mx = rampa(np.arange(w)[None, :], 0, w - 1, 25)
delta = delta * (my * mx)[..., None]
# 3) Reduz para a escala da cena e soma.
nw, nh = round(w * E), round(h * E)
d_img = [Image.fromarray(np.clip(delta[..., k] * 2 + 0, 0, 255).astype(np.uint8)).resize((nw, nh), Image.LANCZOS) for k in range(3)]
d = np.stack([np.asarray(c).astype(float) / 2 for c in d_img], axis=2)
x0, y0 = round(cx(ex0)), round(cy(ey0))
d[: max(0, 744 - y0)] = 0                         # o rótulo termina em y 740: nada acima de 744 muda
reg = cena[y0:y0 + nh, x0:x0 + nw]
cena[y0:y0 + nh, x0:x0 + nw] = reg + d * ganho
print('pedaços colados em x', x0, x0 + nw, 'y', y0, y0 + nh, 'pico', d.max().round(1))
Image.fromarray(np.clip(cena + 0.5, 0, 255).astype(np.uint8)).save(sys.argv[3])
