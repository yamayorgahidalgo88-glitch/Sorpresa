# Animaciones de Mauna (mauna_rig.py). Ejes glTF: X = izquierda, Y = arriba, Z = delante.
#   attack: se agacha un poco y da un mini impulso hacia arriba; la roca sale de su cabeza a ~0,3 s.
#   super: pone los dos brazos hacia delante, como invocando (de 0,25 a 0,85 s).
import math
X, Y, Z = (1, 0, 0), (0, 1, 0), (0, 0, 1)
def P(dy=0.0, **b):
    d = {k: list(v) for k, v in b.items()}; d['loc'] = (0.0, dy, 0.0); return d
CLIPS0 = {
 'idle': (1.6, [
   (0.0, P(0.0)),
   (0.8, P(-0.01, chest=[(X, 2)], head=[(X, -2)], **{'arm.R': [(Z, 4)], 'arm.L': [(Z, -4)]})),
   (1.6, P(0.0)),
 ]),
 'walk': (0.8, [
   (0.0, P(0.0, hips=[(Y, 5)], **{'leg.R': [(X, -22)], 'leg.L': [(X, 22)], 'arm.L': [(X, -15)], 'arm.R': [(X, 15)]})),
   (0.2, P(0.025)),
   (0.4, P(0.0, hips=[(Y, -5)], **{'leg.R': [(X, 22)], 'leg.L': [(X, -22)], 'arm.L': [(X, 15)], 'arm.R': [(X, -15)]})),
   (0.6, P(0.025)),
   (0.8, P(0.0, hips=[(Y, 5)], **{'leg.R': [(X, -22)], 'leg.L': [(X, 22)], 'arm.L': [(X, -15)], 'arm.R': [(X, 15)]})),
 ]),
 'attack': (0.6, [
   (0.0,  P()),
   (0.16, P(-0.035, chest=[(X, 8)], head=[(X, 6)], **{'leg.R': [(X, -10)], 'leg.L': [(X, -10)], 'arm.R': [(Z, 10)], 'arm.L': [(Z, -10)]})),
   (0.3,  P(0.045, chest=[(X, -6)], head=[(X, -10)], **{'arm.R': [(Z, -12)], 'arm.L': [(Z, 12)]})),
   (0.42, P(0.0, head=[(X, -4)])),
   (0.6,  P()),
 ]),
 'super': (1.0, [
   (0.0,  P()),
   (0.25, P(0.0, chest=[(X, 6)], **{'arm.R': [(X, -75), (Z, 8)], 'arm.L': [(X, -75), (Z, -8)], 'hand.R': [(X, -10)], 'hand.L': [(X, -10)]})),
   (0.55, P(0.01, chest=[(X, 8)], head=[(X, -6)], **{'arm.R': [(X, -82), (Z, 4)], 'arm.L': [(X, -82), (Z, -4)], 'hand.R': [(X, -15)], 'hand.L': [(X, -15)]})),
   (0.85, P(0.0, chest=[(X, 6)], **{'arm.R': [(X, -75), (Z, 8)], 'arm.L': [(X, -75), (Z, -8)], 'hand.R': [(X, -10)], 'hand.L': [(X, -10)]})),
   (1.0,  P()),
 ]),
 'cheer': (1.0, [
   (0.0,  P()),
   (0.25, P(0.08, head=[(X, -10)], **{'arm.R': [(Z, -60)], 'arm.L': [(Z, 60)], 'leg.R': [(X, -10)]})),
   (0.5,  P(0.0, **{'arm.R': [(Z, -25)], 'arm.L': [(Z, 25)]})),
   (0.75, P(0.08, head=[(X, -10)], **{'arm.R': [(Z, -60)], 'arm.L': [(Z, 60)], 'leg.L': [(X, -10)]})),
   (1.0,  P()),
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
def make(T, base, step=0.0334):
    times = sorted(set([round(i * step, 4) for i in range(int(round(T / step)) + 1)] + [round(t, 4) for t, _ in base]))
    return [(t, dict(_at(base, t))) for t in times]
CLIPS = {n: make(T, b) for n, (T, b) in CLIPS0.items()}
INTERP = {}
