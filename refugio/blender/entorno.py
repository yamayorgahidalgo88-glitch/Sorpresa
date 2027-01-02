"""Piezas sueltas del entorno: vallas por bioma, rocas, comederos, orillas, caminos, muelle y barca. Todas comparten una sola textura.
blender -b -P entorno.py -- carpeta_trabajo salida.glb entorno     Cada pieza sale como malla propia con su centro en el origen."""
import os, sys
exec(compile(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'edificios.py')).read().split('\nSIZE = ')[0], 'edificios.py', 'exec'))
D.update(corteza=('#7d5a3d', .9, .35, .3, 'madera'), corte=('#d8b07a', .9, .2, .15, 'madera'), tabla=('#a68c6c', .9, .45, .3, 'madera'), gris=('#8f8377', .9, .5, .3, 'madera'), mimbre=('#a07a48', .9, .35, .25, 'madera'), cana=('#b9a552', .8, .25, .3, 'madera'), granito=('#8d8a86', .95, .45, .35, 'piedra'), arenisca=('#bd8a5a', .95, .4, .25, 'piedra'), granitom=('#8d8a86', .95, .45, .35, 'cima.68#6f8a3c'), arenam=('#bd8a5a', .95, .4, .25, 'cima.80#d9b27c'), cantom=('#9a958d', .95, .4, .3, 'cima.72#76903f'), hielon=('#79bdd8', .3, .8, 0, 'cima.62#f4f8fa'), limonp=('#f0d98a', .9, 0, 0, 'madera'), musgo=('#66803a', 1, .1, 0, 'piedra'), hielo=('#8fc6dd', .3, .55, 0, 'piedra'), nieve=('#eef4f7', .8, 0, 0, 'piedra'), tierra=('#8f7a55', 1, 0, .2, 'piedra'), losa1=('#cbb78f', .95, .35, .3, 'piedra'), losa2=('#bba680', .95, .35, .35, 'piedra'), losa3=('#d8c8a4', .95, .3, .3, 'piedra'), pez=('#7f9fb5', .4, .3, 0, 'liso'), seta=('#cf4f3c', .6, 0, 0, 'liso'), casco=('#24506e', .6, .35, .3, 'madera'), fondo=('#a8432f', .7, .2, .2, 'madera'), cubierta=('#c79a62', .8, .3, .2, 'madera'))
V3 = Vector
def log(m, a, b, ra, rb=None, n=7, cap='corte', tip=0, wob=.06, rings=2):               # tronco irregular con los extremos serrados o en punta
    a, b = V3(a), V3(b); rb = rb or ra; d = b - a; q = V3((0, 0, 1)).rotation_difference(d); bm = bmesh.new(); ph = U(0, 6.28); R = []; L = d.length
    for i in range(rings + 1):
        t = i / rings; r = ra + (rb - ra) * t; c = V3((U(-1, 1) * ra * wob * (0 < i < rings) * 2, U(-1, 1) * ra * wob * (0 < i < rings) * 2, L * t)); R.append([bm.verts.new(a + q @ (c + V3((math.cos(ph + j / n * math.tau), math.sin(ph + j / n * math.tau), 0)) * r * U(1 - wob * 1.6, 1 + wob * 1.6))) for j in range(n)])
    for A, B in zip(R, R[1:]): [bm.faces.new((A[j], A[(j + 1) % n], B[(j + 1) % n], B[j])) for j in range(n)]
    if not tip and not cap: bm.faces.new(R[-1])
    bm.faces.new(R[0]); obj(bm, m)
    if tip or cap:
        bm = bmesh.new(); T_ = [bm.verts.new(v) for v in [a + q @ V3((math.cos(ph + j / n * math.tau) * rb * 1.0, math.sin(ph + j / n * math.tau) * rb * 1.0, L)) for j in range(n)]]
        if tip: p = bm.verts.new(b + d.normalized() * tip + V3((U(-.1, .1) * rb, U(-.1, .1) * rb, 0))); [bm.faces.new((T_[j], T_[(j + 1) % n], p)) for j in range(n)]
        else: p = bm.verts.new(b + d.normalized() * .004); [bm.faces.new((T_[j], T_[(j + 1) % n], p)) for j in range(n)]
        obj(bm, cap or 'corte')
