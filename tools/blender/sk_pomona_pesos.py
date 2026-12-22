# Skin Pomona Justiciera: lleva los dos brazos bajados (sin manzana). Rehace los pesos del .glb ya montado, sin tocar malla ni animaciones.
# uso: python3 sk_pomona_pesos.py bestiario/assets/models/sk_pomona.glb
import sys, json, struct, numpy as np
P_ = sys.argv[1]
d = bytearray(open(P_, 'rb').read()); n = struct.unpack('<I', d[12:16])[0]; j = json.loads(d[20:20 + n]); base = 28 + n
pr = j['meshes'][0]['primitives'][0]['attributes']
TYPES = {5121: np.uint8, 5123: np.uint16, 5126: np.float32}
def view(i):
    a = j['accessors'][i]; bv = j['bufferViews'][a['bufferView']]; t = TYPES[a['componentType']]; k = {'VEC3': 3, 'VEC4': 4}[a['type']]
    off = base + bv.get('byteOffset', 0) + a.get('byteOffset', 0); st = bv.get('byteStride') or k * t().nbytes
    return np.ndarray((a['count'], k), t, buffer=d, offset=off, strides=(st, t().nbytes))
P = view(pr['POSITION']); J = view(pr['JOINTS_0']); W = view(pr['WEIGHTS_0'])
names = [j['nodes'][i]['name'] for i in j['skins'][0]['joints']]; I = names.index
x, y, z = P[:, 0], P[:, 1], P[:, 2]
D = np.zeros((len(P), len(names)))
for c in range(4): np.add.at(D, (np.arange(len(P)), J[:, c]), W[:, c] / (255 if W.dtype == np.uint8 else 65535 if W.dtype == np.uint16 else 1))
# lo que iba con la mano de la manzana (pelo, cara, pañuelo) vuelve a la cabeza o al pecho
bad = D[:, I('hand.L')] + D[:, I('arm.L')]
inner = np.interp(y, [0.22, 0.26, 0.30, 0.36, 0.42, 0.50], [0.215, 0.20, 0.182, 0.165, 0.145, 0.135])   # borde interior del brazo (la falda queda fuera)
armL = (x > inner) & (y > 0.215) & (y < 0.50) & (z > -0.06)
D[:, I('hand.L')] = 0; D[:, I('arm.L')] = 0
up = ~armL & (bad > 0)
D[up & (y > 0.56), I('head')] += bad[up & (y > 0.56)]
D[up & (y <= 0.56) & (y > 0.33), I('chest')] += bad[up & (y <= 0.56) & (y > 0.33)]
skirt = (x > 0) & (y <= 0.33) & (y > 0.18) & ~armL; D[skirt] = 0; D[skirt, I('hips')] = 1
head = (y > 0.58); D[head] = 0; D[head, I('head')] = 1
# brazo izquierdo: entero con el hombro (rígido), con transición solo arriba
t = np.clip((0.50 - y[armL]) / 0.07, 0, 1)
D[armL] *= (1 - t)[:, None]; D[armL, I('arm.L')] += t
D /= np.maximum(D.sum(1, keepdims=True), 1e-9)
order = np.argsort(-D, 1)[:, :4]; w = np.take_along_axis(D, order, 1); w /= w.sum(1, keepdims=True)
J[:] = np.where(w > 0, order, 0)
if W.dtype == np.float32: W[:] = w
else:
    m = np.iinfo(W.dtype).max; q = np.round(w * m).astype(np.int64); q[:, 0] += m - q.sum(1); W[:] = q
# el brazo izquierdo ya no lanza la manzana: en las animaciones se mueve solo una cuarta parte
for an in j['animations']:
    for ch in an['channels']:
        nd = j['nodes'][ch['target']['node']]
        if ch['target']['path'] != 'rotation' or nd.get('name') not in ('arm.L', 'hand.L'): continue
        a = j['accessors'][an['samplers'][ch['sampler']]['output']]; bv = j['bufferViews'][a['bufferView']]
        Q = np.ndarray((a['count'], 4), np.float32, buffer=d, offset=base + bv.get('byteOffset', 0) + a.get('byteOffset', 0))
        r = np.array(nd.get('rotation', [0, 0, 0, 1]), np.float32); q = Q.copy(); q[(q @ r) < 0] *= -1
        q = r + (q - r) * .25; Q[:] = q / np.linalg.norm(q, axis=1, keepdims=True)
open(P_, 'wb').write(d); print('brazo izq', int(armL.sum()), 'recuperados', int(up.sum()))
