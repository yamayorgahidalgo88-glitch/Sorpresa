# Esqueleto de Carl (el hombre dado): cada trozo del modelo es rígido (no se estira nada); solo se dobla el pantalón. PIEZAS = npz de carl_piezas.py. Altura 1.
import os, numpy as np
ROOT = (0.0, 0.0, 0.0)
BONES = {'hips': ((0, .43, 0), (0, .5, 0), None), 'chest': ((0, .5, 0), (0, .67, 0), 'hips'), 'head': ((0, .67, 0), (0, 1, 0), 'chest'),
 'arm.R': ((-.15, .63, 0), (-.25, .44, 0), 'chest'), 'hand.R': ((-.25, .44, 0), (-.3, .25, 0), 'arm.R'), 'arm.L': ((.15, .63, 0), (.21, .48, 0), 'chest'), 'hand.L': ((.21, .48, 0), (.36, .34, 0), 'arm.L'),
 'dadoA': ((.339, .595, -.04), (.339, .65, -.04), 'hand.L'), 'dadoB': ((.367, .487, -.04), (.367, .54, -.04), 'hand.L'), 'leg.R': ((-.09, .40, 0), (-.14, .05, 0), 'hips'), 'leg.L': ((.09, .40, 0), (.13, .05, 0), 'hips')}
def s(a, b, v): t = np.clip((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def weights(P):
    from scipy.spatial import cKDTree
    x, y, z = P.T; n = list(BONES); W = np.zeros((len(P), len(n))); d = np.load(os.environ['PIEZAS']); N = [str(k) for k in d['N']]; L = d['L'][cKDTree(d['P']).query(P)[1]]
    for j, k in enumerate(N):
        q = L == j
        if k == 'pant':
            lado = s(-.03, .03, x); pi = 1 - s(.26, .40, y); W[q, n.index('hips')] = (1 - pi)[q]; W[q, n.index('leg.R')] = (pi * (1 - lado))[q]; W[q, n.index('leg.L')] = (pi * lado)[q]
        else: W[q, n.index(k)] = 1
    return n, W
