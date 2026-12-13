# Animaciones de Blob (esqueleto de glop_rig.py). Ejes glTF: X = izquierda del personaje, Y = arriba, Z = delante.
#   attack: pincha con el tenedor (brazo izquierdo, golpe a ~0,18 s).   super: lanza el cuchillo con el brazo derecho (suelta a ~0,22 s).
import math
X, Y, Z = (1, 0, 0), (0, 1, 0), (0, 0, 1)
def P(dy=0.0, **b):
    d = {k: list(v) for k, v in b.items()}; d['loc'] = (0.0, dy, 0.0); return d
CLIPS0 = {
 'idle': (1.2, [
   (0.0, P(0.0)),
   (0.6, P(-0.012, chest=[(X, 3)], head=[(Z, 4)], **{'arm.R': [(Z, 6)], 'arm.L': [(Z, -6)], 'hand.L': [(Y, 10)], 'hand.R': [(Y, -10)]})),
   (1.2, P(0.0)),
 ]),
 'walk': (0.6, [
   (0.0,  P(0.0, hips=[(Y, 6)], **{'leg.R': [(X, -28)], 'leg.L': [(X, 28)], 'arm.L': [(X, -18)], 'arm.R': [(X, 18)]})),
   (0.15, P(0.03)),
   (0.3,  P(0.0, hips=[(Y, -6)], **{'leg.R': [(X, 28)], 'leg.L': [(X, -28)], 'arm.L': [(X, 18)], 'arm.R': [(X, -18)]})),
   (0.45, P(0.03)),
   (0.6,  P(0.0, hips=[(Y, 6)], **{'leg.R': [(X, -28)], 'leg.L': [(X, 28)], 'arm.L': [(X, -18)], 'arm.R': [(X, 18)]})),
 ]),
 'attack': (0.45, [
   (0.0,  P()),
   (0.1,  P(0.0, chest=[(Y, 12)], **{'arm.L': [(X, 30), (Z, 8)], 'hand.L': [(X, 15)]})),
   (0.18, P(-0.015, chest=[(Y, -14), (X, 8)], **{'arm.L': [(X, -70), (Z, 15)], 'hand.L': [(X, -25)]})),
   (0.28, P(-0.01, chest=[(Y, -8)], **{'arm.L': [(X, -55), (Z, 12)], 'hand.L': [(X, -15)]})),
   (0.45, P()),
 ]),
 'super': (0.55, [
   (0.0,  P()),
   (0.12, P(0.0, chest=[(Y, -14)], **{'arm.R': [(X, 40), (Z, -10)], 'hand.R': [(X, 20)]})),
   (0.22, P(-0.01, chest=[(Y, 16), (X, 6)], **{'arm.R': [(X, -80), (Z, -25)], 'hand.R': [(X, -30)], 'leg.R': [(X, -8)]})),
   (0.34, P(-0.01, chest=[(Y, 10)], **{'arm.R': [(X, -60), (Z, -20)], 'hand.R': [(X, -20)]})),
   (0.55, P()),
 ]),
 'cheer': (0.9, [
   (0.0,  P()),
   (0.2,  P(0.1, head=[(X, -8)], **{'arm.R': [(Z, -45)], 'arm.L': [(Z, 45)], 'leg.R': [(X, -15)], 'leg.L': [(X, 8)]})),
   (0.45, P(0.0, **{'arm.R': [(Z, -15)], 'arm.L': [(Z, 15)]})),
   (0.65, P(0.08, head=[(X, -6)], **{'arm.R': [(Z, -45)], 'arm.L': [(Z, 45)]})),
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
