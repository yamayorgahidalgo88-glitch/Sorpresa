# Skin Crowan Rey del Trueno: como cromwan_anim.py, alzando la espada-rayo en el súper.
# Animaciones de Cromwan (esqueleto de cromwan_rig.py). Ejes glTF: X = izquierda del personaje, Y = arriba, Z = delante.
#   attack: espadazo de arriba abajo con la derecha (golpea a ~0,2 s).   super: alza la espada y saca pecho (en el juego crece).
import math
X, Y, Z = (1, 0, 0), (0, 1, 0), (0, 0, 1)
def P(dy=0.0, **b):
    d = {k: list(v) for k, v in b.items()}; d['loc'] = (0.0, dy, 0.0); return d
CLIPS0 = {
 'idle': (1.4, [
   (0.0, P(0.0)),
   (0.7, P(-0.01, chest=[(X, 3)], head=[(Z, 3)], **{'arm.R': [(X, -4)], 'arm.L': [(Z, -3)]})),
   (1.4, P(0.0)),
 ]),
 'walk': (0.7, [
   (0.0,  P(0.0, hips=[(Y, 5)], **{'leg.R': [(X, -24)], 'leg.L': [(X, 24)], 'arm.L': [(X, -15)]})),
   (0.175, P(0.03)),
   (0.35, P(0.0, hips=[(Y, -5)], **{'leg.R': [(X, 24)], 'leg.L': [(X, -24)], 'arm.L': [(X, 15)]})),
   (0.525, P(0.03)),
   (0.7,  P(0.0, hips=[(Y, 5)], **{'leg.R': [(X, -24)], 'leg.L': [(X, 24)], 'arm.L': [(X, -15)]})),
 ]),
 'attack': (0.5, [
   (0.0,  P()),
   (0.12, P(0.02, chest=[(X, -6), (Y, -14)], **{'arm.R': [(X, -55), (Z, -18)], 'hand.R': [(X, -10)]})),
   (0.22, P(-0.02, chest=[(X, 10), (Y, 16)], **{'arm.R': [(X, -25), (Y, 30)], 'hand.R': [(X, 55)], 'leg.R': [(X, -10)]})),
   (0.32, P(-0.01, chest=[(X, 6), (Y, 10)], **{'arm.R': [(X, -18), (Y, 22)], 'hand.R': [(X, 40)]})),
   (0.5,  P()),
 ]),
 'super': (0.9, [
   (0.0,  P()),
   (0.18, P(-0.04, chest=[(X, 10)], head=[(X, 8)], **{'arm.R': [(X, 15)], 'arm.L': [(Z, -12)], 'leg.R': [(Z, -8)], 'leg.L': [(Z, 8)]})),
   (0.35, P(0.05, chest=[(X, -10)], head=[(X, -16)], **{'arm.R': [(Z, -62), (X, -18)], 'hand.R': [(Z, 40)], 'arm.L': [(Y, -20), (Z, 18)]})),
   (0.65, P(0.04, chest=[(X, -8)], head=[(X, -10)], **{'arm.R': [(Z, -58), (X, -15)], 'hand.R': [(Z, 38)], 'arm.L': [(Z, 14)]})),
   (0.9,  P()),
 ]),
 'cheer': (0.9, [
   (0.0,  P()),
   (0.2,  P(0.1, head=[(X, -8)], **{'arm.R': [(Z, -20), (X, -15)], 'arm.L': [(Y, -30)], 'leg.R': [(X, -15)], 'leg.L': [(X, 8)]})),
   (0.45, P(0.0, **{'arm.R': [(Z, -10), (X, 10)], 'arm.L': [(Y, -15)]})),
   (0.65, P(0.08, head=[(X, -6)], **{'arm.R': [(Z, -20), (X, -15)], 'arm.L': [(Y, -30)]})),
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
