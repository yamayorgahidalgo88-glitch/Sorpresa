# Kairo productor con los ojos abiertos y brillantes (para el súper): pinta los ojos en la textura del glb, sin tocar malla, huesos ni animaciones.
# Uso: python3 tools/ojos_kairo_musica.py entrada.glb salida.glb
import sys, json, struct, io, numpy as np
from PIL import Image
b = open(sys.argv[1], 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; J = json.loads(b[20:20 + n]); B = b[28 + n:]
def acc(i):
    a = J['accessors'][i]; v = J['bufferViews'][a['bufferView']]; t = {5126: '<f4', 5125: '<u4', 5123: '<u2'}[a['componentType']]; k = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3}[a['type']]
    return np.frombuffer(B, t, a['count'] * k, v.get('byteOffset', 0) + a.get('byteOffset', 0)).reshape(-1, k)
p = J['meshes'][0]['primitives'][0]; P, U, F = acc(p['attributes']['POSITION']), acc(p['attributes']['TEXCOORD_0']), acc(p['indices']).reshape(-1, 3)
iv = J['bufferViews'][J['images'][0]['bufferView']]; im = Image.open(io.BytesIO(B[iv.get('byteOffset', 0):][:iv['byteLength']])).convert('RGB'); T = im.size[0]; A = np.array(im).astype(float); print('tex', im.size, 'alto', P[:, 1].min(), P[:, 1].max(), J['images'])
fr = [f for f in F if P[f][:, 2].min() > .05 and .56 < P[f][:, 1].mean() < .72 and abs(P[f][:, 0].mean()) < .13]; print('caras', len(fr))
for f in fr:
    u = U[f] * T - .5; lo, hi = np.floor(u.min(0)).astype(int) - 1, np.ceil(u.max(0)).astype(int) + 1; X, Y = np.meshgrid(range(lo[0], hi[0] + 1), range(lo[1], hi[1] + 1)); d = np.linalg.det(np.c_[u, np.ones(3)])
    if abs(d) < 1e-9: continue
    w = np.linalg.solve(np.c_[u, np.ones(3)].T, np.stack([X.ravel(), Y.ravel(), np.ones(X.size)])).T; ok = (w > -.12).all(1); q = w @ P[f]
    for (x, y, z), a, c, k in zip(q, X.ravel(), Y.ravel(), ok):
        if not k: continue
        s = abs(x) - .056; borde = .665 + .32 * s   # párpado de arriba inclinado (enfadado), siguiendo la ceja
        r = np.hypot(s / .042, (y - .638) / .037)
        if r > 1.12 and not (abs(s) < .05 and .612 < y < .662 and A[c % T, a % T].max() < 120): continue
        if r > 1.12: col = (246, 190, 158)
        elif r > .88 or y > borde - .004: col = (24, 14, 34)
        else: t = min(1, r / .8); col = np.array([255, 235, 255]) * (1 - t) + np.array([214, 40, 255]) * t
        A[c % T, a % T] = col
o = io.BytesIO(); Image.fromarray(A.astype(np.uint8)).save(o, 'JPEG', quality=93); o = o.getvalue(); o += b'\0' * (-len(o) % 4); B = B + b'\0' * (-len(B) % 4)
J['bufferViews'].append({'buffer': 0, 'byteOffset': len(B), 'byteLength': len(o)}); J['images'][0].update(bufferView=len(J['bufferViews']) - 1, mimeType='image/jpeg'); B += o; J['buffers'][0]['byteLength'] = len(B)
j = json.dumps(J).encode(); j += b' ' * (-len(j) % 4); open(sys.argv[2], 'wb').write(struct.pack('<4sII', b'glTF', 2, 28 + len(j) + len(B)) + struct.pack('<I4s', len(j), b'JSON') + j + struct.pack('<I4s', len(B), b'BIN\0') + B)
