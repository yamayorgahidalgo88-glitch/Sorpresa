# Quita de un GLB los movimientos que estiran o aplastan la malla y los cambia por un gesto de cuerpo entero (inclinarse y avanzar todo a la vez, que no puede estirar nada).
# Cada hueso solo se queda con la parte de su giro que no deforma. Los clips limpios no se tocan. Uso: python3 tools/blender/gestos_suaves.py entrada.glb salida.glb
import sys, os, json, struct, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from malla import Modelo, acc, trs
E3 = [(0, 1), (1, 2), (2, 0)]; LIM = float(os.environ.get('LIM', .010)); NF = 14
def qn(q): return q / np.linalg.norm(q)
def slerp(a, b, k):
    d = a @ b
    if d < 0: b, d = -b, -d
    if d > .9995: return qn(a + (b - a) * k)
    w = np.arccos(min(d, 1)); return (np.sin((1 - k) * w) * a + np.sin(k * w) * b) / np.sin(w)
def ang(a, b): return 2 * np.arccos(min(1, abs(a @ b)))
def m2q(R):
    K = np.array([[R[0,0]-R[1,1]-R[2,2], 0, 0, 0], [R[0,1]+R[1,0], R[1,1]-R[0,0]-R[2,2], 0, 0], [R[0,2]+R[2,0], R[1,2]+R[2,1], R[2,2]-R[0,0]-R[1,1], 0], [R[2,1]-R[1,2], R[0,2]-R[2,0], R[1,0]-R[0,1], R[0,0]+R[1,1]+R[2,2]]]) / 3
    w, v = np.linalg.eigh(K); return v[:, np.argmax(w)]
class M2(Modelo):
    def __init__(s, p):
        super().__init__(p); N = s.j['nodes']; f = lambda n: [np.array(n.get('translation', [0, 0, 0]), float), np.array(n.get('rotation', [0, 0, 0, 1]), float), np.array(n.get('scale', [1, 1, 1]), float)]
        s.rest = {i: f(n) for i, n in enumerate(N)}; s.Vu, s.Wu = s.V[s.uid], s.W[s.uid]; s.jset = set(s.joints)
        R = s.deform(s.glob(s.rest), s.Vu, s.Wu); s.L0 = np.stack([np.linalg.norm(R[s.T[:, a]] - R[s.T[:, b]], axis=1) for a, b in E3])
        s.up = {i: s.chain(i) for i in s.joints}; com = set.intersection(*[set(c) for c in s.up.values()]); s.root = max(com, key=lambda i: len(s.chain(i)))
        TW = s.Wu[s.T]; s.tri = (TW.max(1) > .02)   # huesos de cada triángulo
        s.big = s.L0.max(0) / s.H
    def chain(s, i):
        o = [i]
        while o[-1] in s.par: o.append(s.par[o[-1]])
        return o
    def loc(s, c, t):
        L = {i: [x.copy() for x in v] for i, v in s.rest.items()}
        for (n, p), (T, O) in s.can[c].items():
            i = min(max(np.searchsorted(T, t) - 1, 0), len(T) - 1); i2 = min(i + 1, len(T) - 1); f = 0 if i2 == i else min(max((t - T[i]) / (T[i2] - T[i]), 0), 1)
            L[n][p] = slerp(qn(O[i]), qn(O[i2]), f) if p == 1 else O[i] + (O[i2] - O[i]) * f
        return L
    def glob(s, L):
        G = {}
        def g(i):
            if i not in G: M = trs(*L[i]); G[i] = g(s.par[i]) @ M if i in s.par else M
            return G[i]
        s.G = G; return np.stack([g(n) @ s.IB[k] for k, n in enumerate(s.joints)])
    def malos(s, L):
        P = s.deform(s.glob(L), s.Vu, s.Wu); l = np.stack([np.linalg.norm(P[s.T[:, a]] - P[s.T[:, b]], axis=1) for a, b in E3])
        esc = np.array([min(np.linalg.norm(s.G[n][:3, i]) / max(1e-9, np.linalg.norm(s.G[s.root][:3, i])) for i in range(3)) for n in s.joints]); vis = (s.tri * (esc < .5)).sum(1) == 0   # piezas escondidas a propósito
        return ((((l - 1.35 * s.L0) / s.H).max(0) > LIM) | (((.4 * s.L0 - l) / s.H).max(0) > LIM)) & vis
    def leer_clips(s):
        s.can = {}
        for c, a in s.clips.items():
            s.can[c] = {}
            for h in a['channels']:
                p = {'translation': 0, 'rotation': 1, 'scale': 2}.get(h['target']['path'])
                if p is not None and 'node' in h['target']: sm = a['samplers'][h['sampler']]; s.can[c][h['target']['node'], p] = (acc(s.j, s.B, sm['input'])[:, 0].astype(float), acc(s.j, s.B, sm['output']).astype(float))
    def culpables(s, bad):
        o = np.zeros(len(s.joints))
        pats, n = np.unique(s.tri[bad], axis=0, return_counts=True); R = {}
        for p, c in zip(pats, n):
            J = [s.joints[i] for i in np.flatnonzero(p)]
            if len(J) < 2: continue
            com = set.intersection(*[set(s.up[x]) for x in J])
            for b in {y for x in J for y in s.up[x] if y not in com}: R[b] = R.get(b, 0) + c
        return R
