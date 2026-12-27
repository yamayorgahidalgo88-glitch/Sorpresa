# Repinta las figuras de los lotes del usuario (gente de la historia) sin manchas: la textura original está proyectada de frente y en los bordes de cada pieza
# (pelo-cara, manga-mano, zapatos…) se mezclan los colores. Cada punto se asigna a un color de la figura y se reparte por la malla frenando en los pliegues,
# así el borde de cada color cae donde de verdad acaba la pieza. Lo que ya estaba limpio se queda con su textura.
#   python3.11 -I tools/repintar_figuras.py <carpeta del lote> nombre…     → f_<nombre>_lim.npz (lo usa tools/blender/historia_usuario.py)
import sys, os, numpy as np
from PIL import Image
from scipy import ndimage as nd
from scipy.sparse import coo_matrix, diags
from scipy.sparse.csgraph import dijkstra, connected_components
from scipy.spatial import cKDTree
from scipy.cluster.vq import kmeans2
L = sys.argv[1]; TEX = {}
AJ = {}   # ajustes por figura: PASOS (alcance), BETA (fuerza)
RET = {}  # zonas a mano: nombre -> [(lambda P, C, N: máscara, color 0-1)]
_t = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'limpiar_figuras.py')).read(); exec(_t[_t.index('piel = lambda'):_t.index('def limpia')])   # MAL, MORADO y RETOQUE: zonas señaladas a mano
VERDE, PIEL, MARRON = (.27, .36, .17), (.90, .62, .50), (.27, .15, .12)
BLANCO = (.90, .86, .93); morado = lambda C: (C[:, 2] > C[:, 1] + .08) & (C[:, 0] > C[:, 1] + .02) & (C[:, 1] < .6); rojo = lambda C: (C[:, 0] > .4) & (C[:, 1] < .38) & (C[:, 0] > C[:, 1] + .22)
def ESPEJO(x0, a, b, c, d):   # copia en el lado derecho (x de a a b, z de c a d) lo pintado en el izquierdo; x0 = eje de la cara
    z = lambda P: (P[:, 0] > a) & (P[:, 0] < b) & (P[:, 2] > c) & (P[:, 2] < d) & (P[:, 1] < np.median(P[:, 1]))
    def col(P, C, q): i = np.nonzero((P[:, 0] < x0) & (P[:, 1] < np.median(P[:, 1])))[0]; v = C[i[cKDTree(P[i][:, [0, 2]]).query(np.c_[2 * x0 - P[q, 0], P[q, 2]], k=3)[1]]].mean(1); return v
    return (lambda P, C, N: z(P), col)
