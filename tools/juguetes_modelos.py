# Historia «Juguetes rotos»: figuras hechas a partir de los modelos del usuario, solo cambiando la pintura (nada de modelar).
#   python3 -I tools/juguetes_modelos.py <carpeta de salida> [nombre]     → jokin.glb (Joki cuando era un juguete normal), pesadillas (nv_pesa*.glb) y gatos (hist_gato_*.glb)
# Retratos: node tools/juguetes_retratos.js <carpeta>
import io, json, os, struct, sys, colorsys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
M = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'bestiario', 'assets', 'models')
T = {5120: np.int8, 5121: np.uint8, 5122: np.int16, 5123: np.uint16, 5125: np.uint32, 5126: np.float32}
def lee(f):
    b = open(f, 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; return json.loads(b[20:20 + n]), b[28 + n:]
def imagen(j, B):
    v = j['bufferViews'][j['images'][0]['bufferView']]; o = v.get('byteOffset', 0); return Image.open(io.BytesIO(B[o:o + v['byteLength']])).convert('RGB')
def acc(j, B, i):
    a = j['accessors'][i]; v = j['bufferViews'][a['bufferView']]; n = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}[a['type']]; t = np.dtype(T[a['componentType']]); o = v.get('byteOffset', 0) + a.get('byteOffset', 0); s = v.get('byteStride', 0) or t.itemsize * n
    return np.stack([np.frombuffer(B[o + k * s:o + k * s + t.itemsize * n], t) for k in range(a['count'])])
def guarda(f, j, B, im, q=90):
    b = io.BytesIO(); im.save(b, 'JPEG', quality=q); b = b.getvalue(); v = j['bufferViews'][j['images'][0]['bufferView']]; o, l = v.get('byteOffset', 0), v['byteLength']; l4 = l + (-l % 4); b2 = b + b'\0' * (-len(b) % 4)
    B = B[:o] + b2 + B[o + l4:]; v['byteLength'] = len(b)
    for w in j['bufferViews']:
        if w is not v and w.get('byteOffset', 0) > o: w['byteOffset'] += len(b2) - l4
    j['images'][0]['mimeType'] = 'image/jpeg'; j['buffers'][0]['byteLength'] = len(B); s = json.dumps(j, separators=(',', ':')).encode(); s += b' ' * (-len(s) % 4)
    open(f, 'wb').write(struct.pack('<III', 0x46546C67, 2, 28 + len(s) + len(B)) + struct.pack('<II', len(s), 0x4E4F534A) + s + struct.pack('<II', len(B), 0x4E4942) + B)
def texeles(j, B, im, extra=2):   # posición 3D de cada píxel de la textura
    W, H = im.size; p = j['meshes'][0]['primitives'][0]; A = p['attributes']; P, U = [acc(j, B, A[k]).astype(float) for k in ('POSITION', 'TEXCOORD_0')]; F = acc(j, B, p['indices']).reshape(-1, 3).astype(int); pos = np.full((H, W, 3), np.nan); uv = U * [W, H] - .5
    for t in F:
        a, b, c = uv[t]; x0, y0 = np.maximum(np.floor(np.min([a, b, c], 0) - extra).astype(int), 0); x1, y1 = np.minimum(np.ceil(np.max([a, b, c], 0) + extra).astype(int), [W - 1, H - 1]); d = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1])
        if abs(d) < 1e-9 or x1 < x0 or y1 < y0: continue
        X, Y = np.meshgrid(np.arange(x0, x1 + 1), np.arange(y0, y1 + 1)); l0 = ((b[1] - c[1]) * (X - c[0]) + (c[0] - b[0]) * (Y - c[1])) / d; l1 = ((c[1] - a[1]) * (X - c[0]) + (a[0] - c[0]) * (Y - c[1])) / d; l2 = 1 - l0 - l1
        for e, firme in ((-.35, 0), (-1e-6, 1)):
            m = (l0 >= e) & (l1 >= e) & (l2 >= e)
            if not firme: m &= np.isnan(pos[y0:y1 + 1, x0:x1 + 1, 0])
            if m.any(): pos[y0:y1 + 1, x0:x1 + 1][m] = np.stack([l0[m], l1[m], l2[m]], 1) @ P[t]
    return pos
def hsv(C):
    c = C.astype(float) / 255; mx, mn = c.max(-1), c.min(-1); d = mx - mn + 1e-9; r, g, b = c[..., 0], c[..., 1], c[..., 2]
    h = np.where(mx == r, (g - b) / d % 6, np.where(mx == g, (b - r) / d + 2, (r - g) / d + 4)) / 6; return h, np.where(mx > 0, (mx - mn) / (mx + 1e-9), 0), mx