def mezcla(s, L, B, K):
    o = dict(L)
    for b in s.jset:
        if b == s.root: continue
        k = K.get(b, 1)
        if k < 1:
            t, q, e = L[b]; o[b] = [B[b][0] + (t - B[b][0]) * k, slerp(B[b][1], q, k), e if min(e) < .5 else B[b][2] + (e - B[b][2]) * k]
    return o
def bajar(s, Ls, B, tol=2, it=26):
    K = {}
    for _ in range(it):
        tot, R = 0, {}
        for L in Ls:
            bad = s.malos(mezcla(s, L, B, K)); n = int(bad.sum()); tot = max(tot, n)
            if n > tol:
                for b, c in s.culpables(bad).items(): R[b] = max(R.get(b, 0), c)
        if tot <= tol or not R: break
        mx = max(R.values())
        for b, c in R.items(): K[b] = K.get(b, 1) * (.8 if c > mx * .25 else .92)
    return K, tot
sm3 = lambda x: (lambda y: y * y * (3 - 2 * y))(min(max(x, 0), 1))
def pulso(x, xp):   # coge impulso hacia atrás, golpea en xp y vuelve
    a = xp * .55
    if x < a: return -.35 * sm3(x / a)
    if x < xp: return -.35 + 1.35 * sm3((x - a) / max(1e-6, xp - a))
    return 1 - sm3((x - xp) / max(1e-6, (1 - xp) * .8))
