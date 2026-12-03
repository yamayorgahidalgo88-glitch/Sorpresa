# Rix: niño cavernícola montado en Rexy (T-rex con huesos). glTF: y arriba, frente +z, altura 1 (girado YAW=55.4 en animar.py).
# Huesos del dinosaurio (cadera, cuello, cabeza, mandíbula, cola, piernas) y del jinete (tronco, cabeza, brazo con el hueso).
import numpy as np
ROOT = (0.0, 0.0, 0.0)
BONES = {
 'hips':   ((0.0, 0.22, -0.05), (0.0, 0.40, -0.05), None),
 'neck':   ((0.0, 0.40, 0.12), (0.0, 0.50, 0.30), 'hips'),
 'head':   ((0.0, 0.50, 0.30), (0.0, 0.55, 0.66), 'neck'),
 'jaw':    ((0.0, 0.40, 0.33), (0.0, 0.33, 0.62), 'head'),
 'tail1':  ((0.0, 0.32, -0.22), (0.0, 0.30, -0.45), 'hips'),
 'tail2':  ((0.0, 0.30, -0.45), (0.0, 0.29, -0.70), 'tail1'),
 'leg.R':  ((-0.19, 0.24, 0.0), (-0.21, 0.0, 0.05), 'hips'),
 'leg.L':  ((0.17, 0.24, -0.05), (0.18, 0.0, -0.06), 'hips'),
 'rider':  ((0.0, 0.52, -0.06), (0.0, 0.70, -0.06), 'hips'),
 'rhead':  ((0.0, 0.70, -0.06), (0.0, 0.97, -0.06), 'rider'),
 'arm.R':  ((-0.10, 0.66, -0.02), (-0.16, 0.80, 0.07), 'rider'),
 'club':   ((-0.16, 0.80, 0.07), (-0.17, 0.98, 0.10), 'arm.R'),
}
def sig(x): return 1 / (1 + np.exp(-x))
def seg(P, a, b):
    a = np.array(a); b = np.array(b); d = b - a; t = np.clip(((P - a) @ d) / (d @ d), 0, 1); return np.linalg.norm(P - (a + t[:, None] * d), axis=1)
def weights(P):
    names = list(BONES); I = names.index; x, y, z = P[:, 0], P[:, 1], P[:, 2]
    D = np.stack([seg(P, *BONES[n][:2]) for n in names], 1)
    W = np.exp(-(D / 0.07) ** 2) + 1e-9
    rider = (y > 0.5) & (z < 0.22) & (np.abs(x) < 0.25) & ~((z > 0.1) & (y < 0.67)) & ~((y < 0.6) & (np.abs(x) > 0.16))
    dino = ~rider
    for n in ('rider', 'rhead', 'arm.R', 'club'): W[dino, I(n)] = 0
    for n in ('hips', 'neck', 'head', 'jaw', 'tail1', 'tail2', 'leg.R', 'leg.L'): W[rider, I(n)] = 0
    # jinete: cabeza por encima de y .72, brazo derecho alzado
    rh = rider & (y > 0.72) & ~((x < -0.12) & (z > 0.0)); W[rh] = 0; W[rh, I('rhead')] = 1
    # brazo alzado: zona nítida (sin arrastrar el tronco)
    arm = rider & (x < -0.085) & (y > 0.6) & (y < 0.84) & ~rh; W[arm] = 0; W[arm, I('arm.R')] = 1
    body = rider & ~rh & ~arm; W[body, I('arm.R')] = 0
    # mandíbula: parte baja de la boca, delante
    jaw = dino & (z > 0.34) & (y < 0.42 + (z - 0.34) * 0.0) & (y > 0.22); W[jaw] = 0; W[jaw, I('jaw')] = 1
    head = dino & (z > 0.32) & ~jaw; W[head] = 0; W[head, I('head')] = 1
    legs = dino & (y < 0.2) & (np.abs(z) < 0.28)
    W[legs & (x < 0)] = 0; W[legs & (x < 0), I('leg.R')] = 1; W[legs & (x >= 0)] = 0; W[legs & (x >= 0), I('leg.L')] = 1
    W /= W.sum(1, keepdims=True)
    return names, W
# el hueso de la mano va suelto (en el juego se esconde mientras vuela)
SPLIT_BONE, SPLIT_PARENT = 'club', 'arm.R'
def split_faces(C, L=None):
    x, y, z = C[:, 0], C[:, 1], C[:, 2]
    m = (x < -0.11) & (x > -0.24) & (y > 0.80) & (z > 0.02) & (z < 0.2)
    return m if L is None else m & (L > 150)
