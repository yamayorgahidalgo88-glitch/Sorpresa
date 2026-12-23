# Esqueleto de Syle (abuelo del ajedrez): brazos a los lados, tablero en la mano izquierda (x 0,04-0,30, z > 0,09), cabeza desde y 0,555. Altura 1.
# El tablero, la mano y el antebrazo izquierdos van rígidos con hand.L; el brazo derecho con la manga de piezas, rígido con arm.R/hand.R.
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from humanoide import make
ROOT = (0.0, 0.0, 0.0)
BONES, _w = make(sh_x=0.17, sh_y=0.5, hand_x=0.24, hand_y=0.25, fist=(0.2, 0.2, 0.3), neck_y=0.55, head_y=0.56, leg_x=0.1, hip_y=0.27, torso_w=0.13, sigma=0.05)
BONES['arm.R'] = ((-0.165, 0.49, -0.02), (-0.215, 0.33, 0.0), 'chest'); BONES['hand.R'] = ((-0.215, 0.33, 0.0), (-0.24, 0.22, 0.02), 'arm.R')
BONES['arm.L'] = ((0.145, 0.49, -0.03), (0.2, 0.38, -0.02), 'chest'); BONES['hand.L'] = ((0.2, 0.38, -0.02), (0.17, 0.37, 0.18), 'arm.L')
OSCURO = (-0.12, 0.15, 0.06); BOLAS = []; ALISAR = 0   # piezas.py: tapa del corte en azul pantalón
def semillas(C, K):   # solo se separa el brazo derecho (manga de fichas + mano); lo demás es malla continua
    x, y, z = C.T; azul = K[:, 2] > K[:, 0] * 1.35
    si = azul & (x < -.12) & (y > .345) & (y < .5) | (x < -.225) & (y < .44) & (y > .2)
    return [('arm.R', si, (np.abs(x) < .12) | (y < .18) | (y > .47) & ~azul | (K[:, 0] > .6) & (y > .4) & (x > -.16))], 'hips'
def s(a, b, v): t = np.clip((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
_f = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'syle_brazos.npz'); DB = np.load(_f) if os.path.exists(_f) else {}
def lados(P):
    if not len(DB): return np.zeros(len(P)), np.zeros(len(P))
    from scipy.spatial import cKDTree
    q = DB['L'][cKDTree(DB['P']).query(P)[1]]; return (q == 1) * 1., (q == 2) * 1.
def weights(P):
    x, y, z = P[:, 0], P[:, 1], P[:, 2]; n = list(BONES); W = np.zeros((len(P), len(n))); I = n.index
    ch = s(.36, .46, y); W[:, I('chest')] = ch; W[:, I('hips')] = 1 - ch
    def mezcla(k, b): W[:] = W * (1 - k)[:, None]; W[:, I(b)] += k
    for sg, b in ((-1, 'leg.R'), (1, 'leg.L')):   # perneras: se mezclan con la cadera en la entrepierna
        cx = x + .025; mezcla((1 - s(.17, .29, y)) * (cx * sg > 0), b)
    dentro = lambda lim, a: s(lim - a, lim + a, np.abs(x + .008))
    brR, brL = lados(P)   # qué es brazo y qué es cuerpo donde van pegados (syle_brazos.npz, sacado con corte_minimo.py)
    # brazo derecho (-x): fuera de la línea del costado
    lr = np.where(y > .43, .165, .158 + np.clip(.34 - y, 0, .14) * .42); ar = np.where(y > .43, .03, .004)
    pz = os.environ.get('PIEZAS')
    if pz: from scipy.spatial import cKDTree; d = np.load(pz); brR = (d['L'][cKDTree(d['P']).query(P)[1]] == I('arm.R')) * 1.
    r = np.where((x < 0) & (y > .195) & (y < .56), dentro(lr, ar), 0); k = s(.40, .47, y); r = np.maximum(r * (np.maximum(s(.43, .47, y), s(.175, .19, -x)) if pz else k), brR); mezcla(r, 'arm.R'); mezcla(r * (1 - s(.265, .29, y)), 'hand.R')
    # brazo izquierdo (+x) con el tablero
    ll = np.where(y > .43, .145, .148); al = np.where(y > .43, .03, .004)
    l = np.where((x > 0) & (y > .285) & (y < .56), dentro(ll, al), 0)
    l = np.maximum(l * k, brL)
    tab = 0 * brL if len(DB) else ((z > .095) & (x > .025) & (y > .325) & (y < .5)); l = np.maximum(l, tab); mezcla(l, 'arm.L'); mezcla(l * s(-.03, .03, z) * (y < .47), 'hand.L')
    mezcla(s(.548, .566, y), 'head')
    W /= W.sum(1, keepdims=True); return n, W
