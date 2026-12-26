# Micho antes de ser tigre: le quita las rayas a la pintura de barwinn_tigre.glb (el modelo del usuario, que ya tiene solo 3 patas).
#   python3.11 tools/circo_gato.py   → assets/models/hist_gato.webp (pintura lisa) + hist_rayas.webp (la de tigre) + hist_rayas_id.png (número de raya de cada punto; minijuego de pintar)
import json, struct, io, numpy as np
from PIL import Image
from scipy import ndimage as nd
from scipy.spatial import cKDTree
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
A = 'bestiario/assets/models/'; b = open(A + 'barwinn_tigre.glb', 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; j = json.loads(b[20:20 + n]); B = b[28 + n:]
def acc(i, t, k): a = j['accessors'][i]; v = j['bufferViews'][a['bufferView']]; return np.frombuffer(B, t, a['count'] * k, v.get('byteOffset', 0) + a.get('byteOffset', 0)).reshape(-1, k)
P = acc(1, np.float32, 3).astype(float); UV = acc(2, np.float32, 2); ct = {5125: np.uint32, 5123: np.uint16}[j['accessors'][0]['componentType']]; F = acc(0, ct, 1).reshape(-1, 3); v = j['bufferViews'][2]; o = v.get('byteOffset', 0)
T0 = Image.open(io.BytesIO(B[o:o + v['byteLength']])).convert('RGB'); C = np.asarray(T0).astype(float) / 255; N = C.shape[0]
XY = np.full((N, N, 3), np.nan)   # posición 3D de cada punto de la pintura
for f in F:
    q = UV[f] * N - .5; x0, y0 = np.floor(q.min(0)).astype(int); x1, y1 = np.ceil(q.max(0)).astype(int); X, Y = np.meshgrid(np.arange(max(x0, 0), min(x1, N - 1) + 1), np.arange(max(y0, 0), min(y1, N - 1) + 1)); a, b_, c = q; D = (b_[1] - c[1]) * (a[0] - c[0]) + (c[0] - b_[0]) * (a[1] - c[1])
    if abs(D) < 1e-9: continue
    l = ((b_[1] - c[1]) * (X - c[0]) + (c[0] - b_[0]) * (Y - c[1])) / D; m = ((c[1] - a[1]) * (X - c[0]) + (a[0] - c[0]) * (Y - c[1])) / D; k = 1 - l - m; ok = (l > -.02) & (m > -.02) & (k > -.02); XY[Y[ok], X[ok]] = l[ok][:, None] * P[f[0]] + m[ok][:, None] * P[f[1]] + k[ok][:, None] * P[f[2]]
V = ~np.isnan(XY[..., 0]); r, g, bl = C[..., 0], C[..., 1], C[..., 2]; mx = C.max(2); Q = np.nan_to_num(XY, nan=9)
osc = V & (mx < .66) & (g < .42) & (r - bl > .03) | V & (mx < .40); neg = V & (mx < .40) & (r - bl < .075)   # ojos y nariz: negros de verdad; las rayas son marrones
def grupos(m, d): ind = np.nonzero(m); p = cKDTree(Q[ind]).query_pairs(d, output_type='ndarray'); l = connected_components(coo_matrix((np.ones(len(p)), (p[:, 0], p[:, 1])), shape=(len(ind[0]),) * 2), directed=False)[1]; return ind, l, np.bincount(l)
ind, l, t = grupos(neg, .012); ojo = np.zeros_like(V); ojo[ind] = t[l] > 900; ind, l, t = grupos(osc & ~ojo, .008); ID = np.zeros((N, N), np.uint8); k = 0
for i in np.argsort(-t):
    q = l == i; c = Q[ind][q].mean(0)
    if t[i] < 300: break
    if np.abs(c - (.38, .54, .50)).max() < .05: ojo[ind[0][q], ind[1][q]] = True; continue   # la nariz se queda
    k += 1; ID[ind[0][q], ind[1][q]] = k
print(k, 'rayas'); fijo = cKDTree(Q[ojo]); R_ = ID > 0; rt = cKDTree(Q[R_]); rid = ID[R_]; d, q = rt.query(Q, distance_upper_bound=.016); ex = V & np.isfinite(d) & ~ojo & (fijo.query(Q)[0] > .006); ID[ex & ~R_] = rid[np.minimum(q, len(rid) - 1)][ex & ~R_]; quita = ID > 0
bien = V & ~quita & ~ojo & (fijo.query(Q)[0] > .02) & (mx > .5); tb = cKDTree(Q[bien]); d, q = tb.query(Q[quita], k=60); w = 1 / (d + .01) ** 2; G = C.copy(); G[quita] = (C[bien][q] * w[..., None]).sum(1) / w.sum(1)[:, None]
for _ in range(2):   # suaviza el relleno por la superficie
    tq = cKDTree(Q[V][::3]); d, q = tq.query(Q[quita], k=24); G[quita] = np.median(G[V][::3][q], axis=1)
nd_ = nd.distance_transform_edt(~V, return_distances=False, return_indices=True); G = G[tuple(nd_)]; ID = ID[tuple(nd_)] * (nd.distance_transform_edt(~V) < 4)   # borde de las islas
Image.fromarray((np.clip(G, 0, 1) * 255).astype('uint8')).save(A + 'hist_gato.webp', quality=88, method=6); T0.save(A + 'hist_rayas.webp', quality=88, method=6); Image.fromarray(ID).resize((512, 512), Image.NEAREST).save(A + 'hist_rayas_id.png', optimize=True)
