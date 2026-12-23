# Arregla los modelos que "se estiran" al animarse, sin tocar esqueleto ni animaciones:
#  1) DESPEGA: donde dos partes pegadas (brazo-capa, mano-cuerpo…) se separan mucho en alguna animación, corta la malla y tapa el hueco.
#  2) REPESA: ajusta los pesos para que ninguna arista se estire en ningún clip (muelles sobre muchas poses), cerca de los pesos de antes.
# Uso: python3 tools/blender/despegar.py entrada.glb salida.glb [corte=0.10] [iteraciones=160]
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
os.environ.setdefault('OMP_NUM_THREADS', '1')
from malla import *
import scipy.sparse as sp
from scipy.sparse.csgraph import connected_components
from scipy.spatial import cKDTree
PULIR = int(os.environ.get('PULIR', 8))
ALCANCE = float(os.environ.get('ALCANCE', .4))   # hasta dónde se reparte el ajuste (en tamaños del personaje)
def elegir_poses(m, V, n=24):
    P = [(c, t, M) for c, t, M in m.poses(10)]; s = V[np.linspace(0, len(V) - 1, 600).astype(int)]; h = np.c_[s, np.ones(len(s))]
    X = np.stack([np.einsum('jab,vb->jva', M[:, :3], h).ravel() for _, _, M in P]); d = np.linalg.norm(X - np.einsum('jab,vb->jva', m.mats(None)[:, :3], h).ravel(), axis=1); k = [int(d.argmax())]; D = np.linalg.norm(X - X[k[0]], axis=1)
    while len(k) < min(n, len(P)): i = int(D.argmax()); k.append(i); D = np.minimum(D, np.linalg.norm(X - X[i], axis=1))
    return np.stack([P[i][2] for i in k])