def rampa(v, paradas):   # degradado: [(valor, color), …]
    x = [p[0] for p in paradas]; return np.stack([np.interp(v, x, [p[1][k] for p in paradas]) for k in range(3)], -1)
def hx(s): return [int(s[i:i + 2], 16) for i in (1, 3, 5)]
def pinta(C, m, base, v, ref):   # pinta la zona m de un color, respetando sus sombras (v / ref)
    C[m] = np.clip(np.array(hx(base)) * np.clip(v[m] / ref, .45, 1.18)[:, None], 0, 255)
def jokin(o):   # el juguete de siempre: colores alegres y cara buena
    j, B = lee(f'{M}/joki_anim.glb'); im = imagen(j, B); C = np.array(im).astype(float); h, s, v = hsv(np.array(im)); pos = texeles(j, B, im)
    gris = (s < .22) & (v > .45); oro = (h > .07) & (h < .16) & (s > .45) & (v > .5); osc = v < .36; rojo = ~gris & ~oro & ~osc & ((h > .93) | (h < .05))
    pelo = osc & (pos[..., 1] > .4) & ((h > .86) | (h < .03)); az = osc & ~pelo
    pinta(C, gris, '#ffdcb8', v, .74); pinta(C, rojo, '#2f9bff', v, .66); pinta(C, oro, '#ffd23a', v, .95); pinta(C, pelo, '#ff7a2a', v, .24); pinta(C, az & (pos[..., 1] < .42), '#3a5fd8', v, .2)
    # cara, dibujada de frente y proyectada (899 px por unidad)
    K = 1800; w = h_ = 1800; F = Image.new('RGBA', (w, h_), (0, 0, 0, 0)); d = ImageDraw.Draw(F); X = lambda x: x / 899 * K; q = lambda *a: [X(k) for k in a]
    d.ellipse(q(338, 150, 670, 412), fill=(255, 220, 184, 255)); d.polygon(q(300, 260, 350, 232, 398, 150, 432, 205, 478, 232, 508, 262, 540, 228, 578, 200, 606, 150, 655, 215, 700, 250, 700, 0, 300, 0), fill=(0, 0, 0, 0))
    for cx in (443, 563):
        d.ellipse(q(cx - 37, 248, cx + 37, 330), fill=(255, 255, 255, 255), outline=(70, 40, 60, 255), width=9); d.ellipse(q(cx - 22, 268, cx + 24, 322), fill=(52, 120, 226, 255)); d.ellipse(q(cx - 13, 280, cx + 15, 314), fill=(22, 20, 46, 255)); d.ellipse(q(cx - 14, 272, cx + 2, 290), fill=(255, 255, 255, 255))
        d.arc(q(cx - 36, 214, cx + 36, 262), 205, 335, fill=(190, 90, 40, 255), width=13)
    for cx in (398, 608): d.ellipse(q(cx - 26, 322, cx + 26, 356), fill=(255, 150, 140, 255))
    d.ellipse(q(482, 306, 526, 342), fill=(240, 70, 70, 255)); d.chord(q(444, 312, 562, 392), 18, 162, fill=(150, 40, 60, 255), outline=(70, 30, 50, 255), width=8); d.chord(q(474, 350, 532, 398), 200, 340, fill=(255, 130, 140, 255))
    F = np.array(F.filter(ImageFilter.GaussianBlur(1.6))); px = ((pos[..., 0] + .5555) * K); py = ((1 - pos[..., 1]) * K); ok = ~np.isnan(pos[..., 0]) & (pos[..., 2] > .02) & (pos[..., 1] > .54); yy, xx = np.nonzero(ok)
    f = F[np.clip(py[ok].astype(int), 0, h_ - 1), np.clip(px[ok].astype(int), 0, w - 1)].astype(float); a = f[:, 3:] / 255; C[yy, xx] = C[yy, xx] * (1 - a) + f[:, :3] * a
    guarda(f'{o}/jokin.glb', j, B, Image.fromarray(C.astype(np.uint8)))
