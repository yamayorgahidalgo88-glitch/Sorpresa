# Historia de Los Sin Descanso: «cuando estaban vivos». Repinta los modelos del juego (Wirex-ciervo de marrón, Artur de acero y con cara) y los deja como figuras f_<n>.npz + <n>_tex.png
# para historia_usuario_pj.py (QUIEN).   python3 tools/blender/descanso_texturas.py <carpeta del lote> [ciervo arturo jessviva]
import sys, json, struct, io, numpy as np
from PIL import Image
from scipy import ndimage as nd
L = sys.argv[1]; M = 'bestiario/assets/models/'
def lee(f):
    d = open(M + f + '.glb', 'rb').read(); n = struct.unpack('<I', d[12:16])[0]; j = json.loads(d[20:20 + n]); B = d[28 + n:]
    def acc(i):
        a = j['accessors'][i]; v = j['bufferViews'][a['bufferView']]; T = {5120: 'i1', 5121: 'u1', 5122: 'i2', 5123: 'u2', 5125: 'u4', 5126: 'f4'}[a['componentType']]; c = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}[a['type']]; o = v.get('byteOffset', 0) + a.get('byteOffset', 0); st = v.get('byteStride'); w = np.dtype(T).itemsize * c
        if st and st != w: return np.stack([np.frombuffer(B, T, c, o + k * st) for k in range(a['count'])]).astype(float)
        return np.frombuffer(B, T, a['count'] * c, o).reshape(-1, c).astype(float)
    p = j['meshes'][0]['primitives'][0]; assert 'KHR_draco_mesh_compression' not in p.get('extensions', {}); P = acc(p['attributes']['POSITION']); uv = acc(p['attributes']['TEXCOORD_0']); F = acc(p['indices']).astype(int).reshape(-1, 3); v = j['bufferViews'][j['images'][0]['bufferView']]; im = Image.open(io.BytesIO(B[v.get('byteOffset', 0):v.get('byteOffset', 0) + v['byteLength']])).convert('RGB')
    lo, hi = P.min(0), P.max(0); k = 1 / (hi[1] - lo[1]); P = (P - [(lo[0] + hi[0]) / 2, lo[1], (lo[2] + hi[2]) / 2]) * k; return P, F, uv, im
def posiciones(P, F, uv, N):   # posición 3D de cada punto de la textura
    O = np.full((N, N, 3), np.nan); U = uv * N
    for t in F:
        a, b, c = U[t]; x0, y0 = np.floor(np.minimum(np.minimum(a, b), c)).astype(int); x1, y1 = np.ceil(np.maximum(np.maximum(a, b), c)).astype(int); x0, y0 = max(x0, 0), max(y0, 0); x1, y1 = min(x1, N - 1), min(y1, N - 1)
        if x1 < x0 or y1 < y0: continue
        X, Y = np.meshgrid(np.arange(x0, x1 + 1) + .5, np.arange(y0, y1 + 1) + .5); D = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1])
        if abs(D) < 1e-9: continue
        w0 = ((b[1] - c[1]) * (X - c[0]) + (c[0] - b[0]) * (Y - c[1])) / D; w1 = ((c[1] - a[1]) * (X - c[0]) + (a[0] - c[0]) * (Y - c[1])) / D; w2 = 1 - w0 - w1; m = (w0 > -.02) & (w1 > -.02) & (w2 > -.02); O[y0:y1 + 1, x0:x1 + 1][m] = (w0[..., None] * P[t[0]] + w1[..., None] * P[t[1]] + w2[..., None] * P[t[2]])[m]
    v = np.isnan(O[..., 0]); i = nd.distance_transform_edt(v, return_distances=False, return_indices=True); return O[tuple(i)]
def rampa(t, S): S = np.array(S, float); x = np.linspace(0, 1, len(S)); return np.stack([np.interp(t, x, S[:, i]) for i in range(3)], -1)
def pon(o, m, c, b=1.2): m = nd.gaussian_filter(m.astype(float), b)[..., None]; return o * (1 - m) + np.array(c) * m
def guarda(n, P, F, uv, o, quita=None):
    if quita is not None: c = P[F].mean(1); F = F[~quita(*c.T)]
    u, i = np.unique(F.ravel(), return_inverse=True); V = P[u]; V = np.stack([V[:, 0], -V[:, 2], V[:, 1]], 1); w = uv[F].copy(); w[..., 1] = 1 - w[..., 1]
    Image.fromarray(np.clip(o, 0, 255).astype(np.uint8)).save(f'{L}/{n}_tex.png'); np.savez(f'{L}/f_{n}.npz', V=V, F=i.reshape(-1, 3).astype(np.int32), uv=w, l=n); print(n, len(F), V.min(0).round(3), V.max(0).round(3))
