# Esqueleto de Puff (elemental de aire, «Los Elementales»): flota un poco, capa abierta por detrás y por delante, pelo de nube y motas sueltas alrededor. Altura 1.
import os, numpy as np
D_ = np.load(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'puff_brazos.npz'))   # vértices de cada brazo (1 = izquierdo, 2 = derecho), separados de la capa por hacia dónde miran sus caras
ROOT = (0.0, 0.0, 0.0)
HOM = {'L': (.135, .47, .062), 'R': (-.135, .47, .062)}; COD = {'L': (.19, .37, .08), 'R': (-.19, .37, .08)}; MAN = {'L': (.212, .255, .095), 'R': (-.212, .255, .095)}
BONES = {'hips': ((0, .24, .07), (0, .34, .07), None), 'chest': ((0, .34, .07), (0, .58, .06), 'hips'), 'head': ((0, .59, .06), (0, .95, .03), 'chest'), 'motas': ((0, .75, .03), (0, .95, .03), 'head'),
  'capa': ((0, .47, .0), (0, .1, -.22), 'chest'), 'capaF': ((0, .46, .12), (0, .12, .2), 'chest'), 'leg.L': ((.1, .24, .07), (.12, 0, .08), 'hips'), 'leg.R': ((-.1, .24, .07), (-.12, 0, .08), 'hips')}
for l in 'LR': BONES['arm.' + l] = (HOM[l], COD[l], 'chest'); BONES['hand.' + l] = (COD[l], MAN[l], 'arm.' + l)
MOTAS = [(-.19, .945, .105), (-.29, .775, .105), (.225, .63, -.075), (-.16, .575, -.145)]   # nubecitas sueltas
def s(a, b, v): t = np.clip((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def seg(P, A, K): A, K = np.array(A), np.array(K); e = K - A; t = (P - A) @ e / (e @ e); return t, np.linalg.norm(P - (A + np.clip(t, 0, 1)[:, None] * e), axis=1)
def weights_c(P, C):
    n = list(BONES); I = n.index; x, y, z = P.T; r, g, b = np.asarray(C, float).T; W = np.zeros((len(P), len(n)))
    def mezcla(k, h): W[:] = W * (1 - k)[:, None]; W[:, I(h)] += k
    W[:, I('hips')] = 1; mezcla(s(.2, .46, y), 'chest')
    mota = np.zeros(len(P), bool)
    for m, k in zip(MOTAS, (.047, .06, .049, .046)): mota |= np.linalg.norm(P - np.array(m), axis=1) < k
    cab = np.where((y > .565) & (np.hypot(x, z - .05) < .115), 1, s(.58, .64, y))
    from scipy.spatial import cKDTree
    q, i = cKDTree(D_['P']).query(P); L = np.where(q < .004, D_['L'][i], 0); br = L > 0
    for l, v in (('L', 1), ('R', 2)): mezcla((L == v) * 1., 'arm.' + l); mezcla((L == v) * (1 - s(.345, .42, y)), 'hand.' + l)
    libre = ~br & ~mota & (y < .55); lado = s(.2, .26, np.abs(x)); atras = np.maximum(s(-.01, .1, -z), lado) * libre; del_ = s(.135, .19, z) * (1 - lado) * libre
    mezcla(atras, 'chest'); mezcla(atras * (1 - s(.12, .47, y)), 'capa'); mezcla(del_ * (1 - s(.12, .44, y)), 'capaF')
    for l, q in (('L', 1), ('R', -1)): mezcla((x * q > 0) * (1 - s(.05, .26, y)) * (1 - atras) * ~br, 'leg.' + l)
    mezcla(cab * ~mota, 'head'); mezcla(mota * 1., 'motas')
    return n, W
