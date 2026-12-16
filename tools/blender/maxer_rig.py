# Esqueleto de MAXER 2.0 (piloto robot de Circuito Prime): casco grande con orejeras naranjas, hombreras, un DISCO-rueda en el
# lado de fuera de cada antebrazo y una rueda en el lado de fuera de cada espinilla. Robot: piezas rígidas, solo se mezclan en las juntas.
# Medidas (altura 1, ancho 0,78): casco |x|<0,25 por encima de 0,61; pecho |x|<0,13 entre 0,42 y 0,62; hombro (±0,18, 0,56);
# codo (±0,25, 0,47); puño (±0,26, 0,33); disco del brazo |x| 0,27-0,39, y 0,28-0,59; cadera 0,30-0,44; rodilla 0,2; ruedas de pierna |x|>0,22, y<0,26.
import numpy as np
ROOT = (0.0, 0.0, 0.0)
BONES = {
 'hips':    ((0.0, 0.30, 0.0), (0.0, 0.44, 0.0), None),
 'chest':   ((0.0, 0.44, 0.0), (0.0, 0.62, 0.0), 'hips'),
 'head':    ((0.0, 0.62, 0.0), (0.0, 1.0, 0.0), 'chest'),
 'arm.R':   ((-0.18, 0.57, 0.0), (-0.25, 0.47, 0.0), 'chest'),
 'hand.R':  ((-0.25, 0.47, 0.0), (-0.26, 0.32, 0.03), 'arm.R'),
 'arm.L':   ((0.18, 0.57, 0.0), (0.25, 0.47, 0.0), 'chest'),
 'hand.L':  ((0.25, 0.47, 0.0), (0.26, 0.32, 0.03), 'arm.L'),
 'leg.R':   ((-0.13, 0.32, 0.0), (-0.14, 0.2, 0.0), 'hips'),
 'shin.R':  ((-0.14, 0.2, 0.0), (-0.14, 0.0, 0.03), 'leg.R'),
 'leg.L':   ((0.13, 0.32, 0.0), (0.14, 0.2, 0.0), 'hips'),
 'shin.L':  ((0.14, 0.2, 0.0), (0.14, 0.0, 0.03), 'leg.L'),
}
def _ramp(v, a, b): return np.clip((v - a) / (b - a), 0, 1)
def weights(P):
    names = list(BONES); I = names.index; x, y, z = P[:, 0], P[:, 1], P[:, 2]; ax = np.abs(x)
    W = np.zeros((len(P), len(names))); L = x > 0
    def side(mask, base, w=1.0):
        for s, m2 in (('L', L), ('R', ~L)):
            m = mask & m2; W[m, I(base + '.' + s)] += w if np.isscalar(w) else w[m]
    # tronco
    trunk = (ax < 0.2) & (y > 0.26)
    t = _ramp(y, 0.40, 0.46); W[trunk, I('hips')] += 1 - t[trunk]; W[trunk, I('chest')] += t[trunk]
    # casco entero con la cabeza (incluidas las orejeras)
    head = (y > 0.61) & (ax < 0.26)
    h = _ramp(y, 0.6, 0.64); W[head] *= (1 - h[head, None]); W[head, I('head')] += h[head]
    # brazos: hombrera y brazo hasta el codo; antebrazo, puño y DISCO enteros con la mano
    arm = (ax >= 0.2) & (y > 0.27) & (y < 0.63) | ((ax > 0.14) & (y > 0.5) & (y < 0.61))
    fore = arm & ((y < 0.48) | (ax > 0.27))
    up = arm & ~fore
    W[arm] = 0
    sh = _ramp(ax, 0.13, 0.19)
    W[up, I('chest')] += 1 - sh[up]; side(up, 'arm', sh)
    el = _ramp(0.5 - y, 0.0, 0.03) * (ax <= 0.27) + (ax > 0.27)
    side(fore, 'hand', el); side(fore, 'arm', 1 - el)
    # piernas: muslo y espinilla (con su rueda)
    leg = (y <= 0.31) & ~arm
    hp = _ramp(y, 0.27, 0.32); kn = _ramp(0.22 - y, 0.0, 0.04)
    W[leg] *= hp[leg, None]
    side(leg, 'leg', (1 - hp) * (1 - kn)); side(leg, 'shin', (1 - hp) * kn)
    z0 = W.sum(1) < 1e-6; W[z0, I('chest')] = 1
    W /= W.sum(1, keepdims=True)
    return names, W
# piezas rígidas cortadas de la malla (por el centro de cada cara): así al girar el brazo no estira triángulos hacia las piernas
def _hand(c): x, y = np.abs(c[:, 0]), c[:, 1]; return ((x > 0.185) & (y > 0.27) & (y < 0.5)) | ((x > 0.148) & (y > 0.36) & (y < 0.5)) | ((x > 0.265) & (y >= 0.27) & (y < 0.64))
def _arm(c): x, y = np.abs(c[:, 0]), c[:, 1]; return (x > 0.125) & (y >= 0.47) & (y < 0.635) & ~_hand(c)
def _head(c): x, y = np.abs(c[:, 0]), c[:, 1]; return ((y > 0.635) | ((y > 0.6) & (x < 0.11))) & ~_hand(c)
def _shin(c): x, y = np.abs(c[:, 0]), c[:, 1]; return (y <= 0.2) | ((x > 0.215) & (y < 0.27))
def _leg(c): x, y = np.abs(c[:, 0]), c[:, 1]; return (y < 0.33) & (x > 0.02) & ~_shin(c) & ~_hand(c)
def _side(f, s): return lambda c: f(c) & ((c[:, 0] > 0) if s == 'L' else (c[:, 0] <= 0))
SPLITS = [(b + '.' + s, b + s, _side(f, s)) for b, f in (('arm', _arm), ('hand', _hand), ('leg', _leg), ('shin', _shin)) for s in 'RL'] + [('head', 'head', _head)]

