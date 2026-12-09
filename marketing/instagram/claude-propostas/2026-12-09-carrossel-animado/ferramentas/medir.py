"""Mede a capa animada quadro a quadro pelo contorno real das peças (alfa dos PNGs), sem renderizar.

Uso: python medir.py <estados.json de `node gerar.mjs estados X`> <pasta ingredientes/>
Mede: distância entre peças, folga até a garrafa (ou profundidade por trás dela), bordas, logo, quantas
peças visíveis de cada lado no quadro 0. Precisa de numpy e PIL (venv do analisar-video).
"""
import json
import sys

import numpy as np
from PIL import Image

W, H = 1080, 1350
LOGO = (80, 1186, 208, 1266)  # caixa do logo (x0, y0, x1, y1)

est = json.load(open(sys.argv[1]))
pasta = sys.argv[2]


def contorno(mask, maxpts=700):
    m = mask
    borda = m & ~(np.roll(m, 1, 0) & np.roll(m, -1, 0) & np.roll(m, 1, 1) & np.roll(m, -1, 1))
    ys, xs = np.nonzero(borda)
    pts = np.stack([xs + 0.5, ys + 0.5], 1)
    if len(pts) > maxpts:
        pts = pts[np.linspace(0, len(pts) - 1, maxpts).astype(int)]
    return pts


pecas = []
for p in est['ING']:
    a = np.asarray(Image.open(f"{pasta}/{p['f']}").convert('RGBA'))[:, :, 3] > 128
    assert a.shape == (p['h'], p['w']), (p['f'], a.shape)
    pecas.append(contorno(a) - np.array([p['w'] / 2, p['h'] / 2]))

g = est['garrafa']
ga = np.asarray(Image.open(g['src']).convert('RGBA').resize((g['w'], g['h']), Image.LANCZOS))[:, :, 3] > 128
garrafa = np.zeros((H, W), bool)
garrafa[g['top']:g['top'] + g['h'], g['left']:g['left'] + g['w']] = ga[: H - g['top'], : W - g['left']]
try:
    from scipy.ndimage import distance_transform_edt as edt
    fora = edt(~garrafa)
    dentro = edt(garrafa)
except ImportError:  # sem scipy: distância pelo contorno da garrafa (mais lento)
    cg = contorno(garrafa, 4000)
    yy, xx = np.mgrid[0:H:1, 0:W:1]
    fora = np.full((H, W), 1e9)
    dentro = np.zeros((H, W))
    for y0 in range(0, H, 50):
        bloco = np.stack([xx[y0:y0 + 50].ravel() + 0.5, yy[y0:y0 + 50].ravel() + 0.5], 1)
        d = np.sqrt(((bloco[:, None, :] - cg[None, :, :]) ** 2).sum(-1)).min(1).reshape(-1, W)
        g_ = garrafa[y0:y0 + 50]
        fora[y0:y0 + 50] = np.where(g_, 0, d)
        dentro[y0:y0 + 50] = np.where(g_, d, 0)


def posicionar(k, e):
    pts = pecas[k] * np.array([e['s'] * est['ING'][k]['flip'], e['s']])
    a = np.radians(e['rot'])
    c, s = np.cos(a), np.sin(a)
    x = pts[:, 0] * c - pts[:, 1] * s + e['x']
    y = pts[:, 0] * s + pts[:, 1] * c + e['y']
    return np.stack([x, y], 1)


def visivel(e, k):
    return e.get('op', 1) >= 0.5 and e['s'] > 0.02


n = len(est['ING'])
pares = {}
garr = {k: {'folgaMin': 1e9, 'quadroFolga': None, 'fundoMin': 1e9, 'fundoMax': 0, 'rocando': 0, 'raso': 0} for k in range(n)}
borda = dict(esq=1e9, dir=0, topo=1e9, baixo=0)
logo = 1e9
for qi, quadro in enumerate(est['quadros']):
    P = {k: posicionar(k, e) for k, e in enumerate(quadro) if visivel(e, k)}
    for k, pts in P.items():
        borda['esq'] = min(borda['esq'], pts[:, 0].min()); borda['dir'] = max(borda['dir'], pts[:, 0].max())
        borda['topo'] = min(borda['topo'], pts[:, 1].min()); borda['baixo'] = max(borda['baixo'], pts[:, 1].max())
        dx = np.maximum(np.maximum(LOGO[0] - pts[:, 0], 0), pts[:, 0] - LOGO[2])
        dy = np.maximum(np.maximum(LOGO[1] - pts[:, 1], 0), pts[:, 1] - LOGO[3])
        logo = min(logo, np.hypot(np.maximum(dx, 0), np.maximum(dy, 0)).min())
        xi = np.clip(pts[:, 0].astype(int), 0, W - 1); yi = np.clip(pts[:, 1].astype(int), 0, H - 1)
        prof = dentro[yi, xi].max()
        if prof > 0:
            G = garr[k]; G['fundoMin'] = min(G['fundoMin'], prof); G['fundoMax'] = max(G['fundoMax'], prof)
            if prof < 20: G['raso'] += 1
        else:
            d = fora[yi, xi].min()
            if d < garr[k]['folgaMin']: garr[k]['folgaMin'] = d; garr[k]['quadroFolga'] = qi
            if d < 45: garr[k]['rocando'] += 1
    ks = sorted(P)
    for i in range(len(ks)):
        for j in range(i + 1, len(ks)):
            a, b = P[ks[i]], P[ks[j]]
            d = np.sqrt(((a[:, None, :] - b[None, :, :]) ** 2).sum(-1)).min()
            r = pares.setdefault((ks[i], ks[j]), {'min': 1e9, 'quadro': None, 'quadrosAbaixo35': 0})
            if d < r['min']: r['min'] = d; r['quadro'] = qi
            if d < 35: r['quadrosAbaixo35'] += 1

q0 = est['quadros'][0]
esq0 = sum(1 for k, e in enumerate(q0) if visivel(e, k) and e['x'] < 540 and e['s'] > 0.5 * max(x['s'] for x in [q[k] for q in est['quadros']]))
dir0 = sum(1 for k, e in enumerate(q0) if visivel(e, k) and e['x'] > 540 and e['s'] > 0.5 * max(x['s'] for x in [q[k] for q in est['quadros']]))
nomes = [f"{k}:{p['tipo']}" for k, p in enumerate(est['ING'])]
print('peças', nomes)
print('quadro 0: visíveis (>50% do tamanho) esquerda', esq0, 'direita', dir0)
print('bordas', {k: round(v) for k, v in borda.items()}, '| distância ao logo', round(logo))
print('PARES (mínimo, quadro, quadros abaixo de 35 px):')
for (i, j), r in sorted(pares.items(), key=lambda kv: kv[1]['min'])[:8]:
    print(f"  {nomes[i]} x {nomes[j]}: {r['min']:.0f} px (q{r['quadro']}), {r['quadrosAbaixo35']} quadros < 35")
print('GARRAFA (folga mínima fora | profundidade por trás; quadros roçando <45 px fora; quadros rasos <20 px dentro):')
for k, G in garr.items():
    f = 'nunca fora' if G['folgaMin'] > 1e8 else f"{G['folgaMin']:.0f} px (q{G['quadroFolga']})"
    p = 'nunca atrás' if G['fundoMax'] == 0 else f"{G['fundoMin']:.0f}–{G['fundoMax']:.0f} px"
    print(f"  {nomes[k]}: folga {f}; atrás {p}; roçando {G['rocando']}; raso {G['raso']}")
