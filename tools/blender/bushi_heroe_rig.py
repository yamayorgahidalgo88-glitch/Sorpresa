# Skin Bushi Superhéroe: mismos huesos que bushi_rig.py (vale bushi_anim.py). La mano derecha con la katana y el puño izquierdo son piezas rígidas (corte por piezas.py);
# la capa va con el pecho y la cadera. Uso: normalizar.py → piezas.py → PIEZAS=….npz UNIR=0 animar.py (60000 1024)
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
CX = .05; ROOT = (CX, 0.0, 0.0)
BONES = {
 'hips':   ((CX, .18, 0.0), (CX, .33, 0.0), None),
 'chest':  ((CX, .33, 0.0), (CX, .52, 0.0), 'hips'),
 'head':   ((CX, .53, 0.0), (CX, 1.0, 0.0), 'chest'),
 'arm.R':  ((-.1, .46, 0.0), (-.155, .4, .1), 'chest'),
 'hand.R': ((-.155, .4, .1), (-.25, .4, .17), 'arm.R'),
 'arm.L':  ((.2, .46, 0.0), (.27, .34, .04), 'chest'),
 'hand.L': ((.27, .34, .04), (.29, .22, .06), 'arm.L'),
 'leg.R':  ((-.04, .2, 0.0), (-.1, 0.0, .04), 'hips'),
 'leg.L':  ((.14, .2, 0.0), (.2, 0.0, .04), 'hips'),
}
OSCURO = (.12, .1, .12); BOLAS = []; ALISAR = 0; ENCOGER = .0012
def semillas(C, K):
    x, y, z = C.T
    siR = (x < -.185) & (y > .265) & (y < .5) & (z > .1) | (x < -.215) & (y > .45) & (z > .1); noR = (x > -.135) | (z < .03) | (y > .56) & (x > -.2)
    siL = (x > .225) & (y > .215) & (y < .3) & (z > .0); noL = (x < .19) | (y > .345) | (y < .19) | (z < -.035)
    return [('hand.R', siR, noR & ~siR), ('hand.L', siL, noL)], 'hips'
def s(a, b, v): t = np.clip((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def weights(P):
    x, y, z = P.T; n = list(BONES); W = np.zeros((len(P), len(n))); I = n.index
    ch = s(.27, .4, y); W[:, I('chest')] = ch; W[:, I('hips')] = 1 - ch
    def mezcla(k, b): W[:] = W * (1 - k)[:, None]; W[:, I(b)] += k
    capa = (z < -.075) | (x < -.24) | (x > .32); falda = (z > .095) & (y > .135)
    for sg, b in ((-1, 'leg.R'), (1, 'leg.L')): mezcla((1 - s(.12, .2, y)) * s(-.004, .012, (x - CX) * sg) * ~(capa & (y > .03)) * ~falda, b)
    mezcla(s(.17, .235, x) * s(.24, .3, y) * (1 - s(.49, .54, y)) * s(-.09, -.05, z), 'arm.L')
    mezcla(s(.065, .13, -x) * s(.3, .34, y) * (1 - s(.49, .54, y)) * s(-.08, -.04, z), 'arm.R')
    mezcla(s(-.008, .008, y - np.where(z > .04, .515, .585)) * (np.abs(x - CX) < .29), 'head')
    pz = os.environ.get('PIEZAS')
    if pz:
        from scipy.spatial import cKDTree
        d = np.load(pz); L = d['L'][cKDTree(d['P']).query(P)[1]]
        for b in ('hand.R', 'hand.L'): q = L == I(b); W[q] = 0; W[q, I(b)] = 1
    W /= W.sum(1, keepdims=True); return n, W
