# Aclara la textura de un modelo oscuro sin quemar lo claro. Uso: python3 -I aclarar_tex.py entrada.glb salida.glb [gamma=.78]
import sys, json, struct, io
import numpy as np
from PIL import Image
a, b = sys.argv[1:3]; g = float(sys.argv[3]) if len(sys.argv) > 3 else .78; D = open(a, 'rb').read(); n = struct.unpack('<I', D[12:16])[0]; J = json.loads(D[20:20 + n]); B = D[28 + n:]
V = J['bufferViews']; vi = {im['bufferView']: im for im in J['images']}; out = b''
for i, v in enumerate(V):
    d = B[v.get('byteOffset', 0):v.get('byteOffset', 0) + v['byteLength']]
    if i in vi:
        im = Image.open(io.BytesIO(d)); f = im.format; p = np.asarray(im.convert('RGB'), float) / 255; l = p.max(2, keepdims=True); k = np.where(l > 0, l ** (g - 1), 1); q = np.clip(p * k + np.array([.012, .0, .03]) * (1 - l), 0, 1)
        o = io.BytesIO(); Image.fromarray((q * 255).round().astype('uint8')).save(o, f, quality=92); d = o.getvalue()
    out += b'\0' * (-len(out) % 4); v['byteOffset'] = len(out); v['byteLength'] = len(d); out += d
out += b'\0' * (-len(out) % 4); J['buffers'][0]['byteLength'] = len(out); j = json.dumps(J, separators=(',', ':')).encode(); j += b' ' * (-len(j) % 4)
open(b, 'wb').write(struct.pack('<4sII', b'glTF', 2, 28 + len(j) + len(out)) + struct.pack('<I4s', len(j), b'JSON') + j + struct.pack('<I4s', len(out), b'BIN\0') + out)
