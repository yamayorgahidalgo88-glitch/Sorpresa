# Willson del Neolítico: quita la rayita blanca de encima del ojo gris. Uso: python3.11 -I tools/willson_neolitico_ojo.py modelo_reducido.glb salida.glb
import sys, json, struct, io, numpy as np, trimesh
from PIL import Image, ImageDraw
A, B = sys.argv[1:3]
m = trimesh.load(A, force='mesh', process=False); V = m.vertices; lo, hi = V.min(0), V.max(0); V = (V - [(lo[0] + hi[0]) / 2, lo[1], (lo[2] + hi[2]) / 2]) / (hi[1] - lo[1])
raw = open(A, 'rb').read(); n = struct.unpack('<I', raw[12:16])[0]; J = json.loads(raw[20:20 + n]); b = raw[28 + n:]
bv = J['bufferViews'][J['images'][0]['bufferView']]; o0 = bv.get('byteOffset', 0); I = Image.open(io.BytesIO(b[o0:o0 + bv['byteLength']])).convert('RGB'); w, h = I.size; X = np.array(I)
mask = Image.new('L', (w, h)); d = ImageDraw.Draw(mask); c = V[m.faces].mean(1); uv = m.visual.uv[m.faces]
for i in np.where((c[:, 2] > 0) & (c[:, 0] > .095) & (c[:, 0] < .215) & (c[:, 1] > .66) & (c[:, 1] < .75))[0]: d.polygon([(u % 1 * w, (1 - v % 1) * h) for u, v in uv[i]], fill=255, outline=255)
M = np.array(mask) > 0; cl = M & (X.min(-1) > 150); gr = M & (abs(X.astype(int) - [128, 138, 134]).sum(-1) < 40); print('blancos', cl.sum(), 'grises', gr.sum())
from scipy.ndimage import binary_dilation
X[binary_dilation(cl, iterations=3) & binary_dilation(M, iterations=2) & (X.min(-1) > 135)] = np.median(X[gr], axis=0)
q = io.BytesIO(); Image.fromarray(X).save(q, 'JPEG', quality=94); q = q.getvalue(); q += b'\0' * (-len(q) % 4)
P = []; off = 0
for k, v in enumerate(J['bufferViews']):
    s = q if k == J['images'][0]['bufferView'] else b[v.get('byteOffset', 0):v.get('byteOffset', 0) + v['byteLength']]; s += b'\0' * (-len(s) % 4); v['byteOffset'] = off; v['byteLength'] = len(s); P.append(s); off += len(s)
J['buffers'][0]['byteLength'] = off; J['images'][0]['mimeType'] = 'image/jpeg'; j = json.dumps(J, separators=(',', ':')).encode(); j += b' ' * (-len(j) % 4); P = b''.join(P)
open(B, 'wb').write(struct.pack('<4sII', b'glTF', 2, 28 + len(j) + len(P)) + struct.pack('<I4s', len(j), b'JSON') + j + struct.pack('<I4s', len(P), b'BIN\0') + P)
