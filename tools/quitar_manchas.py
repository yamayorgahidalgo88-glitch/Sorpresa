# Tras retexturar.py: quita las manchas negras (caras que se pintaron del revés) copiando ahí el color de un modelo de referencia igual en forma. Uso: python3 tools/quitar_manchas.py modelo.glb referencia.glb salida.glb
import sys, json, struct, io, numpy as np
from PIL import Image
from scipy.spatial import cKDTree
def lee(f):
    b = open(f, 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; J = json.loads(b[20:20 + n]); B = b[28 + n:]
    def acc(i):
        a = J['accessors'][i]; v = J['bufferViews'][a['bufferView']]; t = {5126: '<f4', 5125: '<u4', 5123: '<u2'}[a['componentType']]; k = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3}[a['type']]; return np.frombuffer(B, t, a['count'] * k, v.get('byteOffset', 0) + a.get('byteOffset', 0)).reshape(-1, k)
    p = J['meshes'][0]['primitives'][0]; iv = J['bufferViews'][J['images'][0]['bufferView']]; P = acc(p['attributes']['POSITION']).astype(float); lo, hi = P.min(0), P.max(0); P = (P - [(lo[0] + hi[0]) / 2, lo[1], (lo[2] + hi[2]) / 2]) / (hi[1] - lo[1])
    return J, B, P, acc(p['attributes']['TEXCOORD_0']).astype(float), acc(p['indices']).reshape(-1, 3).astype(int), np.array(Image.open(io.BytesIO(B[iv.get('byteOffset', 0):][:iv['byteLength']])).convert('RGB')).astype(float)
_, _, P2, U2, F2, A2 = lee(sys.argv[2]); c = np.array([[1, 1, 1], [3, 1, 1], [1, 3, 1], [1, 1, 3]], float); c /= c.sum(1, keepdims=True); T2 = A2.shape[0]
Q = np.concatenate([np.einsum('k,nkj->nj', w, P2[F2]) for w in c]); q = np.concatenate([np.einsum('k,nkj->nj', w, U2[F2]) for w in c]); C = A2[(q[:, 1] * T2).astype(int) % T2, (q[:, 0] * T2).astype(int) % T2]; K = cKDTree(Q)
J, B, P, U, F, A = lee(sys.argv[1]); T = A.shape[0]; X_, Y_, G = [], [], []
for f in F:
    u = U[f] * T - .5; M = np.c_[u, np.ones(3)]
    if abs(np.linalg.det(M)) < 1e-9: continue
    lo, hi = np.floor(u.min(0)).astype(int) - 1, np.ceil(u.max(0)).astype(int) + 1; X, Y = np.meshgrid(range(lo[0], hi[0] + 1), range(lo[1], hi[1] + 1)); w = np.linalg.solve(M.T, np.stack([X.ravel(), Y.ravel(), np.ones(X.size)])).T; k = (w > -.25).all(1)
    X_.append(X.ravel()[k] % T); Y_.append(Y.ravel()[k] % T); G.append(w[k] @ P[f])
X, Y, G = np.concatenate(X_), np.concatenate(Y_), np.concatenate(G); osc = A[Y, X].max(1) < 75; X, Y, G = X[osc], Y[osc], G[osc]
d, i = K.query(G, 24); R = np.median(C[i], 1); mal = (C[i].max(2) > 120).mean(1) > .93; A[Y[mal], X[mal]] = R[mal]; print('arreglados', int(mal.sum()), 'de', len(mal))
i = J['images'][0]['bufferView']; o = io.BytesIO(); Image.fromarray(A.astype(np.uint8)).save(o, 'JPEG', quality=92); o = o.getvalue(); D = []; off = 0
for k, v in enumerate(J['bufferViews']): x = o if k == i else B[v.get('byteOffset', 0):][:v['byteLength']]; v['byteOffset'] = off; v['byteLength'] = len(x); x += b'\0' * (-len(x) % 4); D.append(x); off += len(x)
J['images'][0]['mimeType'] = 'image/jpeg'; B = b''.join(D); J['buffers'][0]['byteLength'] = len(B); j = json.dumps(J, separators=(',', ':')).encode(); j += b' ' * (-len(j) % 4)
open(sys.argv[3], 'wb').write(struct.pack('<4sII', b'glTF', 2, 28 + len(j) + len(B)) + struct.pack('<I4s', len(j), b'JSON') + j + struct.pack('<I4s', len(B), b'BIN\0') + B)
