# Esqueleto de Egis (guardián de Los celestiales): armadura maciza, puños a los lados, faldón del cinturón y alitas en la espalda. Altura 1.
# Medidas: hombros ±0,21 a y 0,6; codo y 0,5; antebrazo+puño (|x| > 0,2, y 0,22-0,5) rígidos; casco desde y ~0,65; piernas x ±0,14, cadera 0,27.
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from humanoide import make
ROOT = (0.0, 0.0, 0.0)
OSCURO = (0.275, 0.25, 0.05)   # puño negro: color de las articulaciones (piezas.py)
ALISAR = 0
BOLAS = [('arm.R', (-0.17, 0.585, -0.01), 0.07), ('arm.L', (0.17, 0.585, -0.01), 0.07), ('hand.R', (-0.255, 0.49, 0.0), 0.055), ('hand.L', (0.255, 0.49, 0.0), 0.055),
         ('chest', (0, 0.43, 0.0), (0.11, 0.07, 0.085)), ('leg.R', (-0.11, 0.25, 0.0), 0.075), ('leg.L', (0.11, 0.25, 0.0), 0.075), ('head', (0, 0.66, -0.01), 0.09)]
BONES, _w = make(sh_x=0.21, sh_y=0.6, hand_x=0.28, hand_y=0.36, fist=(0.2, 0.2, 0.49), neck_y=0.64, head_y=0.66,
                 leg_x=0.14, hip_y=0.25, torso_w=0.15, sigma=0.05)
def weights(P):
    f = os.environ.get('PIEZAS')
    if f:   # malla ya cortada por piezas.py: cada vértice va al 100 % con su hueso
        from scipy.spatial import cKDTree
        d = np.load(f); W = np.zeros((len(P), len(BONES))); W[np.arange(len(P)), d['L'][cKDTree(d['P']).query(P)[1]]] = 1; return list(BONES), W
    x, y, z = P[:, 0], P[:, 1], P[:, 2]; ax = np.abs(x); names = list(BONES); W = np.zeros((len(P), len(names)))
    def fija(m, b): W[m] = 0; W[m, names.index(b)] = 1
    fija(y > 0, 'hips'); fija(y > 0.425, 'chest')
    lim = np.where(z > 0.06, 0.112, np.where(z < -0.06, 0.122, 0.145))   # los discos de las hombreras van enteros con el brazo
    alas = (z < -0.125) & (ax < 0.24) & (y > 0.56) & (y < 0.8) & ((ax / 0.125) ** 2 + (z / 0.15) ** 2 > 1.1)   # alitas: fuera del casco
    for s, l in ((-1, 'R'), (1, 'L')):
        fija((y < 0.225) & (x * s > 0) & (ax < 0.4) & ~((ax < 0.1) & (np.abs(z) > 0.085) & (y > 0.1)), 'leg.' + l)   # el faldón se queda con la cadera
        fija((x * s > lim) & (y > 0.5) & (y <= 0.735) & ~alas, 'arm.' + l)
        fija((x * s > 0.145 + np.clip(0.5 - y, 0, 0.12) * 0.35) & (y <= 0.5) & (y > 0.215), 'hand.' + l)
    fija(((y > 0.735) | ((ax < 0.125) & (y > 0.655))) & ~alas, 'head')
    return names, W
def semillas(C):   # centros de cara -> lo que es seguro de cada pieza; por dónde se corta lo decide corte_minimo.py
    x, y, z = C.T; ax = np.abs(x); pasos = []; faldon = (ax < .09) & (np.abs(z) > .085) & (y > .1) & (y < .42); tronco = (ax < .1) & (y > .3) & (y < .6)
    alas = (z < -.145) & (y > .57)
    cabeza = (y > .8) | ((ax < .1) & (y > .7)) | ((ax < .07) & (y > .665) & (z > .1))
    for s, l in ((-1, 'R'), (1, 'L')):
        m = x * s
        mano = (m > .24) & (y < .485) & (y > .2) | (m > .2) & (y < .44) & (y > .3)
        hombro = (m > .22) & (y > .53) & (z > -.12) | (m > .142) & (y > .54) & (y < .7) & (z > -.105) | ((m - .16) ** 2 + (y - .575) ** 2 < .037 ** 2) & (z > .07) | ((m - .175) ** 2 + (y - .555) ** 2 < .024 ** 2) & (z < -.09) & (z > -.14)
        pie = (m > 0) & (y < .19) & ~faldon
        pasos += [('arm.' + l, hombro | mano, tronco | alas | cabeza | (y < .4) & (m < .16)), ('hand.' + l, mano, hombro | tronco | alas | cabeza | (m < .16)), ('leg.' + l, pie, (y > .29) | faldon | (m < 0))]
    return [('chest', (y > .56) | alas | (ax < .1) & (y > .5), (y < .4) & (ax < .16))] + [('head', cabeza, (y < .6) | (ax < .06) & (z > .07) & (y < .635) | alas | (ax > .2) & (y < .74))] + pasos, 'hips'
