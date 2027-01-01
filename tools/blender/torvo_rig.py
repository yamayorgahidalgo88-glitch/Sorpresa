# Esqueleto de Torvo (tortuga con la fortaleza a cuestas, trío «Sin Orilla»): caparazón rígido (chest), cabeza que se mete, aletas, patas, dos cañones (can.L/R) y bandera (ban1, ban2). Altura 1. Modelo: Drive 1FD7JP_UBAaPHuBo3El4mcohtWRWflvop
import numpy as np
ROOT = (0.0, 0.0, 0.0)
BONES = {'hips': ((0, .1, 0), (0, .22, 0), None), 'chest': ((0, .22, -.02), (0, .5, -.06), 'hips'), 'head': ((.03, .47, .1), (.03, .5, .3), 'chest'), 'ban1': ((.045, .9, -.13), (.15, .91, -.13), 'chest'), 'ban2': ((.15, .91, -.13), (.27, .9, -.15), 'ban1')}
CAN = {'L': ((.17, .67, -.02), (.3, .69, .03)), 'R': ((-.19, .67, 0), (-.32, .68, .02))}; BRA = {'L': ((.2, .32, .06), (.37, .12, .04)), 'R': ((-.18, .32, .12), (-.37, .12, .15))}
for l, q in (('L', 1), ('R', -1)):
    BONES['can.' + l] = (*CAN[l], 'chest'); BONES['arm.' + l] = (*BRA[l], 'chest'); BONES['leg.' + l] = ((q * .12, .17, .03), (q * .16, 0, .06), 'hips')
def s(a, b, v): t = np.clip((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def weights_c(P, C):
    n = list(BONES); I = n.index; x, y, z = P.T; C = np.asarray(C, float); C = C / (255. if C.max() > 1.5 else 1.); r, g, b = C.T; ax = np.abs(x); W = np.zeros((len(P), len(n)))
    def mezcla(k, h): k = np.clip(k * 1., 0, 1); W[:] = W * (1 - k)[:, None]; W[:, I(h)] += k
    W[:, I('hips')] = 1; mezcla(s(.1, .22, y + np.clip(-z, 0, 1)), 'chest')
    cara = (np.abs(x - .035) < .165) & (y > .335)
    m = np.where(y > .5, s(.085, .125, z), s(.125, .165, z)) * np.where(cara, s(.335, .352, y), s(.425, .45, y)); m = np.where(x < -.19, m * (z > .135), m); mezcla(m * (y < .68), 'head')
    for l, q in (('L', 1), ('R', -1)):
        mezcla(s(.165, .21, x * q) * s(.575, .605, y) * (z < .16) * (z > -.16) * ~((m > .5) & (y < .62)), 'can.' + l)
        aleta = (g > r * 1.5) & (b > .3) & (g > .3); t = (x * q - .19) + (.33 - y) * .6
        mezcla((x * q > .19) * (y < .385) * (z > -.06) * (z < .24) * aleta, 'arm.' + l)
        osc = (r < .25) & (b < .4); mezcla((x * q > .02) * np.where(osc, 1 - s(.13, .2, y), 1 - s(.06, .1, y)) * (z > -.14) * (y < .2), 'leg.' + l)
    tela = (y > .825) & (x > .05) & (b > r * 1.7); mezcla(tela * s(.05, .09, x), 'ban1'); mezcla(tela * s(.12, .2, x), 'ban2')
    return n, W
