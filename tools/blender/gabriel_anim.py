# Animaciones de Gabriel (gabriel_rig.py). Los brazos se describen por hacia dónde apuntan (az: 0 = delante, 90 = a su lado; el: altura; dob: cuánto se dobla hacia dentro) y la flecha va pegada a la mano.
# Ejes glTF: X = izquierda del personaje, Y = arriba, Z = delante.
import math, os, sys, numpy as np; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import gabriel_rig as G
X, Y, Z = (1, 0, 0), (0, 1, 0), (0, 0, 1)
def rot(ax, d):
    a = np.array(ax, float); a /= np.linalg.norm(a) + 1e-12; c, s = math.cos(math.radians(d)), math.sin(math.radians(d)); K = np.array([[0, -a[2], a[1]], [a[2], 0, -a[0]], [-a[1], a[0], 0]]); return np.eye(3) + s * K + (1 - c) * K @ K
def eje(R):
    c = max(-1, min(1, (np.trace(R) - 1) / 2)); d = math.degrees(math.acos(c)); v = np.array([R[2, 1] - R[1, 2], R[0, 2] - R[2, 0], R[1, 0] - R[0, 1]]); n = np.linalg.norm(v); return [(tuple(v / n), d)] if n > 1e-6 else []
def lleva(a, b): a, b = a / np.linalg.norm(a), b / np.linalg.norm(b); v = np.cross(a, b); n = np.linalg.norm(v); return rot(v, math.degrees(math.atan2(n, a @ b))) if n > 1e-9 else np.eye(3)
def E3(v): return rot(Y, v[1]) @ rot(X, v[0]) @ rot(Z, v[2])   # (cabeceo, giro, ladeo)
D0 = np.array(G.MAN) - G.HOM; REP = (90 - math.degrees(math.atan2(D0[2], D0[0])), math.degrees(math.asin(D0[1] / np.linalg.norm(D0))), 0)   # brazo en reposo
Q0 = dict(loc=(0, 0, 0), hips=(0, 0, 0), chest=(0, 0, 0), head=(0, 0, 0), L=REP, R=REP, pl=(0, 0), pr=(0, 0), fuera=0., mano=0., gir=0.)
def dirb(a, k): az, el = math.radians(a[0]), math.radians(a[1]); return np.array([k * math.sin(az) * math.cos(el), math.sin(el), math.cos(az) * math.cos(el)])
def arma(q):   # parámetros -> pose de cada hueso
    d = {'loc': tuple(q['loc'])}; Rh = E3(q['hips']); Rc = Rh @ E3(q['chest']); pr = lambda b: np.array(G.BONES[b][0])
    Th = np.array(q['loc'], float) + pr('hips'); Tc = Th + Rh @ (pr('chest') - pr('hips')); hd = Rc @ E3(q['head']); Thd = Tc + Rc @ (pr('head') - pr('chest'))
    d['hips'], d['chest'], d['head'] = eje(Rh), eje(E3(q['chest'])), eje(E3(q['head'])); mano = {}
    for b, k in (('L', 1), ('R', -1)):
        a = q[b]; m = np.array([k, 1, 1]); A = lleva(D0 * m, dirb(a, k)); H = rot((0, k, 0), -a[2]); d['arm.' + b] = eje(A); d['hand.' + b] = eje(np.linalg.inv(A) @ H @ A) if a[2] else []
        S = Tc + Rc @ (pr('arm.' + b) - pr('chest')); C = S + Rc @ A @ (pr('hand.' + b) - pr('arm.' + b)); mano[b] = (C + Rc @ H @ A @ ((np.array(G.MAN) - G.COD) * m), Rc @ H @ A)
        p = q['p' + b.lower()]; d['leg.' + b] = eje(np.linalg.inv(Rh) @ rot(X, -p[0]) @ rot(Z, p[1] * k))
    # flecha: clavada en la cabeza (fuera < 0: escondida dentro) o en la mano izquierda, apuntando hacia delante
    F = np.array(G.FLE); EJ = np.array(G.EJE); P1 = Thd + hd @ (F - EJ * q['fuera'] - pr('head')); R1 = hd
    if q['mano']:
        W = lleva(EJ, np.array([0, .04, 1.])); P2 = mano['L'][0] + np.array([0, .05, 0]) - W @ (EJ * .10); w = q['mano']; P1 = P1 * (1 - w) + P2 * w; R1 = rot(*[(v, a * w) for v, a in eje(W @ np.linalg.inv(hd))][0]) @ hd if eje(W @ np.linalg.inv(hd)) else hd
    d['flecha'] = eje(R1); d['loc:flecha'] = tuple(P1 - F - np.array(q['loc'], float)); return d