def reparar(src, out, corte=.10, its=160):
    m = Modelo(src); V = m.V[m.uid]; W = m.W[m.uid]; T = m.T; nj = W.shape[1]; Ms = elegir_poses(m, V); H = m.H; F = m.F.copy()
    viva = (T[:, 0] != T[:, 1]) & (T[:, 1] != T[:, 2]) & (T[:, 2] != T[:, 0])
    # posición de cada vértice si siguiera al 100 % a cada hueso
    X = np.einsum('kjab,vb->kvja', Ms[:, :, :3], np.c_[V, np.ones(len(V))], optimize=True).astype(np.float32)
    # etiqueta = hueso dominante, alisada para que el corte sea limpio
    ed = aristas(T[viva]); n = len(V); A = sp.coo_matrix((np.ones(len(ed)), (ed[:, 0], ed[:, 1])), (n, n)); A = (A + A.T).tocsr(); deg = np.maximum(np.asarray(A.sum(1)), 1)
    L = W.copy()
    for _ in range(6): L = .5 * L + .5 * (A @ L) / deg
    lab = L.argmax(1)
    TL = lab[T]; tl = np.where(TL[:, 1] == TL[:, 2], TL[:, 1], TL[:, 0])
    # aristas entre dos zonas: ¿cuánto se separarían sus dos huesos justo ahí?
    e3 = np.sort(np.r_[T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]], 1); et = np.tile(np.arange(len(T)), 3); ek = e3[:, 0].astype(np.int64) * n + e3[:, 1]; o = np.argsort(ek, kind='stable'); ek, et2, e3 = ek[o], et[o], e3[o]
    same = np.nonzero((ek[1:] == ek[:-1]))[0]; t1, t2, ev = et2[same], et2[same + 1], e3[same]; ok = viva[t1] & viva[t2]; t1, t2, ev = t1[ok], t2[ok], ev[ok]
    dif = tl[t1] != tl[t2]; sep = np.zeros(len(t1)); i = np.nonzero(dif)[0]
    sep[i] = np.linalg.norm(X[:, ev[i, 0], tl[t1[i]]] - X[:, ev[i, 0], tl[t2[i]]], axis=2).max(0) / H
    cut = sep > corte
    # las aristas cortadas aisladas no hacen nada: solo cuentan bordes de cierto tamaño
    # piezas de triángulos alrededor de cada vértice tras el corte -> duplicar vértices
    corner = np.arange(len(T) * 3).reshape(-1, 3); par = np.arange(len(T) * 3)
    a, b = [], []
    keep = ~cut
    for v in (0, 1):
        vv = ev[keep, v]
        c1 = corner[t1[keep], (T[t1[keep]] == vv[:, None]).argmax(1)]; c2 = corner[t2[keep], (T[t2[keep]] == vv[:, None]).argmax(1)]; a.append(c1); b.append(c2)
    a, b = np.concatenate(a), np.concatenate(b); N3 = len(T) * 3
    _, cc = connected_components(sp.coo_matrix((np.ones(len(a)), (a, b)), (N3, N3)), directed=False)
    # solo se separan los vértices tocados por un corte
    tocado = np.zeros(n, bool); tocado[ev[cut].ravel()] = True; vt = T.ravel(); key = np.where(tocado[vt], cc + n, vt)
    u, first, nid = np.unique(key, return_index=True, return_inverse=True); nid = nid.ravel().reshape(-1, 3); orig = vt[first]; nn = len(u)
    V2, W2, X2 = V[orig], W[orig].copy(), X[:, orig]
    # pieza a la que pertenece cada copia: hueso de sus triángulos
    cnt = np.zeros((nn, nj)); np.add.at(cnt, (nid.ravel(), np.repeat(tl, 3)), 1); lab2 = cnt.argmax(1)
    # pesos de partida: a este lado del corte no pinta nada el hueso del otro lado
    ncut = 0
    if cut.any():
        ncut = int(cut.sum()); E2 = aristas(nid[viva]); A2 = sp.coo_matrix((np.ones(len(E2)), (E2[:, 0], E2[:, 1])), (nn, nn)); A2 = (A2 + A2.T).tocsr(); d2 = np.maximum(np.asarray(A2.sum(1)), 1)
        near = np.zeros(nn); near[tocado[orig]] = 1
        for _ in range(12): near = np.maximum(near, .92 * np.asarray((A2.multiply(near[None, :])).max(1).todense()).ravel())
        hard = np.eye(nj)[lab2]
        for _ in range(8): hard = .5 * hard + .5 * (A2 @ hard) / d2
        k = np.clip((near - .35) / .4, 0, 1)[:, None]; W2 = (1 - k) * W2 + k * hard
    # muelles: aristas de la malla + piezas sueltas muy cercanas que ya se movían juntas
    E = aristas(nid[viva]); ncomp, comp = connected_components(sp.coo_matrix((np.ones(len(E)), (E[:, 0], E[:, 1])), (nn, nn)), directed=False)
    pr = np.array(sorted(cKDTree(V2).query_pairs(.006 * np.ptp(V2, 0).max()))) if ncomp > 1 and nn < 90000 else np.zeros((0, 2), int)
    if len(pr): pr = pr[(comp[pr[:, 0]] != comp[pr[:, 1]]) & (orig[pr[:, 0]] != orig[pr[:, 1]])]; pr = pr[np.abs(W2[pr[:, 0]] - W2[pr[:, 1]]).sum(1) < .35]; pr = pr[:len(E)]
    E = np.r_[E, pr] if len(pr) else E
    R = m.deform(m.mats(None), V2, W2); L0 = (np.linalg.norm(R[E[:, 0]] - R[E[:, 1]], axis=1) / H).astype(np.float32); med = np.median(L0); st = (1 / np.maximum(L0, .25 * med)).astype(np.float32); st /= st.mean()
    ne = len(E); B = sp.csr_matrix((np.r_[np.ones(ne), -np.ones(ne)].astype(np.float32), (np.tile(np.arange(ne), 2), np.r_[E[:, 0], E[:, 1]])), (ne, nn)); BT = B.T.tocsr()
    W0 = W2.astype(np.float32); Z = W0.copy(); X2 = (X2 / H).astype(np.float32); K = len(X2)
    act = (W0 > 0); G0 = sp.coo_matrix((np.ones(len(E)), (E[:, 0], E[:, 1])), (nn, nn)); G0 = (G0 + G0.T).tocsr()
    for _ in range(10): act = act | ((G0 @ act.astype(np.float32)) > 0)   # un vértice solo puede coger huesos de su vecindad
    # zona que se toca: lo que se estira en alguna pose y sus alrededores (lo demás se queda exactamente igual)
    malo = np.zeros(ne, np.float32)
    for k in range(K): d = B @ np.einsum('vj,vja->va', Z, X2[k]); malo = np.maximum(malo, np.sqrt((d * d).sum(1)) - 1.3 * L0)
    zona = np.zeros(nn, np.float32); q = malo > .006; zona[E[q].ravel()] = 1; dg = np.maximum(np.asarray(G0.sum(1)), 1).astype(np.float32); G0 = G0.astype(np.float32)
    lE = np.median(np.linalg.norm(V2[E[:, 0]] - V2[E[:, 1]], axis=1)) / np.ptp(V2, 0).max(); an = int(np.clip(ALCANCE / lE, 6, 60))
    for i in range(an): zona = np.maximum(zona, (1 - 1 / an) * np.asarray(G0.multiply(zona[None, :]).max(1).todense()).ravel())
    zona = np.clip(zona - np.exp(-1), 0, 1)[:, None] / (1 - np.exp(-1)); zona = (zona * zona * (3 - 2 * zona)).astype(np.float32)
    act = act & ((zona > 0) | (W0 > 0)); nact = np.maximum(act.sum(1, keepdims=True), 1)
    def norma(Z): Z = np.maximum(W0 + zona * (Z - W0), 0) * act; return Z / np.maximum(Z.sum(1, keepdims=True), 1e-9)
    def tang(g): g = g * act; return (g - g.sum(1, keepdims=True) / nact * act) * zona   # los pesos siguen sumando 1
    lam = 2e-4 * med; rng = np.random.default_rng(1); mo = np.zeros_like(Z); ve = np.zeros_like(Z)
    def aris(Z, k): d = B @ np.einsum('vj,vja->va', Z, X2[k]); return d, np.sqrt((d * d).sum(1)) + 1e-9
    def energia(Z):
        e = 0
        for k in range(K): d, l = aris(Z, k); ex = l - L0; ex = np.where(ex < 0, .35 * ex, ex); e += float((st * ex * ex).sum())
        return e
    # paso 1: rápido y con ruido (deshace las láminas)
    for it in range(its):
        g = np.zeros_like(Z); ks = rng.permutation(K)[:8]
        for k in ks: d, l = aris(Z, k); ex = l - L0; ex = np.where(ex < 0, .35 * ex, ex); g += np.einsum('va,vja->vj', BT @ (d * (st * ex / l)[:, None]), X2[k])
        g = tang(g / len(ks) + lam * (Z - W0)); lr = .03 * (1 - it / its) + .001
        mo = .9 * mo + .1 * g; ve = .99 * ve + .01 * (g * g).sum(1, keepdims=True); Z = Z - lr * (mo / (1 - .9 ** (it + 1))) / (np.sqrt(ve / (1 - .99 ** (it + 1))) + 3e-3 * med); Z = np.maximum(Z, 0) * act; Z /= np.maximum(Z.sum(1, keepdims=True), 1e-9)
    # paso 2: exacto (quita el ruido): alterna direcciones de las aristas y gradiente conjugado
    Z = norma(Z); mejor = (energia(W0), W0); e = energia(Z); mejor = (e, Z) if e < mejor[0] else mejor
    dia = np.zeros_like(Z); DB = (BT.multiply(BT) @ st)[:, None]
    for k in range(K): dia += DB * (X2[k] ** 2).sum(2)
    dia = (dia.mean(1, keepdims=True) + 1e-9) / K; stB = sp.diags(st) @ B
    def oper(p):
        q = lam * p
        for k in range(K): q = q + np.einsum('va,vja->vj', BT @ (stB @ np.einsum('vj,vja->va', p, X2[k])), X2[k]) / K
        return q
    for ex_ in range(PULIR):
        g = lam * (W0 - Z)
        for k in range(K): d, l = aris(Z, k); obj = np.where(l < L0, l + .35 * (L0 - l), L0); g = g + np.einsum('va,vja->vj', BT @ (d * (st * (obj / l - 1))[:, None]), X2[k]) / K
        r = tang(g); z = tang(r / dia); p = z; x = np.zeros_like(Z); rz = float((r * z).sum())
        for _ in range(7):
            q = tang(oper(p)); al = rz / max(float((p * q).sum()), 1e-20); x = x + al * p; r = r - al * q; z = tang(r / dia); r2 = float((r * z).sum()); p = z + (r2 / max(rz, 1e-20)) * p; rz = r2
        Z = np.maximum(Z + x, 0) * act; Z = (Z / np.maximum(Z.sum(1, keepdims=True), 1e-9)).astype(np.float32); e = energia(Z)
        if e < mejor[0]: mejor = (e, Z.copy())
    Z = mejor[1].copy()
    idx = np.argsort(-Z, 1)[:, 4:]; np.put_along_axis(Z, idx, 0, 1); Z[Z < .01] = 0; Z /= Z.sum(1, keepdims=True)
    # volver a los vértices partidos por la textura
    kk = m.F.ravel().astype(np.int64) * nn + nid.ravel(); u3, f3, i3 = np.unique(kk, return_index=True, return_inverse=True); src_v = m.F.ravel()[f3]; grp = nid.ravel()[f3]; F3 = i3.ravel().reshape(-1, 3)
    F3 = list(F3); SV = list(src_v); PO = [m.V[src_v]]; WW = [Z[grp]]; tapas = 0
    if cut.any() and not os.environ.get('NOTAPA'):   # tapas: cada borde nuevo se cierra en abanico con el color de su propio borde
        de = {}
        for tt, v2 in ((t1[cut], ev[cut]), (t2[cut], ev[cut])):
            for q, (x, y) in zip(tt, v2):
                c = [int((T[q] == x).argmax()), int((T[q] == y).argmax())]
                if (c[0] + 1) % 3 != c[1]: c = c[::-1]
                de.setdefault(int(nid[q, c[0]]), []).append((int(nid[q, c[1]]), q, c))
        nv = len(src_v); addP, addW = [], []; seen = set()
        for s0 in list(de):
            while de.get(s0):
                loop = []; s = s0
                while de.get(s): nx, q, c = de[s].pop(); loop.append((s, nx, q, c)); s = nx
                if len(loop) < 3: continue
                ids = [l[0] for l in loop]; ce = V2[ids].mean(0); cw = Z[ids].mean(0); cw[np.argsort(-cw)[4:]] = 0; cw /= cw.sum()
                if s != s0 and np.linalg.norm(V2[s] - V2[s0]) > .06 * np.ptp(V2, 0).max(): pass
                fr = np.array(sorted(((V2[i] - ce) ** 2).sum() for i in ids))
                for st_, nx, q, c in loop:
                    va, vb = F3[q][c[0]], F3[q][c[1]]; base = SV[va]
                    for p_, w_ in ((V2[nx], Z[nx]), (V2[st_], Z[st_]), (ce, cw)): SV.append(base); addP.append(p_); addW.append(w_)
                    F3.append(np.array([nv, nv + 1, nv + 2])); nv += 3; tapas += 1
        if addP: PO.append(np.array(addP)); WW.append(np.array(addW))
    F3 = np.array(F3); SV = np.array(SV); P3 = np.concatenate(PO); W3 = np.concatenate(WW)
    escribir(m, out, SV, P3, W3, F3)
    return ncut, tapas
