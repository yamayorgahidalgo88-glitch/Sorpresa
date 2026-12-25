# Quita las rayitas claras de las juntas de la textura: rellena el fondo entre islas con el color de al lado (la isla se mira en el modelo ORIGINAL, sin aligerar).
# Uso: python3 -I bordes_textura.py original.glb modelo_del_juego.glb salida.glb [lado=1024]
import sys, io, json, struct, numpy as np
from PIL import Image, ImageDraw
from scipy.ndimage import distance_transform_edt, binary_erosion
def lee(p):
    d = open(p, 'rb').read(); n = struct.unpack('<I', d[12:16])[0]; j = json.loads(d[20:20 + n]); return j, bytearray(d[28 + n:])
def acc(j, b, i):
    a = j['accessors'][i]; v = j['bufferViews'][a['bufferView']]; T = {5121: 'u1', 5123: '<u2', 5125: '<u4', 5126: '<f4'}[a['componentType']]; k = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3}[a['type']]
    o = v.get('byteOffset', 0) + a.get('byteOffset', 0); s = v.get('byteStride'); z = np.dtype(T).itemsize * k
    if s and s != z: return np.stack([np.frombuffer(bytes(b[o + q * s:o + q * s + z]), T) for q in range(a['count'])])
    return np.frombuffer(bytes(b[o:o + z * a['count']]), T).reshape(-1, k)
j, b = lee(sys.argv[1]); img = lambda j, b, i: Image.open(io.BytesIO(bytes(b[j['bufferViews'][j['images'][i]['bufferView']].get('byteOffset', 0):][:j['bufferViews'][j['images'][i]['bufferView']]['byteLength']]))).convert('RGB')
mt = j['materials'][0]['pbrMetallicRoughness']['baseColorTexture']['index']; I = img(j, b, j['textures'][mt]['source']).resize((2048, 2048), Image.LANCZOS)
M = Image.new('L', (2048, 2048)); D = ImageDraw.Draw(M)
for m in j['meshes']:
    for p in m['primitives']:
        uv = acc(j, b, p['attributes']['TEXCOORD_0']).astype(float) * 2048 - .5; f = acc(j, b, p['indices']).reshape(-1, 3) if 'indices' in p else np.arange(len(uv)).reshape(-1, 3)
        for t in uv[f].reshape(-1, 6).tolist(): D.polygon(t, fill=255)
m = np.array(M) > 0; m2 = binary_erosion(m, iterations=2); print('ocupado %.2f' % m.mean()); _, (y, x) = distance_transform_edt(~m2, return_indices=True); A = np.array(I)[y, x]
N = int(sys.argv[4]) if len(sys.argv) > 4 else 1024; q = io.BytesIO(); Image.fromarray(A).resize((N, N), Image.LANCZOS).save(q, 'JPEG', quality=92, subsampling=0); q = q.getvalue()
j, b = lee(sys.argv[2]); iv = j['images'][0]['bufferView']; j['images'][0]['mimeType'] = 'image/jpeg'; out = bytearray()
for i, v in enumerate(j['bufferViews']):
    o = v.get('byteOffset', 0); c = q if i == iv else bytes(b[o:o + v['byteLength']]); out += b'\0' * (-len(out) % 4); v['byteOffset'] = len(out); v['byteLength'] = len(c); out += c
out += b'\0' * (-len(out) % 4); j['buffers'][0]['byteLength'] = len(out); h = json.dumps(j, separators=(',', ':')).encode(); h += b' ' * (-len(h) % 4)
open(sys.argv[3], 'wb').write(struct.pack('<4sII', b'glTF', 2, 28 + len(h) + len(out)) + struct.pack('<I4s', len(h), b'JSON') + h + struct.pack('<I4s', len(out), b'BIN\0') + out)
