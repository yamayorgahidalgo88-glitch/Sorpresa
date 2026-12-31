# Piezas de Lumo. Uso: python3.11 lumo_fx.py -- bestiario/assets/models → fx/fx_lumo_{rayo,destello}.glb
# rayo: haz de luz a lo largo de Z (0 → 1, se abre de ~.05 a ~.12) con el centro casi blanco; destello: corona de rayos cortos alrededor del origen (radio ~1).
import sys, os, math, numpy as np
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'dionea_fx.py')).read().split('# rayo\n')[0])
BL, AM, OR = C(1, 1, .9), C(1, .88, .3), C(1, .66, .1)
m = M(); v = np.linspace(0, 1, 9)
tubo(m, [(0, 0, q) for q in v], .028 + .03 * v, [BL] * 9, 8)
for R, a in ((1.7, .5), (2.7, .22)): tubo(m, [(0, 0, q) for q in v], (.028 + .03 * v) * R, [(AM * (1 - q) + OR * q) * [1, 1, 1, a * (1 if q < .8 else (1 - q) / .2)] for q in v], 10)
m.export('fx/fx_lumo_rayo.glb')
m = M(); n = 14
for i in range(n):
    a = i * 2 * math.pi / n; L = 1 if i % 2 else .68; w = np.linspace(0, 1, 6); d = np.array([math.cos(a), math.sin(a), 0]); tubo(m, [d * (.16 + (L - .16) * t) for t in w], .06 * (1 - w) + .004, [(BL * (1 - t) + AM * t) * [1, 1, 1, 1 - t * .55] for t in w], 6)
m.export('fx/fx_lumo_destello.glb')
