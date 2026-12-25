# Limpia la pintura de las figuras de los dos lotes del usuario (gente de la historia). La textura está proyectada de frente: en los costados y en los bordes
# de cada pieza (manga delante del cuerpo, capucha delante de la cara…) se cuela el color de lo que hay al lado. Aquí se busca qué puntos se ven bien de frente
# y a los demás se les pone el color del punto bueno más cercano de su misma superficie.   python3 -I tools/limpiar_figuras.py <carpeta del lote> nombre…
# Guarda f_<nombre>_lim.npz (color y máscara por vértice de cada cara); historia_usuario.py lo usa solo si existe.
import sys, numpy as np
from PIL import Image
from scipy import ndimage as nd
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import dijkstra, connected_components
L = sys.argv[1]; TEX = {}
OPC = {k: dict(B=3, SALTO=.03) for k in ('cientifico', 'verde')}   # gafas finas: más suave
piel = lambda C: (C[:, 0] > .5) & (C[:, 1] > .32) & (C[:, 0] - C[:, 2] > .12)
MAL = {   # manchas sueltas que quedan de frente: qué puntos son (P de 0 a 1 de alto) y se repintan con lo de alrededor
    'encapuchado': lambda P, C: (C[:, 0] > .3) & (C[:, 1] < .16) & (C[:, 0] - C[:, 2] > .08) & (P[:, 2] < .62) | piel(C) & ((P[:, 2] < .56) & (P[:, 0] > .34) & (P[:, 2] > .4) | (P[:, 2] < .22)),
    'calavera': lambda P, C: piel(C) & (P[:, 2] < .12) | piel(C) & (P[:, 2] > .4) & (P[:, 2] < .52) & (P[:, 0] > .16) & (P[:, 0] < .26),
    'mochila': lambda P, C: (P[:, 2] > .84) & (C[:, 0] > .46), 'galan': lambda P, C: (P[:, 2] > .87) & (C[:, 0] < .72) | (P[:, 2] > .4) & (P[:, 2] < .64) & (P[:, 0] > .40) & (C.max(1) < .82) | (P[:, 2] > .52) & (P[:, 2] < .6) & (P[:, 0] < .13) & (C.max(1) < .82),
    'croupier': lambda P, C: (P[:, 2] > .8) & (P[:, 0] < .27) & (C[:, 0] < .75) & (C[:, 0] > .45), 'voley': lambda P, C: (P[:, 0] > .5) & (P[:, 2] < .5) & (C[:, 0] < .6) & (C[:, 0] > C[:, 2] + .1),
    'ajedrez': lambda P, C: (P[:, 2] > .955) & (C[:, 0] < .7) | (P[:, 2] > .955) & (C[:, 2] > .5), 'portero': lambda P, C: (P[:, 2] > .55) & (P[:, 2] < .68) & (P[:, 0] < .16) & (C.max(1) < .86), 'pirata': lambda P, C: (P[:, 2] < .1) & (C[:, 2] > .4),
    'sheriff': lambda P, C: (P[:, 2] < .1) & (C[:, 2] > .3), 'bruja': lambda P, C: (P[:, 2] > .72) & piel(C) & (C[:, 1] < .62), 'reyp': lambda P, C: (P[:, 2] > .4) & (P[:, 2] < .56) & (P[:, 0] < .36) & (C[:, 2] > C[:, 1] + .07) & (C[:, 1] > .5) | (P[:, 2] > .8) & (C[:, 0] < .84) & (C[:, 0] > .35), 'rojo': lambda P, C: (P[:, 2] > .42) & (P[:, 2] < .54) & piel(C) & (P[:, 0] > .2) & (P[:, 0] < .34),
    'muneco': lambda P, C: (P[:, 2] > .93) & (C[:, 1] < .62), 'ninjaverde': lambda P, C: piel(C) & (P[:, 2] < .6) & (C[:, 0] > C[:, 1] + .1),
    'soldado': lambda P, C: (P[:, 2] < .1) & (C[:, 0] > .45) | (P[:, 0] < .16) & (P[:, 2] > .2) & (P[:, 2] < .42) & (C[:, 1] > C[:, 0] * .8) & (C[:, 0] > .3), 'aviador': lambda P, C: (P[:, 2] > .93) & (C.max(1) > .4), 'embozado': lambda P, C: (P[:, 2] > .74) & (C.max(1) > .38), 'bufon': lambda P, C: (P[:, 2] > .72) & (C.max(1) < .42), 'hechicero': lambda P, C: (P[:, 0] < .22) & (P[:, 2] > .72) & (C[:, 0] > C[:, 2] - .05),
    'criap': lambda P, C: (P[:, 2] < .32) & (C.max(1) < .84) & (C.min(1) > .25)}
