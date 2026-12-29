# Fuego de Pyro. Uso: python3.11 pyro_fx.py -- bestiario/assets/models → fx/fx_pyro_{chorro,nucleo,bola}.glb
# chorro: lenguas de fuego enroscadas de z 0 a z 1 (radio ~.05 → .3); nucleo: lo mismo, fino y claro; bola: llamarada redonda con puntas hacia atrás (radio ~.5), vuela hacia +Z.
import sys, os, math, numpy as np
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'cali_fx.py')).read().split('# semilla\n')[0])
AM, NA, RO, GR, BL = C(1, .88, .3), C(1, .52, .08), C(.92, .16, .05), C(.55, .05, .04), C(1, .98, .8)
def mezcla(cs, q):   # degradado por tramos
    q = np.clip(q, 0, .9999) * (len(cs) - 1); i = q.astype(int); f = (q - i)[..., None]; cs = np.array(cs); return cs[i] * (1 - f) + cs[i + 1] * f
def lenguas(m, N, r0, r1, giro, cols, L0=.72, L1=1.0, ancho=.62):
    for i in range(N):
        g = i * 2 * math.pi / N; L = L1 if i % 2 else (L0 + L1) / 2 if i % 3 else L0; v = np.linspace(0, 1, 16); u = np.linspace(-1, 1, 5)
        R = r0 + (r1 - r0) * v ** .8 + .02 * np.sin(v * 11 + i); w = ancho * (1.05 - v ** 2.6) ; a = g + giro * v + .12 * np.sin(v * 7 + i * 2)
        A = a[:, None] + w[:, None] * u * (2 * math.pi / N); RR = R[:, None] * (1 - .16 * u ** 2)
        P = np.stack([RR * np.cos(A), RR * np.sin(A), np.repeat((v * L)[:, None], 5, 1)], -1); c = mezcla(cols, np.clip(v[:, None] * .95 + .16 * np.abs(u), 0, 1)); m.malla(P, c)
m = M(); lenguas(m, 9, .05, .25, 1.5, (BL, AM, NA, NA, RO, GR)); lenguas(m, 7, .035, .17, -1.2, (BL, AM, AM, NA, NA), .66, .9); m.export('fx/fx_pyro_chorro.glb')
m = M(); lenguas(m, 6, .03, .1, 1.8, (BL, BL, AM, AM, NA), .7, .96, .8); m.export('fx/fx_pyro_nucleo.glb')
m = M()
for i in range(8):   # bola: gajos que se cierran delante y acaban en punta detrás
    g = i * math.pi / 4; v = np.linspace(0, 1, 13); u = np.linspace(-1, 1, 5); z = .42 - (1.12 + .3 * (i % 2)) * v; R = .5 * np.sin(np.pi * np.clip(v * .92 + .04, 0, 1)) ** .7 * (1 - .35 * v); w = .56 * (1.02 - v ** 3)
    A = g + .9 * v[:, None] + w[:, None] * u * math.pi / 4; P = np.stack([R[:, None] * np.cos(A), R[:, None] * np.sin(A), np.repeat(z[:, None], 5, 1)], -1); m.malla(P, mezcla((AM, AM, NA, RO, GR), np.clip(v[:, None] * .9 + .2 * np.abs(u), 0, 1)))
m.export('fx/fx_pyro_bola.glb')
