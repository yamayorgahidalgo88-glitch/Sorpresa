# Piezas de Torvo. Uso: python3.11 torvo_fx.py -- bestiario/assets/models → fx/fx_torvo_{bala,muro}.glb
# bala: bola de cañón turquesa con aro dorado, mira a +Z (radio ~.5); muro: hexágono de almenas de luz en el suelo alrededor de él (radio ~.5, alto ~.2).
import sys, os, math, numpy as np
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'dionea_fx.py')).read().split('# rayo\n')[0])
BL, TU, TO, OR, OS = C(.9, 1, 1), C(.3, .9, .9), C(.05, .5, .62), C(1, .75, .36), C(.72, .46, .16)
m = M(); u = np.linspace(0, 1, 11)
tubo(m, [(0, 0, -.5 * math.cos(math.pi * t)) for t in u], .5 * np.sin(np.pi * u) + .001, [TO * (1 - t) + (TU * (1 - t) + BL * t) * t for t in u], 14)
a = np.linspace(0, 2 * math.pi, 15); tubo(m, [(.5 * math.cos(q), .5 * math.sin(q), 0) for q in a], np.full(15, .09), [OR if i % 2 else OS * .5 + OR * .5 for i in range(15)], 6)
m.export('fx/fx_torvo_bala.glb')
m = M()
for i in range(6):   # seis lados con tres almenas cada uno; se apagan hacia arriba
    g0, g1 = (i + .04) * math.pi / 3, (i + .96) * math.pi / 3; p, q = (np.array([.5 * math.sin(g), 0, .5 * math.cos(g)]) for g in (g0, g1))
    w = np.linspace(0, 1, 11); alto = np.array([.2 if int(t * 5 + 1e-6) % 2 == 0 else .12 for t in np.clip(w, 0, .999)])
    L = p + (q - p) * w[:, None]; H = np.stack([np.zeros(11), alto, np.zeros(11)], -1); K = np.stack([np.broadcast_to(TU * [1, 1, 1, .85], (11, 4)), np.broadcast_to(BL * [1, 1, 1, .25], (11, 4))])
    m.malla(np.stack([L, L + H]), K); tubo(m, L, np.full(11, .012), [OR] * 11, 5)
m.export('fx/fx_torvo_muro.glb')
