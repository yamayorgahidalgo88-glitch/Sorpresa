# Esqueleto de Sevora Galáctica (skin): como sevora_rig.py + capa. Altura 1. Se monta con OX=.09 (el cuerpo está descentrado por la plantita de la mano): aquí x = 0 es el centro del cuerpo.
import numpy as np
OX = .09; ROOT = (0.0, 0.0, 0.07)
BONES = {'hips': ((0, .2, .07), (0, .29, .07), None), 'chest': ((0, .29, .07), (0, .47, .05), 'hips'), 'head': ((0, .485, .06), (0, .97, .06), 'chest'), 'capa': ((0, .43, -.03), (0, .05, -.23), 'chest'),
  'arm.R': ((-.08, .385, .05), (-.15, .325, .08), 'chest'), 'hand.R': ((-.15, .325, .08), (-.22, .27, .11), 'arm.R'), 'arm.L': ((.105, .385, .04), (.175, .31, .05), 'chest'), 'hand.L': ((.175, .31, .05), (.21, .2, .07), 'arm.L'),
  'leg.R': ((-.075, .21, .07), (-.105, 0, .1), 'hips'), 'leg.L': ((.075, .21, .07), (.12, 0, .1), 'hips'), 'plant': ((-.29, .37, .12), (-.29, .55, .16), 'hand.R')}
def s(a, b, v): t = np.clip((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
SPLIT_BONE, SPLIT_PARENT = 'plant', 'hand.R'
def split_faces(C, lum, rgb):   # la cabeza de la plantita con sus hojas azules y su antena; el tallo verde se queda en la mano
    x, y, z = C[:, 0] + OX, C[:, 1], C[:, 2]; r, g, b = np.asarray(rgb, float).T
    teal = (g > .95 * b) & (r < 110) & (y < .42); bajo = (y >= .365) | ((b > 1.25 * r) & (b > 95) & ((x < -.2) | (z > .15)))
    return (x < -.1) & (y > .325) & (y < .612) & (z > .03) & ((z > .085) | (x < -.15)) & ~((x > -.118) & (z < .1) & (y < .43)) & ~teal & bajo
split_faces.rgb = True
def weights_c(P, C):
    n = list(BONES); I = n.index; x, y, z = P.T; X = x + OX; W = np.zeros((len(P), len(n)))
    def mezcla(k, h): k = np.clip(k * 1., 0, 1); W[:] = W * (1 - k)[:, None]; W[:, I(h)] += k
    W[:, I('hips')] = 1; mezcla(s(.24, .36, y), 'chest')
    mano = (X < -.1) & (y < .612) & (y > .2) & (z > .02) & ((y < .44) | (z > .085) | (X < -.15))
    capa = s(0, .035, -z) * (y < .44); mezcla(capa, 'chest'); mezcla(capa * (1 - s(.08, .43, y)), 'capa')
    for l, q in (('L', 1), ('R', -1)): mezcla((x * q > 0) * (1 - s(.08, .2, y)) * (1 - capa), 'leg.' + l)
    cuello = (y > .37) & (np.abs(x) < .24) & (X > -.11)   # hojas del cuello: con el pecho
    a = s(-.075, -.115, x) if False else 1 - s(-.125, -.08, x); aR = np.where(mano, 1, a * (y > .205) * (y < .4) * (z > -.005) * (1 - s(.365, .39, y))); mezcla(aR, 'arm.R'); mezcla(np.where(mano, 1, aR * (1 - s(-.165, -.125, x))), 'hand.R')
    lin = x - (.112 + (.39 - y) * .27); aL = s(-.012, .02, lin) * (y > .155) * (1 - s(.375, .4, y)) * (z > -.03); mezcla(aL, 'arm.L'); mezcla(aL * (1 - s(.27, .33, y)), 'hand.L')
    mezcla(s(.482, .497, y) * ~mano, 'head')
    return n, W
