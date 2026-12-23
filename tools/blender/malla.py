# Lee un GLB animado con numpy (sin Blender), calcula la malla en cualquier fotograma y mide cuánto se estira.
# Uso: python3 tools/blender/malla.py modelo.glb [...]   -> por clip: nº de triángulos feos (membranas) y el peor estirón (en % de la altura)
import json, struct, sys, os, numpy as np
CT = {5120: 'i1', 5121: 'u1', 5122: '<i2', 5123: '<u2', 5125: '<u4', 5126: '<f4'}; NC = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4, 'MAT4': 16}
def leer(p):
    b = open(p, 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; j = json.loads(b[20:20 + n]); return j, bytearray(b[20 + n + 8:])
def acc(j, B, i):
    a = j['accessors'][i]; v = j['bufferViews'][a['bufferView']]; o = v.get('byteOffset', 0) + a.get('byteOffset', 0); d = np.dtype(CT[a['componentType']]); c = NC[a['type']]; st = v.get('byteStride') or d.itemsize * c
    r = np.ndarray((a['count'], c), d, bytes(B), o, (st, d.itemsize)).copy()
    if a.get('normalized'): r = r.astype(float) / np.iinfo(d).max
    return r
def trs(t, q, s):
    x, y, z, w = q; M = np.eye(4)
    M[:3, :3] = np.array([[1-2*(y*y+z*z), 2*(x*y-z*w), 2*(x*z+y*w)], [2*(x*y+z*w), 1-2*(x*x+z*z), 2*(y*z-x*w)], [2*(x*z-y*w), 2*(y*z+x*w), 1-2*(x*x+y*y)]]) * np.array(s); M[:3, 3] = t; return M
class Modelo:
    def __init__(s, p):
        s.p = p; s.j, s.B = leer(p); j = s.j
        pr = max((q for m in j['meshes'] for q in m['primitives'] if 'JOINTS_0' in q['attributes']), key=lambda q: j['accessors'][q['attributes']['POSITION']]['count']); s.pr = pr; A = pr['attributes']
        s.V = acc(j, s.B, A['POSITION']).astype(float); s.UV = acc(j, s.B, A['TEXCOORD_0']).astype(float); s.F = acc(j, s.B, pr['indices']).reshape(-1, 3).astype(int)
        J = acc(j, s.B, A['JOINTS_0']).astype(int); W = acc(j, s.B, A['WEIGHTS_0']).astype(float); sk = j['skins'][0]; s.joints = sk['joints']; s.names = [j['nodes'][i].get('name', str(i)) for i in s.joints]
        s.W = np.zeros((len(s.V), len(s.joints)))
        for c in range(4): np.add.at(s.W, (np.arange(len(s.V)), J[:, c]), W[:, c])
        s.W /= np.maximum(s.W.sum(1, keepdims=True), 1e-9)
        s.IB = acc(j, s.B, sk['inverseBindMatrices']).reshape(-1, 4, 4).transpose(0, 2, 1).astype(float)
        s.par = {c: i for i, n in enumerate(j['nodes']) for c in n.get('children', [])}
        # vértices partidos por la textura = uno solo
        key = np.round(s.V / (np.ptp(s.V, 0).max() * 1e-5)).astype(np.int64); _, s.uid, s.inv = np.unique(key, axis=0, return_index=True, return_inverse=True); s.inv = s.inv.ravel()
        s.H = np.ptp(s.pose(None)[:, 1]); s.T = s.inv[s.F]
        s.clips = {a['name']: a for a in j.get('animations', []) if not a['name'].endswith('_rig')}
    def dur(s, c): return max(acc(s.j, s.B, q['input']).max() for q in s.clips[c]['samplers'])
    def mats(s, clip, t=0):
        N = s.j['nodes']; L = {i: [n.get('translation', [0, 0, 0]), n.get('rotation', [0, 0, 0, 1]), n.get('scale', [1, 1, 1])] for i, n in enumerate(N)}
        if clip:
            a = s.clips[clip]; C = s.__dict__.setdefault('_c', {})
            for ch in a['channels']:
                sm = a['samplers'][ch['sampler']]; k = (sm['input'], sm['output'])
                if k not in C: C[k] = (acc(s.j, s.B, sm['input'])[:, 0], acc(s.j, s.B, sm['output']).astype(float))
                T, O = C[k]; pa = ch['target']['path']
                if pa not in ('translation', 'rotation', 'scale'): continue
                i = min(max(np.searchsorted(T, t) - 1, 0), len(T) - 1); i2 = min(i + 1, len(T) - 1); f = 0 if i2 == i else min(max((t - T[i]) / (T[i2] - T[i]), 0), 1); x, y = O[i], O[i2]
                if pa == 'rotation' and x @ y < 0: y = -y
                v = x + (y - x) * f
                if pa == 'rotation': v = v / np.linalg.norm(v)
                L[ch['target']['node']][('translation', 'rotation', 'scale').index(pa)] = v
        G = {}
        def g(i):
            if i not in G: M = trs(*L[i]); G[i] = g(s.par[i]) @ M if i in s.par else M
            return G[i]
        return np.stack([g(n) @ s.IB[k] for k, n in enumerate(s.joints)])
    def deform(s, M, V=None, W=None):
        V = s.V if V is None else V; W = s.W if W is None else W; h = np.c_[V, np.ones(len(V))]; return np.einsum('vj,jab,vb->va', W, M[:, :3], h, optimize=True)
    def pose(s, clip, t=0): return s.deform(s.mats(clip, t))
    def poses(s, n=10, only=None):
        for c in s.clips:
            if only and c not in only: continue
            d = s.dur(c)
            for t in np.linspace(0, d, n): yield c, t, s.mats(c, t)
def aristas(T): e = np.sort(np.r_[T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]], 1); return np.unique(e, axis=0)
def medir(m, n=10):
    Vu, Wu = m.V[m.uid], m.W[m.uid]; R = m.deform(m.mats(None), Vu, Wu); T = m.T; E = [(0, 1), (1, 2), (2, 0)]
    L0 = np.stack([np.linalg.norm(R[T[:, a]] - R[T[:, b]], axis=1) for a, b in E]); out = {}
    for c, t, M in m.poses(n):
        P = m.deform(M, Vu, Wu); L = np.stack([np.linalg.norm(P[T[:, a]] - P[T[:, b]], axis=1) for a, b in E]); ex = ((L - 1.35 * L0) / m.H).max(0)
        feo = (ex > .012); o = out.setdefault(c, [0, 0, 0]); k = feo.sum()
        if ex.max() * k > o[1] * o[0] or k > o[0]: out[c] = [int(k), float(ex.max()) * 100, float(t)]
    return out
if __name__ == '__main__':
    for p in sys.argv[1:]:
        r = medir(Modelo(p)); print(f"{sum(v[0] for v in r.values()):6d} {os.path.basename(p)[:-4]:22s}", ' '.join(f'{c}:{v[0]}/{v[1]:.0f}%' for c, v in r.items()), flush=True)
