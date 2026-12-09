# Animaciones de Umbra v2 (esqueleto de umbra_rig.py: brazo/antebrazo/mano + 5 garras de 2 huesos por mano). FLOTA siempre.
# Ejes glTF del mundo: X = izquierda del personaje, Y = arriba, Z = delante. Las poses se escriben para el lado L (+x)
# y se reflejan al R con mir() (giros en Y y Z cambian de signo).
# BASE[clip] = (duración, periodo de la cola, periodo de las virutas, poses). Encima va el movimiento procedural:
# la cola ondea (onda que viaja a la punta) y las virutas orbitan el pecho con su fase.
#   attack: zarpazo con la mano derecha (impacto ~0.19 s): carga atrás con las garras abiertas, barre en diagonal y las cierra.
#   cast:   lanzar la bola de sombra (sale a ~0.17 s): junta las manos delante cargando y empuja con las garras abiertas.
import math
X, Y, Z = (1, 0, 0), (0, 1, 0), (0, 0, 1)
NSH = 10
CL = 'ABCDE'
def claws(curl1=0, curl2=0, spread=0, sd='L'):
    """garras: curl > 0 cierra (las puntas van hacia delante), < 0 las estira hacia atrás; spread abre el abanico."""
    p = {}
    fan = {'A': -1, 'B': -.35, 'C': .35, 'D': 1, 'E': .6}
    for c in CL:
        p['claw%s1' % c] = [(X, -curl1), (Z, spread * fan[c])]
        p['claw%s2' % c] = [(X, -curl2)]
    return {'%s.%s' % (k, sd): v for k, v in p.items()}
def mir(d):
    return [(ax, -deg if ax in (Y, Z) else deg) for ax, deg in d]
def side(L=None, R=None, **extra):
    """L / R: dict hueso -> giros, escritos como si fuera el lado izquierdo; R se refleja."""
    out = dict(extra)
    for k, v in (L or {}).items(): out[k if '.' in k else k + '.L'] = v
    for k, v in (R or {}).items():
        nk = (k.split('.')[0] if '.' in k else k) + '.R'; out[nk] = mir(v)
    return out
def P(loc=(0, 0.07, 0), L=None, R=None, cl=None, cr=None, **b):
    d = side(L, R, **b); d['loc'] = loc
    if cl: d.update(claws(*cl, sd='L'))
    if cr: d.update({k[:-2] + '.R': mir(v) for k, v in claws(*cr, sd='L').items()})
    return d