def rock(m, x, y, z, a, b, c, seed, sub=3, top=None, k=.5, cuts=13, lim=.74):           # bola recortada por planos: caras de cantera, no una patata
    r = random.Random(seed); bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=sub, radius=1); P = []
    for _ in range(cuts): u, t = r.uniform(-1, 1), r.uniform(0, 6.28); s = math.sqrt(1 - u * u); P.append((V3((s * math.cos(t), s * math.sin(t), u)), r.uniform(k, .9)))
    for v in bm.verts:
        for d, o in P: h = v.co.dot(d) - o; v.co -= d * max(0, h) * .96
        v.co *= 1 + .035 * math.sin(v.co.x * 7 + seed) * math.cos(v.co.y * 6 + v.co.z * 5); v.co = V3((v.co.x * a + x, v.co.y * b + y, v.co.z * c + z))
    return obj(bm, {'granitomusgo': 'granitom', 'losa2musgo': 'cantom', 'hielonieve': 'hielon', 'nievenieve': 'hielon'}.get(m + (top or ''), 'arenam' if m == 'arenisca' else m))
def arriba(o):                                                                          # láminas abiertas: que miren al cielo
    for p in o.data.polygons:
        if p.normal.z < 0: p.flip()
def wrap(x, y, z, r, n=3, m='cuerda', axis='Z', s=7, t=.011): i = 'XYZ'.index(axis); [lathe(m, [(r, -t), (r + t * 1.1, 0), (r, t)], tuple((x, y, z)[j] + (k * t * 1.9 if j == i else 0) for j in range(3)), axis, s) for k in range(n)]
def blade(x, y, h, m='hoja', w=.018, n=3):
    for i in range(n): a = U(0, 6.28); bm = bmesh.new(); d = V3((math.cos(a), math.sin(a), 0)); s = V3((-d.y, d.x, 0)) * w; p = V3((x, y, 0)); V = [bm.verts.new(q) for q in (p + s, p - s, p + d * h * .35 + V3((0, 0, h * U(.8, 1.1))))]; bm.faces.new(V); obj(bm, m, smooth=False)
# ---------- vallas: 1 casilla de largo, poste a la izquierda, fuera = -Y ----------
def valla_humedal():                                                                    # zarzo de mimbre trenzado
    log('corteza', (-.5, 0, -.05), (-.5, 0, .44), .042, .036, 6); [log('mimbre', (x, 0, -.02), (x + U(-.01, .01), 0, .36 + U(0, .04)), .017, .014, 4, None, rings=1) for x in (-.25, 0, .25)]
    for j in range(5):
        s = 1 if j % 2 else -1; z = .07 + j * .062; bm = bmesh.new(); R = []
        for i in range(9): t = i / 8; x = -.5 + t; y = s * .024 * math.cos(t * 4 * math.pi) ; h = .028 + U(-.003, .004); zz = z + U(-.005, .005); R.append([bm.verts.new((x, y + o * .013, zz + q * h)) for o, q in ((-1, -1), (-1.5, 0), (-1, 1), (1, 1), (1.5, 0), (1, -1))])
        for A, B in zip(R, R[1:]): [bm.faces.new((A[k], A[(k + 1) % 6], B[(k + 1) % 6], B[k])) for k in range(6)]
        obj(bm, ('mimbre', 'cana', 'corteza')[j % 3])
def valla_sabana():                                                                     # estacas de acacia, travesaños torcidos y ataduras de cuerda
    log('gris', (-.5, 0, -.06), (-.49, .01, .56), .047, .038, 7); wrap(-.495, 0, .385, .043); wrap(-.498, 0, .175, .046)
    log('corteza', (-.52, -.045, .2), (.5, -.045, .17), .03, .024, 6, rings=3, wob=.1); log('gris', (-.52, -.045, .37), (.5, -.045, .41), .024, .03, 6, rings=3, wob=.1); log('corteza', (-.02, .0, -.04), (.03, -.01, .47), .024, .018, 5, rings=1)