RET.update({
 'soldado': [(lambda P, C, N: (P[:, 0] < .125) & (P[:, 2] > .19) & (P[:, 2] < .37), PIEL)],
 'kimono': [(lambda P, C, N: (P[:, 2] > .125) & (P[:, 2] < .215) & (P[:, 1] < np.median(P[:, 1]) + .1) & (C[:, 0] > .75) & (C[:, 2] < C[:, 1] + .13), (.97, .47, .72))],
 'reyp': [(lambda P, C, N: (P[:, 2] > .36) & (P[:, 2] < .66) & morado(C) & (C.max(1) > .25), BLANCO)],
 'tenis': [(lambda P, C, N: (P[:, 2] > .52) & rojo(C) & (P[:, 0] > .3), MARRON), (lambda P, C, N: (P[:, 2] > .9) & (C[:, 2] > C[:, 0] + .05) & (C.max(1) < .7), MARRON)],
 'princesa': [(lambda P, C, N: (P[:, 2] > .42) & (P[:, 0] > .3) & rojo(C) & (C[:, 1] < .28), MARRON)],
 'galan': [(lambda P, C, N: (P[:, 0] > .36) & ((P[:, 2] > .08) & (P[:, 2] < .29) | (P[:, 2] > .4) & (P[:, 2] < .6)) & (C.max(1) < .62), BLANCO)],
 'astronauta': [(lambda P, C, N: (P[:, 2] > .93) & (C[:, 0] > C[:, 2] + .04), BLANCO)],
 'minero': [(lambda P, C, N: (P[:, 2] > .9) & (N[:, 2] > .25) & (C.max(1) - C.min(1) < .33) & (np.abs(P[:, 0] - .3) > .0) & (P[:, 1] > .12), (.93, .58, .16))],
 'maestro': [(lambda P, C, N: (P[:, 0] < .055) & (P[:, 2] > .348) & (P[:, 2] < .46), (.70, .05, .14)), (lambda P, C, N: (P[:, 0] < .055) & (P[:, 2] > .305) & (P[:, 2] <= .348), (.93, .60, .20))],
 'voley': [(lambda P, C, N: (P[:, 0] > P[:, 0].max() - .1) & (P[:, 2] < .62) & ((C[:, 0] < .75) | rojo(C)) & (C[:, 0] > C[:, 2] + .02), PIEL)],
 'fantasma': [ESPEJO(.4235, .46, .72, .58, .80)], 'reyfantasma': [ESPEJO(.306, .32, .47, .55, .70), (lambda P, C, N: (P[:, 2] > .38) & (P[:, 2] < .56) & (C.max(1) < .5) & (P[:, 1] < np.median(P[:, 1])) & ((P[:, 0] < .2) | (P[:, 0] > .4)), (.93, .68, .25)), (lambda P, C, N: (P[:, 2] < .14) & ((C.max(1) < .8) | (C[:, 2] < C[:, 0] + .08)), (.62, .85, .97))],   # el ojo derecho estaba a medio pintar: copia del izquierdo
})
lin = lambda D: np.where(D <= .04045, D / 12.92, ((D + .055) / 1.055) ** 2.4)
def lab(C):
    X = lin(np.clip(C, 0, 1)) @ np.array([[.4124, .3576, .1805], [.2126, .7152, .0722], [.0193, .1192, .9505]]).T / (.9505, 1, 1.089); f = np.where(X > .008856, np.cbrt(X), 7.787 * X + 16 / 116)
    return np.stack([116 * f[:, 1] - 16, 500 * (f[:, 0] - f[:, 1]), 200 * (f[:, 1] - f[:, 2])], 1)
