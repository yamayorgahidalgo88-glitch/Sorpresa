# Skin Paira Superhéroe: mismos huesos que paira3_rig.py (vale paira3_anim.py). El puño derecho con el bate y el guante izquierdo son piezas rígidas (corte por piezas.py);
# la capa y la capucha van con el pecho y la cadera. Uso: normalizar.py → piezas.py → PIEZAS=….npz UNIR=0 animar.py (40000 1024)
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
ROOT = (0.0, 0.0, 0.0); CX = .07   # el cuerpo está un poco a la izquierda del centro (por el bate)
BONES = {
 'hips':   ((CX, .24, 0.0), (CX, .4, 0.0), None),
 'chest':  ((CX, .4, 0.0), (CX, .57, 0.0), 'hips'),
 'head':   ((CX, .58, 0.0), (CX, 1.0, 0.0), 'chest'),
 'arm.R':  ((-.05, .52, 0.0), (-.13, .42, .08), 'chest'),
 'hand.R': ((-.13, .42, .08), (-.24, .72, .19), 'arm.R'),
 'arm.L':  ((.2, .52, 0.0), (.27, .4, .02), 'chest'),
 'hand.L': ((.27, .4, .02), (.28, .25, .04), 'arm.L'),
 'leg.R':  ((-.02, .24, 0.0), (-.04, 0.0, .02), 'hips'),
 'leg.L':  ((.17, .24, 0.0), (.2, 0.0, .02), 'hips'),
}
OSCURO = (.28, .3, .06); BOLAS = []; ALISAR = 0; ENCOGER = .0012
def eje(P): x, y, z = P.T; k = np.clip(y, .27, .85) - .28; return np.sqrt((x + .12 + k * .268) ** 2 + (z - .13 - k * .14) ** 2 + (y - np.clip(y, .27, .85)) ** 2)   # distancia al bate
def semillas(C, K):
    x, y, z = C.T; d = eje(C)
    siR = (d < .045) | (d < .09) & (y > .53) | (d < .075) & (y > .34) & (y < .46) & (x < -.13); noR = (d > .14) | (x > -.055) | (x > -.11) & (z < .09)
    siL = (x > .24) & (y < .36) & (y > .22) | (x > .205) & (y > .225) & (y < .3) & (z > -.02); noL = (x < .185) | (y > .425) | (y < .2) | (z < -.07)
    return [('hand.R', siR, noR & ~siR), ('hand.L', siL, noL)], 'hips'
def s(a, b, v): t = np.clip((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def weights(P):
    x, y, z = P.T; n = list(BONES); W = np.zeros((len(P), len(n))); I = n.index
    ch = s(.34, .44, y); W[:, I('chest')] = ch; W[:, I('hips')] = 1 - ch
    def mezcla(k, b): W[:] = W * (1 - k)[:, None]; W[:, I(b)] += k
    capa = z < -.085 + .0 * y
    for sg, b in ((-1, 'leg.R'), (1, 'leg.L')): mezcla((1 - s(.16, .25, y)) * s(-.005, .02, (x - CX) * sg) * (1 - capa * s(.17, .2, y)), b)
    mezcla(s(.175, .225, x) * s(.33, .37, y) * (1 - s(.5, .56, y)) * (z > -.1), 'arm.L')
    mezcla(s(.035, .085, -x) * s(.36, .4, y) * (1 - s(.5, .56, y)) * (z > -.1), 'arm.R')
    mezcla(s(-.006, .006, y - (.59 - .22 * z)), 'head')
    pz = os.environ.get('PIEZAS')
    if pz:
        from scipy.spatial import cKDTree
        d = np.load(pz); L = d['L'][cKDTree(d['P']).query(P)[1]]
        for b in ('hand.R', 'hand.L'): q = L == I(b); W[q] = 0; W[q, I(b)] = 1
    W /= W.sum(1, keepdims=True); return n, W