def valla_bosque():                                                                     # empalizada de troncos con la punta a hacha
    for i in range(6): h = .38 + .075 * math.sin(i * 2.4) + U(-.02, .02); log('corteza' if i % 3 else 'gris', (-.42 + i * .167, U(-.012, .012), -.05), (-.42 + i * .167 + U(-.008, .008), U(-.012, .012), h), .083, .074, 8, tip=.075, rings=1)
    log('nogal', (-.5, .085, .24), (.5, .085, .24), .022, .022, 5, None, rings=1)
def valla_hielo():                                                                      # bloques de hielo apilados, con nieve encima
    for x, w, h in ((-.34, .33, .36), (-.01, .31, .25), (.33, .33, .42)): box('hielon', x, U(-.02, .02), h / 2 - .03, w, .25, h + .06, (U(-.05, .05), U(-.06, .06), U(-.16, .16)), .035, (U(.78, .92), U(.72, .9)), 1); rock('nieve', x, 0, h + .005, w * .44, .115, .045, int(h * 100), 1, None, .8)
    box('hielon', .17, -.1, .05, .2, .14, .15, (.1, .2, .5), .025, (.7, .7), 1)
# ---------- rocas, troncos y comederos ----------
def roca1(): rock('granito', 0, 0, .2, .5, .42, .42, 11, 3, 'musgo'); rock('granito', .45, -.2, .08, .24, .22, .2, 12, 2, 'musgo'); rock('granito', -.38, -.3, .04, .14, .15, .12, 13, 2)
def roca2(): rock('granito', 0, 0, .1, .34, .3, .24, 21, 3, 'musgo'); rock('granito', -.3, .12, .05, .16, .18, .14, 22, 2)
def roca_s():
    for i, (x, y, z, a, b, c) in enumerate(((0, 0, .13, .52, .42, .2), (-.04, .03, .36, .42, .34, .17), (.03, .0, .55, .3, .26, .14), (.5, -.2, .07, .2, .18, .13))): rock('arenisca', x, y, z, a, b, c, 30 + i, 3 if i < 2 else 2, None, .68)
def roca_h():
    rock('hielo', 0, 0, .34, .4, .34, .62, 41, 3, 'nieve', .55); rock('hielo', .4, -.12, .2, .24, .22, .38, 42, 2, 'nieve', .55); rock('hielo', -.34, -.16, .12, .22, .2, .24, 43, 2, 'nieve', .55)
def tronco():
    log('corteza', (-.55, 0, .13), (.5, .06, .12), .135, .115, 10, rings=4, wob=.05); bm = bmesh.new(); log('corteza', (.1, .05, .18), (.2, .2, .36), .04, .028, 6); rock('musgo', -.15, .02, .24, .3, .1, .035, 51, 2, None, .8)
    for x, y, s in ((.02, -.13, 1), (.1, -.15, .7), (-.34, -.1, .8)): lathe('blancol', [(.0, 0), (.02 * s, 0), (.016 * s, .1 * s), (0, .1 * s)], (x, y, .0), 'Z', 6); lathe('seta', [(0, .155 * s), (.035 * s, .145 * s), (.06 * s, .11 * s), (.055 * s, .095 * s), (0, .1 * s)], (x, y, 0), 'Z', 8)
def comedero():                                                                         # artesa de tablas con heno
    for k in (-1, 1): box('pino', 0, k * .165, .2, .66, .028, .17, (k * -.3, 0, 0), bevel=.006, seg=1); box('roble_', k * .3, 0, .17, .035, .36, .22, bevel=.006, seg=1); [log('nogal', (k * .3, q * .2, -.02), (k * .3, q * .07, .3), .02, .02, 5, rings=1) for q in (-1, 1)]
    box('nogal', 0, 0, .115, .6, .24, .03, bevel=0); rock('paja', 0, 0, .21, .285, .15, .1, 61, 2, None, .85)
    for i in range(20): x, y, a = U(-.24, .24), U(-.12, .12), U(0, 3.1); box(('paja', 'limonp')[i % 2], x, y, .315 - abs(y) * .4 - abs(x) * .12 + U(0, .012), .17, .016, .008, (U(-.25, .25), U(-.25, .25), a), bevel=0)
