# Skin Peipo Superhéroe: mismos huesos que peipo_rig.py (vale peipo_anim.py). Mano derecha con el cuchillo, mano izquierda y bomba son piezas rígidas (corte por piezas.py);
# la capa va con el pecho y la cadera. Uso: normalizar.py → piezas.py → PIEZAS=….npz UNIR=0 animar.py (60000 1024)
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
CX = .01; ROOT = (CX, 0.0, 0.0)
BONES = {
 'hips':   ((CX, .2, 0.0), (CX, .36, 0.0), None),
 'chest':  ((CX, .36, 0.0), (CX, .58, 0.0), 'hips'),
 'head':   ((CX, .62, 0.0), (CX, 1.0, 0.0), 'chest'),
 'arm.R':  ((-.2, .54, 0.0), (-.25, .42, .06), 'chest'),
 'hand.R': ((-.25, .42, .06), (-.3, .42, .14), 'arm.R'),
 'arm.L':  ((.22, .54, 0.0), (.26, .4, .06), 'chest'),
 'hand.L': ((.26, .4, .06), (.29, .36, .16), 'arm.L'),
 'bomb':   ((.295, .41, .2), (.295, .52, .2), 'hand.L'),
 'leg.R':  ((-.12, .22, 0.0), (-.15, 0.0, .04), 'hips'),
 'leg.L':  ((.14, .22, 0.0), (.17, 0.0, .04), 'hips'),
}
OSCURO = (-.29, .4, .12); BOLAS = []; ALISAR = 0; ENCOGER = .0012
BC, BR = np.array([.29, .415, .2]), .09
def semillas(C, K):
    x, y, z = C.T; d = np.linalg.norm(C - BC, axis=1)
    siB = (d < BR) & (y > .4) & (z > .13) | (x > .24) & (y > .47) & (z > .13); noB = (z < .1) | (y < .33) | (x < .19)
    siR = (x < -.24) & (y > .32) & (y < .84) & (z > .1) | (x < -.34) & (y > .45); noR = (x > -.17) | (z < .03) | (y < .28)
    siL = (x > .2) & (y > .31) & (y < .38) & (z > .1) & ~siB; noL = (x < .17) | (z < .04) | (y < .285) | (y > .47) & (z < .12)
    return [('bomb', siB, noB), ('hand.R', siR, noR & ~siR), ('hand.L', siL, noL | siB)], 'hips'
def s(a, b, v): t = np.clip((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def weights(P):
    x, y, z = P.T; n = list(BONES); W = np.zeros((len(P), len(n))); I = n.index
    ch = s(.32, .46, y); W[:, I('chest')] = ch; W[:, I('hips')] = 1 - ch
    def mezcla(k, b): W[:] = W * (1 - k)[:, None]; W[:, I(b)] += k
    capa = (z < -.12) | (np.abs(x - CX) > .275); falda = (z > .08) & (y > .11) & (np.abs(x - CX) < .085) | (z > .1) & (y > .2)
    for sg, b in ((-1, 'leg.R'), (1, 'leg.L')): mezcla((1 - s(.13, .22, y)) * s(-.004, .012, (x - CX) * sg) * ~(capa & (y > .085)) * ~falda, b)
    for sg, b in ((-1, 'arm.R'), (1, 'arm.L')): mezcla(s(.15, .23, (x - CX) * sg) * s(.27, .34, y) * (1 - s(.6, .64, y)) * s(-.16, -.09, z), b)
    mezcla(s(-.008, .008, y - np.where(z > .0, .655, .675)), 'head')
    pz = os.environ.get('PIEZAS')
    if pz:
        from scipy.spatial import cKDTree
        d = np.load(pz); L = d['L'][cKDTree(d['P']).query(P)[1]]
        for b in ('hand.R', 'hand.L', 'bomb'): q = L == I(b); W[q] = 0; W[q, I(b)] = 1
    W /= W.sum(1, keepdims=True); return n, W
