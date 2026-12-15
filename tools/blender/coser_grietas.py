# Cierra las grietas de un modelo animado (.glb) sin tocar su esqueleto ni sus animaciones.
# Las grietas salen al reducir polígonos: cada trozo de textura (isla UV) se simplifica por separado
# y sus bordes dejan de coincidir. Pasos:
#   1) los bordes de islas vecinas se acercan poco a poco hasta tocarse (y copian sus pesos);
#   2) los vértices que quedan casi en el mismo sitio se funden en uno (misma posición y pesos);
#   3) donde un vértice cae en mitad de un borde ajeno (unión en T) se parte ese triángulo,
#      para que las dos orillas compartan exactamente los mismos puntos y no queden agujeritos.
# uso: python3 coser_grietas.py entrada.glb salida.glb [umbral=0.004]
import json, struct, sys, os
import numpy as np
from scipy.spatial import cKDTree

SRC, OUT = sys.argv[1], sys.argv[2]
THR = float(sys.argv[3]) if len(sys.argv) > 3 else 0.004
PASSES, EPS = int(os.environ.get("PASADAS", "8")), float(sys.argv[4]) if len(sys.argv) > 4 else 1e-3
d = open(SRC, 'rb').read()
jl = struct.unpack('<I', d[12:16])[0]; j = json.loads(d[20:20 + jl]); BIN = d[20 + jl + 8:]
CT = {5126: np.float32, 5123: np.uint16, 5125: np.uint32, 5121: np.uint8}
NC = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}
newdata = {}   # índice de accesor -> array nuevo

def get(i):
    a = j['accessors'][i]; bv = j['bufferViews'][a['bufferView']]
    n = NC[a['type']]; dt = np.dtype(CT[a['componentType']]); st = bv.get('byteStride', 0) or n * dt.itemsize
    o = bv.get('byteOffset', 0) + a.get('byteOffset', 0); c = a['count']
    raw = np.frombuffer(BIN[o:o + st * (c - 1) + n * dt.itemsize].ljust(st * c, b'\0'), np.uint8).reshape(c, st)[:, :n * dt.itemsize]
    return raw.copy().view(dt).reshape(c, n)

def seg_closest(p, a, b):
    ab = b - a; t = np.clip(((p - a) * ab).sum(-1) / np.maximum((ab * ab).sum(-1), 1e-20), 0, 1)
    return a + ab * t[..., None], t

def boundary(T):
    E = np.sort(np.concatenate([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]), 1)
    eu, ec = np.unique(E, axis=0, return_counts=True); return eu[ec == 1]

class DSU:
    def __init__(s, n): s.p = np.arange(n)
    def find(s, x):
        p = s.p; r = x
        while p[r] != r: r = p[r]
        while p[x] != r: p[x], x = r, p[x]
        return r
    def union(s, a, b): s.p[s.find(a)] = s.find(b)
    def all(s): return np.array([s.find(x) for x in range(len(s.p))])

