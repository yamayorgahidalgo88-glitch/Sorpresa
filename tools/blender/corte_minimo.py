# Elige por dónde separar las piezas de un personaje para que NO se vea: corte mínimo sobre la malla, barato en la tela oscura y en los pliegues, carísimo en oro/blanco.
# etiquetas(P, F, N, col, pasos, base): P vértices, F caras, N normales de cara, col color 0-1 por cara; pasos = [(hueso, semilla_sí, semilla_no)] por cara. Devuelve el hueso de cada cara.
import numpy as np
from scipy.sparse import csr_matrix
from scipy.sparse.csgraph import maximum_flow, breadth_first_order
def etiquetas(P, F, N, col, pasos, base, oscuro=.3, tela=.04, pliegue=.15):
    C = P[F].mean(1); lum = col.max(1); m = len(F); _, u = np.unique(np.round(P, 5), axis=0, return_inverse=True); u = u.ravel()
    A = np.sort(np.c_[u[F][:, [0, 1, 1, 2, 2, 0]].reshape(-1, 2)], axis=1); f = np.repeat(np.arange(m), 3); L = np.linalg.norm(P[F][:, [0, 1, 2]] - P[F][:, [1, 2, 0]], axis=2).ravel()
    o = np.lexsort((A[:, 1], A[:, 0])); s = (A[o][1:] == A[o][:-1]).all(1); a, b, L = f[o][:-1][s], f[o][1:][s], L[o][:-1][s]
    conc = ((C[b] - C[a]) * N[a]).sum(1) / (np.linalg.norm(C[b] - C[a], axis=1) + 1e-9) > .12
    w = L * np.where(np.maximum(lum[a], lum[b]) < oscuro, tela, 1) * np.where(conc, pliegue, 1); w = np.maximum(1, w * 2e5).astype(np.int32)
    lab = np.array([base] * m, dtype=object)
    for h, si, no in pasos:
        si = si & ~no; S, Z = m, m + 1; big = 10 ** 8; i, j = np.where(si)[0], np.where(no)[0]
        g = csr_matrix((np.r_[w, w, np.full(len(i), big), np.full(len(j), big)].astype(np.int32), (np.r_[a, b, np.full(len(i), S), j], np.r_[b, a, i, np.full(len(j), Z)])), (m + 2, m + 2))
        r = maximum_flow(g, S, Z); R = g - r.flow; R.data[R.data <= 0] = 0; R.eliminate_zeros(); al = breadth_first_order(R, S, return_predecessors=False); q = np.zeros(m + 2, bool); q[al] = True; lab[q[:m]] = h
        print('corte', h, q[:m].sum(), 'coste', r.flow_value)
    return lab
