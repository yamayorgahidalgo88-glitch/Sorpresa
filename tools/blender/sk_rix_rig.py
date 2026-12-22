# Skin Rix Faraón: mismos huesos que rix_rig.py (vale rix_anim.py), medidas del modelo nuevo (más estrecho, mira de frente).
import numpy as np
ROOT = (0.0, 0.0, 0.0)
BONES = {
 'hips':   ((0.0, 0.22, -0.03), (0.0, 0.40, -0.03), None),
 'neck':   ((0.0, 0.42, 0.05), (0.0, 0.48, 0.14), 'hips'),
 'head':   ((0.0, 0.48, 0.14), (0.0, 0.50, 0.40), 'neck'),
 'jaw':    ((0.0, 0.38, 0.17), (0.0, 0.32, 0.38), 'head'),
 'tail1':  ((0.0, 0.33, -0.15), (0.0, 0.34, -0.28), 'hips'),
 'tail2':  ((0.0, 0.34, -0.28), (0.0, 0.36, -0.43), 'tail1'),
 'leg.R':  ((-0.12, 0.22, -0.06), (-0.13, 0.0, -0.05), 'hips'),
 'leg.L':  ((0.12, 0.22, -0.06), (0.13, 0.0, -0.05), 'hips'),
 'rider':  ((0.0, 0.55, -0.08), (0.0, 0.70, -0.08), 'hips'),
 'rhead':  ((0.0, 0.70, -0.08), (0.0, 0.97, -0.08), 'rider'),
 'arm.R':  ((-0.08, 0.64, -0.06), (-0.16, 0.70, -0.07), 'rider'),
 'club':   ((-0.16, 0.70, -0.07), (-0.19, 0.90, -0.08), 'arm.R'),
}
def sig(x): return 1 / (1 + np.exp(-x))
def seg(P, a, b):
    a = np.array(a); b = np.array(b); d = b - a; t = np.clip(((P - a) @ d) / (d @ d), 0, 1); return np.linalg.norm(P - (a + t[:, None] * d), axis=1)
def weights(P):
    names = list(BONES); I = names.index; x, y, z = P[:, 0], P[:, 1], P[:, 2]
    D = np.stack([seg(P, *BONES[n][:2]) for n in names], 1)
    W = np.exp(-(D / 0.06) ** 2) + 1e-9
    rider = ((y > 0.69) & (z < 0.14)) | ((y > 0.6) & (z < 0.03) & (z > -0.24) & (np.abs(x) < 0.17))
    dino = ~rider
    for n in ('rider', 'rhead', 'arm.R', 'club'): W[dino, I(n)] = 0
    for n in ('hips', 'neck', 'head', 'jaw', 'tail1', 'tail2', 'leg.R', 'leg.L'): W[rider, I(n)] = 0
    rh = rider & (y > 0.69); W[rh] = 0; W[rh, I('rhead')] = 1
    arm = rider & (x < -0.10) & (y > 0.6) & (y < 0.74); W[arm] = 0; W[arm, I('arm.R')] = 1
    body = rider & ~rh & ~arm; W[body, I('arm.R')] = 0; W[body, I('club')] = 0
    jaw = dino & (z > 0.2) & (y < 0.368) & (y > 0.26); W[jaw] = 0; W[jaw, I('jaw')] = 1
    head = dino & (((z > 0.13) & (y >= 0.385)) | ((z > 0.27) & (y > 0.25) & ~jaw)); W[head] = 0; W[head, I('head')] = 1
    legs = dino & (y < 0.19) & (z < 0.12) & (z > -0.24)
    W[legs & (x < 0)] = 0; W[legs & (x < 0), I('leg.R')] = 1; W[legs & (x >= 0)] = 0; W[legs & (x >= 0), I('leg.L')] = 1
    W /= W.sum(1, keepdims=True)
    return names, W
# la llave de Anubis de la mano va suelta (en el juego se esconde mientras vuela)
SPLIT_BONE, SPLIT_PARENT = 'club', 'arm.R'
def split_faces(C, L=None):
    x, y, z = C[:, 0], C[:, 1], C[:, 2]
    return (x < -0.148) & (x > -0.25) & (y > 0.70) & (y < 0.94) & (z > -0.19) & (z < 0.01)
