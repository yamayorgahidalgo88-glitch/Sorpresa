# Pinta a Joki: piel rosa -> gris roto claro, dientes -> blanco. Uso: python3 -I joki_pintar.py entrada.glb salida.glb [R,G,B]
import sys, json, struct, io, numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage
SRC, OUT = sys.argv[1:3]; GRIS = np.array([float(x) for x in (sys.argv[3] if len(sys.argv) > 3 else '174,171,165').split(',')]); BLANCO = np.array([247, 245, 240.]); PELO = np.array([58, 8, 24.]); NEGRO = np.array([34, 10, 26.])
f = open(SRC, 'rb'); f.read(12); n, _ = struct.unpack('<II', f.read(8)); J = json.loads(f.read(n)); f.read(8); B = f.read()
def acc(i):
    a = J['accessors'][i]; v = J['bufferViews'][a['bufferView']]; k = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3}[a['type']]; t = {5126: '<f4', 5125: '<u4', 5123: '<u2'}[a['componentType']]
    return np.frombuffer(B, t, a['count'] * k, v.get('byteOffset', 0) + a.get('byteOffset', 0)).reshape(-1, k)
p = J['meshes'][0]['primitives'][0]; P, UV, F = acc(p['attributes']['POSITION']), acc(p['attributes']['TEXCOORD_0']), acc(p['indices']).reshape(-1, 3)
iv = J['images'][0]['bufferView']; v = J['bufferViews'][iv]; im = np.asarray(Image.open(io.BytesIO(B[v.get('byteOffset', 0):v.get('byteOffset', 0) + v['byteLength']])).convert('RGB')).astype(float); T = im.shape[0]
# posición en 3D de cada punto de la textura
W = np.zeros((T, T, 3), np.float32); N = np.zeros((T, T, 3), np.float32); M = np.zeros((T, T), bool); uv = UV * T - .5
for t in F:
    a, b, c = uv[t]; x0, y0 = np.floor(np.min(uv[t], 0)).astype(int); x1, y1 = np.ceil(np.max(uv[t], 0)).astype(int); d = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1])
    if abs(d) < 1e-9: continue
    X, Y = np.meshgrid(np.arange(max(x0, 0), min(x1 + 1, T)), np.arange(max(y0, 0), min(y1 + 1, T)))
    w0 = ((b[1] - c[1]) * (X - c[0]) + (c[0] - b[0]) * (Y - c[1])) / d; w1 = ((c[1] - a[1]) * (X - c[0]) + (a[0] - c[0]) * (Y - c[1])) / d; w2 = 1 - w0 - w1; q = (w0 > -.35) & (w1 > -.35) & (w2 > -.35) & ((np.minimum(np.minimum(w0, w1), w2) > -.02) | ~M[Y, X])
    if not q.any(): continue
    k = np.stack([w0[q], w1[q], w2[q]], 1); W[Y[q], X[q]] = k @ P[t]; N[Y[q], X[q]] = np.cross(P[t[1]] - P[t[0]], P[t[2]] - P[t[0]]); M[Y[q], X[q]] = True
# mapa de la cara vista de frente (mismos píxeles que la foto de 1400 con la que se trazó la boca)
px, py = W[..., 0] / .36 * 1400 + 700, 700 - (W[..., 1] - .66) / .36 * 1400
frente = M & (N[..., 2] > 0) & (W[..., 2] > .1) & (px > 200) & (px < 1250) & (py > 400) & (py < 1300)
def dentro(pts):
    k = 3; g = Image.new('L', (1400 * k, 1400 * k)); ImageDraw.Draw(g).polygon([(x * k, y * k) for x, y in pts], fill=255); g = ndimage.gaussian_filter(np.asarray(g.resize((1400, 1400), Image.LANCZOS)).astype(float) / 255, .8)
    return np.where(frente, ndimage.map_coordinates(g, [py, px], order=1, mode='constant'), 0)[..., None]
