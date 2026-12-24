# Treason Jeque musical: como treason_rig.py, pero el brazo derecho lleva un vinilo (pieza rígida desde el puño dorado) y el izquierdo los billetes (va con el pecho).
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from humanoide import make
ROOT = (0.0, 0.0, 0.0)
BONES, _w = make(sh_x=0.15, sh_y=0.53, hand_x=0.26, hand_y=0.3, fist=(0.2, 0.2, 0.3), neck_y=0.6, head_y=0.61, leg_x=0.14, hip_y=0.24, torso_w=0.13, sigma=0.05)
BONES['arm.R'] = ((-.15, .53, 0.0), (-.23, .43, .06), 'chest'); BONES['hand.R'] = ((-.23, .43, .06), (-.3, .5, .2), 'arm.R')
OSCURO = (0.0, 0.45, 0.13); BOLAS = []; ALISAR = 0; ENCOGER = .0015   # los bordes del corte se separan un pelo: si coinciden, el cuerpo se iría con el brazo
def semillas(C, K):
    x, y, z = C.T
    disco = (((x + .285) / .125) ** 2 + ((y - .595) / .145) ** 2 < 1) & (z > .125)   # el vinilo entero, sin tocar el pelo
    si = disco | (x < -.21) & (y > .38) & (y < .57) & (z > -.05)
    no = ~disco & ((x > -.155) | (y < .365) | (y > .57) | (z < -.06))
    return [('arm.R', si & ~no, no & ~si)], 'hips'
def s(a, b, v): t = np.clip((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def weights(P):
    x, y, z = P.T; n = list(BONES); W = np.zeros((len(P), len(n))); I = n.index
    izq = s(.15, .2, x) * np.maximum(s(.2, .25, y), s(.0, .03, z) * s(.21, .24, x))   # brazo izquierdo y billetes: con el pecho
    ch = np.maximum(s(.33, .43, y), izq); W[:, I('chest')] = ch; W[:, I('hips')] = 1 - ch
    def mezcla(k, b): W[:] = W * (1 - k)[:, None]; W[:, I(b)] += k
    capa = np.maximum(s(-.06, -.1, z) * 0 + (z < -.08) * s(.1, .13, y), (np.abs(x) > .2) * s(.11, .15, y))
    for sg, b in ((-1, 'leg.R'), (1, 'leg.L')): mezcla((1 - s(.12, .24, y)) * s(-.01, .03, x * sg) * (1 - capa), b)
    tela = s(-.1, -.125, z) if 0 else 1 - s(-.125, -.1, z)
    mezcla(np.maximum(s(.588, .606, y), tela * s(.42, .6, y)), 'head')
    pz = os.environ.get('PIEZAS')
    if pz:
        from scipy.spatial import cKDTree
        d = np.load(pz); br = (d['L'][cKDTree(d['P']).query(P)[1]] == I('arm.R')) * 1.
        W[br > 0] = 0; W[br > 0, I('arm.R')] = 1   # rígida entera: si se dobla, se estira el disco
    W /= W.sum(1, keepdims=True); return n, W
