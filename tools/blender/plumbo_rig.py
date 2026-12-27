# Esqueleto de Plumbo (soldado de plomo tumbado en su peana): figura rígida de juguete; solo se mueven un poco la cabeza y el rifle con los brazos (las botas van pegadas: al moverlas se estiraban).
# Montar: blender -b -P animar.py -- modelo.glb plumbo_anim.glb plumbo_rig.py plumbo_anim.py 30000 1024. Altura 1.
import numpy as np
ROOT = (0.0, 0.0, 0.0)
BONES = {'peana': ((0, 0, 0), (0, .12, 0), None), 'cuerpo': ((0, .15, -.3), (0, .45, -.3), 'peana'), 'head': ((0, .5, -.05), (0, .8, -.05), 'cuerpo'), 'arma': ((-.08, .3, .3), (-.08, .3, .6), 'cuerpo')}
def s(a, b, v): t = np.clip((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def weights(P):
    x, y, z = P.T; n = list(BONES); W = np.zeros((len(P), len(n))); I = n.index; W[:, I('peana')] = 1
    def mezcla(k, b): k = np.asarray(k, float); W[:] = W * (1 - k)[:, None]; W[:, I(b)] += k
    mezcla((y > .118) & (z < .5) | (z >= .47), 'cuerpo')
    fr = y - (.565 - .235 * z)                                      # por encima del ala del casco
    casco = (fr > -.012) & (np.hypot(x, z) < .5) & ~((z > .27) & (y < .56) & (np.abs(x + .08) < .13))
    cara = (np.abs(x) < .33) & (z > -.02) & (z < .29) & (fr > -.24)
    mezcla(np.maximum(casco * 1., cara * s(-.24, -.12, fr)), 'head')
    br = (y > .07) & (fr < -.012) & (z > .02)
    mira = (z > .27) & (np.abs(x + .08) < .14) & (y > .37) & (y < .57)
    mezcla(np.maximum.reduce([br * (y < .4) * s(.05, .42, z), mira * 1., (z > .47) * 1.]), 'arma')
    return n, W / W.sum(1, keepdims=True)
