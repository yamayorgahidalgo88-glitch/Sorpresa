# Variantes de color para los efectos de las skins: cambia la textura de un .glb por un degradado según su luz.
# uso: python3 tools/recolor_skins.py   (desde la raíz del repo)
import json, struct, io, numpy as np
from PIL import Image
D = 'bestiario/assets/models/'
def ramp(img, stops):
    a = np.asarray(img.convert('RGB')).astype(np.float32); l = a @ np.array([.3, .59, .11])
    lo, hi = np.percentile(l, 2), np.percentile(l, 98); t = np.clip((l - lo) / max(1, hi - lo), 0, 1)
    xs = np.linspace(0, 1, len(stops))
    return Image.fromarray(np.stack([np.interp(t, xs, [s[i] for s in stops]) for i in range(3)], -1).astype(np.uint8))
def recolor(src, dst, stops):
    b = open(D + src, 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; j = json.loads(b[20:20 + n]); bin_ = b[28 + n:]
    vi = j['images'][0]['bufferView']; parts = []
    for i, v in enumerate(j['bufferViews']):
        o = v.get('byteOffset', 0); d = bin_[o:o + v['byteLength']]
        if i == vi:
            out = io.BytesIO(); ramp(Image.open(io.BytesIO(d)), stops).save(out, 'JPEG', quality=92); d = out.getvalue(); j['images'][0]['mimeType'] = 'image/jpeg'
        parts.append(d)
    buf = b''
    for v, d in zip(j['bufferViews'], parts):
        v['byteOffset'] = len(buf); v['byteLength'] = len(d); buf += d + b'\0' * (-len(d) % 4)
    j['buffers'][0]['byteLength'] = len(buf); s = json.dumps(j, separators=(',', ':')).encode(); s += b' ' * (-len(s) % 4)
    open(D + dst, 'wb').write(b'glTF' + struct.pack('<II', 2, 28 + len(s) + len(buf)) + struct.pack('<I4s', len(s), b'JSON') + s + struct.pack('<I4s', len(buf), b'BIN\0') + buf)
recolor('orion_roca.glb', 'sk_orion_roca_roja.glb', [(60, 4, 0), (190, 30, 8), (255, 80, 20), (255, 180, 60)])
recolor('orion_roca.glb', 'sk_orion_roca_cafe.glb', [(30, 12, 4), (92, 45, 18), (150, 82, 36), (255, 140, 50)])
recolor('wyrex_hueso.glb', 'sk_wirex_hueso.glb', [(70, 0, 0), (170, 18, 6), (245, 70, 15), (255, 190, 80)])
recolor('nelu_loto.glb', 'sk_nelu_loto.glb', [(45, 14, 6), (130, 40, 14), (222, 52, 22), (255, 120, 40), (255, 214, 120)])
recolor('nelu_petalo.glb', 'sk_nelu_petalo.glb', [(70, 18, 6), (160, 34, 12), (235, 66, 24), (255, 170, 70)])
recolor('istian_balon.glb', 'sk_istian_balon.glb', [(8, 40, 14), (18, 112, 44), (44, 170, 70), (255, 236, 190)])
img = Image.open('bestiario/assets/jaspe_terremoto.webp').convert('RGBA'); r = ramp(img, [(8, 24, 60), (24, 90, 170), (60, 180, 240), (170, 240, 255), (245, 255, 255)]); r.putalpha(img.getchannel('A')); r.save('bestiario/assets/jaspe_terremoto_hielo.webp', quality=90)
