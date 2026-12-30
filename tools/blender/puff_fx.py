# Aire de Puff. Uso: python3.11 puff_fx.py -- bestiario/assets/models → fx/fx_puff_{soplo,remolino}.glb
# soplo: bola de aire hecha de tiras enroscadas (radio ~.5) con cola hacia atrás, vuela hacia +Z; remolino: cintas en espiral alrededor de la casilla (radio .40 abajo → .47 arriba, alto 1).
import sys, os, math, numpy as np
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'cali_fx.py')).read().split('# semilla\n')[0])
BL, CL, AZ, OS = C(1, 1, 1), C(.86, .92, 1), C(.60, .72, 1), C(.38, .50, .92)
def mezcla(cs, q):
    q = np.clip(q, 0, .9999) * (len(cs) - 1); i = q.astype(int); f = (q - i)[..., None]; cs = np.array(cs); return cs[i] * (1 - f) + cs[i + 1] * f
m = M()
for i in range(6):   # bola: gajos retorcidos que acaban en colas de viento
    v = np.linspace(0, 1, 16); u = np.linspace(-1, 1, 5); z = .40 - (1.02 + .34 * (i % 2)) * v; R = .48 * np.sin(np.pi * np.clip(v * .9 + .06, 0, 1)) ** .65 * (1 - .3 * v); w = .8 * (1.02 - v ** 2.4)
    A = i * math.pi / 3 + 2.1 * v[:, None] + w[:, None] * u * math.pi / 6; RR = R[:, None] * (1 - .12 * u ** 2); m.malla(np.stack([RR * np.cos(A), RR * np.sin(A), np.repeat(z[:, None], 5, 1)], -1), mezcla((BL, BL, CL, AZ), np.clip(v[:, None] * .8 + .3 * np.abs(u), 0, 1)))
huevo(m, .3, .62, (AZ, BL), lambda P: rot(P, 'x', math.pi / 2) + [0, 0, -.28]); m.export('fx/fx_puff_soplo.glb')
m = M()
for i in range(5):   # remolino: cintas que suben, anchas en medio y afiladas en las puntas
    n = 34; v = np.linspace(0, 1, n); u = np.linspace(-1, 1, 4); h0 = [0, .2, .42, .1, .55][i]; largo = [4.4, 4.0, 3.6, 3.2, 3.8][i]; sube = [.42, .34, .3, .5, .34][i]; g = i * 2 * math.pi / 5
    an = (.075 + .02 * (i % 2)) * np.sin(np.pi * v) ** .6; h = .05 + h0 + sube * v; R = .40 + .08 * h + .02 * (i % 2); A = g + largo * v
    H = h[:, None] + an[:, None] * u; RR = R[:, None] + .03 * u ** 2; P = np.stack([RR * np.cos(A)[:, None], H, RR * np.sin(A)[:, None]], -1); m.malla(P, mezcla((OS, AZ, CL, BL, BL), np.clip(.5 + .5 * u[None, :] * np.ones((n, 1)), 0, 1)))
m.export('fx/fx_puff_remolino.glb')
