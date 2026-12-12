# Animaciones de Barwinn (esqueleto de barwinn_rig.py). Ejes glTF: X = izquierda del personaje, Y = arriba, Z = delante.
#   attack: latigazo con la mano derecha (golpea a ~0,2 s).   super: da un salto atrás y señala al frente (sale el tigre).
# (sin piezas sueltas)
import math
X, Y, Z = (1, 0, 0), (0, 1, 0), (0, 0, 1)
def P(dy=0.0, **b):
    d = {k: list(v) for k, v in b.items()}; d['loc'] = (0.0, dy, 0.0); return d
CLIPS0 = {
 'idle': (1.2, [
   (0.0, P(0.0, chest=[(X, 1)])),
   (0.6, P(-0.01, chest=[(X, 3), (Y, 3)], head=[(Z, 4)], **{'arm.R': [(Z, -4)], 'arm.L': [(Z, 4)]})),
   (1.2, P(0.0, chest=[(X, 1)])),
 ]),
 'walk': (0.6, [
   (0.0,  P(0.0, hips=[(Y, 6)], **{'leg.R': [(X, -28)], 'leg.L': [(X, 28)], 'arm.L': [(X, -18)], 'arm.R': [(X, 18)]})),
   (0.15, P(0.035)),
   (0.3,  P(0.0, hips=[(Y, -6)], **{'leg.R': [(X, 28)], 'leg.L': [(X, -28)], 'arm.L': [(X, 18)], 'arm.R': [(X, -18)]})),
   (0.45, P(0.035)),
   (0.6,  P(0.0, hips=[(Y, 6)], **{'leg.R': [(X, -28)], 'leg.L': [(X, 28)], 'arm.L': [(X, -18)], 'arm.R': [(X, 18)]})),
 ]),
 'attack': (0.45, [
   (0.0,  P()),
   (0.1,  P(0.01, chest=[(Y, -18), (X, -6)], head=[(Y, 6)], **{'arm.R': [(Z, -95), (X, 20)], 'hand.R': [(Z, -20)]})),
   (0.2,  P(-0.02, chest=[(Y, 20), (X, 10)], **{'arm.R': [(X, -75), (Z, -10)], 'hand.R': [(X, -25)], 'leg.R': [(X, -10)]})),
   (0.3,  P(-0.01, chest=[(Y, 10), (X, 6)], **{'arm.R': [(X, -55)], 'hand.R': [(X, -10)]})),
   (0.45, P()),
 ]),
 'super': (0.8, [
   (0.0,  P()),
   (0.12, P(0.08, hips=[(X, -10)], **{'leg.R': [(X, -25)], 'leg.L': [(X, -25)], 'arm.R': [(Z, -30)], 'arm.L': [(Z, 30)]})),
   (0.3,  P(0.0, chest=[(X, 6)], **{'arm.R': [(X, -85)], 'hand.R': [(X, -10)], 'arm.L': [(Z, 40)]})),
   (0.6,  P(0.0, chest=[(X, 6)], **{'arm.R': [(X, -80)], 'arm.L': [(Z, 35)]})),
   (0.8,  P()),
 ]),
 'cheer': (0.9, [
   (0.0,  P()),
   (0.2,  P(0.12, head=[(X, -10)], **{'arm.R': [(Z, -120)], 'arm.L': [(Z, 120)], 'leg.R': [(X, -18)], 'leg.L': [(X, 10)]})),
   (0.45, P(0.0, **{'arm.R': [(Z, -110)], 'arm.L': [(Z, 110)]})),
   (0.65, P(0.1, head=[(X, -8)], **{'arm.R': [(Z, -120)], 'arm.L': [(Z, 120)]})),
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