def cubo():                                                                             # cubo de pescado
    lathe('roble_', [(0, 0), (.15, 0), (.2, .25), (.183, .25), (.17, .2), (0, .2)], (0, 0, 0), 'Z', 14); [lathe('hierro', [(r, z), (r + .008, z), (r + .01, z + .025), (r, z + .025)], (0, 0, 0), 'Z', 14) for r, z in ((.158, .04), (.188, .18))]; tube('hierro', [(-.2, 0, .24), (-.18, -.12, .3), (.0, -.2, .31), (.18, -.12, .3), (.2, 0, .24)], .007, 4)
    for i in range(6): a = i * 1.05; loft('pez', [(-.1, [(0, -.004), (.004, 0), (0, .004)]), (-.04, [(0, -.03), (.014, 0), (0, .03)]), (.03, [(0, -.032), (.016, 0), (0, .032)]), (.085, [(0, -.008), (.005, 0), (0, .008)]), (.13, [(0, -.035), (.003, 0), (0, .035)])], 0); M = Matrix.Translation((math.cos(a) * .07, math.sin(a) * .07, .235 + .012 * (i % 3))) @ Matrix.Rotation(a, 4, 'Z') @ Matrix.Rotation(.5, 4, 'X') @ Matrix.Rotation(1.3, 4, 'Y'); piezas.PARTS[-1].data.transform(M)
def orilla():                                                                           # corona de cantos de radio 1
    for i in range(19): a = i / 19 * 6.283 + U(-.05, .05); q = 1.02 + U(-.03, .05); s = U(.1, .17); rock('granito' if i % 4 else 'losa2', math.cos(a) * q, math.sin(a) * q, .015, s * 1.15, s, s * .72, 70 + i, 2 if i % 2 else 1, 'musgo' if i % 3 == 0 else None, .72)
def orilla_h():
    for i in range(17): a = i / 17 * 6.283 + U(-.05, .05); q = 1.03 + U(-.03, .05); s = U(.12, .2); rock('nieve' if i % 3 == 0 else 'hielo', math.cos(a) * q, math.sin(a) * q, .01, s * 1.1, s, s * .5, 90 + i, 1, 'nieve', .7, 7, .55)
def nenufar():
    for x, y, r, t in ((0, 0, .17, .3), (.27, .12, .12, 2), (.05, .3, .1, 4)):
        bm = bmesh.new(); c = bm.verts.new((x, y, .006)); E_ = [bm.verts.new((x + math.cos(t + k / 12 * 5.7) * r, y + math.sin(t + k / 12 * 5.7) * r, .016 + .006 * (k % 2))) for k in range(13)]; [bm.faces.new((c, E_[k], E_[k + 1])) for k in range(12)]; arriba(obj(bm, 'hoja'))
    for j, (n, r, z) in enumerate(((7, .075, .02), (5, .045, .04))):
        for k in range(n): a = k / n * 6.283 + j; d = V3((math.cos(a), math.sin(a), 0)); s = V3((-d.y, d.x, 0)); p = V3((.03, .02, .018)); bm = bmesh.new(); V = [bm.verts.new(q) for q in (p, p + d * r * .6 + s * r * .28 + V3((0, 0, z)), p + d * r + V3((0, 0, z * 1.7)), p + d * r * .6 - s * r * .28 + V3((0, 0, z)))]; bm.faces.new(V); arriba(obj(bm, 'petalo'))
    ball('limon', .03, .02, .04, .014, s=6)
def senal(c):                                                                           # banderín de nivel
    log('nogal', (0, 0, -.05), (0, 0, 1.2), .032, .024, 6, rings=1); ball('laton', 0, 0, 1.23, .034, s=8); bm = bmesh.new(); R = []
    for i in range(7): t = i / 6; R.append([bm.verts.new((.02 + t * .42, .03 * math.sin(t * 6.5) * t, z)) for z in (1.16 - .03 * t, 1.16 - .15, .86 + .1 * t)])
    for A, B in zip(R, R[1:]): [bm.faces.new((A[k], A[k + 1], B[k + 1], B[k])) for k in range(2)]
    o = obj(bm, c); s_ = o.modifiers.new('s', 'SOLIDIFY'); s_.thickness = .012
