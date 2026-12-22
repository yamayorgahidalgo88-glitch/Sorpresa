# Skin Barwinn Hercúleo: animaciones de Barwinn con mazazo en vez de latigazo.
# Animaciones de Barwinn (esqueleto de barwinn_rig.py). Ejes glTF: X = izquierda del personaje, Y = arriba, Z = delante.
#   attack: latigazo con la mano derecha (golpea a ~0,2 s).   super: salta atrás, adelanta el aro y chasquea el látigo (sale el tigre).
# (sin piezas sueltas)
import math
X, Y, Z = (1, 0, 0), (0, 1, 0), (0, 0, 1)
def P(dy=0.0, **b):
    d = {k: list(v) for k, v in b.items()}; d['loc'] = (-0.08, dy, 0.0); return d
CLIPS0 = {
 'idle': (1.2, [
   (0.0, P(0.0, **{'arm.R': [(Z, 8)], 'arm.L': [(Z, -8)]})),
   (0.6, P(-0.012, chest=[(X, 3)], head=[(Z, 3)], **{'arm.R': [(Z, 14)], 'arm.L': [(Z, -14)], 'hand.R': [(Z, -6)]})),
   (1.2, P(0.0, **{'arm.R': [(Z, 8)], 'arm.L': [(Z, -8)]})),
 ]),
 'walk': (0.6, [
   (0.0,  P(0.0, hips=[(Y, 6)], **{'leg.R': [(X, -28)], 'leg.L': [(X, 28)], 'arm.L': [(Y, -15), (Z, -10)], 'arm.R': [(Y, -15), (Z, 10)]})),
   (0.15, P(0.035)),
   (0.3,  P(0.0, hips=[(Y, -6)], **{'leg.R': [(X, 28)], 'leg.L': [(X, -28)], 'arm.L': [(Y, 15), (Z, -10)], 'arm.R': [(Y, 15), (Z, 10)]})),
   (0.45, P(0.035)),
   (0.6,  P(0.0, hips=[(Y, 6)], **{'leg.R': [(X, -28)], 'leg.L': [(X, 28)], 'arm.L': [(Y, -15), (Z, -10)], 'arm.R': [(Y, -15), (Z, 10)]})),
 ]),
 'attack': (0.5, [
   (0.0,  P()),
   (0.14, P(0.04, chest=[(Y, -18), (X, -10)], head=[(Y, 8)], **{'arm.R': [(Z, -75), (X, 25)], 'hand.R': [(Z, -20)], 'arm.L': [(Z, 20)]})),
   (0.22, P(-0.05, chest=[(Y, 20), (X, 22)], head=[(X, -8)], **{'arm.R': [(X, -85), (Y, 35)], 'hand.R': [(X, -25)], 'leg.R': [(X, -14)], 'leg.L': [(X, -6)]})),
   (0.34, P(-0.04, chest=[(Y, 14), (X, 16)], **{'arm.R': [(X, -70), (Y, 30)]})),
   (0.5,  P()),
 ]),
 'super': (0.8, [
   (0.0,  P()),
   (0.12, P(0.07, hips=[(X, -8)], **{'leg.R': [(X, -22)], 'leg.L': [(X, -22)], 'arm.R': [(Z, -40)], 'arm.L': [(Z, 30)]})),
   (0.3,  P(0.0, chest=[(X, 5)], **{'arm.L': [(Y, -70)], 'hand.L': [(Y, -15)], 'arm.R': [(Z, -75)], 'hand.R': [(X, 30)]})),
   (0.45, P(0.0, chest=[(X, 5)], **{'arm.L': [(Y, -70)], 'arm.R': [(Y, 50), (Z, 10)], 'hand.R': [(X, -40)]})),
   (0.65, P(0.0, **{'arm.L': [(Y, -65)], 'arm.R': [(Z, 10)]})),
   (0.8,  P()),
 ]),
 'cheer': (0.9, [
   (0.0,  P()),
   (0.2,  P(0.12, head=[(X, -10)], **{'arm.R': [(Z, -70)], 'arm.L': [(Z, 70)], 'leg.R': [(X, -18)], 'leg.L': [(X, 10)]})),
   (0.45, P(0.0, **{'arm.R': [(Z, -60)], 'arm.L': [(Z, 60)]})),
   (0.65, P(0.1, head=[(X, -8)], **{'arm.R': [(Z, -70)], 'arm.L': [(Z, 70)]})),
   (0.9,  P()),
 ]),
}
def _vec(pose, b):
    v = [0.0, 0.0, 0.0]
    for ax, d in pose.get(b, []): v[0] += ax[0] * d; v[1] += ax[1] * d; v[2] += ax[2] * d
    return v
def _at(keys, t):
    if t <= keys[0][0]: return keys[0][1]
    for (t0, p0), (t1, p1) in zip(keys, keys[1:]):
        if t <= t1:
            k = (t - t0) / (t1 - t0) if t1 > t0 else 0; k = k * k * (3 - 2 * k); out = {}
            for b in set(p0) | set(p1):
                if b == 'loc':
                    a, c = p0.get('loc', (0, 0, 0)), p1.get('loc', (0, 0, 0)); out['loc'] = tuple(a[i] + (c[i] - a[i]) * k for i in range(3)); continue
                a, c = _vec(p0, b), _vec(p1, b); v = [a[i] + (c[i] - a[i]) * k for i in range(3)]
                out[b] = [(X, v[0]), (Y, v[1]), (Z, v[2])]
            return out
    return keys[-1][1]
def _add(pose, b, rx, ry, rz):
    v = _vec(pose, b); pose[b] = [(X, v[0] + rx), (Y, v[1] + ry), (Z, v[2] + rz)]
def make(T, base, step=0.0334):
    times = sorted(set([round(i * step, 4) for i in range(int(round(T / step)) + 1)] + [round(t, 4) for t, _ in base]))
    keys = []
    for t in times:
        pose = dict(_at(base, t)); w = 2 * math.pi * t / T
        keys.append((t, pose))
    return keys
CLIPS = {n: make(T, b) for n, (T, b) in CLIPS0.items()}
INTERP = {}
