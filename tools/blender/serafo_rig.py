# Esqueleto de Serafo (Los celestiales): ángel con túnica, guantes grises, alas de murciélago blancas y lira. Altura 1.
# La lira y el guante derecho son una sola pieza rígida (hand.R); el guante izquierdo es el que rasguea; cada ala lleva su hueso.
import numpy as np
ROOT = (0.0, 0.0, 0.0)
BONES = {
 'hips':  ((0, .2, 0), (0, .37, 0), None), 'chest': ((0, .37, 0), (0, .59, 0), 'hips'), 'head': ((0, .59, 0), (0, 1, 0), 'chest'),
 'arm.R': ((-.13, .53, 0), (-.19, .43, .0), 'chest'), 'hand.R': ((-.19, .43, .0), (-.23, .36, .15), 'arm.R'),
 'arm.L': ((.13, .53, 0), (.19, .43, .02), 'chest'), 'hand.L': ((.19, .43, .02), (.2, .28, .06), 'arm.L'),
 'wing.R': ((-.06, .53, -.08), (-.33, .6, -.2), 'chest'), 'wing.L': ((.06, .53, -.08), (.33, .6, -.2), 'chest'),
 'leg.R': ((-.13, .2, 0), (-.14, 0, .04), 'hips'), 'leg.L': ((.13, .2, 0), (.14, 0, .04), 'hips'),
}
def s(a, b, v): t = np.clip((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def weights_c(P, C):
    n = list(BONES); I = n.index; x, y, z = P.T; C = np.asarray(C, float); C = C * (255 if C.max() <= 1.01 else 1); r, g, b = C[:, 0], C[:, 1], C[:, 2]; ax = np.abs(x)
    W = np.zeros((len(P), len(n)))
    def mezcla(k, h): W[:] = W * (1 - k)[:, None]; W[:, I(h)] += k
    W[:, I('hips')] = 1; mezcla(s(.33, .43, y), 'chest')
    gris = (np.abs(r - g) < 14) & (np.abs(g - b) < 14) & (r > 60) & (r < 150) & (y > .22) & (y < .47)
    ala = (z < -.075) & (y > .24) & (y < .8) & (np.minimum(np.minimum(r, g), b) > 175) & (ax > .03) & ((ax > .1) | (y > .4))
    for q, l in ((-1, 'R'), (1, 'L')):
        m = x * q
        mezcla(s(.125, .165, m) * s(.41, .46, y) * (z > -.075) * (y < .6) * ~ala, 'arm.' + l)                     # manga
        mezcla((gris & (m > .1)).astype(float), 'hand.' + l)
        mezcla((ala & (m > 0)) * s(.05, .1, m), 'wing.' + l)
        mezcla((m > 0) * (1 - s(.09, .15, y)), 'leg.' + l)
    # lira: plano que va de (-.30, z .17) a (-.10, z .055)
    d = ((x + .30) * .115 + (z - .17) * .2) / np.hypot(.115, .2)
    lira = (np.abs(d) < .05) & (x < -.085) & (y > .26) & (y < .585) & ~(r - g > 75)                                 # (el rojo es la túnica)
    mezcla(lira.astype(float), 'hand.R')
    mezcla(np.maximum(s(.585, .605, y) * (ax < .2) * (z > -.2), (y > .605) & ~ala), 'head')
    W /= W.sum(1, keepdims=True); return n, W
