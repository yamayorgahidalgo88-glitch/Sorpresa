# Esqueleto de Amon-Ra (chacal egipcio con vendas, 1.º de «La Vieja Escuela»): torso girado, brazo derecho adelantado y izquierdo atrás. Tocado y orejas rígidos con la cabeza; collar con el pecho; faldón con la cadera. Altura 1. Modelo: Drive 1okypr2P1P2NMLp_gIgH_S0kWyy5Qct8w
import numpy as np
ROOT = (0.0, 0.0, 0.0)
SH = {'L': ((.15, .5, -.17), (.27, .41, -.3), (.4, .26, -.42)), 'R': ((-.25, .5, .0), (-.37, .41, .12), (-.34, .29, .36))}
BONES = {'hips': ((-.02, .24, -.06), (-.02, .36, -.06), None), 'chest': ((-.02, .36, -.06), (-.02, .56, -.06), 'hips'), 'head': ((0, .57, 0), (0, .8, .02), 'chest'), 'ore.L': ((.12, .8, .1), (.15, .98, .1), 'head'), 'ore.R': ((-.11, .82, .1), (-.11, 1, .1), 'head'), 'fald': ((0, .25, .03), (0, .1, .05), 'hips')}
for l, q in (('L', 1), ('R', -1)):
    a, b, c = SH[l]; BONES['arm.' + l] = (a, b, 'chest'); BONES['fore.' + l] = (b, c, 'arm.' + l)
BONES['leg.L'] = ((.1, .23, -.08), (.17, .0, -.14), 'hips'); BONES['leg.R'] = ((-.13, .23, -.04), (-.23, .0, .06), 'hips')
def s(a, b, v): t = np.clip((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def weights_c(P, C):
    n = list(BONES); I = n.index; x, y, z = P.T; C = np.asarray(C, float); C = C / (255. if C.max() > 1.5 else 1.); r, g, b = C.T; W = np.zeros((len(P), len(n)))
    def mezcla(k, h): k = np.clip(k * 1., 0, 1); W[:] = W * (1 - k)[:, None]; W[:, I(h)] += k
    piel = (r > .5) & (g > .4) & (b > .4); W[:, I('hips')] = 1; mezcla(s(.33, .4, y), 'chest')
    mezcla(s(.585, .62, y + .28 * np.clip(z - .02, 0, .2) ), 'head')
    mezcla((z > .13) * (np.abs(x) < .1) * s(.5, .53, y), 'head')
    for l, q in (('L', 1), ('R', -1)):
        mezcla(s(.83, .9, y) * (x * q > .045) * (z > -.02), 'ore.' + l)
        a, e, c = (np.array(v) for v in SH[l]); d = c - a; d /= np.linalg.norm(d); t = (P - a) @ d; rad = np.linalg.norm(P - a - t[:, None] * d, axis=1)
        zona = (rad < .21) & (x * q > (.1 if l == 'L' else .17)) & (y < .58) & ((y > .33) | (x * q > .24) | (z > .18))
        mezcla(zona * np.where(piel, s(-.03, .05, t), s(.1, .13, t)), 'arm.' + l); f = e - a; u = (e - a) @ d; mezcla(zona * s(u - .03, u + .04, t), 'fore.' + l)
    mezcla((z > .23) & (y < .48) & (x < -.1), 'fore.R'); bajo = 1 - s(.16, .26, y); centro = (y > .085) & (np.abs(x) < .075) & ((z > .02) | (z < -.19)) & ~piel
    for l, q in (('L', 1), ('R', -1)): mezcla(bajo * (x * q > .0) * ~centro * (np.abs(x) < .345) * (z < .215), 'leg.' + l)
    mezcla((1 - s(.2, .27, y)) * ((np.abs(x) < .08) & (z > .02) & (y > .085) & ~piel), 'fald')
    return n, W