REST = dict(cl=(4, 6, 0), cr=(4, 6, 0))
BASE = {
 'idle': (1.6, 1.6, 1.6, [
   (0.0, P((0, .06, 0), L={'arm': [(Z, 4)], 'fore': [(Z, -3)]}, R={'arm': [(Z, 4)], 'fore': [(Z, -3)]}, cl=(2, 4, 0), cr=(8, 12, 4), head=[(Z, -2)])),
   (0.8, P((0, .10, 0), L={'arm': [(Z, -4)], 'fore': [(Z, 4)]}, R={'arm': [(Z, -4)], 'fore': [(Z, 4)]}, cl=(8, 12, 4), cr=(2, 4, 0), head=[(Z, 2)])),
   (1.6, P((0, .06, 0), L={'arm': [(Z, 4)], 'fore': [(Z, -3)]}, R={'arm': [(Z, 4)], 'fore': [(Z, -3)]}, cl=(2, 4, 0), cr=(8, 12, 4), head=[(Z, -2)])),
 ]),
 # se desliza inclinado hacia delante; los brazos van detrás y las garras se arrastran estiradas
 'walk': (1.2, 0.6, 1.2, [
   (0.0, P((0, .07, 0), L={'arm': [(X, 18), (Y, 10)], 'fore': [(X, 10)]}, R={'arm': [(X, 18), (Y, 10)], 'fore': [(X, 10)]}, cl=(-12, -8, 0), cr=(-12, -8, 0), chest=[(X, 10)], tail1=[(X, -22)])),
   (0.3, P((0, .09, 0), L={'arm': [(X, 26), (Y, 14)], 'fore': [(X, 16)]}, R={'arm': [(X, 24), (Y, 12)], 'fore': [(X, 14)]}, cl=(-18, -12, 4), cr=(-16, -10, 4), chest=[(X, 10)], tail1=[(X, -22)])),
   (0.6, P((0, .07, 0), L={'arm': [(X, 18), (Y, 10)], 'fore': [(X, 10)]}, R={'arm': [(X, 18), (Y, 10)], 'fore': [(X, 10)]}, cl=(-12, -8, 0), cr=(-12, -8, 0), chest=[(X, 10)], tail1=[(X, -22)])),
   (0.9, P((0, .09, 0), L={'arm': [(X, 24), (Y, 12)], 'fore': [(X, 14)]}, R={'arm': [(X, 26), (Y, 14)], 'fore': [(X, 16)]}, cl=(-16, -10, 4), cr=(-18, -12, 4), chest=[(X, 10)], tail1=[(X, -22)])),
   (1.2, P((0, .07, 0), L={'arm': [(X, 18), (Y, 10)], 'fore': [(X, 10)]}, R={'arm': [(X, 18), (Y, 10)], 'fore': [(X, 10)]}, cl=(-12, -8, 0), cr=(-12, -8, 0), chest=[(X, 10)], tail1=[(X, -22)])),
 ]),
 # zarpazo con la derecha: carga (brazo arriba y atrás, garras abiertas), barrido en diagonal hacia delante, cierre y vuelta
 'attack': (0.5, 1.6, 1.6, [
   (0.00, P(**REST)),
   (0.11, P((0, .11, -.03), R={'arm': [(Z, 55), (Y, 35)], 'fore': [(Z, 20), (Y, 15)], 'hand': [(X, 25)]}, L={'arm': [(Y, -15), (Z, -6)]},
            cr=(-25, -15, 18), cl=(10, 14, 0), chest=[(Y, -16), (X, -6)], head=[(Y, -6)], tail1=[(X, 12)])),
   (0.17, P((0, .08, .05), R={'arm': [(Z, 10), (Y, -45)], 'fore': [(Z, -10), (Y, -25)], 'hand': [(X, -10)]}, L={'arm': [(Y, 10)]},
            cr=(-8, -4, 22), cl=(10, 14, 0), chest=[(Y, 18), (X, 10)], head=[(Y, 6)], tail1=[(X, -14)])),
   (0.24, P((0, .07, .06), R={'arm': [(Z, -22), (Y, -70)], 'fore': [(Z, -20), (Y, -30)], 'hand': [(X, -25)]}, L={'arm': [(Y, 14)]},
            cr=(38, 45, -6), cl=(10, 14, 0), chest=[(Y, 24), (X, 12)], head=[(Y, 8)], tail1=[(X, -18)])),
   (0.34, P((0, .07, .03), R={'arm': [(Z, -12), (Y, -50)], 'fore': [(Z, -10), (Y, -18)], 'hand': [(X, -12)]},
            cr=(25, 30, 0), cl=(6, 8, 0), chest=[(Y, 12), (X, 6)], tail1=[(X, -8)])),
   (0.50, P(**REST)),
 ]),
 # lanzar la bola: junta las manos delante del pecho (cargando), empuja hacia delante con las garras abiertas y retrocede
 'cast': (0.55, 1.6, 1.6, [
   (0.00, P(**REST)),
   (0.10, P((0, .12, -.04), L={'arm': [(Y, -45), (Z, 8)], 'fore': [(Y, -35), (Z, 10)], 'hand': [(X, -15)]}, R={'arm': [(Y, -45), (Z, 8)], 'fore': [(Y, -35), (Z, 10)], 'hand': [(X, -15)]},
            cl=(30, 35, -8), cr=(30, 35, -8), chest=[(X, -10)], head=[(X, -6)], tail1=[(X, 14)])),
   (0.17, P((0, .09, .06), L={'arm': [(Y, -62), (Z, 28)], 'fore': [(Y, -12), (Z, 6)], 'hand': [(X, 20)]}, R={'arm': [(Y, -62), (Z, 28)], 'fore': [(Y, -12), (Z, 6)], 'hand': [(X, 20)]},
            cl=(-20, -10, 24), cr=(-20, -10, 24), chest=[(X, 14)], head=[(X, 8)], tail1=[(X, -20)])),
   (0.27, P((0, .08, .04), L={'arm': [(Y, -55), (Z, 24)], 'fore': [(Y, -10)], 'hand': [(X, 14)]}, R={'arm': [(Y, -55), (Z, 24)], 'fore': [(Y, -10)], 'hand': [(X, 14)]},
            cl=(-14, -6, 18), cr=(-14, -6, 18), chest=[(X, 10)], tail1=[(X, -12)])),
   (0.55, P(**REST)),
 ]),
 'super': (0.8, 1.6, 1.6, [
   (0.0, P(**REST)),
   (0.2, P((0, .03, 0), L={'arm': [(Z, -30)], 'fore': [(Z, -20)]}, R={'arm': [(Z, -30)], 'fore': [(Z, -20)]}, cl=(35, 40, -6), cr=(35, 40, -6), head=[(X, 10)])),
   (0.45, P((0, .14, 0), L={'arm': [(Z, 45)], 'fore': [(Z, 15)]}, R={'arm': [(Z, 45)], 'fore': [(Z, 15)]}, cl=(-25, -15, 25), cr=(-25, -15, 25), head=[(X, -10)])),
   (0.8, P(**REST)),
 ]),
 'cheer': (0.9, 1.6, 1.6, [
   (0.0,  P(**REST)),
   (0.25, P((0, .16, 0), L={'arm': [(Z, 70)], 'fore': [(Z, 15)]}, R={'arm': [(Z, 70)], 'fore': [(Z, 15)]}, cl=(-20, -10, 25), cr=(-20, -10, 25), root=[(Y, 120)])),
   (0.5,  P((0, .18, 0), L={'arm': [(Z, 70)], 'fore': [(Z, 15)]}, R={'arm': [(Z, 70)], 'fore': [(Z, 15)]}, cl=(30, 35, 0), cr=(30, 35, 0), root=[(Y, 240)])),
   (0.75, P((0, .10, 0), L={'arm': [(Z, 30)]}, R={'arm': [(Z, 30)]}, cl=(-10, -5, 15), cr=(-10, -5, 15), root=[(Y, 360)])),
   (0.9,  P(root=[(Y, 360)], **REST)),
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
            k = (t - t0) / (t1 - t0) if t1 > t0 else 0; k = k * k * (3 - 2 * k); out = {}   # suavizado entre poses
            for b in set(p0) | set(p1):
                if b == 'loc':
                    a, c = p0.get('loc', (0, 0, 0)), p1.get('loc', (0, 0, 0)); out['loc'] = tuple(a[i] + (c[i] - a[i]) * k for i in range(3)); continue
                a, c = _vec(p0, b), _vec(p1, b); v = [a[i] + (c[i] - a[i]) * k for i in range(3)]
                out[b] = [(X, v[0]), (Y, v[1]), (Z, v[2])]
            return out
    return keys[-1][1]
def _add(pose, b, rx, ry, rz):
    v = _vec(pose, b); pose[b] = [(X, v[0] + rx), (Y, v[1] + ry), (Z, v[2] + rz)]
def make(base, Pt, Ps, T, step=0.0334):
    times = sorted(set([round(i * step, 4) for i in range(int(round(T / step)) + 1)] + [round(t, 4) for t, _ in base]))
    keys = []
    for t in times:
        pose = dict(_at(base, t)); w = 2 * math.pi * t
        for i, (az, ax_) in enumerate([(12, 8), (20, 13), (28, 18)]):   # cola fantasma
            ph = w / Pt - i * 1.1
            _add(pose, 'tail%d' % (i + 1), ax_ * math.sin(ph + 1.5), 0, az * math.sin(ph))
        for k in range(NSH):                                              # virutas (40 % del movimiento original: más de espíritu)
            m = 1 + (k % 2); ph = w * m / Ps + k * 0.83
            _add(pose, 'shard%d' % k, 2.8 * math.sin(ph), 4.4 * math.sin(w / Ps + k * 0.5), 2.8 * math.sin(ph + 1 + k * 0.7))
        keys.append((t, pose))
    return keys
CLIPS = {n: make(v[3], v[1], v[2], v[0]) for n, v in BASE.items()}
INTERP = {}