MORADO = 'caballero soldado minero forajido obrero vaquero'.split()   # no llevan nada morado: ese tono es siempre una mancha del borde
ALA = (lambda P, C: (P[:, 2] > .69) & ((P[:, 0] < .17) | (P[:, 0] > .49)) & (C[:, 0] > .4), (.30, .16, .11))   # el ala del sombrero por debajo
CASCO = lambda P: ((P[:, 0] - .31) / .222) ** 2 + ((P[:, 1] - .29) / .235) ** 2 + ((P[:, 2] - .66) / .19) ** 2 < 1.12   # la bola del casco del caballero, sin el penacho
AZUL, ACERO = (.13, .36, .86), (.56, .55, .66); AZ = lambda C: C[:, 2] > C[:, 0] + .22
CABALLERO = [   # de espaldas (minijuego del galope): casco y hombros de acero, penacho y capa azules, sin parches
    (lambda P, C: (P[:, 2] > .5) & CASCO(P) & ((P[:, 1] > .27) | AZ(C)), ACERO), (lambda P, C: (P[:, 2] > .74) & ~CASCO(P) & (P[:, 1] > .3), AZUL),
    (lambda P, C: (P[:, 2] > .37) & (P[:, 2] < .54) & ((P[:, 1] > .36) | (P[:, 0] > .42) & (C[:, 0] > C[:, 2] + .04) & (C.max(1) < .5) & (P[:, 1] > .14)), ACERO),
    (lambda P, C: (P[:, 2] > .035) & (P[:, 2] <= .4) & (P[:, 1] > .405), AZUL), (lambda P, C: (P[:, 2] < .05) & (P[:, 1] < .43) & (P[:, 0] > .09) & AZ(C), ACERO)]