def fantasma(o, de, a, ojo):   # sombras de pesadilla: el cuerpo claro pasa a noche cerrada y los ojos, a brasas
    j, B = lee(f'{M}/{de}.glb'); im = imagen(j, B); A = np.array(im); Y = texeles(j, B, im)[..., 1]; Y = (Y - np.nanmin(Y)) / (np.nanmax(Y) - np.nanmin(Y)); h, s, v = hsv(A); L = A.astype(float) @ [.3, .59, .11] / 255; fuera = v < .03
    if de == 'nv_infraB': ojos = (L < .45) & ~fuera
    else: ojos = (v < .62) & (v > .1) & ((h > .88) | (h < .02)) & (s > .4)
    oro = (h > .07) & (h < .16) & (s > .3) if de == 'nv_infraG' else np.zeros_like(ojos)
    k = np.clip((L - np.percentile(L[~fuera], 4)) / (np.percentile(L[~fuera], 97) - np.percentile(L[~fuera], 4)), 0, 1); C = rampa(k, [(0, hx('#120a2c')), (.45, hx('#2c1a5a')), (.8, hx('#4a2f8c')), (1, hx('#7a5acf'))]); C *= (.5 + .5 * np.clip(np.nan_to_num(Y) * 2.2, 0, 1))[..., None]; pinta(C, oro, '#c9d2e8', v, .95)
    m = np.array(Image.fromarray((ojos * 255).astype(np.uint8)).filter(ImageFilter.MedianFilter(5)).filter(ImageFilter.GaussianBlur(1.2))) / 255; C = C * (1 - m[..., None]) + np.array(hx(ojo)) * m[..., None]; C[fuera] = 0
    guarda(f'{o}/{a}.glb', j, B, Image.fromarray(np.clip(C, 0, 255).astype(np.uint8)))
def payaso(o):   # el payaso del armario: cara de luna, ojos encendidos y ropa de noche
    j, B = lee(f'{M}/nv_apeon.glb'); im = imagen(j, B); A = np.array(im); h, s, v = hsv(A); C = A.astype(float)
    rojo = ((h > .93) | (h < .045)) & (s > .55); mor = (h > .66) & (h < .92) & (s > .35); piel = (h > .03) & (h < .12) & (s > .2) & (s < .62) & (v > .55); oro = (h > .09) & (h < .16) & (s > .6); az = (h > .5) & (h < .66) & (s > .3)
    pinta(C, piel, '#b9c4e6', v, .85); pinta(C, rojo, '#4a1f7a', v, .85); pinta(C, mor, '#1c1440', v, .55); pinta(C, oro, '#7dff9a', v, .95); pinta(C, az, '#2a1a5c', v, .6); P = texeles(j, B, im); Y = (P[..., 1] - np.nanmin(P[..., 1])) / np.nanmax(P[..., 1] - np.nanmin(P[..., 1])); C[(v < .42) & (Y > .5) & (Y < .72) & (P[..., 2] > .12) & (abs(P[..., 0]) < .2)] = hx('#ff4a3a'); guarda(f'{o}/nv_pesaP.glb', j, B, Image.fromarray(np.clip(C, 0, 255).astype(np.uint8)))
def gato(o, n, claro, medio, raya, nariz='#ff8a9a'):   # los gatos del callejón, con el modelo del tigre de Barwinn
    j, B = lee(f'{M}/barwinn_tigre.glb'); im = imagen(j, B); A = np.array(im); h, s, v = hsv(A); C = A.astype(float); nar = (h > .035) & (h < .085) & (s > .5) & (v > .5); ros = ((h > .95) | (h < .035)) & (s > .3) & (v > .6); P = texeles(j, B, im); Y = (P[..., 1] - np.nanmin(P[..., 1])) / np.nanmax(P[..., 1] - np.nanmin(P[..., 1])); boca = ros & (Y < .56) & (P[..., 2] > .1); nar |= ros & ~boca; ros = boca; cl = (s < .3) & (v > .72); rs = (v < .5) & (v > .16)
    pinta(C, nar, medio, v, .97); pinta(C, cl, claro, v, .95); pinta(C, rs, raya, v, .3); pinta(C, ros, nariz, v, .95); guarda(f'{o}/hist_gato_{n}.glb', j, B, Image.fromarray(np.clip(C, 0, 255).astype(np.uint8)))
if __name__ == '__main__':
    o = sys.argv[1]; os.makedirs(o, exist_ok=True)
    TODO = {'jokin': lambda: jokin(o), 'pesaF': lambda: fantasma(o, 'nv_infraB', 'nv_pesaF', '#ff4a3a'), 'pesaG': lambda: fantasma(o, 'nv_infraG', 'nv_pesaG', '#fff27a'), 'pesaP': lambda: payaso(o),
            'gris': lambda: gato(o, 'gris', '#e8ecf4', '#8a94a8', '#3c4458'), 'negro': lambda: gato(o, 'negro', '#5a5a72', '#2c2a3c', '#14121e'), 'naranja': lambda: gato(o, 'naranja', '#fff0dc', '#f0a040', '#a85a1c'), 'blanco': lambda: gato(o, 'blanco', '#ffffff', '#efe6da', '#b89a80')}
    for k in sys.argv[2:] or TODO: TODO[k](); print(k)
