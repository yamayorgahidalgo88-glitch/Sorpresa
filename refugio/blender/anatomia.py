"""Motor de modelado orgánico: músculos como volúmenes que se funden, piel extraída de ellos, pelo y pintura por posición.
Ejes: x = lado, f = delante, u = arriba (metros reales)."""
import numpy as np
from scipy.ndimage import map_coordinates, gaussian_filter
from scipy.spatial import cKDTree
R = np.random.default_rng(11)
_n = gaussian_filter(R.standard_normal((96, 96, 96)), .75, mode='wrap'); NOISE = (_n / _n.std()).astype(np.float32)
def noise(p, s, off=0.):                       # ruido 3D continuo; s = tamaño del grano en metros
    return map_coordinates(NOISE, ((p / s + off) * 2.2).T, order=1, mode='grid-wrap')
def fbm(p, s, o=3): return sum(noise(p, s / 2 ** i, i * 7.3) * .5 ** i for i in range(o)) / 1.4
def cells(p, s, seed=0, jitter=1., lim=None):   # Voronoi: distancia al 1.º y 2.º vecino e índice
    lo, hi = p.min(0) - 2 * s, p.max(0) + 2 * s; n = np.maximum(1, np.ceil((hi - lo) / s)).astype(int); r = np.random.default_rng(seed)
    g = np.stack(np.meshgrid(*[np.arange(k) for k in n], indexing='ij'), -1).reshape(-1, 3); pts = lo + (g + .5 + (r.random(g.shape) - .5) * jitter) * s
    d, i = cKDTree(pts).query(p, k=2, workers=1); return d[:, 0] / s, d[:, 1] / s, i[:, 0], pts
def smooth(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def mix(a, b, t): t = np.asarray(t)[..., None]; return np.asarray(a) * (1 - t) + np.asarray(b) * t
def hexc(h): return np.array([int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)])

