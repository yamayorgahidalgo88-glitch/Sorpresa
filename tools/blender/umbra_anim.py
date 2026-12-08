# Animaciones de Umbra. FLOTA siempre (sombra). Ejes glTF: X = izquierda del personaje, Y = arriba, Z = delante.
# BASE[clip] = (duración, periodo de la onda de la cola, periodo de las virutas, poses base). Poses base a mano + movimiento procedural: la cola (tail1-3) ondea como una cola fantasma (onda que viaja hacia la punta)
# y las virutas (shard0-9) se balancean y orbitan alrededor del pecho, cada una con su fase.
import math
X, Y, Z = (1, 0, 0), (0, 1, 0), (0, 0, 1)
NSH = 10
BASE = {
 'idle': (1.6, 1.6, 1.6, [
   (0.0, {'loc': (0, 0.06, 0), 'head': [(Z, -2)], 'arm.R': [(Z, -4)], 'arm.L': [(Z, 4)]}),
   (0.8, {'loc': (0, 0.10, 0), 'head': [(Z, 2)], 'arm.R': [(Z, 4)], 'arm.L': [(Z, -4)]}),
   (1.6, {'loc': (0, 0.06, 0), 'head': [(Z, -2)], 'arm.R': [(Z, -4)], 'arm.L': [(Z, 4)]}),
 ]),
 # se desliza inclinado hacia delante; la cola se estira hacia atrás y ondea más rápido
 'walk': (1.2, 0.6, 1.2, [
   (0.0, {'loc': (0, 0.07, 0), 'chest': [(X, 10)], 'tail1': [(X, -22)], 'arm.R': [(X, 20)], 'arm.L': [(X, 20)]}),
   (0.3, {'loc': (0, 0.09, 0), 'chest': [(X, 10)], 'tail1': [(X, -22)], 'arm.R': [(X, 26)], 'arm.L': [(X, 26)]}),
   (0.6, {'loc': (0, 0.07, 0), 'chest': [(X, 10)], 'tail1': [(X, -22)], 'arm.R': [(X, 20)], 'arm.L': [(X, 20)]}),
   (0.9, {'loc': (0, 0.09, 0), 'chest': [(X, 10)], 'tail1': [(X, -22)], 'arm.R': [(X, 26)], 'arm.L': [(X, 26)]}),
   (1.2, {'loc': (0, 0.07, 0), 'chest': [(X, 10)], 'tail1': [(X, -22)], 'arm.R': [(X, 20)], 'arm.L': [(X, 20)]}),
 ]),
 'attack': (0.45, 1.6, 1.6, [
   (0.0,  {'loc': (0, 0.07, 0)}),
   (0.12, {'loc': (0, 0.10, -0.02), 'arm.R': [(X, -40), (Z, -30)], 'hand.R': [(X, -50)], 'chest': [(Y, 12)], 'tail1': [(X, 14)]}),
   (0.24, {'loc': (0, 0.07, 0.05), 'arm.R': [(X, -70), (Z, 25)], 'hand.R': [(X, -20)], 'chest': [(Y, -18), (X, 10)], 'tail1': [(X, -16)]}),
   (0.45, {'loc': (0, 0.07, 0)}),
 ]),
 'super': (0.8, 1.6, 1.6, [
   (0.0, {'loc': (0, 0.07, 0)}),
   (0.2, {'loc': (0, 0.03, 0), 'arm.R': [(Z, 30)], 'arm.L': [(Z, -30)], 'head': [(X, 10)]}),
   (0.45, {'loc': (0, 0.14, 0), 'arm.R': [(Z, -45)], 'arm.L': [(Z, 45)], 'head': [(X, -10)]}),
   (0.8, {'loc': (0, 0.07, 0)}),
 ]),
 'cheer': (0.9, 1.6, 1.6, [
   (0.0,  {'loc': (0, 0.07, 0)}),
   (0.25, {'loc': (0, 0.16, 0), 'arm.R': [(Z, -70)], 'arm.L': [(Z, 70)], 'root': [(Y, 120)]}),
   (0.5,  {'loc': (0, 0.18, 0), 'arm.R': [(Z, -70)], 'arm.L': [(Z, 70)], 'root': [(Y, 240)]}),
   (0.75, {'loc': (0, 0.10, 0), 'arm.R': [(Z, -30)], 'arm.L': [(Z, 30)], 'root': [(Y, 360)]}),
   (0.9,  {'loc': (0, 0.07, 0), 'root': [(Y, 360)]}),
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
            k = (t - t0) / (t1 - t0) if t1 > t0 else 0; out = {}
            for b in set(p0) | set(p1):
                if b == 'loc':
                    a, c = p0.get('loc', (0, 0, 0)), p1.get('loc', (0, 0, 0)); out['loc'] = tuple(a[i] + (c[i] - a[i]) * k for i in range(3)); continue
                a, c = _vec(p0, b), _vec(p1, b); v = [a[i] + (c[i] - a[i]) * k for i in range(3)]
                out[b] = [(X, v[0]), (Y, v[1]), (Z, v[2])]
            return out
    return keys[-1][1]
def _add(pose, b, rx, ry, rz):
    cur = {a: d for a, d in pose.get(b, [])}
    v = _vec(pose, b); pose[b] = [(X, v[0] + rx), (Y, v[1] + ry), (Z, v[2] + rz)]
def make(base, Pt, Ps, T, step=0.1):
    times = sorted(set([round(i * step, 4) for i in range(int(round(T / step)) + 1)] + [round(t, 4) for t, _ in base]))
    keys = []
    for t in times:
        pose = dict(_at(base, t)); w = 2 * math.pi * t
        for i, (az, ax_) in enumerate([(12, 8), (20, 13), (28, 18)]):   # cola fantasma: la onda viaja de la base a la punta
            ph = w / Pt - i * 1.1
            _add(pose, 'tail%d' % (i + 1), ax_ * math.sin(ph + 1.5), 0, az * math.sin(ph))
        for k in range(NSH):                                              # virutas: cada una con su fase y su ritmo (1 o 2 vueltas)
            m = 1 + (k % 2); ph = w * m / Ps + k * 0.83
            _add(pose, 'shard%d' % k, 17 * math.sin(ph), 28 * math.sin(w / Ps + k * 0.5), 17 * math.sin(ph + 1 + k * 0.7))
        keys.append((t, pose))
    return keys
CLIPS = {n: make(v[3], v[1], v[2], v[0]) for n, v in BASE.items()}   # BASE[n] = (duración, periodo cola, periodo virutas, poses)
INTERP = {}
