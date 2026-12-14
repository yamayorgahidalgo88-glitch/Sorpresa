# Animaciones de Kogi (esqueleto de kogi_rig.py). Ejes glTF: X = izquierda del personaje, Y = arriba, Z = delante.
#   attack: apunta las dos pinzas hacia delante y dispara los 3 rayos azules (pinzas + monóculo) a ~0,2 s.
#   super: (casilla dorada) se lleva la mano al monóculo y abre las pinzas hacia arriba.
# Encima, procedural: los brazos mecánicos se balancean sin parar (desfasados).
import math
X, Y, Z = (1, 0, 0), (0, 1, 0), (0, 0, 1)
def P(dy=0.0, **b):
    d = {k: list(v) for k, v in b.items()}; d['loc'] = (0.0, dy, 0.0); return d
CLIPS0 = {
 'idle': (1.6, [
   (0.0, P(0.0, chest=[(X, 1)])),
   (0.8, P(-0.008, chest=[(X, 3)], head=[(Z, 2)], **{'arm.R': [(Z, -3)], 'arm.L': [(Z, 3)]})),
   (1.6, P(0.0, chest=[(X, 1)])),
 ]),
 'walk': (0.6, [
   (0.0,  P(0.0, hips=[(Y, 5)], **{'leg.R': [(X, -26)], 'leg.L': [(X, 26)], 'arm.R': [(X, 18)], 'arm.L': [(X, -18)]})),
   (0.15, P(0.03)),
   (0.3,  P(0.0, hips=[(Y, -5)], **{'leg.R': [(X, 26)], 'leg.L': [(X, -26)], 'arm.R': [(X, -18)], 'arm.L': [(X, 18)]})),
   (0.45, P(0.03)),
   (0.6,  P(0.0, hips=[(Y, 5)], **{'leg.R': [(X, -26)], 'leg.L': [(X, 26)], 'arm.R': [(X, 18)], 'arm.L': [(X, -18)]})),
 ]),
 'attack': (0.55, [
   (0.0,  P()),
   (0.12, P(-0.012, chest=[(X, -5)], head=[(X, -4)], **{'mech.R': [(X, -12)], 'mech.L': [(X, -12)], 'claw.R': [(X, -10)], 'claw.L': [(X, -10)]})),
   (0.22, P(0.005, chest=[(X, 7)], head=[(X, 6)], **{'mech.R': [(X, 45), (Z, 10)], 'mech.L': [(X, 45), (Z, -10)], 'claw.R': [(X, 35)], 'claw.L': [(X, 35)], 'leg.R': [(X, -6)]})),
   (0.36, P(0.0, chest=[(X, 4)], **{'mech.R': [(X, 35), (Z, 6)], 'mech.L': [(X, 35), (Z, -6)], 'claw.R': [(X, 25)], 'claw.L': [(X, 25)]})),
   (0.55, P()),
 ]),
 'super': (0.9, [
   (0.0,  P()),
   (0.2,  P(-0.02, chest=[(X, 6)], **{'arm.L': [(Z, 70), (X, 30)], 'hand.L': [(Z, 40)], 'mech.R': [(Z, -15)], 'mech.L': [(Z, 15)]})),
   (0.45, P(0.05, head=[(X, -8)], **{'arm.L': [(Z, 75), (X, 30)], 'hand.L': [(Z, 45)], 'mech.R': [(Z, -30), (X, 10)], 'mech.L': [(Z, 30), (X, 10)], 'claw.R': [(Z, -20)], 'claw.L': [(Z, 20)]})),
   (0.65, P(0.02, **{'arm.L': [(Z, 70), (X, 30)], 'hand.L': [(Z, 40)], 'mech.R': [(Z, -20)], 'mech.L': [(Z, 20)]})),
   (0.9,  P()),
 ]),
 'cheer': (0.9, [
   (0.0,  P()),
   (0.2,  P(0.12, head=[(X, -10)], **{'arm.R': [(Z, -60)], 'arm.L': [(Z, 60)], 'mech.R': [(Z, -25)], 'mech.L': [(Z, 25)], 'leg.R': [(X, -18)], 'leg.L': [(X, 10)]})),
   (0.45, P(0.0, **{'arm.R': [(Z, -50)], 'arm.L': [(Z, 50)], 'mech.R': [(Z, -15)], 'mech.L': [(Z, 15)]})),
   (0.65, P(0.09, head=[(X, -8)], **{'arm.R': [(Z, -60)], 'arm.L': [(Z, 60)], 'mech.R': [(Z, -25)], 'mech.L': [(Z, 25)]})),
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
        _add(pose, 'mech.R', 4 * math.sin(w), 0, -4 * math.sin(w + 1))     # los brazos mecánicos se balancean
        _add(pose, 'mech.L', 4 * math.sin(w + 2), 0, 4 * math.sin(w + 3))
        _add(pose, 'claw.R', 6 * math.sin(w + 1.5), 0, 0); _add(pose, 'claw.L', 6 * math.sin(w + 3.5), 0, 0)
        keys.append((t, pose))
    return keys
CLIPS = {n: make(T, b) for n, (T, b) in CLIPS0.items()}
INTERP = {}