def main(e, sal):
    s = M2(e); s.leer_clips(); base0 = s.loc('idle', 0) if 'idle' in s.can else s.rest; nom = os.path.basename(e)[:-4]
    K0, _ = bajar(s, [base0], s.rest, 1); nuevos = {}; txt = []
    if sum(ang(base0[b][1], s.rest[b][1]) * (1 - k) for b, k in K0.items()) > .3: K0 = {}   # acercarlo tanto a la pose de montaje (brazos en cruz) quedaría peor: se respeta su postura de reposo
    B = mezcla(s, base0, s.rest, K0); nb = int(s.malos(B).sum()); tol = max(2, nb + 1)
    for c in s.can:
        d = s.dur(c); ts = np.linspace(0, d, NF); Ls = [s.loc(c, t) for t in ts]; n0 = max(int(s.malos(L).sum()) for L in Ls)
        if n0 < 4 or n0 <= nb * 1.3: continue
        K, n1 = bajar(s, Ls, B, tol); nuevos[c] = K
        # cuánto movimiento se ha quitado en cada instante -> lo hace el cuerpo entero
        per = np.array([sum(ang(L[b][1], B[b][1]) * (1 - k) for b, k in K.items() if b != s.root) for L in Ls]); A = min(1, per.max() / 1.2); xp = float(np.clip(ts[per.argmax()] / d, .25, .7)) if per.max() > 0 else .4
        txt.append(f'{c}:{n0}->{n1} (quitado {np.degrees(per.max()):.0f}°)')
        if c == 'cheer': K.update({b: 0 for b in s.jset if b != s.root})   # la celebración: solo cuerpo entero
        T = np.arange(0, d + 1e-6, 1 / 30); T[-1] = d; out = {}
        for t in T:
            L = mezcla(s, s.loc(c, t), B, K); x = t / d; s.glob(L); G = s.G[s.root]; g = pulso(x, xp) * A if c not in ('idle', 'walk', 'cheer') else 0; w = 2 * np.pi * x
            pit, rol, dy, dz = g * (.15 if g > 0 else .10), 0, 0, g * .07 * s.H
            if c in ('super', 'emerge'): dy = max(0, np.sin(np.pi * min(1, x / max(.01, xp)))) * .06 * A * s.H
            if c == 'walk': rol, dy = np.sin(w) * .05 * A, abs(np.sin(w)) * .02 * A * s.H
            if c == 'cheer': rol, dy = np.sin(w) * .07, abs(np.sin(w)) * .05 * s.H
            cx, sx, cz, sz = np.cos(pit), np.sin(pit), np.cos(rol), np.sin(rol); E = np.eye(4); E[:3, :3] = np.array([[1, 0, 0], [0, cx, -sx], [0, sx, cx]]) @ np.array([[cz, -sz, 0], [sz, cz, 0], [0, 0, 1]]); E[:3, 3] = [0, dy, dz]
            pa = s.G[s.par[s.root]] if s.root in s.par else np.eye(4); X = np.linalg.inv(pa) @ E @ G; sc = np.linalg.norm(X[:3, :3], axis=0)
            L[s.root] = [X[:3, 3], m2q(X[:3, :3] / sc), L[s.root][2]]
            for b in s.jset:
                if b != s.root and K.get(b, 1) >= 1: continue
                for p in (0, 1, 2) if b != s.root else (0, 1): out.setdefault((b, p), []).append(L[b][p])
        nuevos[c] = (T, out)
    j, Bn = s.j, bytearray(s.B)
    def add(a, tipo):
        while len(Bn) % 4: Bn.append(0)
        a = np.asarray(a, '<f4'); j['bufferViews'].append({'buffer': 0, 'byteOffset': len(Bn), 'byteLength': a.nbytes}); Bn.extend(a.tobytes()); z = {'bufferView': len(j['bufferViews']) - 1, 'componentType': 5126, 'count': len(a), 'type': tipo}
        if tipo == 'SCALAR': z['min'], z['max'] = [float(a.min())], [float(a.max())]
        j['accessors'].append(z); return len(j['accessors']) - 1
    for c, (T, out) in nuevos.items():
        a = s.clips[c]; ti = add(T, 'SCALAR'); PA = ('translation', 'rotation', 'scale')
        a['channels'] = [h for h in a['channels'] if (h['target'].get('node'), PA.index(h['target']['path']) if h['target']['path'] in PA else -1) not in out]
        for (b, p), v in out.items():
            v = np.array(v)
            if p == 1:
                for i in range(1, len(v)):
                    if v[i] @ v[i - 1] < 0: v[i] = -v[i]
            elif np.ptp(v, 0).max() < 1e-6 and np.allclose(v[0], s.rest[b][p], atol=1e-5): continue
            a['samplers'].append({'input': ti, 'output': add(v, 'VEC4' if p == 1 else 'VEC3'), 'interpolation': 'LINEAR'}); a['channels'].append({'sampler': len(a['samplers']) - 1, 'target': {'node': b, 'path': PA[p]}})
    j['buffers'][0]['byteLength'] = len(Bn)
    while len(Bn) % 4: Bn.append(0)
    J = json.dumps(j, separators=(',', ':')).encode(); J += b' ' * (-len(J) % 4)
    if nuevos: open(sal, 'wb').write(struct.pack('<4sII', b'glTF', 2, 28 + len(J) + len(Bn)) + struct.pack('<I4s', len(J), b'JSON') + J + struct.pack('<I4s', len(Bn), b'BIN\0') + Bn)
    print(nom, '|', ' '.join(txt) or 'limpio', flush=True)
if __name__ == '__main__': main(*sys.argv[1:3])
