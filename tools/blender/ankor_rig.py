# Esqueleto de Ankor (guerrero de las profundidades, trío submarino nuevo): brazos en cruz con garras de oro, capa por detrás y faldón delante. Altura 1. Modelo: Drive 14OW3Nb8OKdaikg5qd8zPvgfa-JWeyTCm
import numpy as np
ROOT = (0.0, 0.0, 0.0)
BONES = {'hips': ((0, .2, 0), (0, .37, 0), None), 'chest': ((0, .37, 0), (0, .56, 0), 'hips'), 'head': ((0, .575, .01), (0, .95, 0), 'chest'),
  'capa': ((0, .5, -.09), (-.02, .14, -.17), 'chest'), 'tab': ((0, .35, .105), (0, .15, .1), 'hips'), 'leg.L': ((.1, .2, -.01), (.115, 0, 0), 'hips'), 'leg.R': ((-.1, .2, -.01), (-.115, 0, 0), 'hips')}
for l, q in (('L', 1), ('R', -1)): BONES['arm.' + l] = ((.125 * q, .475, 0), (.225 * q, .455, .005), 'chest'); BONES['hand.' + l] = ((.225 * q, .455, .005), (.39 * q, .37, .02), 'arm.' + l)
def s(a, b, v): t = np.clip((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def weights_c(P, C):
    n = list(BONES); I = n.index; x, y, z = P.T; C = np.asarray(C, float); C = C / (255. if C.max() > 1.5 else 1.); r, g, b = C.T; ax = np.abs(x); W = np.zeros((len(P), len(n)))
    def mezcla(k, h): k = np.clip(k * 1., 0, 1); W[:] = W * (1 - k)[:, None]; W[:, I(h)] += k
    W[:, I('hips')] = 1; mezcla(s(.33, .43, y), 'chest'); mezcla(s(.565, .592, y), 'head')
    azul = (b > r * 1.6) & (b > .4) & (r < .5)
    capa = (y < .505) & (((z < -.082) & (ax < .13) & (y > .27)) | ((z < -.05) & (ax >= .13) & azul) | (z < -.098) | ((y < .27) & (z < -.085) & azul))
    brazo = (y < .53) & (y > .28) & ~capa & (z > -.06)
    claro = (r > .45) & (b > .6)
    for l, q in (('L', 1), ('R', -1)):
        m = brazo & (x * q > .1); mezcla(m * np.where(y < .485, s(.1, .15, ax), claro * s(.13, .18, ax)), 'arm.' + l); mezcla(m * (ax > .2) * s(.205, .235, ax), 'hand.' + l)
        mezcla((x * q > 0) * (1 - s(.09, .22, y)) * ~capa * (z < .084), 'leg.' + l)
    mezcla((z > .08) * (ax < .105) * (y < .36) * (y > .13) * (1 - s(.22, .35, y)), 'tab')
    mezcla(capa, 'chest'); mezcla(capa * (1 - s(.2, .5, y)), 'capa')
    return n, W
