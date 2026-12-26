# Paso 0 de historia_usuario.py: del GLB de un lote del usuario (Drive) saca <lote>/<l>_malla.npz (P, F, uv por esquina, fl = trozo suelto de cada cara) y <l>_tex.png.
#   python3.11 -I lote_malla.py modelo.glb <carpeta del lote> l1|l2|l3
# Enlaces: l1 = drive 1hOdZMosyRjeMW3BwLcCBmmOi58j3z0KE · l2 = 1cmKbZ3bd-ZkCFrgiz6Ae9CBIGbogAZtx · l3 = 1JcW7AWHtQkuauuBsP0K3v_XdU1HeWqyp
import sys, json, struct, io, numpy as np
from PIL import Image
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
b = open(sys.argv[1], 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; j = json.loads(b[20:20 + n]); B = memoryview(b)[28 + n:]
def acc(i):
    a = j['accessors'][i]; v = j['bufferViews'][a['bufferView']]; t = {5126: np.float32, 5125: np.uint32, 5123: np.uint16}[a['componentType']]; k = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3}[a['type']]
    r = np.frombuffer(B, t, a['count'] * k, v.get('byteOffset', 0) + a.get('byteOffset', 0)); return r.reshape(-1, k) if k > 1 else r
p = j['meshes'][0]['primitives'][0]; P = acc(p['attributes']['POSITION']); uv = acc(p['attributes']['TEXCOORD_0']); I = acc(p['indices']).astype(np.int64)
P = np.stack([P[:, 0], -P[:, 2], P[:, 1]], 1); q = np.round(P * 20000).astype(np.int64); k = (q[:, 0] + 200000) * 400001 ** 2 + (q[:, 1] + 200000) * 400001 + q[:, 2] + 200000
_, pri, w = np.unique(k, return_index=True, return_inverse=True); F = w[I].reshape(-1, 3); lab = connected_components(coo_matrix((np.ones(len(F) * 2, np.int8), (np.r_[F[:, 0], F[:, 1]], np.r_[F[:, 1], F[:, 2]])), shape=(len(pri),) * 2), directed=False)[1]
u = uv[I].reshape(-1, 3, 2).copy(); u[..., 1] = 1 - u[..., 1]; print('P', P.min(0), P.max(0), 'trozos', lab.max() + 1)
np.savez(f'{sys.argv[2]}/{sys.argv[3]}_malla.npz', P=P[pri], F=F.astype(np.int32), uv=u, fl=lab[F[:, 0]]); im = j['images'][0]; v = j['bufferViews'][im['bufferView']]; o = v.get('byteOffset', 0); Image.open(io.BytesIO(bytes(B[o:o + v['byteLength']]))).convert('RGB').save(f'{sys.argv[2]}/{sys.argv[3]}_tex.png')
