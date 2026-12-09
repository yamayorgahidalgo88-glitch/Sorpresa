# Quita las "grietas" de Umbra: al verse pequeño, los mipmaps de la textura mezclan las virutas gris claro y los huecos
# del mapa UV con el cuerpo negro y salen líneas en las costuras. Rellena los huecos con el color de la pieza más cercana
# y desactiva los mipmaps de su textura (minFilter LINEAR).
# Uso: python3 tools/umbra_costuras.py entrada.glb salida.glb
import sys, json, struct, io, numpy as np
from collections import Counter
from PIL import Image, ImageDraw
from scipy.ndimage import distance_transform_edt
src, dst = sys.argv[1], sys.argv[2]; K = 9
d = open(src, 'rb').read(); n = struct.unpack('<I', d[12:16])[0]; j = json.loads(d[20:20 + n]); b = d[20 + n + 8:]
def acc(i):
    a = j['accessors'][i]; bv = j['bufferViews'][a['bufferView']]; off = bv.get('byteOffset', 0) + a.get('byteOffset', 0)
    nc = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}[a['type']]; dt = {5126: np.float32, 5125: np.uint32, 5123: np.uint16, 5121: np.uint8}[a['componentType']]
    r = np.frombuffer(b, dt, a['count'] * nc, off); return r.reshape(a['count'], nc) if nc > 1 else r
pr = j['meshes'][0]['primitives'][0]; uv = acc(pr['attributes']['TEXCOORD_0']); ix = acc(pr['indices']).reshape(-1, 3)
im = j['images'][0]; bv = j['bufferViews'][im['bufferView']]; o = bv.get('byteOffset', 0)
T = np.array(Image.open(io.BytesIO(b[o:o + bv['byteLength']])).convert('RGB')).astype(np.float32); W = T.shape[0]
# piezas: zona cubierta y bordes de costura (aristas UV que usa un solo triángulo)
mask = Image.new('L', (W, W), 0); band = Image.new('L', (W, W), 0); dm, db = ImageDraw.Draw(mask), ImageDraw.Draw(band)
key = lambda k: (round(float(uv[k][0]), 5), round(float(uv[k][1]), 5))
edges = Counter()
for t in ix:
    dm.polygon([(uv[k][0] * W, uv[k][1] * W) for k in t], fill=255)
    for a, c in ((t[0], t[1]), (t[1], t[2]), (t[2], t[0])): edges[tuple(sorted((key(a), key(c))))] += 1
for (p, q), c in edges.items():
    if c == 1: db.line([(p[0] * W, p[1] * W), (q[0] * W, q[1] * W)], fill=255, width=2 * K)
M = np.array(mask) > 0; B = np.array(band) > 0
core = M & ~B                                   # interior fiable de cada pieza
_, (yi, xi) = distance_transform_edt(~core, return_indices=True)
near = T[yi, xi]; L, Ln = T.mean(2), near.mean(2)
_, (yi, xi) = distance_transform_edt(~M, return_indices=True); near = T[yi, xi]
out = T.copy(); out[~M] = near[~M]              # huecos con el color de la pieza más cercana
for sm in j['samplers']: sm['minFilter'] = 9729   # sin mipmaps
print('huecos rellenados', int((~M).sum()))
buf = io.BytesIO(); Image.fromarray(out.clip(0, 255).astype(np.uint8)).save(buf, 'JPEG', quality=92); newimg = buf.getvalue()
# reempaqueta el binario
views = []
for i, v in enumerate(j['bufferViews']):
    oo = v.get('byteOffset', 0); views.append(newimg if i == im['bufferView'] else b[oo:oo + v['byteLength']])
nb = b''
for v, data in zip(j['bufferViews'], views):
    nb += b'\0' * ((4 - len(nb) % 4) % 4); v['byteOffset'] = len(nb); v['byteLength'] = len(data); nb += data
nb += b'\0' * ((4 - len(nb) % 4) % 4); j['buffers'][0]['byteLength'] = len(nb)
js = json.dumps(j, separators=(',', ':')).encode(); js += b' ' * ((4 - len(js) % 4) % 4)
open(dst, 'wb').write(struct.pack('<III', 0x46546C67, 2, 12 + 8 + len(js) + 8 + len(nb)) + struct.pack('<II', len(js), 0x4E4F534A) + js + struct.pack('<II', len(nb), 0x004E4942) + nb)
Image.fromarray(out.clip(0, 255).astype(np.uint8)).save(sys.argv[3]) if len(sys.argv) > 3 else None