# ---------- camino: losas irregulares sobre tierra, con hierba en las juntas ----------
def camino(seed):
    r = random.Random(seed); S = []
    for i in range(3):
        for j in range(3):
            if (i + j * 2 + seed) % 7 != 3: S.append((-.33 + i * .33 + r.uniform(-.1, .1), -.33 + j * .33 + r.uniform(-.1, .1)))
    bm = bmesh.new(); V = [bm.verts.new((x, y, .016)) for x, y in ((-.5, -.5), (.5, -.5), (.5, .5), (-.5, .5))]; bm.faces.new(V); obj(bm, 'tierra')
    def clip(P, nx, ny, c):                                                             # se queda con n·p <= c
        Q = []
        for a, b in zip(P, P[1:] + P[:1]):
            da, db = a[0] * nx + a[1] * ny - c, b[0] * nx + b[1] * ny - c
            if da <= 0: Q.append(a)
            if da * db < 0: t = da / (da - db); Q.append((a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t))
        return Q
    for i, (x, y) in enumerate(S):
        P = [(-.487, -.487), (.487, -.487), (.487, .487), (-.487, .487)]
        for u, v in S:
            if (u, v) != (x, y): d = math.hypot(u - x, v - y); nx, ny = (u - x) / d, (v - y) / d; P = clip(P, nx, ny, nx * (x + u) / 2 + ny * (y + v) / 2 - .015)
        if len(P) < 3: continue
        cx, cy = sum(p[0] for p in P) / len(P), sum(p[1] for p in P) / len(P); h = .048 + r.uniform(0, .012); tx, ty = r.uniform(-.02, .02), r.uniform(-.02, .02); bm = bmesh.new()
        R = [[bm.verts.new((cx + (p[0] - cx) * k, cy + (p[1] - cy) * k, z + ((p[0] - cx) * tx + (p[1] - cy) * ty) * (z > .03))) for p in P] for k, z in ((1, .01), (.985, h - .012), (.91, h))]; n = len(P)
        for A, B in zip(R, R[1:]): [bm.faces.new((A[k], A[(k + 1) % n], B[(k + 1) % n], B[k])) for k in range(n)]
        bm.faces.new(R[2]); obj(bm, ('losa1', 'losa2', 'losa3')[(i * 5 + seed) % 3])
    for _ in range(5): s = r.choice(S); blade(max(-.42, min(.42, s[0] + r.choice((-.16, .16)))), max(-.42, min(.42, s[1] + r.uniform(-.1, .1))), .075, n=3, w=.01)
# ---------- muelle y barca ----------
def muelle():                                                                           # origen: orilla; se adentra hacia -Y
    for k in (-.6, 0, .6): log('gris', (k, .2, -.1), (k, -5.9, -.1), .055, .055, 6, rings=1)
    for i in range(31): y = .2 - i * .2; box(('gris', 'gris', 'tabla', 'gris', 'tabla', 'tabla', 'gris', 'cubierta')[(i * 5) % 8], U(-.02, .02), y, .02 + U(-.006, .006), 1.56 + U(-.05, .05), .182, .055, (U(-.012, .012), 0, U(-.012, .012)), bevel=.008, seg=1)
    Y = (-.3, -2.15, -4.0, -5.75)
    for j, y in enumerate(Y):
        box('gris', 0, y, -.19, 1.66, .1, .1, bevel=0)
        for s in (-1, 1): h = .62 if j in (0, 3) or s < 0 else .34; log('corteza', (s * .8, y, -1.9), (s * .8, y, h), .088, .078, 9, rings=3, wob=.04); wrap(s * .8, y, h - .13, .08, 4, s=9, t=.014); wrap(s * .8, y, -.19, .084, 2, s=9, t=.014)
    for a, b in zip(Y, Y[1:]): P = [(-.8, a + (b - a) * t, .5 - .2 * math.sin(math.pi * t)) for t in [i / 7 for i in range(8)]]; tube('cuerda', P, .018, 5)
    lathe('coral', [(.1 + .034 * math.cos(t), .034 * math.sin(t)) for t in [i / 8 * 6.283 for i in range(9)]], (-.9, -2.15, .3), 'X', 16); [box('blancol', -.9, -2.15 + math.cos(a) * .1, .3 + math.sin(a) * .1, .075, .05, .075, (a, 0, 0), bevel=0) for a in (0, 1.571, 3.14, 4.71)]
    tube('hierro', [(.8, -.3, .6), (.8, -.3, 1.25), (.62, -.3, 1.32), (.56, -.3, 1.22)], .014, 6); lamp(.56, -.3, 1.13, .06); tube('hierro', [(-.8, -5.75, .6), (-.8, -5.75, 1.25), (-.62, -5.75, 1.32), (-.56, -5.75, 1.22)], .014, 6); lamp(-.56, -5.75, 1.13, .06)
    barrel(-.55, -5.3, .12, .3, z=.05); crate_(-.5, -4.85, .05, .32, .28, .22, rot=.2, fill='limon'); [lathe('cuerda', [(.1 - k * .018, z), (.115 - k * .018, z + .014), (.1 - k * .018, z + .028)], (.58, -3.1, .05), 'Z', 14) for k, z in ((0, 0), (0, .024), (1, .048), (2, .05))]
    for x in (-.14, .14): log('gris', (.98 if 0 else .86, -5.0 + x, -1.1), (.86, -5.0 + x, .3), .02, .02, 5, rings=1)
    [box('gris', .86, -5.0, z, .03, .28, .035, bevel=0) for z in (-.9, -.65, -.4, -.15)]
