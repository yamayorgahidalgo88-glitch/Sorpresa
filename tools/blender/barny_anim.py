# Animaciones de Barny (esqueleto de barny_rig.py). Ejes glTF: X = izquierda del personaje, Y = arriba, Z = delante.
# El modelo está en pose T: BASE baja los brazos; cada pose suma sus giros a BASE. 'loc' lleva el desplazamiento OX que centra
# el cuerpo (la mascota ensancha la caja). Encima, procedural: la mascota aletea sin parar y flota arriba y abajo.
#   attack: ondas con las orejas (salen a ~0,2 s): se encoge, levanta la cabeza y abre las orejas del casco.
#   super:  llama a los murciélagos al empezar la ronda (brazos arriba).
import math
X, Y, Z = (1, 0, 0), (0, 1, 0), (0, 0, 1)
OX = 0.135
BASE = {'arm.R': [(Z, 72)], 'arm.L': [(Z, -72)], 'hand.R': [(Z, 8)], 'hand.L': [(Z, -8)]}
def P(dy=0.0, dz=0.0, **b):
    d = {k: list(v) for k, v in BASE.items()}
    for k, v in b.items(): d[k] = d.get(k, []) + list(v)
    d['loc'] = (OX, dy, dz); return d
CLIPS0 = {
 'idle': (1.2, 0.3, [
   (0.0, P(0.0, chest=[(X, 2)], **{'ear.R': [(Z, 4)], 'ear.L': [(Z, -4)]})),
   (0.6, P(-0.008, chest=[(X, 4)], head=[(Z, 3)], **{'ear.R': [(Z, -3)], 'ear.L': [(Z, 6)], 'arm.R': [(Z, -4)], 'arm.L': [(Z, 4)]})),
   (1.2, P(0.0, chest=[(X, 2)], **{'ear.R': [(Z, 4)], 'ear.L': [(Z, -4)]})),
 ]),
 'walk': (0.6, 0.2, [
   (0.0,  P(0.0, hips=[(Y, 5)], **{'leg.R': [(X, -28)], 'leg.L': [(X, 28)], 'arm.L': [(X, -16)], 'arm.R': [(X, 16)]})),
   (0.15, P(0.03)),
   (0.3,  P(0.0, hips=[(Y, -5)], **{'leg.R': [(X, 28)], 'leg.L': [(X, -28)], 'arm.L': [(X, 16)], 'arm.R': [(X, -16)]})),
   (0.45, P(0.03)),
   (0.6,  P(0.0, hips=[(Y, 5)], **{'leg.R': [(X, -28)], 'leg.L': [(X, 28)], 'arm.L': [(X, -16)], 'arm.R': [(X, 16)]})),
 ]),
 'attack': (0.5, 0.15, [
   (0.0,  P()),
   (0.1,  P(-0.03, head=[(X, 12)], chest=[(X, 8)], **{'ear.R': [(X, -25), (Z, -10)], 'ear.L': [(X, -25), (Z, 10)], 'arm.R': [(Z, -10), (X, -20)], 'arm.L': [(Z, 10), (X, -20)],
                                                     'leg.R': [(X, -10)], 'leg.L': [(X, -10)]})),
   (0.2,  P(0.03, head=[(X, -14)], chest=[(X, -6)], **{'ear.R': [(X, 10), (Z, 32)], 'ear.L': [(X, 10), (Z, -32)], 'arm.R': [(Z, -38)], 'arm.L': [(Z, 38)],
                                                     'hand.R': [(Z, -20)], 'hand.L': [(Z, 20)]})),
   (0.3,  P(0.015, head=[(X, -8)], **{'ear.R': [(Z, 22)], 'ear.L': [(Z, -22)], 'arm.R': [(Z, -25)], 'arm.L': [(Z, 25)]})),
   (0.5,  P()),
 ]),
 'super': (0.8, 0.12, [
   (0.0,  P()),
   (0.15, P(-0.04, chest=[(X, 8)], **{'arm.R': [(Z, 15)], 'arm.L': [(Z, -15)], 'leg.R': [(X, -12)], 'leg.L': [(X, -12)]})),
   (0.35, P(0.08, head=[(X, -15)], **{'arm.R': [(Z, -120)], 'arm.L': [(Z, 120)], 'hand.R': [(Z, -20)], 'hand.L': [(Z, 20)], 'ear.R': [(Z, 30)], 'ear.L': [(Z, -30)]})),
   (0.55, P(0.04, head=[(X, -10)], **{'arm.R': [(Z, -110)], 'arm.L': [(Z, 110)], 'ear.R': [(Z, 20)], 'ear.L': [(Z, -20)]})),
   (0.8,  P()),
 ]),
 'cheer': (0.9, 0.12, [
   (0.0,  P()),
   (0.2,  P(0.14, head=[(X, -10)], **{'arm.R': [(Z, -130)], 'hand.R': [(Z, -20)], 'arm.L': [(Z, 20)], 'ear.R': [(Z, 25)], 'ear.L': [(Z, -25)],
                                     'leg.R': [(X, -20)], 'leg.L': [(X, 10)]})),
   (0.45, P(0.0, **{'arm.R': [(Z, -120)], 'arm.L': [(Z, 10)]})),
   (0.65, P(0.1, head=[(X, -8)], **{'arm.R': [(Z, -130)], 'ear.R': [(Z, 20)], 'ear.L': [(Z, -20)]})),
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
                    a, c = p0.get('loc', (OX, 0, 0)), p1.get('loc', (OX, 0, 0)); out['loc'] = tuple(a[i] + (c[i] - a[i]) * k for i in range(3)); continue
                a, c = _vec(p0, b), _vec(p1, b); v = [a[i] + (c[i] - a[i]) * k for i in range(3)]
                out[b] = [(X, v[0]), (Y, v[1]), (Z, v[2])]
            return out
    return keys[-1][1]
def _add(pose, b, rx, ry, rz):
    v = _vec(pose, b); pose[b] = [(X, v[0] + rx), (Y, v[1] + ry), (Z, v[2] + rz)]
def make(T, Pf, base, step=0.0334):
    n = max(1, round(T / Pf)); Pf = T / n                         # aleteo entero dentro del clip (para que el bucle encaje)
    times = sorted(set([round(i * step, 4) for i in range(int(round(T / step)) + 1)] + [round(t, 4) for t, _ in base]))
    keys = []
    for t in times:
        pose = dict(_at(base, t)); w = 2 * math.pi * t
        f = math.sin(w / Pf)
        _add(pose, 'petwing.R', 0, 10 * f, 38 * f); _add(pose, 'petwing.L', 0, -10 * f, -38 * f)   # aleteo
        _add(pose, 'pet', 0, 0, 3.5 * math.sin(w / T))                                              # flota
        _add(pose, 'petbody', 6 * math.sin(w / T + 1), 0, 0)
        keys.append((t, pose))
    return keys
CLIPS = {n: make(T, Pf, b) for n, (T, Pf, b) in CLIPS0.items()}
INTERP = {}