def clip(K, fino=False):   # claves [(t, {cambios})]; las que no se dicen vuelven al reposo. fino: una clave por fotograma (para que la flecha no se separe de la mano)
    K = [(t, {**Q0, **c}) for t, c in K]
    if not fino: return [(t, arma(q)) for t, q in K]
    r = []
    for i in range(round(K[-1][0] * 30) + 1):
        t = i / 30; j = max(k for k in range(len(K)) if K[k][0] <= t + 1e-6); j = min(j, len(K) - 2); u = min(1, (t - K[j][0]) / (K[j + 1][0] - K[j][0])); u = u * u * (3 - 2 * u); a, b = K[j][1], K[j + 1][1]
        r.append((t, arma({n: (np.array(a[n], float) * (1 - u) + np.array(b[n], float) * u if n != 'fuera' or b.get('salto') is None else np.array(b[n] if u > 0 else a[n])) for n in Q0})))
    return r
def dos(*a): return dict(L=a, R=a)
az0, el0, _ = REP
CLIPS = {
 # respira como un peluche: se hincha, ladea la cabeza y balancea los brazos
 'idle': clip([(0, {}), (.6, dict(loc=(0, .004, 0), chest=(-3, 0, 0), head=(2, 0, 5), **dos(az0, el0 + 9, 0))), (1.2, dict(chest=(1, 0, 0), head=(3, 0, 6))), (1.6, dict(head=(1, 0, -2), chest=(0, 0, 0), **dos(az0, el0 + 3, 0))), (2.1, dict(loc=(0, .004, 0), chest=(-3, 0, 0), head=(0, -8, -6), **dos(az0, el0 + 9, 0))), (2.6, {})]),
 # anda como un osito: se balancea de lado a lado con las patas tiesas y los brazos un poco abiertos
 'walk': clip([(0, dict(hips=(3, -7, 0), chest=(0, 10, 0), head=(0, -4, 0), pl=(26, 0), pr=(-24, 0), L=(120, el0 + 14, 0), R=(40, el0 + 16, 0))),
   (.17, dict(loc=(-.012, .016, 0), hips=(3, 0, 6), head=(0, 0, -5), pl=(4, 0), pr=(6, 0), **dos(80, el0 + 18, 0))),
   (.34, dict(hips=(3, 7, 0), chest=(0, -10, 0), head=(0, 4, 0), pl=(-24, 0), pr=(26, 0), R=(120, el0 + 14, 0), L=(40, el0 + 16, 0))),
   (.51, dict(loc=(.012, .016, 0), hips=(3, 0, -6), head=(0, 0, 5), pl=(6, 0), pr=(4, 0), **dos(80, el0 + 18, 0))),
   (.68, dict(hips=(3, -7, 0), chest=(0, 10, 0), head=(0, -4, 0), pl=(26, 0), pr=(-24, 0), L=(120, el0 + 14, 0), R=(40, el0 + 16, 0)))]),
 # «Abrazo de oso»: abre los brazos a los lados (0,18 s), barre las esquinas de delante (0,32 s) y cierra el abrazo al frente (0,46 s)
 'attack': clip([(0, {}), (.09, dict(loc=(0, -.006, -.01), chest=(4, 0, 0), head=(6, 0, 0), **dos(75, el0 + 8, 12))),
   (.18, dict(loc=(0, .012, -.02), hips=(-5, 0, 0), chest=(-10, 0, 0), head=(-8, 0, 0), pl=(-6, 4), pr=(-6, 4), **dos(97, 6, -8))),
   (.32, dict(loc=(0, .008, .02), hips=(3, 0, 0), chest=(0, 0, 0), head=(-2, 0, 0), pl=(8, 3), pr=(-8, 3), **dos(48, 4, 4))),
   (.46, dict(loc=(0, -.004, .06), hips=(8, 0, 0), chest=(10, 0, 0), head=(5, 0, 6), pl=(16, 0), pr=(-14, 0), **dos(-26, -2, 34))),
   (.60, dict(loc=(0, .002, .05), hips=(6, 0, 0), chest=(7, 0, 0), head=(7, 0, 8), pl=(14, 0), pr=(-12, 0), **dos(-32, -7, 42))),
   (.82, {})]),
 # «Flechazo»: se agarra la flecha, tira de ella hasta sacarla con el corazón en la punta, coge impulso y la lanza (sale a 0,80 s); luego le vuelve a brotar
 'super': clip([(0, {}), (.16, dict(chest=(0, -4, 0), head=(4, 6, 10), L=(92, 66, -20))), (.26, dict(hips=(0, 0, 3), head=(4, 6, 14), L=(94, 68, -20), R=(70, el0 + 20, 0))),
   (.44, dict(hips=(0, 0, -4), chest=(-3, 0, -5), head=(-4, 0, -12), L=(96, 46, 0), R=(70, el0 + 26, 0), fuera=.19)),
   (.62, dict(loc=(0, .01, -.03), hips=(-5, 18, 0), chest=(-8, 20, 0), head=(2, -34, 0), pl=(-16, 0), pr=(18, 0), L=(120, 34, 0), R=(20, 8, 0), fuera=.19, mano=1.)),
   (.72, dict(loc=(0, .014, -.035), hips=(-6, 22, 0), chest=(-9, 22, 0), head=(2, -40, 0), pl=(-18, 0), pr=(20, 0), L=(124, 38, 0), R=(16, 10, 0), fuera=.19, mano=1.)),
   (.80, dict(loc=(0, .0, .04), hips=(6, -12, 0), chest=(8, -14, 0), head=(-4, 24, 0), pl=(18, 0), pr=(-16, 0), L=(6, 8, 0), R=(110, -10, 0), fuera=.19, mano=1.)),
   (.8334, dict(loc=(0, -.002, .05), hips=(8, -15, 0), chest=(9, -16, 0), head=(-4, 28, 0), pl=(20, 0), pr=(-17, 0), L=(-4, -6, 0), R=(115, -14, 0), fuera=-.155, salto=1)),
   (1.0, dict(loc=(0, -.002, .05), hips=(8, -15, 0), chest=(8, -14, 0), head=(-2, 26, 0), pl=(20, 0), pr=(-17, 0), L=(-8, -16, 0), R=(112, -16, 0), fuera=-.155)),
   (1.2, dict(loc=(0, .006, 0), head=(0, 0, -7), fuera=-.155)), (1.3, dict(head=(0, 0, 8), fuera=.03)), (1.42, {})], True),
 'cheer': clip([(0, {}), (.14, dict(loc=(0, -.008, 0), chest=(6, 0, 0), head=(6, 0, 0), **dos(75, el0 + 14, 0))), (.32, dict(loc=(0, .1, 0), hips=(-4, 0, 0), chest=(-5, 0, 0), head=(-8, 0, 8), pl=(8, 10), pr=(-8, 10), **dos(88, 52, 0))),
   (.5, dict(chest=(6, 0, 0), head=(5, 0, 0), **dos(82, 16, 0))), (.68, dict(loc=(0, .1, 0), hips=(-4, 0, 0), chest=(-5, 0, 0), head=(-8, 0, -8), pl=(-8, 10), pr=(8, 10), **dos(88, 52, 0))), (.86, dict(chest=(5, 0, 0), head=(4, 0, 0), **dos(75, el0 + 14, 0))), (1.05, {})]),
}
INTERP = {'super': 'LINEAR'}