class Body:
    def __init__(s, name, h=.01): s.name, s.h, s.prims, s.bones, s.eyes = name, h, [], {}, []; s.cuts = []
    # ---- volúmenes ----
    def E(s, bone, c, r, pitch=0, k=.05, yaw=0, roll=0, cut=False, flow=None):
        """Elipsoide: r = (ancho x, largo, alto); pitch en grados sube la punta delantera."""
        a, y, z = np.radians([pitch, yaw, roll]); l = np.array([0, np.cos(a), np.sin(a)]); v = np.array([0, -np.sin(a), np.cos(a)]); x = np.array([1., 0, 0])
        if y: x, l = x * np.cos(y) - l * np.sin(y), l * np.cos(y) + x * np.sin(y)
        if z: x, v = x * np.cos(z) + v * np.sin(z), v * np.cos(z) - x * np.sin(z)
        return s._put(dict(t='E', bone=bone, c=np.array(c, float), r=np.array(r, float), M=np.stack([x, l, v]), k=k, cut=cut, flow=l if flow is None else np.array(flow, float)))
    def C(s, bone, a, b, ra, rb, k=.04, sx=1., cut=False):
        a, b = np.array(a, float), np.array(b, float); d = b - a; return s._put(dict(t='C', bone=bone, a=a, b=b, ra=ra, rb=rb, k=k, sx=sx, cut=cut, flow=d / (np.linalg.norm(d) + 1e-9)))
    def _put(s, p):
        side = abs((p['c'] if p['t'] == 'E' else (p['a'] + p['b']) / 2)[0]) > 1e-4
        if side:
            q = dict(p); F = np.array([-1, 1, 1.])
            if p['t'] == 'E': q['c'] = p['c'] * F; q['M'] = p['M'] * F
            else: q['a'], q['b'] = p['a'] * F, p['b'] * F
            q['flow'] = p['flow'] * F
            if p['bone'].endswith('.L'): q['bone'] = p['bone'][:-1] + 'R'
            s.prims.append(q)
        s.prims.append(p); return s
    def bone(s, n, a, b, parent=None):
        s.bones[n] = (np.array(a, float), np.array(b, float), parent)
        if n.endswith('.L'): F = np.array([-1, 1, 1.]); s.bones[n[:-1] + 'R'] = (np.array(a) * F, np.array(b) * F, parent[:-1] + 'R' if parent and parent.endswith('.L') else parent)
    @staticmethod
    def dist(p, q):
        if q['t'] == 'E':
            z = (p - q['c']) @ q['M'].T; a = z / q['r']; k0 = np.sqrt((a * a).sum(-1)); b = a / q['r']; k1 = np.sqrt((b * b).sum(-1)) + 1e-9; return k0 * (k0 - 1) / k1
        sx = q['sx']; S = np.array([1 / sx, 1, 1]); A, B, P = q['a'] * S, q['b'] * S, p * S; ba = B - A; t = np.clip(((P - A) @ ba) / (ba @ ba + 1e-12), 0, 1); return (np.linalg.norm(P - A - t[..., None] * ba, axis=-1) - (q['ra'] + (q['rb'] - q['ra']) * t)) * min(1, sx)
    def box(s, q):
        if q['t'] == 'E': e = np.abs(q['M'].T * q['r']).sum(1); return q['c'] - e, q['c'] + e
        r = max(q['ra'], q['rb']) * np.array([q['sx'], 1, 1]); return np.minimum(q['a'], q['b']) - r, np.maximum(q['a'], q['b']) + r
    def field(s):
        bs = [s.box(q) for q in s.prims if not q['cut']]; lo, hi = np.min([b[0] for b in bs], 0) - 6 * s.h, np.max([b[1] for b in bs], 0) + 6 * s.h; n = np.ceil((hi - lo) / s.h).astype(int) + 1
        D = np.full(n, .25, np.float32); ax = [lo[i] + np.arange(n[i]) * s.h for i in range(3)]
        for q in sorted(s.prims, key=lambda q: q['cut']):
            b0, b1 = s.box(q); m = q['k'] + 4 * s.h; i0 = np.clip(((b0 - m - lo) / s.h).astype(int), 0, n); i1 = np.clip(((b1 + m - lo) / s.h).astype(int) + 2, 0, n); sl = tuple(slice(a, b) for a, b in zip(i0, i1))
            P = np.stack(np.meshgrid(*[ax[i][sl[i]] for i in range(3)], indexing='ij'), -1).astype(np.float32); d = s.dist(P, q).astype(np.float32); o = D[sl]; k = q['k']
            if q['cut']: d = -d; h = np.clip(.5 - .5 * (o - d) / k, 0, 1); D[sl] = o * (1 - h) + d * h + k * h * (1 - h)
            else: h = np.maximum(k - np.abs(o - d), 0) / k; D[sl] = np.minimum(o, d) - h * h * k * .25
        D = np.maximum(D, -ax[2][None, None, :]).astype(np.float32)                                # suelas planas: nada por debajo del suelo
        s.D, s.lo = gaussian_filter(D, .7), lo; s.G = [g.astype(np.float32) for g in np.gradient(s.D, s.h)]; return s
    def at(s, F, p): return map_coordinates(F, ((p - s.lo) / s.h).T, order=1, mode='nearest')
    def normal(s, p): g = np.stack([s.at(G, p) for G in s.G], -1); return g / (np.linalg.norm(g, axis=-1, keepdims=True) + 1e-9)
    def snap(s, p, it=4):
        for _ in range(it): p = p - s.normal(p) * np.clip(s.at(s.D, p), -.03, .03)[:, None]
        return p
    def occl(s, p, n):                         # sombra propia a partir del volumen
        o = 0
        for d, w in ((.015, .9), (.04, .8), (.09, .6), (.16, .4)): d = d * s.h / .01; o = o + w * np.clip((d - s.at(s.D, p + n * d)) / d, 0, 1)
        return np.clip(1 - o * .42, .25, 1)
    def infl(s, p, soft):                      # influencia de cada hueso y dirección del pelo
        W, F = {}, np.zeros((len(p), 3), np.float32)
        for q in s.prims:
            if q['cut']: continue
            w = np.exp(-np.maximum(s.dist(p, q), -.02 * s.h / .01) / soft); W[q['bone']] = np.maximum(W.get(q['bone'], 0), w); F += w[:, None] ** 2 * q['flow']
        for b in W:                            # cada pata, oreja o ala solo manda en su lado: nada se estira al cruzar
            if b[-2:] in ('.L', '.R'): e = .012 * s.h / .01; W[b] = W[b] * smooth(-e, e, p[:, 0] * (1 if b[-1] == 'L' else -1))
        n = list(W); M = np.stack([W[b] for b in n], -1) ** 2; M /= M.sum(-1, keepdims=True) + 1e-12; return n, M, F / (np.linalg.norm(F, axis=-1, keepdims=True) + 1e-9)
def strands(p, n, F, size, length, k=7):       # mechones: ruido fino arrastrado en la dirección del pelo
    t = F - (F * n).sum(-1, keepdims=True) * n; t /= np.linalg.norm(t, axis=-1, keepdims=True) + 1e-9; t = t + .25 * np.stack([noise(p, length * 1.5, o) for o in (1.1, 5.7, 9.2)], -1); return sum(noise(p + t * (i / (k - 1) - .5) * length, size) for i in range(k)) / k * np.sqrt(k) * .55
