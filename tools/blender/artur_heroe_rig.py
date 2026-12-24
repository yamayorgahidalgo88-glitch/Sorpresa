# Skin Artur Superhéroe («Llama Esmeralda»): el hacha va en la mano DERECHA (-X), al revés que el original (por eso artur_heroe_anim.py es el espejo de artur_anim.py).
# Brazos, puños y hacha son piezas rígidas (piezas.py); la capa va con el pecho y la cadera; las llamas de abajo son la cola. Uso: normalizar.py → piezas.py (40000) → PIEZAS=….npz UNIR=0 animar.py (60000 1024)
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
CX = .05; ROOT = (CX, 0.0, 0.0)
BONES = {
 'hips':   ((CX, .26, 0.0), (CX, .38, 0.0), None),
 'chest':  ((CX, .38, 0.0), (CX, .56, 0.0), 'hips'),
 'head':   ((CX, .57, 0.0), (CX, .8, 0.0), 'chest'),
 'arm.R':  ((-.13, .53, -.02), (-.15, .43, .04), 'chest'),
 'hand.R': ((-.15, .43, .06), (-.18, .41, .14), 'arm.R'),
 'arm.L':  ((.22, .53, -.02), (.25, .42, 0.0), 'chest'),
 'hand.L': ((.25, .42, 0.0), (.26, .3, .02), 'arm.L'),
 'tail.a': ((CX, .28, 0.0), (CX, .14, 0.0), 'hips'),
 'tail.b': ((CX, .14, 0.0), (CX, 0.0, 0.0), 'tail.a'),
}
OSCURO = (.06, .5, .1); BOLAS = []; ALISAR = 0; ENCOGER = .0012
def semillas(C, K):
    x, y, z = C.T; verde = (K[:, 1] > .45) & (K[:, 1] > K[:, 0] * 1.4) if K is not None else np.zeros(len(C), bool)
    hacha = (x < -.17) & (y > .5) & (z > .1) | (x < -.13) & (x > -.25) & (y > .24) & (y < .47) & (z > .13); nh = (x > -.095) | (z < .05) | (y > .5) & (z < .085)
    br = (x < -.13) & (y > .38) & (y < .47) & (z > -.04) & (z < .04); nb = (x > -.085) | (y > .535) | (y < .33) | (z < -.085) | (z > .11)
    bl = (x > .21) & (y > .27) & (y < .46) & (z > -.05); nl = (x < .165) | (y > .505) | (z < -.085) | (y < .255)
    return [('hand.R', hacha, nh & ~hacha), ('arm.R', br & ~hacha, nb & ~br | hacha), ('arm.L', bl, nl & ~bl)], 'hips'
def s(a, b, v): t = np.clip((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def weights(P):
    x, y, z = P.T; n = list(BONES); W = np.zeros((len(P), len(n))); I = n.index
    ch = s(.33, .45, y); W[:, I('chest')] = ch; W[:, I('hips')] = 1 - ch
    def mezcla(k, b): W[:] = W * (1 - k)[:, None]; W[:, I(b)] += k
    capa = (z < -.085) & (y > .1) & ~((np.abs(x - CX) < .13) & (y < .24) & (z > -.13)); falda = (y > .235) & ((np.abs(x - CX) > .11) | (z > .06))
    libre = ~capa & ~falda & (np.abs(x - CX) < .2)
    mezcla((1 - s(.17, .29, y)) * libre, 'tail.a'); mezcla((1 - s(.04, .16, y)) * libre, 'tail.b')
    mezcla(s(-.012, .012, y - np.where(z > .02, .585, .64)) * (np.abs(x - CX) < .15) * ~((z < -.07) & (y < .66)), 'head')
    pz = os.environ.get('PIEZAS')
    if pz:
        from scipy.spatial import cKDTree
        d = np.load(pz); L = d['L'][cKDTree(d['P']).query(P)[1]]
        for b in ('hand.R', 'arm.R', 'arm.L'): q = L == I(b); W[q] = 0; W[q, I(b)] = 1
    W /= W.sum(1, keepdims=True); return n, W
