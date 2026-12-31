# Piezas de Datura. Uso: python3.11 datura_fx.py -- bestiario/assets/models → fx/fx_datura_{mano,charco}.glb
# mano: garra de sombra que sale del suelo (base en el origen, alto ~1, los dedos se cierran hacia +Z); charco: mancha de sombra en el suelo con borde de llamitas (radio ~.5).
import sys, os, math, numpy as np
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'dionea_fx.py')).read().split('# rayo\n')[0])
NEG, OSC, MOR2, LIL = C(.10, .06, .17), C(.2, .11, .36), C(.4, .23, .68), C(.72, .5, 1)
def mez(q, *K): q = min(max(q, 0), 1) * (len(K) - 1); i = min(int(q), len(K) - 2); return K[i] * (1 - q + i) + K[i + 1] * (q - i)
m = M(); u = np.linspace(0, 1, 12)
tubo(m, [(.05 * math.sin(t * 3), .6 * t, -.07 * math.sin(t * math.pi)) for t in u], .075 + .1 * (1 - u) ** 3 + .03 * u ** 3, [mez(t, NEG, OSC, MOR2) for t in u], 10)   # antebrazo
huevo(m, .135, .26, (MOR2, MOR2), lambda P: P * [1.15, 1, .75] + [0, .5, 0])   # palma
for g, L, x in ((-.5, .36, -.1), (-.16, .43, -.04), (.17, .42, .045), (.5, .35, .1)):   # dedos: suben, se abren y se curvan hacia delante
    w = np.linspace(0, 1, 11); P = [(x + math.sin(g) * L * .8 * t, .68 + L * math.sin(min(t * 2.5, math.pi * .8)) * .72, .03 + L * 1.1 * t ** 1.5) for t in w]
    tubo(m, P, .05 * (1 - w) ** .55 + .003 + .012 * np.exp(-((w - .45) / .1) ** 2), [mez(t, MOR2, MOR2, LIL) for t in w], 7)
w = np.linspace(0, 1, 9); tubo(m, [(.1 + .2 * math.sin(t * 2), .57 + .16 * t, .02 + .24 * t ** 1.4) for t in w], .05 * (1 - w) ** .55 + .003, [mez(t, MOR2, MOR2, LIL) for t in w], 7)   # pulgar
m.export('fx/fx_datura_mano.glb')
m = M(); n = 48; a = np.linspace(0, 2 * math.pi, n, endpoint=False); R = .42 + .05 * np.sin(5 * a) + .025 * np.sin(11 * a + 1)
Q = np.array([0, .35, .7, .88, 1.0, 1.12]); K = [NEG, NEG, OSC, MOR2, LIL * [1, 1, 1, .7], LIL * [1, 1, 1, 0]]
m.malla(np.stack([np.stack([R * q * np.sin(a), np.full(n, .004), R * q * np.cos(a)], -1) for q in Q]), np.stack([np.broadcast_to(k, (n, 4)) for k in K]), True); m.export('fx/fx_datura_charco.glb')
