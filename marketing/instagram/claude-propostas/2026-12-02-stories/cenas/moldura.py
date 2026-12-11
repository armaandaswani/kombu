# Moldura da foto real do dono para o quadro "abre" (mesmo desenho do abre-1212, 08/12/2026):
# fundo claro do sabor, foto em cartão de 912 px com cantos arredondados, garrafa inteira.
# Uso: python moldura.py <foto.jpg> <saida.png> <hex_fundo> <y0_fonte> [altura_do_cartao]
# Com altura menor (texto de 3 linhas), o cartão encolhe na mesma proporção e fica centrado.
import sys
from PIL import Image, ImageDraw

src, out, bg, y0 = sys.argv[1], sys.argv[2], sys.argv[3], int(sys.argv[4])
W, H, X, TOP, CW, CH, R = 1080, 1350, 84, 225, 912, 1029, 26
if len(sys.argv) > 5:
    k = int(sys.argv[5]) / CH
    CW, CH, R = round(CW * k), int(sys.argv[5]), round(R * k)
    X = (W - CW) // 2
im = Image.open(src).convert('RGB')
sw = im.width
sh = round(sw * CH / CW)
card = im.crop((0, y0, sw, y0 + sh)).resize((CW, CH), Image.LANCZOS)
canvas = Image.new('RGB', (W, H), bg)
mask = Image.new('L', (CW, CH), 0)
ImageDraw.Draw(mask).rounded_rectangle((0, 0, CW - 1, CH - 1), R, fill=255)
canvas.paste(card, (X, TOP), mask)
canvas.save(out)
print('ok', out, 'fonte y', y0, '->', y0 + sh)
