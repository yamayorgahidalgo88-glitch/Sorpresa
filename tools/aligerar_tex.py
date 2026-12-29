# Baja a 1024 px (JPEG 92) las texturas más grandes de los .glb indicados. Uso: python3 tools/aligerar_tex.py archivo.glb…
import io, json, struct, sys
from PIL import Image
for f in sys.argv[1:]:
    b = open(f, 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; j = json.loads(b[20:20 + n]); B = b[28 + n:]; nuevo = {}
    for i in j.get('images', []):
        v = j['bufferViews'][i['bufferView']]; o = v.get('byteOffset', 0); im = Image.open(io.BytesIO(B[o:o + v['byteLength']]))
        if max(im.size) > 1024: s = io.BytesIO(); im.convert('RGB').resize((1024, 1024), Image.LANCZOS).save(s, 'JPEG', quality=92, subsampling=0); nuevo[i['bufferView']] = s.getvalue(); i['mimeType'] = 'image/jpeg'
    if not nuevo: continue
    T = b''
    for k, v in enumerate(j['bufferViews']):
        o = v.get('byteOffset', 0); d = nuevo.get(k, B[o:o + v['byteLength']]); T += b'\0' * (-len(T) % 4); v['byteOffset'] = len(T); v['byteLength'] = len(d); T += d
    T += b'\0' * (-len(T) % 4); j['buffers'] = [{'byteLength': len(T)}]; J = json.dumps(j, separators=(',', ':')).encode(); J += b' ' * (-len(J) % 4)
    open(f, 'wb').write(struct.pack('<4sII', b'glTF', 2, 28 + len(J) + len(T)) + struct.pack('<I4s', len(J), b'JSON') + J + struct.pack('<I4s', len(T), b'BIN\0') + T); print(f.split('/')[-1], len(b) // 1024, '->', (28 + len(J) + len(T)) // 1024, 'KB')