def hace(n, PASOS=3, BETA=4., PL=9., K=22, UNE=11, CHICO=.0012, FU=5., LIBRE=.014, R=560):
    d = np.load(f'{L}/f_{n}.npz'); V, F, uv, l = d['V'].astype(float), d['F'], d['uv'], str(d['l']); V = V - V.min(0); V /= V[:, 2].max()
    if l not in TEX: TEX[l] = np.asarray(Image.open(f'{L}/{l}_tex.png').convert('RGB')).astype(np.float32) / 255
    T = TEX[l]; S = T.shape[0]; _, w = np.unique(np.round(V * 8000).astype(np.int64), axis=0, return_inverse=True); w = w.ravel(); G = w[F]; k = w.max() + 1; P = np.zeros((k, 3)); P[w] = V
    c = uv.mean(1, keepdims=True); q = uv * .7 + c * .3; col = T[np.clip(((1 - q[..., 1]) * S).astype(int), 0, S - 1), np.clip((q[..., 0] * S).astype(int), 0, S - 1)]; m = np.bincount(G.ravel(), minlength=k)
    C = np.stack([np.bincount(G.ravel(), col[..., i].ravel(), k) / np.maximum(m, 1) for i in range(3)], 1)
    fn = np.cross(P[G[:, 1]] - P[G[:, 0]], P[G[:, 2]] - P[G[:, 0]]); ar = np.linalg.norm(fn, axis=1); A = np.bincount(G.ravel(), np.repeat(ar, 3), k); N = np.stack([np.bincount(G.ravel(), np.repeat(fn[:, i], 3), k) for i in range(3)], 1); N /= np.linalg.norm(N, axis=1, keepdims=True) + 1e-12
    E = np.concatenate([G[:, [0, 1]], G[:, [1, 2]], G[:, [2, 0]]]); E = np.unique(np.sort(E, 1), axis=0); E = E[E[:, 0] != E[:, 1]]; a, z = E.T; dv = P[z] - P[a]; lg = np.linalg.norm(dv, axis=1) + 1e-9
    # pliegue hacia dentro (donde se juntan dos piezas): frena; el que va hacia fuera, casi nada
    hueco = np.maximum(0, ((N[z] - N[a]) * dv).sum(1) / lg * -1); dob = 1 - (N[a] * N[z]).sum(1); we = np.exp(-PL * hueco - 1.5 * dob) + .004
    W = coo_matrix((np.r_[we, we], (np.r_[a, z], np.r_[z, a])), shape=(k, k)).tocsr(); W = diags(1 / np.maximum(np.asarray(W.sum(1)).ravel(), 1e-9)) @ W
    # lo que se ve bien de frente (se mira hacia +Y)
    ix = (P[:, 0] * R).astype(int) + 8; iz = (P[:, 2] * R).astype(int) + 8; Z = np.full((iz.max() + 9, ix.max() + 9), 9.); np.minimum.at(Z, (iz, ix), P[:, 1]); cc = P[G].mean(1); np.minimum.at(Z, ((cc[:, 2] * R).astype(int) + 8, (cc[:, 0] * R).astype(int) + 8), cc[:, 1]); Z = nd.grey_closing(Z, 3)
    vis = (N[:, 1] < -.12) & (P[:, 1] <= Z[iz, ix] + .012); B = 5; borde = P[:, 1] - nd.minimum_filter(Z, 2 * B + 1)[iz, ix] > .02 + 1.6 * B / R * np.sqrt(np.maximum(1 / np.maximum(N[:, 1] ** 2, .02) - 1, 0)); conf = vis * np.clip((-N[:, 1] - .25) / .4, 0, 1) * np.where(borde, .15, 1.)
    if n in MAL: conf = conf * ~MAL[n](P, C)
    if n in MORADO: conf = conf * ~((C[:, 2] - C[:, 1] > .45 * C[:, 2]) & (C[:, 0] > C[:, 1] + .05) & (C[:, 2] > C[:, 0] * .95) & (C[:, 2] > .2))
    # colores de la figura
    X = lab(C) * (.55, 1, 1); rs = np.random.default_rng(3); I = np.nonzero(conf > .7)[0]; I = rs.choice(I, min(len(I), 22000), replace=False); ce, la = kmeans2(X[I], K, seed=4, minit='++'); nu = np.bincount(la, minlength=K); ce = ce[nu > 0]; nu = nu[nu > 0]
    while len(ce) > 2:   # junta los que son casi iguales
        D = np.linalg.norm(ce[:, None] - ce[None], axis=2) + np.eye(len(ce)) * 999; i, j = np.unravel_index(D.argmin(), D.shape)
        if D[i, j] > UNE: break
        ce[i] = (ce[i] * nu[i] + ce[j] * nu[j]) / (nu[i] + nu[j]); nu[i] += nu[j]; ce = np.delete(ce, j, 0); nu = np.delete(nu, j)
    ci = ce * (.6, 1, 1); fam = np.arange(len(ce)); dd = np.linalg.norm(ci[:, None] - ci[None], axis=2); fam = connected_components(coo_matrix((dd < 17) & (np.abs(ce[:, None, 0] - ce[None, :, 0]) < 16)), directed=False)[1]   # tonos del mismo color (luz y sombra): entre ellos no hay borde
    D2 = ((X[:, None] - ce[None]) ** 2).sum(2); U = np.exp(-D2 / (2 * 9 ** 2)); U /= U.sum(1, keepdims=True) + 1e-9; U *= (conf * (conf > .3))[:, None]; l0 = D2.argmin(1)
    U = np.stack([U[:, fam == f].sum(1) for f in range(fam.max() + 1)], 1); l0 = fam[l0]; Q = U.copy()
    for t in range(26):
        H = Q
        for _ in range(PASOS): H = W @ H
        H = H / (H.sum(1, keepdims=True) + 1e-9); Q = np.exp(BETA * H + FU * U); Q /= Q.sum(1, keepdims=True)
        Q = Q ** 1.5; Q /= Q.sum(1, keepdims=True)
    nue = Q.argmax(1)
    # detalles sueltos de verdad (boca, botones, letras): isla dentro de un solo color y lejos de los bordes → se quedan como estaban
    e0 = E[l0[a] == l0[z]]; isla = connected_components(coo_matrix((np.ones(len(e0)), e0.T), shape=(k, k)), directed=False)[1]; bor = np.zeros(k, bool); x = nue[a] != nue[z]; bor[a[x]] = bor[z[x]] = True; bor |= ~vis | borde; dist = dijkstra(coo_matrix((np.r_[lg, lg], (np.r_[a, z], np.r_[z, a])), shape=(k, k)).tocsr(), indices=np.nonzero(bor)[0], min_only=True, limit=.05); dist[~np.isfinite(dist)] = .05
    cam = (nue != l0) & vis; lejos = np.full(isla.max() + 1, 9.); np.minimum.at(lejos, isla[cam], dist[cam]); vuelve = cam & (lejos[isla] > .012); nue[vuelve] = l0[vuelve]
    e1 = E[nue[a] == nue[z]]; isla = connected_components(coo_matrix((np.ones(len(e1)), e1.T), shape=(k, k)), directed=False)[1]; tam = np.bincount(isla, A); 
    for i in np.nonzero(tam < CHICO * A.sum())[0]:   # motas que quedan pegadas a un borde
        q = isla == i
        if vuelve[q].any() or not (dist[q] < .008).any(): continue
        ve = E[q[a] != q[z]]; ot = np.where(q[ve[:, 0]], ve[:, 1], ve[:, 0]); 
        if len(ot): nue[q] = np.bincount(nue[ot], weights=A[ot]).argmax()
    # color de lo repintado: el de los puntos buenos más cercanos de su mismo color
    e2 = E[(l0[a] == l0[z]) & vis[a] & vis[z]]; isl = connected_components(coo_matrix((np.ones(len(e2)), e2.T), shape=(k, k)), directed=False)[1]; t2 = np.bincount(isl, A) / A.sum(); me = lambda v: np.bincount(isl, v) / np.maximum(np.bincount(isl), 1)
    cej = (t2 > .00025) & (t2 < .012) & (me(X[:, 0]) < 13) & (me(P[:, 2]) > .55) & (me(conf) > .45); q = cej[isl] & vis; nue[q] = l0[q]; vuelve |= q & (conf > .3)   # ojos y cejas: intocables
    ma = conf < .3; dm = dijkstra(coo_matrix((np.r_[lg, lg], (np.r_[a, z], np.r_[z, a])), shape=(k, k)).tocsr(), indices=np.nonzero(ma)[0], min_only=True, limit=.05); q = ~(dm < LIBRE) & (conf > .6); nue[q] = l0[q]; vuelve |= q   # el centro de cada pieza ya está bien pintado: no se toca
    x = nue[a] != nue[z]; bor = np.zeros(k, bool); bor[a[x]] = bor[z[x]] = True
    for _ in range(1): y = bor[a] | bor[z]; bor[a[y]] = bor[z[y]] = True
    bien = (nue == l0) & (conf > .42) & ~bor | vuelve & vis; mis = E[nue[a] == nue[z]]; ll = np.linalg.norm(P[mis[:, 0]] - P[mis[:, 1]], axis=1) + 1e-6
    Ad = coo_matrix((np.r_[ll, ll], (np.r_[mis[:, 0], mis[:, 1]], np.r_[mis[:, 1], mis[:, 0]])), shape=(k, k)).tocsr(); ds, _, src = dijkstra(Ad, indices=np.nonzero(bien)[0], min_only=True, return_predecessors=True); D = C.copy(); ok = np.isfinite(ds) & ~bien; D[ok] = C[src[ok]]
    for i in range(fam.max() + 1):   # trozos sin ningún punto bueno: el mismo color más cercano en el espacio
        q = np.nonzero(~np.isfinite(ds) & (nue == i))[0]; b = np.nonzero(bien & (nue == i))[0]
        if len(q): D[q] = C[b[cKDTree(P[b]).query(P[q], k=min(6, len(b)))[1]]].reshape(len(q), -1, 3).mean(1) if len(b) else D[q]
    aa, zz = np.r_[mis[:, 0], mis[:, 1]], np.r_[mis[:, 1], mis[:, 0]]; g = np.bincount(aa, minlength=k) + 1.
    for _ in range(30): M = np.stack([(np.bincount(aa, D[zz, i], k) + D[:, i]) / g for i in range(3)], 1); D[~bien] = M[~bien]
    for f, co in [(lambda P, C, N, g=g: g(P, C), c) for g, c in RETOQUE.get(n, [])] + RET.get(n, []): q = f(P, np.where(bien[:, None], C, D), N); D[q] = co(P, np.where(bien[:, None], C, D), q) if callable(co) else co; bien &= ~q
    mk = (~bien).astype(np.float32); np.savez_compressed(f'{L}/f_{n}_lim.npz', col=lin(D)[G].astype(np.float32), mk=mk[G]); print(n, len(ce), fam.max() + 1, 'colores', f'{bien.mean():.2f} tal cual', flush=True)
for n in sys.argv[2:]: hace(n, **AJ.get(n, {}))