for m in j['meshes']:
    for pr in m['primitives']:
        at = pr['attributes']
        P = get(at['POSITION']).astype(np.float64); I = get(pr['indices']).reshape(-1, 3).astype(np.int64)
        Nn = get(at['NORMAL']).astype(np.float64) if 'NORMAL' in at else None
        UV = get(at['TEXCOORD_0']).astype(np.float64) if 'TEXCOORD_0' in at else None
        skin = 'JOINTS_0' in at
        if skin:
            J = get(at['JOINTS_0']).astype(np.int64); W = get(at['WEIGHTS_0']).astype(np.float64)
            NJ = int(J.max()) + 1; M = np.zeros((len(P), NJ)); np.add.at(M, (np.repeat(np.arange(len(P)), 4), J.ravel()), W.ravel())
        # vértices repetidos (misma posición) = un punto lógico
        q = np.round(P / 1e-6).astype(np.int64); _, uid = np.unique(q, axis=0, return_inverse=True); uid = uid.ravel()
        U = uid.max() + 1; UP = np.zeros((U, 3)); UP[uid] = P
        UM = None
        if skin: UM = np.zeros((U, NJ)); np.add.at(UM, uid, M); UM /= np.maximum(UM.sum(1, keepdims=True), 1e-9)
        T = uid[I]
        ds = DSU(U)
        for a, b, c in T: ds.union(a, b); ds.union(a, c)
        comp = ds.all()
        BE = boundary(T); bverts = np.unique(BE)
        if not len(BE): print('  sin bordes: nada que coser'); continue
        print(SRC.split('/')[-1], 'bordes', len(BE), 'islas', len(np.unique(comp)))
        # vecinos (a 2 saltos) de cada vértice de borde: sus propios bordes no cuentan como «la otra orilla»
        MISMA = os.environ.get('MISMA', '1') == '1'
        adj = {}
        for a, b in BE: adj.setdefault(a, set()).add(b); adj.setdefault(b, set()).add(a)
        vecinos = {v: set([v]) | adj[v] | set().union(*[adj[w] for w in adj[v]]) for v in adj}
        # 1) acercar orillas
        for ps in range(PASSES):
            mid = (UP[BE[:, 0]] + UP[BE[:, 1]]) / 2; half = np.linalg.norm(UP[BE[:, 0]] - UP[BE[:, 1]], axis=1) / 2
            tree = cKDTree(mid); ecomp = comp[BE[:, 0]]; R = THR + half.max()
            newP = UP.copy(); newM = UM.copy() if skin else None
            for v, cand in zip(bverts, tree.query_ball_point(UP[bverts], R)):
                cand = np.array([e for e in cand if ecomp[e] != comp[v] or (MISMA and BE[e, 0] not in vecinos[v] and BE[e, 1] not in vecinos[v])], dtype=np.int64)
                if not len(cand): continue
                cp, t = seg_closest(UP[v][None], UP[BE[cand, 0]], UP[BE[cand, 1]])
                dd = np.linalg.norm(cp - UP[v], axis=1); k = dd.argmin()
                if dd[k] > THR or dd[k] < 1e-8: continue
                newP[v] = (UP[v] + cp[k]) / 2
                if skin:
                    e = cand[k]; newM[v] = (UM[v] + UM[BE[e, 0]] * (1 - t[k]) + UM[BE[e, 1]] * t[k]) / 2
            UP = newP; UM = newM if skin else None
        # 2) fundir los que han quedado casi juntos
        ds2 = DSU(U)
        for a, b in cKDTree(UP[bverts]).query_pairs(EPS): ds2.union(bverts[a], bverts[b])
        rep = ds2.all()
        cnt = np.bincount(rep, minlength=U).astype(float)
        sp = np.zeros((U, 3)); np.add.at(sp, rep, UP); UP = sp[rep] / cnt[rep][:, None]
        if skin: sm = np.zeros_like(UM); np.add.at(sm, rep, UM); UM = sm[rep]; UM /= np.maximum(UM.sum(1, keepdims=True), 1e-9)
        uidv = rep[uid]
        print('  fundidos', int(U - len(np.unique(rep))))
        # 3) partir triángulos con uniones en T
        splits_total = 0; nv = len(P)
        for it in range(8):
            T = uidv[I]; BE = boundary(T); bv = np.unique(BE)
            if not len(BE): break
            tree = cKDTree(UP[bv]); A, Bp = UP[BE[:, 0]], UP[BE[:, 1]]
            mid = (A + Bp) / 2; half = np.linalg.norm(Bp - A, axis=1) / 2
            hits = {}
            for e, cand in enumerate(tree.query_ball_point(mid, half + EPS)):
                pts = []
                for c in cand:
                    v = bv[c]
                    if v == BE[e, 0] or v == BE[e, 1]: continue
                    cp, t = seg_closest(UP[v], A[e], Bp[e])
                    if 1e-3 < t < 1 - 1e-3 and np.linalg.norm(cp - UP[v]) < EPS: pts.append((float(t), int(v)))
                if pts: hits[(int(BE[e, 0]), int(BE[e, 1]))] = sorted(pts)
            if not hits: break
            newI, addN, addUV, addU = [], [], [], []
            for tri in I:
                done = False
                for k in range(3):
                    a, b, c = tri[k], tri[(k + 1) % 3], tri[(k + 2) % 3]
                    ua, ub = int(uidv[a]), int(uidv[b]); key = (min(ua, ub), max(ua, ub))
                    if key not in hits: continue
                    pts = hits[key] if ua < ub else [(1 - t, v) for t, v in reversed(hits[key])]
                    chain = [a]
                    for t, v in pts:
                        chain.append(nv); nv += 1; addU.append(v)
                        if Nn is not None:
                            nn = Nn[a] * (1 - t) + Nn[b] * t; addN.append(nn / max(np.linalg.norm(nn), 1e-9))
                        if UV is not None: addUV.append(UV[a] * (1 - t) + UV[b] * t)
                    chain.append(b)
                    for s in range(len(chain) - 1): newI.append((chain[s], chain[s + 1], c))
                    splits_total += len(pts); done = True; break
                if not done: newI.append(tuple(tri))
            I = np.array(newI, dtype=np.int64)
            uidv = np.concatenate([uidv, np.array(addU, dtype=np.int64)])
            if Nn is not None: Nn = np.vstack([Nn, np.array(addN)])
            if UV is not None: UV = np.vstack([UV, np.array(addUV)])
        print('  uniones en T partidas', splits_total, '| bordes que quedan', len(boundary(uidv[I])), '| triángulos', len(I))
        # 4) faldita: en cada borde que sigue abierto, una tira hacia dentro con el mismo color y pesos;
        #    si queda una rendija, por ella se ve el modelo y no el fondo
        Pf = UP[uidv]; Mf = UM[uidv] if skin else None
        SK = float(os.environ.get('FALDA', '0.012'))
        if SK > 0 and Nn is not None:
            T = uidv[I]; E3 = np.concatenate([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]); V3 = np.concatenate([I[:, [0, 1]], I[:, [1, 2]], I[:, [2, 0]]])
            Es = np.sort(E3, 1); eu, inv, ec = np.unique(Es, axis=0, return_inverse=True, return_counts=True)
            bmask = ec[inv.ravel()] == 1; BV = V3[bmask]
            n0 = len(Pf); ab = np.unique(BV.ravel()); nid = {v: n0 + k for k, v in enumerate(ab)}
            Nv = Nn[ab] / np.maximum(np.linalg.norm(Nn[ab], axis=1, keepdims=True), 1e-9)
            Pf = np.vstack([Pf, Pf[ab] - Nv * SK]); Nn = np.vstack([Nn, Nn[ab]])
            if UV is not None: UV = np.vstack([UV, UV[ab]])
            if skin: Mf = np.vstack([Mf, Mf[ab]])
            a2 = np.array([nid[v] for v in BV[:, 0]]); b2 = np.array([nid[v] for v in BV[:, 1]]); a, b = BV[:, 0], BV[:, 1]
            I = np.vstack([I, np.c_[a, b, b2], np.c_[a, b2, a2], np.c_[a, b2, b], np.c_[a, a2, b2]])
            nv = len(Pf); print('  faldita en', len(BV), 'bordes')
        newdata[at['POSITION']] = Pf.astype(np.float32)
        if Nn is not None: newdata[at['NORMAL']] = Nn.astype(np.float32)
        if UV is not None: newdata[at['TEXCOORD_0']] = UV.astype(np.float32)
        if skin:
            M2 = Mf; top = np.argsort(-M2, 1)[:, :4]; tw = np.take_along_axis(M2, top, 1)
            tw /= np.maximum(tw.sum(1, keepdims=True), 1e-9)
            newdata[at['JOINTS_0']] = top.astype(np.uint8 if NJ <= 256 else np.uint16)
            newdata[at['WEIGHTS_0']] = tw.astype(np.float32)
        newdata[pr['indices']] = I.ravel().astype(np.uint32 if nv > 65535 else np.uint16)
        for k in list(at):
            if k not in ('POSITION', 'NORMAL', 'TEXCOORD_0', 'JOINTS_0', 'WEIGHTS_0'): print('  ¡atributo sin tratar!', k)