def escribir(m, out, SV, P, W, F):
    j, B = m.j, bytes(m.B); pr = m.pr; at = pr['attributes']; neu = {}
    J4 = np.argsort(-W, 1, kind='stable')[:, :4]; W4 = np.take_along_axis(W, J4, 1); W4 /= W4.sum(1, keepdims=True); J4[W4 <= 0] = 0
    for k, i in at.items():
        a = j['accessors'][i]; dt = np.dtype(CT[a['componentType']])
        if k == 'POSITION': d = P.astype('<f4'); a['min'] = d.min(0).tolist(); a['max'] = d.max(0).tolist()
        elif k == 'JOINTS_0': d = J4.astype(dt)
        elif k == 'WEIGHTS_0': d = W4.astype('<f4'); a['componentType'] = 5126; a.pop('normalized', None)
        else:
            v = j['bufferViews'][a['bufferView']]; c = NC[a['type']]; r = np.ndarray((a['count'], c), dt, B, v.get('byteOffset', 0) + a.get('byteOffset', 0), (v.get('byteStride') or dt.itemsize * c, dt.itemsize)); d = r[SV]
        a['count'] = len(d); neu[i] = d.tobytes()
    a = j['accessors'][pr['indices']]; a['componentType'] = 5125 if len(P) > 65535 else 5123; a['count'] = F.size; a.pop('min', None); a.pop('max', None); neu[pr['indices']] = F.astype('<u4' if len(P) > 65535 else '<u2').tobytes()
    NV, nb = [], b''; parts = []; pos = 0; mp = {}
    def add(data, v):
        nonlocal pos; pad = -pos % 4; parts.append(b'\0' * pad); pos += pad; nv = {k: x for k, x in v.items() if k in ('target',)}; nv.update(buffer=0, byteOffset=pos, byteLength=len(data)); NV.append(nv); parts.append(data); pos += len(data); return len(NV) - 1
    for i, a in enumerate(j['accessors']):
        v = j['bufferViews'][a['bufferView']]
        if i in neu: a['bufferView'] = add(neu[i], v); a.pop('byteOffset', None)
        else:
            k = a['bufferView']
            if k not in mp:
                o = v.get('byteOffset', 0); mp[k] = add(B[o:o + v['byteLength']], v)
                if 'byteStride' in v: NV[mp[k]]['byteStride'] = v['byteStride']
            a['bufferView'] = mp[k]
    for im in j.get('images', []):
        if 'bufferView' in im: v = j['bufferViews'][im['bufferView']]; o = v.get('byteOffset', 0); im['bufferView'] = add(B[o:o + v['byteLength']], {})
    j['bufferViews'] = NV; bn = b''.join(parts); bn += b'\0' * (-len(bn) % 4); j['buffers'] = [{'byteLength': len(bn)}]; js = json.dumps(j, separators=(',', ':')).encode(); js += b' ' * (-len(js) % 4)
    open(out, 'wb').write(struct.pack('<4sII', b'glTF', 2, 28 + len(js) + len(bn)) + struct.pack('<I4s', len(js), b'JSON') + js + struct.pack('<I4s', len(bn), b'BIN\0') + bn)
if __name__ == '__main__':
    a = sys.argv; r0 = medir(Modelo(a[1])); c = reparar(a[1], a[2], *(float(x) for x in a[3:4]), **({'its': int(a[4])} if len(a) > 4 else {})); r1 = medir(Modelo(a[2])); f = lambda r: (sum(v[0] for v in r.values()), round(max(v[1] for v in r.values())))
    print(os.path.basename(a[1])[:-4], 'cortes', c[0], 'tapas', c[1], '| triángulos feos', f(r0)[0], '->', f(r1)[0], '| peor', f(r0)[1], '->', f(r1)[1], '%', flush=True)