BOCA = dentro([(305,855),(365,874),(440,892),(520,913),(560,918),(620,925),(700,927),(760,925),(820,918),(900,902),(940,895),(1000,879),(1050,851),(1110,824),(1165,787),(1140,832),(1100,887),(1060,932),(1000,986),(940,1012),(840,1037),(760,1049),(670,1050),(600,1047),(540,1034),(470,1013),(440,1000),(380,960),(340,915),(310,870)])
MUELA = dentro([(1060,848),(1117,816),(1088,874)])
R, G, Bz = im[..., 0], im[..., 1], im[..., 2]; mx, mn = im.max(-1), im.min(-1); sat = (mx - mn) / np.maximum(mx, 1)
piel = (Bz > 58) & (G > 45) & (sat > .06) & (sat < .5) & (R >= G) & (Bz > G * .85); ref = np.median(im[piel & (Bz > 95)], 0); print('piel', ref, piel.mean())
# cuánto de cada punto es piel: 1 = piel, 0 = rojo, oro o negro; los bordes quedan mezclados igual que estaban
c = np.clip(np.minimum(G, Bz) / min(ref[1], ref[2]), 0, 1); c = np.where(piel, 1, np.where(Bz < G * .6, np.clip((Bz / np.maximum(G, 1) - .35) / .5, 0, 1) * c, c))
luz = np.clip(ndimage.gaussian_filter(mx, 1.2) / ref[0], .62, 1.1) ** .6
nuevo = np.where(piel[..., None], GRIS * np.clip(luz, .8, 1.06)[..., None], im + c[..., None] * (GRIS - ref))
ojo = M & (N[..., 2] > 0) & (W[..., 2] > .1) & (py > 480) & (py < 730) & (((px > 310) & (px < 560)) | ((px > 860) & (px < 1100))) & (sat < .16); nuevo[ojo] = im[ojo]
ZB = W[..., 2][M & (np.abs(W[..., 1] - .52) < .006) & (np.abs(W[..., 0]) < .03)].max() + .012; print('cuello z', ZB)   # por delante del cuello
# raya roja suelta debajo de la barbilla: es piel
barb = M & (W[..., 1] > .535) & (W[..., 1] < .57) & (np.abs(W[..., 0]) < .1) & (N[..., 1] < 0) & (W[..., 2] > ZB); print('barbilla', barb.sum()); nuevo[ndimage.binary_dilation(barb & (R > 1.75 * G), iterations=4) & barb] = GRIS * 1.05
# borde de abajo del labio: es piel, no diente
abajo = N[..., 1] / np.maximum(np.linalg.norm(N, axis=-1), 1e-9); BOCA = BOCA * np.clip((abajo + .62) / .15, 0, 1)[..., None]
# mancha de piel suelta en una rasta, detrás de la cara: color del pelo
ra = M & (W[..., 0] > .13) & (W[..., 0] < .24) & (W[..., 1] > .44) & (W[..., 1] < .66) & (W[..., 2] < .06); q = ra & (G > 25) & (Bz > 30) & (Bz > G * .8); print('rasta', q.sum(), W[q].min(0) if q.any() else '', W[q].max(0) if q.any() else ''); nuevo[ndimage.binary_dilation(q, iterations=3) & ra] = PELO
s = np.clip((np.minimum(G, Bz) - 55) / 65, 0, 1)[..., None]; s = s * s * (3 - 2 * s); s = np.maximum(s, MUELA)
nuevo = nuevo * (1 - BOCA) + (NEGRO * (1 - s) + BLANCO * s) * BOCA
idx = ndimage.distance_transform_edt(~M, return_distances=False, return_indices=True); nuevo = nuevo[idx[0], idx[1]]   # sin huecos entre piezas
o = io.BytesIO(); Image.fromarray(np.clip(nuevo, 0, 255).astype(np.uint8)).save(o, 'JPEG', quality=94, subsampling=0); o = o.getvalue()
out = b''
for i, v in enumerate(J['bufferViews']):
    b = o if i == iv else B[v.get('byteOffset', 0):v.get('byteOffset', 0) + v['byteLength']]; v['byteOffset'] = len(out); v['byteLength'] = len(b); out += b + b'\0' * (-len(b) % 4)
J['buffers'][0]['byteLength'] = len(out); j = json.dumps(J).encode(); j += b' ' * (-len(j) % 4)
open(OUT, 'wb').write(struct.pack('<III', 0x46546C67, 2, 28 + len(j) + len(out)) + struct.pack('<II', len(j), 0x4E4F534A) + j + struct.pack('<II', len(out), 0x004E4942) + out); print('OK', len(out) // 1024, 'KB')