# reconstruir el binario
CTR = {np.dtype(np.float32): 5126, np.dtype(np.uint16): 5123, np.dtype(np.uint32): 5125, np.dtype(np.uint8): 5121}
POS = {p['attributes'].get('POSITION') for mm in j['meshes'] for p in mm['primitives']}
repl = {j['accessors'][i]['bufferView']: (i, arr) for i, arr in newdata.items()}
out = bytearray()
for bi, bv in enumerate(j['bufferViews']):
    while len(out) % 4: out += b'\0'
    if bi in repl:
        i, arr = repl[bi]; raw = np.ascontiguousarray(arr).tobytes()
        a = j['accessors'][i]; a['count'] = len(arr); a['componentType'] = CTR[arr.dtype]; a.pop('byteOffset', None)
        if i in POS: a['min'] = arr.min(0).tolist(); a['max'] = arr.max(0).tolist()
        else: a.pop('min', None); a.pop('max', None)
        bv.pop('byteStride', None)
    else:
        o = bv.get('byteOffset', 0); raw = BIN[o:o + bv['byteLength']]
    bv['byteOffset'] = len(out); bv['byteLength'] = len(raw); out += raw
while len(out) % 4: out += b'\0'
j['buffers'][0]['byteLength'] = len(out)
js = json.dumps(j, separators=(',', ':')).encode(); js += b' ' * ((4 - len(js) % 4) % 4)
glb = b'glTF' + struct.pack('<II', 2, 12 + 8 + len(js) + 8 + len(out)) + struct.pack('<I', len(js)) + b'JSON' + js + struct.pack('<I', len(out)) + b'BIN\0' + bytes(out)
open(OUT, 'wb').write(glb)