def ciervo():
    P, F, uv, im = lee('wyrex_ciervo'); N = 1024; a = np.asarray(im.resize((N, N))).astype(float); X, Y, Z = np.moveaxis(posiciones(P, F, uv, N), 2, 0); l = a @ [.3, .59, .11]; lo, hi = np.percentile(l, 3), np.percentile(l, 97); t = np.clip((l - lo) / (hi - lo), 0, 1)
    o = rampa(t, [(92, 50, 26), (140, 82, 44), (178, 112, 64), (206, 150, 96)]); r = np.random.default_rng(1).normal(0, 1, (N, N)); o += nd.gaussian_filter(r, 3)[..., None] * 60
    o = pon(o, (Y > .738), rampa(np.clip((t - .3) / .7, 0, 1), [(150, 112, 72), (206, 172, 124), (238, 214, 172)]), 2)
    cl = np.maximum(np.exp(-(((X - .083) / .06) ** 2 + ((Y - .27) / .055) ** 2)) * (Z < .2) * (Z > -.3), np.exp(-(((X - .083) / .045) ** 2 + ((Y - .40) / .10) ** 2)) * (Z > .1)); o = pon(o, np.clip(cl * 1.5 - .15, 0, 1), (240, 218, 180), 5); o = pon(o, (Z < -.33) & (Y > .38), (246, 232, 206), 4)
    b = a.min(2) > 200; ojo = b & (Y > .55) & (Y < .72) & (np.abs(X) > .035); lab, k = nd.label(ojo); ojo = nd.binary_dilation(ojo, iterations=5); o = pon(o, nd.binary_dilation(ojo, iterations=7), (74, 40, 22), 2); o = pon(o, ojo, (18, 13, 14), 1)
    for s in (-1, 1):
        q = ojo & (X * s > 0)
        if q.any(): cy, cz = Y[q].mean(), Z[q].mean(); o = pon(o, q & ((Y - cy - .016) ** 2 + (Z - cz - .008) ** 2 < .0105 ** 2), (255, 255, 255), .8)
    o = pon(o, (Z > .372) & (Y > .53), (44, 28, 26), 2); o = pon(o, Y < .062, (48, 34, 28), 2); 
    # al modelo le falta una rodaja (x > 0,237): cuerpo y cabeza se rehacen con el espejo de su lado bueno (la cabeza está un poco girada: su plano también)
    c = P[F].mean(1); p0 = np.array([.055, 0, .17]); nn = np.array([.23, 0, .041]); nn /= np.linalg.norm(nn); d = lambda q: (q - p0) @ nn; cz = P.copy(); cz -= 2 * d(P)[:, None] * nn; cu = P.copy(); cu[:, 0] = .166 - cu[:, 0]
    # se conserva todo menos lo que la rodaja cortó: asta, oreja y pata trasera de ese lado, que salen del espejo
    n = len(P); D = d(P)[F]; Y3 = P[F][..., 1]; Z3 = P[F][..., 2]; X3 = P[F][..., 0]
    asta = Y3.min(1) > .742; oreja = (Y3.max(1) > .63) & (Y3.min(1) <= .742); pata = (Y3.max(1) < .15) & (Z3.max(1) < -.05)
    casco = (Y3.max(1) < .085) & (Z3.max(1) < -.05); q0 = ~(asta & (D.max(1) > 0) & (Y3.min(1) > .775)) & ~(oreja & (D.min(1) > .128)); q1 = casco & (X3.max(1) < .083)
    a = np.unique(F[q1]); b = np.unique(F[casco & (X3.min(1) > .083)]); k = lambda I, e, f: f(P[I][P[I][:, 1] < .06][:, e]); cu = P.copy(); cu[:, 0] = k(b, 0, np.min) + k(a, 0, np.max) - cu[:, 0]; cu[:, 2] += (k(b, 2, np.min) + k(b, 2, np.max) - k(a, 2, np.min) - k(a, 2, np.max)) / 2; cu[:, 0] += np.clip(P[:, 1] - .05, 0, 1) * .10; print('casco', k(b, 0, np.min), k(a, 0, np.max), k(b, 2, np.min), k(b, 2, np.max), k(a, 2, np.min), k(a, 2, np.max)); q2 = asta & (D.max(1) < 0) | oreja & (D.max(1) < -.092)
    guarda('ciervo', np.r_[P, cu, cz], np.r_[F[q0], F[q1][:, ::-1] + n, F[q2][:, ::-1] + 2 * n], np.r_[uv, uv, uv], o)