RETOQUE = {'caballero': CABALLERO, 'forajido': [ALA], 'vaquero': [ALA, (lambda P, C: (P[:, 2] > .555) & (P[:, 2] < .665) & (P[:, 0] > .18) & (P[:, 0] < .52) & (C[:, 0] - C[:, 1] < np.where(P[:, 2] > .59, .8, .5)) & (C.max(1) > .34), (.93, .73, .63))]}   # zona que se pinta de un color fijo (la boca del vaquero venía manchada)
def limpia(n, R=560, NY=.52, B=7, SALTO=.012, CH=.0016):
    d = np.load(f'{L}/f_{n}.npz'); V, F, uv, l = d['V'].astype(float), d['F'], d['uv'], str(d['l'])
    V = (V - V.min(0)); V /= V[:, 2].max()
    if l not in TEX: TEX[l] = np.asarray(Image.open(f'{L}/{l}_tex.png').convert('RGB')).astype(np.float32) / 255
    T = TEX[l]; S = T.shape[0]
    _, w = np.unique(np.round(V * 8000).astype(np.int64), axis=0, return_inverse=True); w = w.ravel(); G = w[F]; k = w.max() + 1; P = np.zeros((k, 3)); P[w] = V
    # color de cada vértice: media de sus esquinas, metidas un poco hacia dentro de la cara (la costura del UV trae el vecino)
    c = uv.mean(1, keepdims=True); q = uv * .7 + c * .3; col = T[np.clip(((1 - q[..., 1]) * S).astype(int), 0, S - 1), np.clip((q[..., 0] * S).astype(int), 0, S - 1)]
    C = np.zeros((k, 3)); m = np.bincount(G.ravel(), minlength=k); [C.__setitem__((slice(None), i), np.bincount(G.ravel(), col[..., i].ravel(), k) / np.maximum(m, 1)) for i in range(3)]
    e1, e2 = P[G[:, 1]] - P[G[:, 0]], P[G[:, 2]] - P[G[:, 0]]; fn = np.cross(e1, e2); N = np.zeros((k, 3)); [np.add.at(N, G[:, i], fn) for i in range(3)]; N /= np.linalg.norm(N, axis=1, keepdims=True) + 1e-12
    # profundidad vista de frente (se mira hacia +Y)
    ix = (P[:, 0] * R).astype(int) + 8; iz = (P[:, 2] * R).astype(int) + 8; Z = np.full((iz.max() + 9, ix.max() + 9), 9.); cc = P[G].mean(1); np.minimum.at(Z, (iz, ix), P[:, 1]); np.minimum.at(Z, ((cc[:, 2] * R).astype(int) + 8, (cc[:, 0] * R).astype(int) + 8), cc[:, 1])
    Z = nd.grey_closing(Z, 3); cerca = nd.minimum_filter(Z, 2 * B + 1)
    bien = (N[:, 1] < -NY) & (P[:, 1] <= Z[iz, ix] + .012) & (P[:, 1] - cerca[iz, ix] < SALTO + 1.6 * B / R * np.sqrt(np.maximum(1 / np.maximum(N[:, 1] ** 2, .02) - 1, 0)))
    E = np.concatenate([G[:, [0, 1]], G[:, [1, 2]], G[:, [2, 0]]]); E = np.unique(np.sort(E, 1), axis=0); E = E[E[:, 0] != E[:, 1]]; lg = np.linalg.norm(P[E[:, 0]] - P[E[:, 1]], axis=1); lg = lg * (1 + 6 * np.clip(1 - (N[E[:, 0]] * N[E[:, 1]]).sum(1), 0, 1)) + 1e-6
    if n in MAL: bien &= ~MAL[n](P, C)
    if n in MORADO: bien &= ~((C[:, 2] - C[:, 1] > .45 * C[:, 2]) & (C[:, 0] > C[:, 1] + .05) & (C[:, 2] > C[:, 0] * .95) & (C[:, 2] > .2))
    for _ in range(1):   # trocitos de otro color pegados a la zona mala: también son mancha (los ojos, la boca o los botones no la tocan)
        e = E[bien[E[:, 0]] & bien[E[:, 1]] & (((C[E[:, 0]] - C[E[:, 1]]) ** 2).sum(1) < .0035)]; lab = connected_components(coo_matrix((np.ones(len(e)), (e[:, 0], e[:, 1])), shape=(k, k)), directed=False)[1]
        tam = np.bincount(lab, bien, len(lab)); x = E[bien[E[:, 0]] != bien[E[:, 1]]]; toca = np.bincount(lab[np.where(bien[x[:, 0]], x[:, 0], x[:, 1])], minlength=len(lab))
        med = lambda v: np.bincount(lab, v * bien, len(lab)) / np.maximum(tam, 1); osc = med(C.max(1)) < .2; arriba = med(N[:, 2]) > .38   # lo oscuro no se toca (ojos y cejas); lo alto de la cabeza sale peor pintado
        n0 = bien.sum(); malo = ~osc & (((tam < CH * n0) & (toca > 1.3 * np.sqrt(np.maximum(tam, 1)))) | arriba & (tam < .008 * n0) & (toca > .5 * np.sqrt(np.maximum(tam, 1)))); bien &= ~malo[lab]
    A = coo_matrix((np.r_[lg, lg], (np.r_[E[:, 0], E[:, 1]], np.r_[E[:, 1], E[:, 0]])), shape=(k, k)).tocsr()
    dist, _, src = dijkstra(A, indices=np.nonzero(bien)[0], min_only=True, return_predecessors=True)
    ok = np.isfinite(dist) & ~bien; from scipy.spatial import cKDTree
    D = C.copy(); D[ok] = C[src[ok]]; sol = ~np.isfinite(dist); b = np.nonzero(bien)[0]; D[sol] = C[b[cKDTree(P[b]).query(P[sol])[1]]]
    for _ in range(10):   # suaviza lo rellenado sin mezclar colores distintos
        a, z = np.r_[E[:, 0], E[:, 1]], np.r_[E[:, 1], E[:, 0]]; p = np.exp(-((D[a] - D[z]) ** 2).sum(1) / .012); s = np.bincount(a, p, k) + 1; M = np.stack([(np.bincount(a, p * D[z, i], k) + D[:, i]) / s for i in range(3)], 1); D[~bien] = M[~bien]
    for f, c in RETOQUE.get(n, []): q = f(P, np.where(bien[:, None], C, D)); D[q] = c; bien &= ~q
    lin = np.where(D <= .04045, D / 12.92, ((D + .055) / 1.055) ** 2.4); mk = (~bien).astype(np.float32)
    np.savez_compressed(f'{L}/f_{n}_lim.npz', col=lin[G].astype(np.float32), mk=mk[G]); print(n, f'{bien.mean():.2f} bien')
for n in sys.argv[2:]: limpia(n, **OPC.get(n, {}))