def barca():                                                                            # origen: línea de flotación; proa hacia -Y
    H_ = [(1.55, .80, .40), (1.1, .93, .36), (.4, 1, .34), (-.4, .98, .36), (-1.1, .78, .44), (-1.6, .46, .56), (-1.95, .05, .68)]; w = .74
    prof = lambda b, z, a0, a1: [(0, a0)] + [(w * b * x, z_) for x, z_ in a1(z)]
    loft('fondo', [(y, [(0, -.34 + .10 * max(0, -y - .6)), (w * b * .45, -.3 + .1 * max(0, -y - .6)), (w * b * .86, .03), (0, .03)]) for y, b, z in H_], 0); loft('casco', [(y, [(0, .0), (w * b * .85, .0), (w * b * .95, .15), (w * b, z), (0, z)]) for y, b, z in H_], 0)
    loft('cubierta', [(y, [(0, z - .05), (w * b * .93, z - .05), (w * b * .93, z + .008), (0, z + .008)]) for y, b, z in H_[:-1]], 0)
    for s in (-1, 1):
        tube('roble_', [(s * w * b * 1.005, y, z + .012) for y, b, z in H_], .034, 6); tube('ltela', [(s * w * b * .965, y, .17 + (z - .34) * .5) for y, b, z in H_], .016, 4); tube('laton', [(s * w * b * .93, y, z + .26) for y, b, z in H_[:5]], .011, 5); [tube('laton', [(s * w * b * .93, y, z), (s * w * b * .93, y, z + .26)], .009, 4) for y, b, z in H_[:5]]
        for y in (1.0, .1, -.8): lathe('goma', [(.055 + .035 * math.cos(t), .035 * math.sin(t)) for t in [i / 7 * 6.283 for i in range(8)]], (s * .79, y, .14), 'X', 12); tube('cuerda', [(s * .79, y, .22), (s * .74, y, .38)], .007, 4)
    tube('roble_', [(-w * .8, 1.55, .41), (w * .8, 1.55, .41)], .034, 6)
    box('blanco', 0, -.5, .68, .82, .86, .62, bevel=.02); box('azul', 0, -.5, .44, .85, .89, .14, bevel=.01); window(0, -.94, .62, .5, .24, 'marino', (2, 0), False)
    for s in (-1, 1): [lathe('laton', [(.07, 0), (.095, .012), (.095, .022), (.07, .028)], (s * .41 if s > 0 else -.438, y, .76), 'X', 14) for y in (-.72, -.34)]; [lathe('cristal', [(0, .012), (.075, .012), (.075, 0)], (s * .41 if s > 0 else -.424, y, .76), 'X', 12) for y in (-.72, -.34)]
    box('marino', 0, -.5, 1.02, 1.0, 1.06, .05, (.03, 0, 0), bevel=.018); lathe('coral', [(0, 0), (.11, 0), (.105, .26), (0, .26)], (.16, -.3, 1.03), 'Z', 14); lathe('ltela', [(.11, 0), (.116, .005), (.114, .055), (.108, .06)], (.16, -.3, 1.14), 'Z', 14); lathe('hierro', [(.1, 0), (.12, 0), (.12, .035), (.085, .035), (.085, -.02)], (.16, -.3, 1.28), 'Z', 14)
    for s in (-1, 1): [log('roble_', (s * .6, y, .36), (s * .6, y, 1.12), .022, .02, 6, None, rings=1) for y in (.1, 1.35)]
    for i in range(7):                                                                    # toldo abombado a franjas
        x0, x1 = -.7 + i * .2, -.7 + (i + 1) * .2; bm = bmesh.new(); f = lambda x: 1.14 + .12 * math.cos(x / .7 * 1.4); R = [[bm.verts.new((x, y, f(x) + o)) for x in (x0, x1)] for y, o in ((.0, 0), (1.47, 0), (1.5, -.1 if i % 6 else -.07))]; [bm.faces.new((A[0], A[1], B[1], B[0])) for A, B in zip(R, R[1:])]; s_ = obj(bm, 'coral' if i % 2 else 'ltela').modifiers.new('s', 'SOLIDIFY'); s_.thickness = .014
    for y in (.45, 1.1): box('roble_', 0, y, .55, .95, .22, .035, bevel=.008, seg=1); [box('nogal', k * .38, y, .44, .05, .18, .2, bevel=0) for k in (-1, 1)]; box('roble_', 0, y + .12, .7, .95, .03, .16, (-.2, 0, 0), bevel=.008, seg=1)
    log('roble_', (0, -1.15, .45), (0, -1.15, 2.05), .034, .02, 7, rings=1); ball('laton', 0, -1.15, 2.07, .03, s=8); tube('cuerda', [(0, -1.15, 1.95), (0, -1.9, .72)], .006, 4); tube('cuerda', [(0, -1.15, 1.95), (0, .05, 1.28)], .006, 4)
    for i in range(6): t = (i + .6) / 6.4; y, z = -1.15 - .75 * t, 1.95 - 1.23 * t; bm = bmesh.new(); V = [bm.verts.new(q) for q in ((0, y + .045, z + .07), (0, y - .045, z - .07), (.012, y + .05, z - .12))]; bm.faces.new(V); obj(bm, ('coral', 'sol', 'turq')[i % 3], smooth=False).modifiers.new('s', 'SOLIDIFY').thickness = .008
    lathe('hierro', [(0, 0), (.07, 0), (.05, .03), (.05, .09), (.075, .11), (0, .12)], (0, -1.45, .5), 'Z', 10); barrel(-.35, -1.15, .09, .2, z=.44)
