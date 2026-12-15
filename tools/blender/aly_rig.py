# Esqueleto de Aly (alienígena con armadura de robot: casco oscuro con ojos lima, hombreras redondas, guanteletes enormes).
# Es un robot: cada pieza (casco, hombrera, guantelete, muslo, bota) va entera con su hueso y solo se mezcla un poco en las juntas.
# Medidas tomadas del modelo (altura 1, ancho 1,23): hombro (±0,33, 0,70), codo (±0,47, 0,60), puño (±0,5, 0,45),
# casco |x|<0,22 por encima de 0,7, piernas x ±0,17 por debajo de 0,3 (rodilla 0,14).
import numpy as np
ROOT = (0.0, 0.0, 0.0)
BONES = {
 'hips':    ((0.0, 0.2, 0.0), (0.0, 0.42, 0.0), None),
 'chest':   ((0.0, 0.42, 0.0), (0.0, 0.72, 0.0), 'hips'),
 'head':    ((0.0, 0.72, 0.0), (0.0, 1.0, 0.02), 'chest'),
 'arm.R':   ((-0.35, 0.71, 0.0), (-0.47, 0.6, 0.02), 'chest'),
 'hand.R':  ((-0.47, 0.6, 0.02), (-0.5, 0.36, 0.08), 'arm.R'),
 'arm.L':   ((0.35, 0.71, 0.0), (0.47, 0.6, 0.02), 'chest'),
 'hand.L':  ((0.47, 0.6, 0.02), (0.5, 0.36, 0.08), 'arm.L'),
 'leg.R':   ((-0.17, 0.28, 0.0), (-0.17, 0.14, 0.02), 'hips'),
 'shin.R':  ((-0.17, 0.14, 0.02), (-0.17, 0.0, 0.06), 'leg.R'),
 'leg.L':   ((0.17, 0.28, 0.0), (0.17, 0.14, 0.02), 'hips'),
 'shin.L':  ((0.17, 0.14, 0.02), (0.17, 0.0, 0.06), 'leg.L'),
}
def _ramp(v, a, b):   # 0 en a, 1 en b
    return np.clip((v - a) / (b - a), 0, 1)
def weights(P):
    names = list(BONES); I = names.index; x, y, z = P[:, 0], P[:, 1], P[:, 2]; ax = np.abs(x)
    W = np.zeros((len(P), len(names)))
    side = np.where(x < 0, 'R', 'L')
    def put(mask, bone_of_side, w=1.0):
        for s in 'RL':
            m = mask & (side == s); W[m, I(bone_of_side(s))] += w if np.isscalar(w) else w[m]
    # tronco: cadera abajo, pecho arriba, junta suave en la cintura
    trunk = ax < 0.34
    t = _ramp(y, 0.36, 0.46)
    W[trunk, I('hips')] += (1 - t[trunk]); W[trunk, I('chest')] += t[trunk]
    # casco: entero con la cabeza (junta corta con el cuello del pecho)
    head = (ax < 0.24) & (y > 0.66)
    h = _ramp(y, 0.66, 0.74) * _ramp(0.24 - ax, 0.0, 0.05)
    W[head] *= (1 - h[head, None]); W[head, I('head')] += h[head]
    # brazo: hombrera + brazo hasta el codo; el guantelete (puño) entero con la mano
    arm = (ax > 0.25) & (y > 0.3) & ~((ax < 0.3) & (y < 0.5))
    sh = _ramp(ax, 0.25, 0.29)                         # junta del hombro
    gaunt = (ax > 0.36) & (y < 0.6) & (y > 0.28)        # guantelete
    elbow = _ramp(0.64 - y, 0.0, 0.06)                  # junta del codo (por encima del guantelete)
    upper = arm & ~gaunt
    W[upper] *= (1 - sh[upper, None])
    for s in 'RL':
        m = upper & (side == s)
        W[m, I('arm.' + s)] += sh[m] * (1 - elbow[m] * (ax[m] > 0.38))
        W[m, I('hand.' + s)] += sh[m] * elbow[m] * (ax[m] > 0.38)
        g = gaunt & (side == s); W[g] = 0; W[g, I('hand.' + s)] = 1
    # piernas: muslo y bota; la cadera agarra un poco el arranque del muslo
    leg = (y < 0.32) & (ax > 0.03) & ~gaunt
    k = _ramp(0.3, 0.0, 1.0)
    hip = _ramp(y, 0.24, 0.32)          # 1 = cadera
    knee = _ramp(0.17 - y, 0.0, 0.06)   # 1 = espinilla / bota
    W[leg] *= hip[leg, None]
    for s in 'RL':
        m = leg & (side == s)
        W[m, I('leg.' + s)] += (1 - hip[m]) * (1 - knee[m])
        W[m, I('shin.' + s)] += (1 - hip[m]) * knee[m]
    z0 = W.sum(1) < 1e-6; W[z0, I('chest')] = 1
    W /= W.sum(1, keepdims=True)
    return names, W
