# Duno, inventor del fuego (cavernícola con capucha de cuernos). Brazo derecho colgando y brazo izquierdo hacia delante con la palma arriba.
# Su bola de fuego va aparte (sk_duno_bola.glb, duno_fuego_cortar.py). La llamita del hombro derecho se corta y va con su hueso 'spark'.
import numpy as np
ROOT = (0.0, 0.0, 0.0)
BONES = {
 'hips':   ((0, .18, 0), (0, .34, 0), None), 'chest': ((0, .34, 0), (0, .58, 0), 'hips'), 'head': ((0, .58, 0), (0, 1, 0), 'chest'),
 'arm.R':  ((-.17, .5, 0), (-.25, .39, .01), 'chest'), 'hand.R': ((-.25, .39, .01), (-.31, .24, .05), 'arm.R'),
 'arm.L':  ((.16, .49, 0), (.23, .43, .07), 'chest'), 'hand.L': ((.23, .43, .07), (.33, .5, .28), 'arm.L'),
 'leg.R':  ((-.12, .2, 0), (-.14, 0, .03), 'hips'), 'leg.L': ((.12, .2, 0), (.14, 0, .03), 'hips'),
 'spark':  ((-.28, .57, .02), (-.28, .68, .02), 'chest') }
def s(a, b, v): t = np.clip((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def _spark(c, lum, rgb):
    r, g, b = rgb[:, 0], rgb[:, 1], rgb[:, 2]; return (c[:, 0] < -.2) & (c[:, 1] > .56) & (c[:, 1] < .78) & (r > 150) & (r - b > 70)
_spark.rgb = True
SPLITS = [('spark', 'chest', _spark)]; KEEP_LARGEST = True
def weights(P):
    n = list(BONES); I = n.index; x, y, z = P.T; W = np.zeros((len(P), len(n)))
    cab = s(.57, .62, y) * (1 - (x < -.2) * (y < .77)); pier = 1 - s(.17, .25, y); pecho = s(.24, .4, y)
    aR = s(.17, .235, -x) * s(.16, .19, y) * (1 - s(.52, .57, y)) * (1 - (z > .1) * (x > -.215)); aL = np.maximum(s(.165, .225, x) * s(-.11, -.03, z), s(.13, .19, z) * s(.1, .16, x)) * s(.3, .34, y) * (1 - s(.53, .6, y) * (z < .1))
    resto = np.clip(1 - aR - aL, 0, 1); W[:, I('head')] = cab; cu = (1 - cab) * resto
    W[:, I('leg.R')] = cu * pier * (x < 0); W[:, I('leg.L')] = cu * pier * (x >= 0); W[:, I('hips')] = cu * (1 - pier) * (1 - pecho); W[:, I('chest')] = cu * (1 - pier) * pecho
    hR = 1 - s(.35, .43, y); hL = s(.05, .13, z); q = 1 - cab
    W[:, I('hand.R')] = q * aR * hR; W[:, I('arm.R')] = q * aR * (1 - hR); W[:, I('hand.L')] = q * aL * hL; W[:, I('arm.L')] = q * aL * (1 - hL)
    return n, W / np.maximum(W.sum(1, keepdims=True), 1e-9)
