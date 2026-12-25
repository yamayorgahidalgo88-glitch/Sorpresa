# Skin musical de E.I.V.: los «ojos» grises de la nuca se pintan del color de la piel. Uso: python3.11 tools/eiv_nuca.py entrada.glb salida.glb
import bpy, sys, json, struct, io
import numpy as np
from PIL import Image, ImageDraw
A, B = sys.argv[1:3]
bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=A); bpy.context.scene.frame_set(1)
dg = bpy.context.evaluated_depsgraph_get(); T = []
for o in bpy.context.scene.objects:
    if o.type != 'MESH' or len(o.data.vertices) < 60: continue
    m = o.evaluated_get(dg).data; m.calc_loop_triangles(); uv = m.uv_layers.active.data; W = o.evaluated_get(dg).matrix_world
    for t in m.loop_triangles:
        P = np.array([W @ m.vertices[v].co for v in t.vertices]); T.append((P, np.array([uv[l].uv for l in t.loops])))
raw = open(A, 'rb').read(); n = struct.unpack('<I', raw[12:16])[0]; J = json.loads(raw[20:20 + n]); b = raw[28 + n:]
mat = J['materials'][0]; ti = mat['pbrMetallicRoughness']['baseColorTexture']['index']; tx = J['textures'][ti]; im = tx.get('source', tx.get('extensions', {}).get('EXT_texture_webp', {}).get('source'))
bv = J['bufferViews'][J['images'][im]['bufferView']]; o0 = bv.get('byteOffset', 0); I = Image.open(io.BytesIO(b[o0:o0 + bv['byteLength']])); fmt = I.format; I = I.convert('RGB'); w, h = I.size; X = np.array(I)
mask = Image.new('L', (w, h)); d = ImageDraw.Draw(mask)
for P, U in T:
    c = P.mean(0)
    if c[1] > .02 and P[:, 2].min() > .632 and c[2] < .93 and abs(c[0]) < .187: d.polygon([(u * w, (1 - v) * h) for u, v in U], fill=255, outline=255)
M = np.array(mask) > 0; piel = np.median(X[M & (X[..., 2] > 200)], axis=0); dif = np.abs(X.astype(int) - piel).sum(-1) > 40
from scipy.ndimage import binary_dilation
q = M & dif & (X[..., 2] > 85)   # lo negro (cascos, cuello) no se toca
print('piel', piel, 'texels nuca', M.sum(), 'pintados', q.sum()); X[binary_dilation(q, iterations=2) & binary_dilation(M, iterations=3)] = piel
f = io.BytesIO(); Image.fromarray(X).save(f, fmt, **({'quality': 95, 'method': 6} if fmt == 'WEBP' else {})); N = f.getvalue()
R, L = bytearray(), bv['byteLength']; pad = lambda k: (4 - k % 4) % 4
for i, v in enumerate(J['bufferViews']):
    s = v.get('byteOffset', 0); D = N if v is bv else b[s:s + v['byteLength']]; v['byteOffset'] = len(R); v['byteLength'] = len(D); R += D + b'\0' * pad(len(D))
J['buffers'][0]['byteLength'] = len(R); j = json.dumps(J, separators=(',', ':')).encode(); j += b' ' * pad(len(j))
open(B, 'wb').write(struct.pack('<4sII', b'glTF', 2, 28 + len(j) + len(R)) + struct.pack('<I4s', len(j), b'JSON') + j + struct.pack('<I4s', len(R), b'BIN\0') + R)