def arturo():
    P, F, uv, im = lee('artur_anim'); N = 1024; a = np.asarray(im.resize((N, N))).astype(float); X, Y, Z = np.moveaxis(posiciones(P, F, uv, N), 2, 0); l = a @ [.3, .59, .11]; R, G, B = a[..., 0], a[..., 1], a[..., 2]; cian = (G - R > 40) & (B > 130); lila = (B > R) & (B - G > 14) & ~cian; mango = (R - B > 12) & ~cian
    o = a.copy(); t = np.clip((l - 45) / 110, 0, 1); ace = rampa(t, [(66, 74, 92), (128, 140, 160), (190, 200, 214), (240, 245, 250)]); o = pon(o, lila, ace, 1); np.savez(f'{L}/art_dbg.npz', P=np.stack([X, Y, Z], 2), a=a, cian=cian)
    tl = np.clip((l - 80) / 130, 0, 1); o = pon(o, cian & (Y > .70), rampa(tl, [(120, 14, 26), (206, 32, 44), (255, 96, 84)]), 1); o = pon(o, cian & (Y < .70), rampa(tl, [(120, 134, 156), (206, 216, 228), (250, 252, 255)]), 1); 
    o = pon(o, cian & (Y < .40) & (np.abs(X) < .17), rampa(tl, [(110, 14, 26), (190, 30, 44), (226, 62, 66)]), 1); o = pon(o, cian & (Y > .40) & (Y < .50) & (X > .0) & (X < .125), (255, 200, 60), 1); o = pon(o, cian & (X > .125) & (Y < .75), rampa(tl, [(120, 134, 156), (206, 216, 228), (250, 252, 255)]), 1)
    vis = (Z > .0) & (Y > .535) & (Y < .668) & (np.abs(X + .012) < .085); osc = vis & (lila & (l < 78) | cian); osc = nd.binary_closing(osc, iterations=4); o = pon(o, osc, (246, 196, 158), 1.5)
    for s in (-1, 1): q = vis & cian & ((X + .012) * s > 0); mx = X[q].mean(); o = pon(o, q & (np.abs(X - mx) < .0165) & (Y > .575) & (Y < .650), (24, 18, 26), 1)
    guarda('arturo', P, F, uv, o, lambda x, y, z: (y < .262) & (np.abs(x) < .175))
def jessviva():   # Jess antes de morir: piel y pelo de persona (morena pelirroja), ojos normales y sin humo
    import matplotlib.colors as mc
    P, F, uv, im = lee('jess_anim'); N = 1024; a = np.asarray(im.resize((N, N), Image.LANCZOS)).astype(float); X, Y, Z = np.moveaxis(posiciones(P, F, uv, N), 2, 0); H, S_, V = np.moveaxis(mc.rgb_to_hsv(np.clip(a / 255, 0, 1)), 2, 0)
    pelo = (H > .42) & (H < .56) & (S_ > .37) & (V > .38); piel = (H > .49) & (H < .60) & (S_ > .10) & (S_ < .37) & (V > .52); tela = (H > .565) & (H < .66) & (S_ > .36) & (V > .30)
    pelo = nd.binary_opening(pelo, iterations=2); piel &= ~pelo; t = np.clip((V - .45) / .5, 0, 1); o = a.copy()
    o = pon(o, tela, rampa(np.clip((V - .3) / .5, 0, 1), [(92, 30, 40), (156, 50, 58), (206, 92, 84)]), 1); o = pon(o, pelo, rampa(t, [(116, 34, 14), (196, 76, 26), (244, 142, 62)]), 1); o = pon(o, piel, rampa(np.clip((V - .52) / .42, 0, 1), [(176, 112, 82), (226, 164, 126), (250, 204, 168)]), 1)
    oj = nd.binary_opening((a.min(2) > 205) & (Y > .60) & (Y < .75), iterations=1); lab, k = nd.label(nd.binary_dilation(oj, iterations=3)); G = sorted(range(1, k + 1), key=lambda i: -(lab == i).sum())[:2]
    for i in G:
        q = lab == i; c = np.array([X[q].mean(), Y[q].mean(), Z[q].mean()]); r = np.sqrt((X - c[0]) ** 2 + ((Y - c[1]) * .8) ** 2 + (Z - c[2]) ** 2); print('ojo', c.round(3), q.sum()); q = nd.binary_dilation(q, iterations=4); o = pon(o, q & (r < .0175), (34, 92, 66), 1); o = pon(o, q & (r < .0125), (16, 12, 18), 1); w = np.sqrt((X - c[0]) ** 2 + (Y - c[1] - .008) ** 2 + (Z - c[2]) ** 2); o = pon(o, q & (w < .0055), (255, 255, 255), .6)
    guarda('jessviva', P, F, uv, o, lambda x, y, z: humo(x, y, z))
def humo(x, y, z): return (y < .30) & (z < -.16)   # la estela fantasmal de detrás
for n in sys.argv[2:] or ['ciervo', 'arturo']: globals()[n]()
