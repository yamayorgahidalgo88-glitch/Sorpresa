# Animaciones de Artur (artur_rig.py). LEVITA siempre (fantasma sobre llamas). Ejes glTF: X = izquierda, Y = arriba, Z = delante.
#   attack: lanza el hacha con el brazo izquierdo (suelta a ~0,24 s).   super: alza el hacha y la baja señalando al rival (torbellino a ~0,4 s).
import math
X, Y, Z = (1, 0, 0), (0, 1, 0), (0, 0, 1)
def P(dy=0.0, **b):
    d = {k: list(v) for k, v in b.items()}; d['loc'] = (0.0, 0.05 + dy, 0.0); return d
CLIPS0 = {
 'idle': (2.0, [
   (0.0, P(0.0, hips=[(Z, 1.5)])),
   (1.0, P(0.03, hips=[(Z, -1.5)], chest=[(X, 2)], head=[(X, -3)], **{'arm.R': [(Z, 5)], 'arm.L': [(Z, -5)]})),
   (2.0, P(0.0, hips=[(Z, 1.5)])),
 ]),
 'walk': (0.8, [
   (0.0, P(0.0, hips=[(X, 8)], **{'arm.R': [(X, -14)], 'arm.L': [(X, 10)]})),
   (0.4, P(0.025, hips=[(X, 8)], **{'arm.R': [(X, 12)], 'arm.L': [(X, -8)]})),
   (0.8, P(0.0, hips=[(X, 8)], **{'arm.R': [(X, -14)], 'arm.L': [(X, 10)]})),
 ]),
 'attack': (0.6, [
   (0.0,  P()),
   (0.14, P(0.01, chest=[(Y, 16), (X, -4)], **{'arm.L': [(X, 60), (Z, 20)], 'hand.L': [(X, 20)]})),
   (0.24, P(-0.01, chest=[(Y, -16), (X, 8)], **{'arm.L': [(X, -85), (Z, 10)], 'hand.L': [(X, -25)]})),
   (0.36, P(-0.01, chest=[(Y, -10), (X, 6)], **{'arm.L': [(X, -60), (Z, 8)], 'hand.L': [(X, -15)]})),
   (0.6,  P()),
 ]),
 'super': (0.8, [
   (0.0,  P()),
   (0.25, P(0.06, chest=[(X, -8)], head=[(X, -8)], **{'arm.L': [(X, 70), (Z, 60)], 'hand.L': [(X, 20)], 'arm.R': [(Z, -25)]})),
   (0.42, P(0.0, chest=[(X, 10), (Y, -10)], **{'arm.L': [(X, -75), (Z, 15)], 'hand.L': [(X, -20)], 'arm.R': [(Z, -10)]})),
   (0.6,  P(0.0, chest=[(X, 6)], **{'arm.L': [(X, -55), (Z, 10)], 'hand.L': [(X, -10)]})),
   (0.8,  P()),
 ]),
 'cheer': (1.0, [
   (0.0,  P()),
   (0.3,  P(0.1, head=[(X, -10)], **{'arm.L': [(Z, 70), (X, 30)], 'arm.R': [(Z, -50)]})),
   (0.5,  P(0.06, **{'arm.L': [(Z, 55), (X, 20)], 'arm.R': [(Z, -35)]})),
   (0.75, P(0.1, head=[(X, -10)], **{'arm.L': [(Z, 70), (X, 30)], 'arm.R': [(Z, -50)]})),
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
    keys = []
    for t in times:   # la cola de humo ondula sin parar y todo el cuerpo sube y baja un poco (flota)
        pose = dict(_at(base, t)); w = 2 * math.pi * t / T; n = max(1, round(T / 0.8)); w2 = w * n
        v = _vec(pose, 'tail.a'); pose['tail.a'] = [(X, v[0] + 7 * math.sin(w2)), (Y, v[1] + 10 * math.sin(w2 + 1)), (Z, v[2] + 6 * math.sin(w2 + 2))]
        v = _vec(pose, 'tail.b'); pose['tail.b'] = [(X, v[0] + 12 * math.sin(w2 + 1.4)), (Y, v[1] + 14 * math.sin(w2 + 2.2)), (Z, v[2] + 12 * math.sin(w2 + 3))]
        l = pose.get('loc', (0, 0.05, 0)); pose['loc'] = (l[0], l[1] + 0.02 + 0.015 * math.sin(w2), l[2])
        keys.append((t, pose))
    return keys
CLIPS = {n: make(T, b) for n, (T, b) in CLIPS0.items()}
INTERP = {}
