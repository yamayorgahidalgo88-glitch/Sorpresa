# Gabriel Infectado: el mismo peluche articulado que Gabriel (gabriel_rig.py), con una jeringuilla que le atraviesa la cabeza en vez de la flecha. Altura 1.
# Hueso «flecha» = émbolo + tubo + aguja escondida (gabriel_zombi_jeringa.py); hueso «aguja» = la punta que asoma por el otro lado (se esconde dentro cuando saca la jeringuilla).
# Orden: retexturar.py 40000 1024 → piezas.py → gabriel_zombi_jeringa.py → PIEZAS=… UNIR=0 animar.py con gabriel_zombi_anim.py
import os, sys, numpy as np; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import gabriel_rig as G
from gabriel_rig import ROOT, HOM, COD, MAN, ALISAR, ENCOGER, s
FLE = (.23, .782, -.127); EJE = (-.987, -.016, .160)
BONES = {**G.BONES, 'flecha': (FLE, (FLE[0] + .1, FLE[1], FLE[2]), None), 'aguja': ((-.23, .775, -.052), (-.33, .773, -.036), 'head')}
ISLA = 90; OSCURO = (.09, .42, -.17); BOLAS = [(h, (x, y, z), tuple(r * k for r in (q if isinstance(q, tuple) else (q,) * 3))) for h, (x, y, z), q in G.BOLAS for k in [.80 if y < .3 else .86]]   # algo más pequeñas: que no asomen por la barriga en reposo
def semillas(C, K):   # K: color de cada cara (el tubo se separa por su color: verde agua y gris)
    x, y, z = C.T; r, g, b = K.T; tubo = (g > r + .1) & (b > r + .07) | (K.max(1) - K.min(1) < .07) & (g > .4); d = np.linalg.norm(np.cross(C - np.array(FLE), EJE), axis=1); P = []
    fl = (x > .24) & (d < .042) | (x > .285) & (y > .70) & (y < .86) & (d < .09) | (x > .19) & (d < .07) & tubo; ag = (x < -.215) & (d < .034) | (x < -.19) & (d < .05) & tubo & (y < .82) | (x < -.285) & (y < .82) & (y > .72)
    P.append(('flecha', fl, (x < .18) | (d > .088))); P.append(('aguja', ag, (x > -.18) | (d > .054) | (y > .828)))
    P.append(('head', (y > .62) & (np.abs(x) < .17) | (y > .87), (y < .5) | fl | ag))
    for n, k in (('L', 1), ('R', -1)):
        q = x * k; P.append(('arm.' + n, (q > .24) & (y > .26) & (y < .47), (q < .13) | (y < .2) | (y > .56)))
        P.append(('leg.' + n, (q > .05) & (y < .13), (q < -.01) | (y > .3)))
    return P, 'hips'
def weights(P):
    G.BONES = BONES; return G.weights(P)