PIEZAS = [(n, globals()[n], ()) for n in 'valla_humedal valla_sabana valla_bosque valla_hielo roca1 roca2 roca_s roca_h tronco comedero cubo orilla orilla_h nenufar'.split()] + [('senal1', senal, ('coral',)), ('senal2', senal, ('sol',)), ('camino1', camino, (1,)), ('camino2', camino, (5,)), ('muelle', muelle, ()), ('barca', barca, ())]
S = 2048; POS = []
for i, (n, f, a) in enumerate(PIEZAS):
    o0 = len(piezas.PARTS); f(*a); p = Vector(((i % 6) * 2.6, (i // 6) * 2.6, 0)) if i < 18 else Vector((-6 - (i - 18) * 4, 3, 3)); POS.append(p)
    for o in piezas.PARTS[o0:]: o.data.transform(Matrix.Translation(p)); g = o.data.attributes.new('pieza', 'INT', 'FACE'); g.data.foreach_set('value', [i] * len(o.data.polygons))
o = finish('entorno', S, 0); me = o.data; im = bpy.data.images.new('h', S, S, float_buffer=True); im.colorspace_settings.name = 'Non-Color'
for m in me.materials: t = m.node_tree.nodes.new('ShaderNodeTexImage'); t.image = im; m.node_tree.nodes.active = t
sc.render.bake.margin = 5; res = {}; bpy.ops.mesh.primitive_plane_add(size=80, location=(0, 0, -.001)); pl = bpy.context.object; bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
for k in ('col', 'ao'): sc.cycles.samples = 28 if k == 'ao' else 3; bpy.ops.object.bake(type='AO' if k == 'ao' else 'EMIT'); a = np.empty(S * S * 4, 'f4'); im.pixels.foreach_get(a); res[k] = a.reshape(S, S, 4)[..., :3].copy()
a = np.clip(res['col'] * (np.clip(res['ao'], 0, 1) ** 1.1 * .8 + .2), 0, 1); a = np.where(a < .0031308, a * 12.92, 1.055 * a ** (1 / 2.4) - .055); ci = bpy.data.images.new('color', S, S); ci.pixels.foreach_set(np.concatenate([a, np.ones_like(a[..., :1])], -1).astype('f4').ravel()); ci.filepath_raw = W + '/entorno_color.png'; ci.file_format = 'PNG'; ci.save(); ci.pack()
g = np.empty(len(me.polygons), 'i4'); me.attributes['pieza'].data.foreach_get('value', g); m = bpy.data.materials.new('obra'); m.use_nodes = True; t = m.node_tree.nodes.new('ShaderNodeTexImage'); t.image = ci; m.node_tree.links.new(t.outputs[0], m.node_tree.nodes['Principled BSDF'].inputs[0]); m.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value = .9; me.materials.clear(); me.materials.append(m); me.polygons.foreach_set('material_index', [0] * len(me.polygons)); out = []
for i, (n, *_ ) in enumerate(PIEZAS):
    q = o.copy(); q.data = me.copy(); q.name = q.data.name = n; sc.collection.objects.link(q); bm = bmesh.new(); bm.from_mesh(q.data); bm.faces.ensure_lookup_table(); bmesh.ops.delete(bm, geom=[bm.faces[j] for j in np.nonzero(g != i)[0]], context='FACES'); bm.to_mesh(q.data); bm.free(); q.data.transform(Matrix.Translation(-POS[i])); out.append(q); print('OK', n, len(q.data.polygons))
    for at in ('tono', 'eje', 'gira', 'pieza'):
        if at in q.data.attributes: q.data.attributes.remove(q.data.attributes[at])
bpy.ops.object.select_all(action='DESELECT'); [q.select_set(True) for q in out]
bpy.ops.export_scene.gltf(filepath=OUT, export_format='GLB', export_image_format='WEBP', export_image_quality=80, use_selection=True, export_animations=False, export_yup=True, export_vertex_color='NONE')
# ---------- foto de control ----------
for q in out: q.hide_render = True
w_ = bpy.data.worlds.new('w'); w_.use_nodes = True; w_.node_tree.nodes['Background'].inputs[0].default_value = (.75, .85, 1, 1); w_.node_tree.nodes['Background'].inputs[1].default_value = .8; sc.world = w_; l = bpy.data.lights.new('s', 'SUN'); l.energy = 3; l.angle = .05; lo = bpy.data.objects.new('s', l); lo.rotation_euler = (.7, .3, .5); sc.collection.objects.link(lo); c = bpy.data.cameras.new('c'); co = bpy.data.objects.new('c', c); sc.collection.objects.link(co); sc.camera = co; sc.cycles.samples = 16; sc.render.resolution_x, sc.render.resolution_y = 1500, 950; sc.view_settings.view_transform = 'Standard'
for nm, tgt, d, lens in (('a', (6.5, 2.2, 0), (0, -9, 8.5), 32), ('b', (-8, .5, 3.1), (9, -9.5, 7), 40)): co.location = Vector(tgt) + Vector(d); co.rotation_euler = Vector(d).to_track_quat('Z', 'Y').to_euler(); c.lens = lens; pl.location.z = -.001 if nm == 'a' else 2.95; sc.render.filepath = f'{W}/entorno_{nm}.png'; bpy.ops.render.render(write_still=True)
