# Animaciones de Duno (esqueleto de duno_rig.py). Ejes glTF: X = izquierda del personaje, Y = arriba, Z = delante.
#   attack: lanza a Zip con la mano izquierda (suelta a ~0,2 s).   super: levanta los brazos (descarga roja).
# Encima, procedural: la chispa del hombro ('spark') flota arriba y abajo sin parar.
import math
X, Y, Z = (1, 0, 0), (0, 1, 0), (0, 0, 1)
def P(dy=0.0, **b):
    d = {k: list(v) for k, v in b.items()}; d['loc'] = (0.0, dy, 0.0); return d
CLIPS0 = {
 'idle': (1.4, [
   (0.0, P(0.0, chest=[(X, 1)])),
   (0.7, P(-0.008, chest=[(X, 3)], head=[(Z, 2)], **{'arm.R': [(Z, -3)], 'hand.L': [(X, -6)]})),
   (1.4, P(0.0, chest=[(X, 1)])),
 ]),
 'walk': (0.6, [
   (0.0,  P(0.0, hips=[(Y, 5)], **{'leg.R': [(X, -26)], 'leg.L': [(X, 26)], 'arm.R': [(X, 18)]})),
   (0.15, P(0.03)),
   (0.3,  P(0.0, hips=[(Y, -5)], **{'leg.R': [(X, 26)], 'leg.L': [(X, -26)], 'arm.R': [(X, -18)]})),
   (0.45, P(0.03)),
   (0.6,  P(0.0, hips=[(Y, 5)], **{'leg.R': [(X, -26)], 'leg.L': [(X, 26)], 'arm.R': [(X, 18)]})),
 ]),
 'attack': (0.5, [
   (0.0,  P()),
   (0.12, P(-0.015, chest=[(Y, 16)], **{'arm.L': [(Y, 35), (Z, 8)], 'hand.L': [(Y, 15)], 'leg.L': [(X, -6)]})),
   (0.22, P(0.01, chest=[(Y, -16), (X, 6)], head=[(X, 5)], **{'arm.L': [(Y, -60), (X, -15)], 'hand.L': [(Y, -25), (X, -15)], 'leg.R': [(X, -8)]})),
   (0.32, P(0.0, chest=[(Y, -9), (X, 4)], **{'arm.L': [(Y, -40), (X, -10)], 'hand.L': [(Y, -12)]})),
   (0.5,  P()),
 ]),
 'super': (0.8, [
   (0.0,  P()),
   (0.15, P(-0.03, chest=[(X, 8)], **{'leg.R': [(X, -12)], 'leg.L': [(X, -12)]})),
   (0.35, P(0.06, head=[(X, -12)], chest=[(X, -5)], **{'arm.L': [(Z, 55)], 'hand.L': [(Z, 20)]})),
   (0.55, P(0.03, head=[(X, -8)], **{'arm.L': [(Z, 45)]})),
   (0.8,  P()),
 ]),
 'cheer': (0.9, [
   (0.0,  P()),
   (0.2,  P(0.12, head=[(X, -10)], **{'arm.L': [(Z, 60)], 'hand.L': [(Z, 20)], 'leg.R': [(X, -18)], 'leg.L': [(X, 10)]})),
   (0.45, P(0.0, **{'arm.L': [(Z, 50)]})),
   (0.65, P(0.09, head=[(X, -8)], **{'arm.L': [(Z, 60)]})),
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
        _add(pose, 'spark', 3 * math.sin(w), 4 * math.sin(w + 1), 5 * math.sin(w))   # la chispa del hombro flota
        keys.append((t, pose))
    return keys
CLIPS = {n: make(T, b) for n, (T, b) in CLIPS0.items()}
INTERP = {}
