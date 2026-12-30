# Carl Galáctico: pone puntos de dado (con su halo morado, como los demás) en los lados de la cabeza que venían lisos. Se pinta en la textura, por posición 3D.
# Uso: python3 sk_carl_galaxia_pintar.py normalizado.glb salida.glb [lados: L R]
import sys, numpy as np, trimesh, io
from PIL import Image
sc = trimesh.load(sys.argv[1]); g = next(iter(sc.geometry.values())); T = next(sc.graph.get(n)[0] for n in sc.graph.nodes_geometry); V = trimesh.transform_points(np.asarray(g.vertices), T); F = np.asarray(g.faces); UV = np.asarray(g.visual.uv)
lo, hi = V.min(0), V.max(0); k = hi[1] - lo[1]; V = (V - [(lo[0] + hi[0]) / 2, lo[1], (lo[2] + hi[2]) / 2]) / k
im = np.asarray(g.visual.material.baseColorTexture.convert('RGB')).astype(float); H, W = im.shape[:2]; print('textura', W, H)
C = V[F].mean(1); N = np.cross(V[F[:, 1]] - V[F[:, 0]], V[F[:, 2]] - V[F[:, 0]]); N /= np.linalg.norm(N, axis=1)[:, None] + 1e-12
CY, R = .828, .032; D = .078; PIPS = {'L': [(-D, D), (0, 0), (D, -D)], 'R': [(-D, D), (D, -D)]}
for lado in sys.argv[3:] or ['L']:
    q = 1 if lado == 'L' else -1; sel = np.where((N[:, 0] * q > .6) & (C[:, 1] > .67) & (np.abs(C[:, 0] - .02) > .15) & (np.abs(C[:, 0] - .02) < .24))[0]; zz = V[F[sel]][:, :, 2]; cz = (zz.min() + zz.max()) / 2; print(lado, len(sel), 'z', zz.min().round(3), zz.max().round(3), 'y', V[F[sel]][:, :, 1].min().round(3), V[F[sel]][:, :, 1].max().round(3))
    for f in sel:
        u = UV[F[f]] * [W, H]; u[:, 1] = H - u[:, 1]; a, b = np.floor(u.min(0)).astype(int) - 2, np.ceil(u.max(0)).astype(int) + 3; X, Y = np.meshgrid(np.arange(max(a[0], 0), min(b[0], W)), np.arange(max(a[1], 0), min(b[1], H)))
        if not X.size: continue
        M = np.array([[u[1, 0] - u[0, 0], u[2, 0] - u[0, 0]], [u[1, 1] - u[0, 1], u[2, 1] - u[0, 1]]]); d = np.linalg.det(M)
        if abs(d) < 1e-9: continue
        px = np.stack([X.ravel() + .5 - u[0, 0], Y.ravel() + .5 - u[0, 1]]); st = np.linalg.solve(M, px); m = 1.5 / max(1, np.sqrt(abs(d))); w = np.stack([1 - st.sum(0), st[0], st[1]]); ok = (w > -m).all(0)
        if not ok.any(): continue
        P = w.T[ok] @ V[F[f]]; xi, yi = X.ravel()[ok], Y.ravel()[ok]; r = np.min([np.hypot(P[:, 2] - cz - pz, P[:, 1] - CY - py) for pz, py in PIPS[lado]], 0); c = im[yi, xi]
        h = np.clip(1 - (r - R) / .034, 0, 1) ** 2; borde = np.exp(-((r - R * 1.02) / .0045) ** 2); c = c * (1 - .72 * h[:, None]) + np.array([112, 40, 235]) * .72 * h[:, None]; c = c * (1 - .8 * borde[:, None]) + np.array([214, 120, 255]) * .8 * borde[:, None]
        n = np.clip((R - r) / .003 + .5, 0, 1)[:, None]; im[yi, xi] = c * (1 - n) + np.array([18, 15, 26]) * n
g.visual.material.baseColorTexture = Image.fromarray(im.clip(0, 255).astype('uint8')); open(sys.argv[2], 'wb').write(sc.export(file_type='glb'))
