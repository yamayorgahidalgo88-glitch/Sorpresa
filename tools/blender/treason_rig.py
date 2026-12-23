# Esqueleto de Treason (mago de las cartas): brazo derecho (-x) levantado con las cartas en la mano, izquierdo con la mano en la cadera (va con el cuerpo),
# chistera y cabeza desde y 0,515. Altura 1. El brazo derecho entero (manga, mano y cartas) es una pieza rígida aparte (piezas.py + PIEZAS).
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from humanoide import make
ROOT = (0.0, 0.0, 0.0)
BONES, _w = make(sh_x=0.12, sh_y=0.46, hand_x=0.2, hand_y=0.3, fist=(0.2, 0.2, 0.3), neck_y=0.51, head_y=0.52, leg_x=0.09, hip_y=0.25, torso_w=0.13, sigma=0.05)
BONES['arm.R'] = ((-0.115, 0.455, 0.0), (-0.165, 0.35, 0.05), 'chest'); BONES['hand.R'] = ((-0.165, 0.35, 0.05), (-0.21, 0.4, 0.2), 'arm.R')
BONES['arm.L'] = ((0.12, 0.455, 0.0), (0.215, 0.36, 0.0), 'chest'); BONES['hand.L'] = ((0.215, 0.36, 0.0), (0.16, 0.26, 0.05), 'arm.L')
OSCURO = (0.0, 0.4, -0.12); BOLAS = []; ALISAR = 0   # tapa del corte: negro del traje
def semillas(C, K):
    x, y, z = C.T; claro = K.max(1) > .45
    mano = (x < -.12) & (y > .3) & (y < .57) & (z > .1)
    si = mano | (x < -.165) & (y > .32) & (y < .45)
    no = (x > -.085) | (y < .27) | (y > .5) & (z < .08) | (z < -.07) & (x > -.12)
    return [('arm.R', si & ~no, no & ~mano)], 'hips'
def s(a, b, v): t = np.clip((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def weights(P):
    x, y, z = P.T; n = list(BONES); W = np.zeros((len(P), len(n))); I = n.index
    ch = s(.3, .42, y); W[:, I('chest')] = ch; W[:, I('hips')] = 1 - ch
    def mezcla(k, b): W[:] = W * (1 - k)[:, None]; W[:, I(b)] += k
    for sg, b in ((-1, 'leg.R'), (1, 'leg.L')): mezcla((1 - s(.15, .26, y)) * (x * sg > 0) * (1 - ((x > .12) & (y > .2))), b)   # la mano de la cadera no va con la pierna
    mezcla(s(.508, .524, y), 'head')
    pz = os.environ.get('PIEZAS')
    if pz:
        from scipy.spatial import cKDTree
        d = np.load(pz); br = (d['L'][cKDTree(d['P']).query(P)[1]] == I('arm.R')) * 1.
        mezcla(br, 'arm.R'); mezcla(br * np.maximum(s(.1, .15, z), 0), 'hand.R')
    W /= W.sum(1, keepdims=True); return n, W
