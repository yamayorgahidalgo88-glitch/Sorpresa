# Esqueleto de Lumo (pez abismal, trío «Sin Orilla»): flota, sin piernas (falda de pétalos), caña con bombilla en la frente (cana1, cana2, luz), aletas de la capucha (aleta.L/R) y aleta de la espalda (cola). Altura 1. Modelo: Drive 1gfjf9kOBmMhevPdPQOXv9gi7bHP7VIpq + lumo_luz.py
import numpy as np
ROOT = (0.0, 0.0, -.03)
BR = {'R': ((-.115, .385, -.03), (-.195, .36, -.02), (-.32, .3, .02)), 'L': ((.12, .345, -.03), (.185, .305, -.02), (.3, .235, .02))}
CANA = ((.006, .775, .085), (.006, .895, .15), (.006, .905, .24), (.008, .825, .305)); LUZ = (.0083, .759, .3207)
BONES = {'hips': ((0, .22, -.04), (0, .3, -.04), None), 'chest': ((0, .3, -.04), (0, .43, -.03), 'hips'), 'head': ((0, .44, -.03), (0, .9, -.05), 'chest'), 'falda': ((0, .25, -.04), (0, .03, -.04), 'hips'),
         'cana1': (CANA[0], CANA[1], 'head'), 'cana2': (CANA[1], CANA[2], 'cana1'), 'luz': (CANA[3], LUZ, 'cana2'), 'cola': ((-.12, .28, -.16), (-.2, .42, -.33), 'chest')}
for l, q in (('L', 1), ('R', -1)):
    BONES['arm.' + l] = (BR[l][0], BR[l][1], 'chest'); BONES['hand.' + l] = (BR[l][1], BR[l][2], 'arm.' + l); BONES['aleta.' + l] = ((q * .185, .6, -.05), (q * .33, .62, -.1), 'head')
def s(a, b, v): t = np.clip((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def seg(P, A, K): A, K = np.array(A), np.array(K); e = K - A; t = np.clip((P - A) @ e / (e @ e), 0, 1); return t, np.linalg.norm(P - (A + t[:, None] * e), axis=1)
def linea(P, L):   # distancia a una línea de puntos y por qué tramo va (0 → n)
    Q = [seg(P, a, b) for a, b in zip(L, L[1:])]; D = np.array([d for _, d in Q]); i = D.argmin(0); T = np.array([t for t, _ in Q]); return i + T[i, np.arange(len(P))], D.min(0)
def weights_c(P, C):
    n = list(BONES); I = n.index; x, y, z = P.T; ax = np.abs(x); W = np.zeros((len(P), len(n)))
    def mezcla(k, h): k = np.clip(k * 1., 0, 1); W[:] = W * (1 - k)[:, None]; W[:, I(h)] += k
    cola = (x < -.06) & (y > np.where(z < -.215, .205, .235)) & ((z < -.165) & (y < .425) | (z < -.285) & (y < .52))
    B = {'R': (x < -.15) & (y > .215) & (y < .445) & (z > -.14) & ~cola, 'L': (x > .15) & (y > .2 - (x - .16) * .45) & (y < .375 - np.clip(.2 - x, 0, 1) * .6)}
    brazo = B['L'] | B['R']; W[:, I('hips')] = 1; mezcla(s(.25, .33, y), 'chest')
    mezcla(~brazo * ~cola * (1 - s(.1, .25, y)) * .9, 'falda')
    mezcla(np.maximum(s(.425, .47, y + np.clip(z - .04, 0, 1) * .3), (ax > .16) & (y > .435) & (z > -.2)) * ~cola * ~brazo, 'head')
    for l in 'LR':
        t, d = linea(P, BR[l]); m = B[l]; mezcla(m, 'chest'); mezcla(m * s(.35, .85, t), 'arm.' + l); mezcla(m * s(.8, 1.25, t), 'hand.' + l)
        mezcla(((x > 0) == (l == 'L')) * s(.185, .25, ax) * (y > .47) * (z < .06) * ~cola, 'aleta.' + l)
    mezcla(cola * s(.0, .45, linea(P, (BONES['cola'][0], (-.17, .33, -.24), BONES['cola'][1]))[0]), 'cola')
    t, d = linea(P, CANA); m = (d < .052) & (ax < .055) & (z > .055) & (y > .775); r = (z > .24) & (y > .68) & (y < .83) & (ax < .08)
    m |= r; t = np.where(r, 3, t); mezcla(m * s(.05, .8, t), 'cana1'); mezcla(m * s(.9, 1.7, t), 'cana2'); mezcla(m * s(2.45, 2.95, t), 'luz')
    return n, W
