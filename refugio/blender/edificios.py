"""Edificios y mobiliario del refugio, construidos pieza a pieza (tablas, tejas, toldos, tiradores) y horneados.
blender -b -P edificios.py -- carpeta_trabajo salida.glb nombre     Delante = -Y. 1 unidad = 1 casilla."""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import piezas; from piezas import *; from piezas import W, OUT
NAME = sys.argv[sys.argv.index('--') + 3]; D = piezas.DEF; G = piezas.GIRA; D.update({k: (*D[k], 'liso') for k in ('cuerda', 'cuero')})
D.update(roble_=('#a9743f', .8, .35, .25, 'madera'), nogal=('#70462a', .8, .4, .2, 'madera'), pino=('#d3a468', .8, .3, .25, 'madera'), azul=('#2f6b86', .7, .6, .25, 'madera'), rojo=('#c2513f', .7, .6, .3, 'madera'), blanco=('#f0e8d6', .7, .35, .35, 'madera'), verde=('#4f8a72', .7, .55, .25, 'madera'), amarillo=('#e8b33f', .7, .5, .25, 'madera'), marino=('#29486a', .7, .5, .2, 'madera'),
  paja=('#d9b95e', .95, .2, .2, 'madera'), huevo1=('#f3e6cf', .5, .15, .15, 'yeso'), huevo2=('#8fc3c0', .5, .15, .15, 'yeso'), huevo3=('#e9a98c', .5, .15, .15, 'yeso'), cal=('#f2e7d0', .9, .1, .55, 'yeso'), calv=('#dcebe2', .9, .1, .5, 'yeso'), barro=('#c8744c', .9, .25, .35, 'yeso'), piedra=('#9a948a', .9, .35, .3, 'teja'), losa=('#c9b795', .9, .3, .35, 'teja'), teja_=('#c4603f', .85, .25, .15, 'teja'), tejav=('#3f8f8a', .6, .3, .12, 'teja'), tejam=('#35567a', .7, .35, .12, 'teja'), tejac=('#e6d3a8', .8, .3, .2, 'teja'), cristal=('#55808c', .2, 0, 0, 'vidrio'), luzc=('#ffe2a0', .3, 0, 0, 'liso'), hierro=('#30363d', .5, .35, .15, 'liso'), laton=('#c8963c', .4, .4, .1, 'liso'), ltela=('#f4ead2', .9, 0, .12, 'tela'), coral=('#e2604f', .9, 0, .12, 'tela'), turq=('#2f9a98', .9, 0, .12, 'tela'), sol=('#f0b840', .9, 0, .12, 'tela'), marinot=('#2c4c70', .9, 0, .12, 'tela'), limon=('#f2cd3c', .5, 0, .05, 'liso'), hoja=('#5c8f3e', .8, 0, 0, 'teja'), petalo=('#e8677a', .8, 0, 0, 'teja'), masa=('#d99a4e', .8, .25, 0, 'liso'), heno=('#dcbc5c', .95, .2, .1, 'madera'), negro=('#1d1a1c', .9, 0, 0, 'liso'), brasa=('#ff8a2e', .9, 0, 0, 'liso'), rosa=('#c0577f', .6, .1, .05, 'yeso'), agua=('#58b6c6', .1, 0, 0, 'liso'), espuma=('#dff4f4', .5, 0, 0, 'liso'), blancol=('#fbf7ec', .5, 0, .05, 'liso'), cesta=('#b98a4e', .9, .3, .2, 'madera'))
U = RND.uniform
def planks(m, x0, x1, y, z0, z1, n, t=.03, axis='h', gap=.008, side=False):
    """Pared de tablas; h = tumbadas, v = de pie. side = pared lateral (y hace de x)."""
    for i in range(n):
        if axis == 'h': h = (z1 - z0) / n; a, c, l, k = (x0 + x1) / 2, z0 + h * (i + .5), x1 - x0, h - gap
        else: w = (x1 - x0) / n; a, c, l, k = x0 + w * (i + .5), (z0 + z1) / 2, w - gap, z1 - z0
        o = U(-.004, .004); box(m, *((a, y + o, c, l, t, k) if not side else (y + o, a, c, t, l, k)), bevel=.007, seg=1)
def tiles(m, x0, x1, lo, hi, cols, rows, lip=.035):
    """Faldón de tejas curvas, de alero lo=(y,z) a cumbrera hi=(y,z)."""
    a, b = Vector((0, *lo)), Vector((0, *hi)); d = (b - a) / rows; n = d.cross(Vector((1, 0, 0))).normalized(); n = n if n.z > 0 else -n; w = (x1 - x0) / cols
    for r in range(rows):
        for c in range(cols):
            bm = bmesh.new(); P = []; j = Vector((U(-.006, .006), 0, 0)); q = n * U(0, .006)
            for s, up in ((-.16, 1), (1.02, .35)):
                for base in (0, 1): P.append([bm.verts.new(a + d * (r + s) + j + q + Vector((x0 + w * (c + .5) + math.cos(t) * w * .53 * (1 if up == 1 else .9), 0, 0)) + n * ((math.sin(t) * w * .42 + lip * up) * (1 - base) - .012 * base)) for t in (math.pi, 2.36, 1.57, .785, 0)])
            for i in range(4): bm.faces.new((P[0][i], P[0][i + 1], P[2][i + 1], P[2][i])); bm.faces.new((P[0][i], P[1][i], P[1][i + 1], P[0][i + 1]))
            obj(bm, m)
def ridge(m, x0, x1, y, z, n, r=.055):
    for i in range(n): w = (x1 - x0) / n; lathe(m, [(r * .92, 0), (r, w * 1.12)], (x0 + w * i, y, z), 'X', 8)
def gable(m, x, y0, y1, z0, z1, t=.04, n=7):                                          # triángulo de tablas de un testero
    for i in range(n):
        ya, yb = y0 + (y1 - y0) * i / n + .004, y0 + (y1 - y0) * (i + 1) / n - .004; c = (y0 + y1) / 2; h = lambda y: z0 + (z1 - z0) * (1 - abs(y - c) / (y1 - c)) + .002; bm = bmesh.new(); mid = [c] if ya < c < yb else []; P = [(ya, z0), (yb, z0), (yb, h(yb))] + [(c, h(c))] * len(mid) + [(ya, h(ya))]; A = [bm.verts.new((x - t / 2, *p)) for p in P]; B = [bm.verts.new((x + t / 2, *p)) for p in P]; bm.faces.new(A); bm.faces.new(B[::-1]); [bm.faces.new((A[k], B[k], B[(k + 1) % len(P)], A[(k + 1) % len(P)])) for k in range(len(P))]; obj(bm, m)
def awning(m1, m2, x0, x1, y0, z0, out, drop, n, flap=.1):
    """Toldo a rayas con faldón de ondas; sale de la pared y0 hacia -Y."""
    w = (x1 - x0) / n; prof = [(y0 - out * t, z0 - drop * (t ** 1.35)) for t in (0, .25, .5, .75, 1)]
    for i in range(n):
        bm = bmesh.new(); a, b = x0 + w * i, x0 + w * (i + 1); top = [[bm.verts.new((x, y, z)) for x in (a, b)] for y, z in prof]; bot = [[bm.verts.new((x, y + .006, z - .012)) for x in (a, b)] for y, z in prof]
        for A, B in zip(top, top[1:]): bm.faces.new((A[0], A[1], B[1], B[0]))
        for A, B in zip(bot, bot[1:]): bm.faces.new((A[0], B[0], B[1], A[1]))
        y, z = prof[-1]; F = [(a + w * k / 6, z - flap * (.55 + .45 * math.sin(math.pi * k / 6))) for k in range(7)]; f = [bm.verts.new((x, y - .004, zz)) for x, zz in F]; g = [bm.verts.new((x, y + .008, zz)) for x, zz in F]; bm.faces.new([top[-1][0], *f, top[-1][1]]); bm.faces.new([bot[-1][1], *g[::-1], bot[-1][0]]); me = obj(bm, (m1, m2)[i % 2])
    for x in (x0 + .03, x1 - .03): tube('hierro', [(x, y0, z0 - drop * .9), (x, y0 - out * .95, z0 - drop - .01)], .011, 6)
def window(x, y, z, w, h, frame='blanco', bars=(1, 1), sill=True, shut=None, side=0):
    s = -1 if side == 0 else side; B = (lambda m, a, b, c, p, q, r, **k: box(m, x + a, y + b * 1, z + c, p, q, r, **k)) if side == 0 else (lambda m, a, b, c, p, q, r, **k: box(m, x - b * side, y + a, z + c, q, p, r, **k))
    B('cristal', 0, 0, 0, w, .02, h, bevel=0); [B(frame, k * w / 2, -.018, 0, .035, .045, h + .035, bevel=.006, seg=1) for k in (-1, 1)]; [B(frame, 0, -.018, k * h / 2, w + .035, .05, .035, bevel=.006, seg=1) for k in (-1, 1)]
    for i in range(bars[0]): B(frame, -w / 2 + w * (i + 1) / (bars[0] + 1), -.014, 0, .016, .022, h, bevel=0)
    for i in range(bars[1]): B(frame, 0, -.014, -h / 2 + h * (i + 1) / (bars[1] + 1), w, .022, .016, bevel=0)
    if sill: B(frame, 0, -.045, -h / 2 - .025, w + .12, .1, .03, bevel=.008, seg=1)
    if shut:
        for k in (-1, 1):
            for i in range(3): B(shut, k * (w / 2 + .035 + .045 * (i + .6)), -.02, 0, .042, .02, h + .02, bevel=.005, seg=1)
            for q in (-.3, .3): B(shut, k * (w / 2 + .11), -.036, q * h, .13, .014, .03, bevel=.003, seg=1)
def door(m, x, y, z, w, h, frame='blanco', glass=True, side=0):
    for i in range(4): box(m, x + (i - 1.5) * w / 4, y, z + h / 2, w / 4 - .005, .03, h, bevel=.006, seg=1)
    for k in (-1, 1): box(frame, x + k * (w / 2 + .03), y - .01, z + h / 2, .055, .07, h + .05, bevel=.008, seg=1)
    box(frame, x, y - .01, z + h + .03, w + .14, .08, .06, bevel=.008, seg=1)
    if glass: box('cristal', x, y - .018, z + h * .7, w * .55, .01, h * .28, bevel=0); [box(frame, x, y - .024, z + h * .7 + q * h * .15, w * .62, .016, .025, bevel=.003, seg=1) for q in (-1, 1)]; [box(frame, x + q * w * .29, y - .024, z + h * .7, .025, .016, h * .3, bevel=.003, seg=1) for q in (-1, 1)]
    lathe('laton', [(0, -.03), (.018, -.026), (.02, -.012), (.008, 0)], (x + w * .34, y - .02, z + h * .47), 'Y', 8)
ball = lambda m, x, y, z, a, b=None, c=None, s=10, r=(0, 0, 0): (lambda bm: (bmesh.ops.create_uvsphere(bm, u_segments=s, v_segments=max(5, s * 2 // 3), radius=1), bm.transform(Matrix.Translation((x, y, z)) @ Matrix.Rotation(r[2], 4, 'Z') @ Matrix.Rotation(r[1], 4, 'Y') @ Matrix.Rotation(r[0], 4, 'X') @ Matrix.Diagonal((a, b or a, c or a, 1))), obj(bm, m))[2])(bmesh.new())
def plant(x, y, z, r, n=16, flor=None, m='hoja'):                                      # mata de hojas en punta, con flores
    for i in range(n):
        bm = bmesh.new(); a, e = i * 2.4, .25 + 1.1 * ((i + .5) / n); d = Vector((math.cos(a) * math.cos(e), math.sin(a) * math.cos(e), math.sin(e))); s = d.cross(Vector((0, 0, 1))).normalized(); l = r * U(.75, 1.15); p = Vector((x, y, z)); tip = p + d * l - Vector((0, 0, l * .2)); mid = p + d * l * .5 + Vector((0, 0, l * .08)); V = [bm.verts.new(q) for q in (p, mid + s * l * .17, tip, mid - s * l * .17, mid + Vector((0, 0, -l * .05)))]; [bm.faces.new((V[0], V[1], V[4])), bm.faces.new((V[1], V[2], V[4])), bm.faces.new((V[2], V[3], V[4])), bm.faces.new((V[3], V[0], V[4])), bm.faces.new((V[0], V[3], V[2], V[1]))]; me = obj(bm, m, smooth=False)
        if flor and i % 2: ball(flor, *(p + d * l * .95 + Vector((0, 0, .01))), r * .16, r * .16, r * .11, 6)
def pot(x, y, r=.09, h=.15, flor='petalo', z=0, m='barro'): lathe(m, [(0, 0), (r * .68, 0), (r * .95, h * .8), (r * 1.1, h * .82), (r * 1.1, h), (r * .85, h), (r * .8, h * .85), (0, h * .85)], (x, y, z), 'Z', 12); plant(x, y, z + h * .85, r * 1.9, 16, flor)
def barrel(x, y, r=.13, h=.32, m='roble_', z=0): lathe(m, [(0, 0), (r * .82, 0), (r * .97, h * .25), (r, h * .5), (r * .97, h * .75), (r * .82, h), (r * .74, h), (r * .74, h * .96), (0, h * .96)], (x, y, z), 'Z', 14); [lathe('hierro', [(r * k + .003, h * a), (r * k + .007, h * a), (r * k + .007, h * (a + .07)), (r * k + .003, h * (a + .07))], (x, y, z), 'Z', 14) for a, k in ((.16, .94), (.77, .94))]
def crate_(x, y, z, w, d, h, m='pino', rot=0, fill=None):
    o0 = len(piezas.PARTS)
    for k in (-1, 1):
        for i in range(3): box(m, 0, k * d / 2, h * (i + .5) / 3, w, .014, h / 3 - .012, bevel=.003, seg=1); box(m, k * w / 2, 0, h * (i + .5) / 3, .014, d, h / 3 - .012, bevel=.003, seg=1)
        for q in (-1, 1): box(m, k * (w / 2 - .015), q * (d / 2 - .015), h / 2, .025, .025, h, bevel=0)
    if fill: box('nogal', 0, 0, h * .35, w - .02, d - .02, h * .5, bevel=0); [ball(fill, U(-.5, .5) * (w - .1), U(-.5, .5) * (d - .1), h * .72 + U(0, .02), .036, .036, .034, 8) for _ in range(int(w * d * 190))]
    M_ = Matrix.Translation((x, y, z)) @ Matrix.Rotation(rot, 4, 'Z')
    for o in piezas.PARTS[o0:]: o.data.transform(M_)
def lamp(x, y, z, r=.05): tube('hierro', [(x, y + .1, z + .1), (x, y, z + .1), (x, y, z + .05)], .009, 6); lathe('hierro', [(0, .055), (r * .5, .05), (r * 1.15, .02), (r * 1.15, .012), (0, .012)], (x, y, z), 'Z', 10); ball('luzc', x, y, z - .012, r * .72, s=8)
def floor(m, w, d, n, z=.06, edge='nogal'):                                            # tarima con canto
    for i in range(n): box(m, 0, -d / 2 + d / n * (i + .5), z - .02, w - .02, d / n - .007, .04, bevel=.006, seg=1)
    for k in (-1, 1): box(edge, 0, k * (d / 2 - .02), z / 2 - .02, w - .06, .03, z, bevel=0); box(edge, k * (w / 2 - .03), 0, z / 2 - .02, .03, d - .06, z, bevel=0)
def paving(w, d, n, mcol='losa'):                                                      # solado de piedra irregular
    c = w / n; k = max(1, round(d / c)); e = d / k
    for i in range(n):
        for j in range(k): box(mcol, -w / 2 + c * (i + .5), -d / 2 + e * (j + .5), .012 + U(0, .006), c - U(.012, .03), e - U(.012, .03), .05, (0, 0, U(-.03, .03)), bevel=.012, seg=1)
    box('piedra', 0, 0, 0, w - .03, d - .03, .03, bevel=0)
def gabled(wall, roof, x, y, w, d, z0, h, rise, over=.12, cols=9, rows=5, trim='blanco', gab=None, ends=True):
    """Tejado a dos aguas, cumbrera paralela a X, sobre una caja w×d que llega a z0+h."""
    top = z0 + h; s = d / 2 + over; zl = top - rise * over / (d / 2) + .02; zr = top + rise + .02
    for k in (-1, 1): tiles(roof, x - w / 2 - over, x + w / 2 + over, (y + k * s, zl), (y, zr), cols, rows); a = math.atan2(zr - zl, s); L_ = math.hypot(zr - zl, s); box('nogal', x, y + k * s / 2, (zl + zr) / 2 - .018, w + over * 2 - .02, L_, .025, (-k * a, 0, 0), bevel=0)
    ridge(roof, x - w / 2 - over - .01, x + w / 2 + over, y, zr + .012, cols)
    for q in (-1, 1):
        if ends: gable(gab or wall, x + q * (w / 2 - .02), y - d / 2, y + d / 2, top - .01, top + rise - .01)
        for k in (-1, 1): a = math.atan2(zr - zl, s); box(trim, x + q * (w / 2 + over - .01), y + k * s / 2, (zl + zr) / 2 - .005, .03, math.hypot(zr - zl, s) + .03, .075, (-k * a, 0, 0), bevel=.006, seg=1)
def limon(x, y, z, r, rot=(0, 0, 0)): ball('limon', x, y, z, r, r * 1.28, r, 12, rot)
# ======================================================================
def limonada():
    paving(1.86, 1.86, 5)
    planks('amarillo', -.66, .66, -.1, .05, .62, 6); [planks('amarillo', -.1, .52, k * .65, .05, .62, 6, side=True) for k in (-1, 1)]; planks('amarillo', -.66, .66, .52, .05, 1.28, 9)
    for x, y in ((-.66, -.1), (.66, -.1), (-.66, .52), (.66, .52)): box('blanco', x, y, .7, .07, .07, 1.34, bevel=.01, seg=1)
    for k in (-1, 1): planks('amarillo', .2, .52, k * .65, .62, 1.28, 5, side=True)
    box('pino', 0, -.16, .65, 1.5, .34, .05, bevel=.014); box('blanco', 0, .2, 1.33, 1.5, .9, .06, bevel=.01, seg=1); awning('sol', 'ltela', -.8, .8, .0, 1.5, .66, .3, 9); box('blanco', 0, .25, 1.47, 1.6, .5, .05, bevel=.01, seg=1); planks('amarillo', -.78, .78, .0, 1.33, 1.47, 1)
    for i in range(2): box('nogal', 0, .42, .8 + i * .22, 1.2, .16, .025, bevel=.004, seg=1)
    for i in range(9): x = -.52 + i * .13; z = .815 + (i % 2) * .22; lathe('cristal' if i % 3 else 'limon', [(0, 0), (.035, 0), (.037, .09), (.018, .115), (.018, .14), (0, .14)], (x, .42, z), 'Z', 8)
    lathe('blancol', [(0, 0), (.1, 0), (.105, .02), (.105, .04), (0, .04)], (-.42, -.16, .675), 'Z', 14); lathe('limon', [(0, .04), (.088, .04), (.095, .26), (0, .26)], (-.42, -.16, .675), 'Z', 14); lathe('laton', [(.1, .255), (.1, .285), (.03, .31), (0, .33)], (-.42, -.16, .675), 'Z', 14); tube('laton', [(-.42, -.25, .76), (-.42, -.3, .76), (-.42, -.3, .73)], .011, 6)
    for i in range(3): x = .02 + i * .12; lathe('espuma', [(0, 0), (.026, 0), (.036, .09), (.031, .09), (.024, .02), (0, .02)], (x, -.22, .675), 'Z', 9); lathe('limon', [(0, .07), (.031, .075)], (x, -.22, .675), 'Z', 9); tube('coral', [(x + .01, -.22, .7), (x + .03, -.21, .82)], .005, 5)
    crate_(.5, -.16, .675, .22, .24, .09, fill='limon'); crate_(.55, -.66, .04, .42, .3, .18, rot=.25, fill='limon'); crate_(-.62, -.5, .04, .34, .28, .16, rot=-.2, fill='limon'); barrel(.82, .1)
    limon(0, .02, 1.72, .17, (0, 0, 1.57)); ball('limon', .225, .02, 1.72, .04, .035, .035); [ball('hoja', -.16 + .0 * k, .02 + k * .05, 1.87, .085, .012, .035, 8, (0, -.5, k * .6)) for k in (-1, 1)]; box('nogal', 0, .1, 1.56, .5, .06, .07, bevel=.01, seg=1); pot(-.82, .0); box('marino', 0, -.125, .36, .62, .015, .26, bevel=.006, seg=1); [limon(x, -.14, .36, .05) for x in (-.18, 0, .18)]
def empanadas():
    paving(1.86, 1.86, 5); lathe('piedra', [(0, 0), (.74, 0), (.74, .3), (.7, .32), (0, .32)], (0, .28, .03), 'Z', 18)
    for i in range(18): a = i / 18 * math.tau; box('piedra', math.cos(a) * .735, .28 + math.sin(a) * .735, .1 + .0, .05, .235, .13, (0, 0, a), bevel=.014, seg=1); a += .17; box('piedra', math.cos(a) * .735, .28 + math.sin(a) * .735, .25, .05, .235, .13, (0, 0, a), bevel=.014, seg=1)
    lathe('barro', [(.69, .3), (.69, .42), (.63, .66), (.47, .86), (.24, .97), (0, 1.0)], (0, .28, .05), 'Z', 24)
    bm = bmesh.new(); n = 10; A = [(math.cos(math.pi * i / n) * .23, .36 + math.sin(math.pi * i / n) * .26) for i in range(n + 1)]; V = [[bm.verts.new((x, y, z)) for x, z in A] for y in (-.47, -.2)]; [bm.faces.new((V[0][i], V[0][i + 1], V[1][i + 1], V[1][i])) for i in range(n)]; bm.faces.new(V[0]); obj(bm, 'negro')
    for i in range(9): a = math.pi * (i + .5) / 9; box('piedra', math.cos(a) * .285, -.47, .36 + math.sin(a) * .31, .1, .14, .088, (0, -a, 0), bevel=.014, seg=1)
    box('piedra', 0, -.5, .345, .78, .3, .05, bevel=.014); [ball('brasa', x, -.478, .395 + U(0, .02), .05, .012, .035, 7) for x in (-.1, -.02, .07)]; [lathe('nogal', [(0, -.13), (.028, -.13), (.028, .13), (0, .13)], (x, -.49, .38), 'X', 7) for x in (-.02, .05)]
    for i in range(4): box('barro', .18, .5, 1.0 + i * .09, .24 - (i % 2) * .012, .24 - (i % 2) * .012, .085, bevel=.012, seg=1)
    box('piedra', .18, .5, 1.37, .32, .32, .05, bevel=.012, seg=1); [box('barro', .18 + a * .1, .5 + b * .1, 1.44, .05, .05, .1, bevel=.006, seg=1) for a in (-1, 1) for b in (-1, 1)]; box('piedra', .18, .5, 1.5, .34, .34, .04, bevel=.01, seg=1)
    for x in (-.78, .78): box('nogal', x, -.74, .28, .06, .06, .5, bevel=.008, seg=1); box('nogal', x, -.5, .28, .06, .06, .5, bevel=.008, seg=1)
    [box('pino', 0, -.76 + i * .095, .55, 1.72, .088, .04, bevel=.007, seg=1) for i in range(4)]
    for q, x in enumerate((-.56, 0, .56)):
        lathe('cesta', [(0, 0), (.17, 0), (.215, .05), (.2, .05), (.16, .015), (0, .015)], (x, -.62, .57), 'Z', 14)
        for i in range(7): a = i * .9; rr = .1 if i else 0; bm = bmesh.new(); N_ = 9; E = [bm.verts.new((math.cos(math.pi * k / (N_ - 1)) * .075, math.sin(math.pi * k / (N_ - 1)) * .062 - .02, 0)) for k in range(N_)]; T_ = [bm.verts.new((v.co.x * .6, v.co.y * .6 + .004, .032)) for v in E]; [bm.faces.new((E[k], E[k + 1], T_[k + 1], T_[k])) for k in range(N_ - 1)]; bm.faces.new(T_); bm.faces.new(E[::-1]); bm.faces.new((E[0], T_[0], T_[-1], E[-1])); bm.transform(Matrix.Translation((x + math.cos(a) * rr, -.62 + math.sin(a) * rr, .6 + (.035 if i == 0 else 0))) @ Matrix.Rotation(a * 1.7, 4, 'Z')); obj(bm, 'masa', .006, 1)
    for x in (-.86, .86): box('nogal', x, -.3, .75, .06, .06, 1.45, bevel=.008, seg=1)
    awning('coral', 'ltela', -.9, .9, -.27, 1.5, .62, .24, 9); box('nogal', 0, -.28, 1.46, 1.8, .05, .07, bevel=.008, seg=1)
    for i in range(9): x = .62 + (i % 3) * .09 - (i // 3 % 2) * .03; lathe('roble_', [(0, -.16), (.042, -.16), (.042, .16), (0, .16)], (x, .62, .09 + (i // 3) * .075), 'Y', 7)
    pot(-.8, .55); tube('nogal', [(-.74, .1, .04), (-.62, .02, 1.0)], .012, 6); box('pino', -.61, .01, 1.05, .15, .02, .2, (0, .12, 0), bevel=.02)
def almacen():
    paving(2.86, 2.86, 7); w, d, y = 2.0, 1.7, .25; box('nogal', 0, y, .65, w - .06, d - .06, 1.2, bevel=0); planks('rojo', -w / 2, w / 2, y - d / 2, .06, 1.28, 16, axis='v'); planks('rojo', -w / 2, w / 2, y + d / 2, .06, 1.28, 16, axis='v'); [planks('rojo', y - d / 2, y + d / 2, k * w / 2, .06, 1.28, 13, axis='v', side=True) for k in (-1, 1)]
    for a in (-1, 1):
        for b in (-1, 1): box('blanco', a * w / 2, y + b * d / 2, .66, .09, .09, 1.24, bevel=.01, seg=1)
    # tejado quebrado de granero: cumbrera de delante a atrás
    P = [(-1.2, 1.2), (-.82, 1.72), (0, 2.02), (.82, 1.72), (1.2, 1.2)]
    for (xa, za), (xb, zb) in zip(P, P[1:]):
        L_ = math.hypot(xb - xa, zb - za); a = -math.atan2(zb - za, xb - xa); n = 5 if L_ > .7 else 4
        for i in range(n):
            t = (i + .5) / n; up = xa + (xb - xa) * t < 0; box('tejam', xa + (xb - xa) * t, y, za + (zb - za) * t + .02, L_ / n * 1.25, d + .34, .035, (0, a + (.09 if up else -.09), 0), bevel=.008, seg=1)
        for k in (-1, 1): box('blanco', (xa + xb) / 2, y + k * (d / 2 + .15), (za + zb) / 2 - .02, L_ + .04, .035, .09, (0, a, 0), bevel=.006, seg=1)
    for k in (-1, 1):
        for i in range(12):
            x = -.92 + i * .167; x0, x1 = x - .08, x + .08; hh = lambda x: (1.2 + (1.2 - abs(x)) * 1.37 if abs(x) > .82 else 1.72 + (.82 - abs(x)) * .366) - .03; bm = bmesh.new(); V = [[bm.verts.new((a, y + k * (d / 2) + o, z)) for a, z in ((x0, 1.26), (x1, 1.26), (x1, hh(x1)), (x0, hh(x0)))] for o in (-.015, .015)]; bm.faces.new(V[0]); bm.faces.new(V[1][::-1]); [bm.faces.new((V[0][j], V[1][j], V[1][(j + 1) % 4], V[0][(j + 1) % 4])) for j in range(4)]; obj(bm, 'rojo')
    f = y - d / 2 - .03; box('negro', 0, f + .01, .55, 1.0, .03, .98, bevel=0)
    for k in (-1, 1):
        cx = k * .25; planks('rojo', cx - .24, cx + .24, f - .02, .07, 1.03, 4, axis='v'); [box('blanco', cx, f - .045, z, .48, .025, .07, bevel=.005, seg=1) for z in (.11, .55, 1.0)]; [box('blanco', cx + q * .21, f - .045, .55, .06, .025, .92, bevel=.005, seg=1) for q in (-1, 1)]; [box('blanco', cx, f - .05, z, .52, .02, .055, (0, s * .78, 0), bevel=.004, seg=1) for z, s in ((.33, k), (.78, -k))]
    box('hierro', 0, f - .05, 1.11, 1.25, .03, .035, bevel=.005, seg=1); box('negro', 0, f + .02, 1.52, .4, .03, .34, bevel=0); [box('blanco', q * .22, f, 1.52, .045, .04, .42, bevel=.005, seg=1) for q in (-1, 1)]; [box('blanco', 0, f, 1.52 + q * .19, .48, .04, .045, bevel=.005, seg=1) for q in (-1, 1)]; ball('heno', 0, f + .0, 1.43, .18, .05, .1, 9); box('nogal', 0, f - .18, 1.86, .07, .5, .07, bevel=.01, seg=1); tube('cuerda', [(0, f - .36, 1.84), (0, f - .36, 1.25)], .01, 6)
    def bale(x, y, z, r=0): box('heno', x, y, z + .13, .44, .28, .26, (0, 0, r), bevel=.03); [box('cuerda', x + q * .11 * math.cos(r), y + q * .11 * math.sin(r), z + .131, .014, .29, .268, (0, 0, r), bevel=.008, seg=1) for q in (-1, 1)]
    bale(.98, -1.02, .04, .1); bale(1.0, -.72, .04, -.06); bale(.99, -.87, .3, .2); bale(-1.05, -1.05, .04, -.25); barrel(-1.18, -.55, .15, .36); barrel(-1.15, .0, .15, .36); crate_(1.2, .1, .04, .26, .5, .2, fill='limon'); window(w / 2 + .03, .3, .75, .42, .34, side=1, shut=None); window(-w / 2 - .03, .3, .75, .42, .34, side=-1); lamp(.0, f - .1, 1.2, .05); tube('nogal', [(-.62, f - .12, .05), (-.7, f - .03, .95)], .013, 6)
def recuerdos():
    floor('pino', 2.86, 1.86, 14); w, d, y = 2.4, 1.15, .22; box('calv', 0, y, .68, w, d, 1.24, bevel=.02)
    for a in (-1, 1):
        for b in (-1, 1): box('verde', a * w / 2, y + b * d / 2, .68, .08, .08, 1.26, bevel=.01, seg=1)
    gabled('verde', 'tejav', 0, y, w, d, .06, 1.24, .42, .13, 13, 5); f = y - d / 2
    window(-.68, f - .01, .72, .78, .58, 'verde', (2, 0)); window(.74, f - .01, .72, .66, .58, 'verde', (1, 0)); door('rojo', .08, f - .01, .06, .42, .95); awning('turq', 'ltela', -1.2, 1.2, f - .02, 1.3, .42, .2, 13, .08)
    for i, x in enumerate((-.96, -.78, -.6, -.42)): c = ('rosa', 'sol', 'turq', 'coral')[i]; ball(c, x, f - .075, .5, .065, .05, .07, 9); ball(c, x, f - .09, .6, .05, .045, .048, 9); [ball(c, x + q * .035, f - .09, .645, .018, .012, .02, 6) for q in (-1, 1)]; [ball('negro', x + q * .018, f - .133, .608, .007, s=5) for q in (-1, 1)]
    for x in (.56, .74, .92): lathe('espuma', [(0, 0), (.05, 0), (.06, .03), (.0, .03)], (x, f - .075, .44), 'Z', 9); ball('cristal', x, f - .075, .52, .055, s=9)
    box('pino', 0, f - .5, 1.48, .9, .04, .3, bevel=.02); [tube('hierro', [(x, f - .5, 1.62), (x, f - .2, 1.66)], .008, 5) for x in (-.35, .35)]; [ball('coral', math.cos(a) * .075, f - .53, 1.44 + math.sin(a) * .1, .02, .018, .085, 8, (0, 1.57 - a, 0)) for a in (.35, .85, 1.35, 1.8, 2.3, 2.8)]; ball('coral', 0, f - .53, 1.415, .05, .02, .03, 8); [ball('limon', q * .3, f - .53, 1.48, .045, .015, .045, 8) for q in (-1, 1)]
    box('nogal', -1.05, -.62, .3, .5, .3, .04, bevel=.008, seg=1); [box('nogal', -1.05 + a * .2, -.62 + b * .11, .18, .035, .035, .24, bevel=0) for a in (-1, 1) for b in (-1, 1)]; crate_(-1.05, -.62, .32, .42, .24, .07, fill='petalo'); tube('hierro', [(1.1, -.65, .06), (1.1, -.65, .95)], .014, 6)
    for j in range(3):
        for i in range(6): a = i * 1.047 + j * .3; box(('sol', 'turq', 'ltela', 'coral')[(i + j) % 4], 1.1 + math.cos(a) * .085, -.65 + math.sin(a) * .085, .42 + j * .19, .075, .008, .13, (0, 0, a + 1.57), bevel=0)
    pot(.48, -.62, z=.06); pot(-.38, -.62, flor='limon', z=.06); [window(k * (w / 2 + .01), y, .74, .4, .42, 'verde', side=k) for k in (-1, 1)]
def clinica():
    paving(2.86, 2.86, 7); w, d, y = 2.25, 1.6, .25; box('piedra', 0, y, .09, w + .1, d + .1, .14, bevel=.02, seg=1); box('cal', 0, y, .75, w, d, 1.24, bevel=.03); gabled('cal', 'tejav', 0, y, w, d, .13, 1.24, .5, .14, 12, 6, gab='azul'); f = y - d / 2
    # porche con frontón
    for x in (-.42, .42): lathe('blanco', [(0, 0), (.06, 0), (.06, .04), (.042, .06), (.038, .9), (.06, .93), (.06, .98), (0, .98)], (x, f - .5, .1), 'Z', 10)
    box('losa', 0, f - .32, .07, 1.06, .62, .08, bevel=.02, seg=1); box('losa', 0, f - .7, .045, .9, .16, .05, bevel=.016, seg=1); box('blanco', 0, f - .28, 1.1, 1.0, .58, .06, bevel=.01, seg=1)
    for k in (-1, 1):
        for i in range(4): t = (i + .5) / 4; box('tejav', k * (.58 - .58 * t), f - .29, 1.15 + .3 * t, .19, .72, .03, (0, k * .5, 0), bevel=.008, seg=1)
    bm = bmesh.new(); V = [[bm.verts.new((a, f - .58 + o, z)) for a, z in ((-.5, 1.13), (.5, 1.13), (0, 1.4))] for o in (0, .04)]; bm.faces.new(V[0]); bm.faces.new(V[1][::-1]); [bm.faces.new((V[0][j], V[1][j], V[1][(j + 1) % 3], V[0][(j + 1) % 3])) for j in range(3)]; obj(bm, 'blanco')
    # placa con huella
    lathe('marino', [(0, -.02), (.26, -.02), (.28, 0), (.28, .03), (0, .03)], (0, f - .62, 1.52), 'Y', 24); ball('blancol', 0, f - .645, 1.475, .095, .02, .075, 12); [ball('blancol', x, f - .645, z, .035, .018, .046, 9) for x, z in ((-.12, 1.56), (-.043, 1.62), (.043, 1.62), (.12, 1.56))]
    door('azul', -.0, f - .01, .13, .52, .88); window(-.78, f - .01, .74, .5, .5, 'blanco', (1, 1), shut='azul'); window(.78, f - .01, .74, .5, .5, 'blanco', (1, 1), shut='azul')
    for k in (-1, 1): window(k * (w / 2 + .01), y - .35, .76, .44, .46, side=k, shut='azul'); window(k * (w / 2 + .01), y + .38, .76, .44, .46, side=k, shut='azul'); box('nogal', k * .8, f - .09, .36, .6, .14, .1, bevel=.01, seg=1); [plant(k * .8 + q * .19, f - .1, .4, .13, 9, ('petalo', 'limon')[(q + 1) % 2]) for q in (-1, 0, 1)]; lamp(k * .33, f - .1, .98, .045); pot(k * 1.1, -1.12, .12, .2)
    box('barro', -.72, y + .35, 1.85, .22, .22, .42, bevel=.012, seg=1); box('piedra', -.72, y + .35, 2.07, .28, .28, .05, bevel=.01, seg=1); tube('hierro', [(.95, -1.1, .03), (.95, -1.1, .55)], .012, 6); box('blanco', .95, -1.115, .6, .3, .03, .2, bevel=.01, seg=1); ball('coral', .95, -1.135, .6, .05, .01, .05, 8)
def comedor():
    floor('pino', 3.86, 2.86, 20, .1)
    for x in (-1.85, -.62, .62, 1.85):
        for yy in (-1.36, 1.36): lathe('nogal', [(0, 0), (.06, 0), (.055, .24), (0, .25)], (x, yy, -.08), 'Z', 8)
    w, d, x, y = 2.35, 1.5, -.55, .45; box('cal', x, y, .78, w, d, 1.36, bevel=.02); planks('azul', x - w / 2, x + w / 2, y - d / 2 - .01, .1, .52, 4); gabled('azul', 'teja_', x, y, w, d, .1, 1.36, .55, .14, 12, 6, gab='azul'); f = y - d / 2
    window(x - .68, f - .02, .95, .52, .5, 'blanco', (1, 1), shut='azul'); door('azul', x + .02, f - .03, .1, .46, .98); window(x + .72, f - .02, .95, .6, .5, 'blanco', (2, 1)); awning('marinot', 'ltela', x + .32, x + 1.12, f - .02, 1.42, .4, .2, 5, .08); [window(k * (w / 2 + .01) + x, y, .9, .5, .46, side=k) for k in (-1, 1)]; lamp(x - .32, f - .12, 1.1)
    # letrero: pez de madera
    bm = bmesh.new(); n = 16; Q = [(math.cos(i / n * math.tau) * .36, math.sin(i / n * math.tau) * .15 * (1 - .25 * math.cos(i / n * math.tau))) for i in range(n)]; V = [[bm.verts.new((x - .05 + a, f - .2 + o, 1.66 + b)) for a, b in Q] for o in (0, .05)]; bm.faces.new(V[0]); bm.faces.new(V[1][::-1]); [bm.faces.new((V[0][j], V[1][j], V[1][(j + 1) % n], V[0][(j + 1) % n])) for j in range(n)]; obj(bm, 'azul', .008, 1); [box('azul', x + .36, f - .175, 1.66 + k * .07, .2, .045, .1, (0, -k * .7, 0), bevel=.008, seg=1) for k in (-1, 1)]; ball('blancol', x - .28, f - .205, 1.69, .032, .012, .032, 8); ball('negro', x - .285, f - .216, 1.69, .016, .008, .016, 6); [tube('hierro', [(x + q, f - .17, 1.78), (x + q, f + .1, 1.92)], .008, 5) for q in (-.2, .15)]
    lathe('hierro', [(0, 0), (.07, 0), (.07, .5), (.11, .52), (0, .6)], (x - .7, y + .3, 1.85), 'Z', 10)
    for i, (a, b) in enumerate(((1.35, .75), (1.35, -.65), (.35, -.9), (-1.0, -.9))):
        lathe('blanco', [(0, .43), (.29, .43), (.3, .445), (.3, .455), (.28, .465), (0, .465)], (a, b, .1), 'Z', 18); lathe('hierro', [(0, 0), (.14, 0), (.13, .02), (.022, .05), (.022, .43), (0, .43)], (a, b, .1), 'Z', 10); tube('nogal', [(a, b, .5), (a, b, 1.42)], .014, 6); c = ('coral', 'turq', 'sol', 'coral')[i]; n = 8
        for k in range(n): bm = bmesh.new(); t0, t1 = k / n * math.tau, (k + 1) / n * math.tau; P = lambda t, r, z: bm.verts.new((a + math.cos(t) * r, b + math.sin(t) * r, z)); T_, A, B, A2, B2, Ad, Bd = P(0, 0, 1.45), P(t0, .25, 1.38), P(t1, .25, 1.38), P(t0, .5, 1.25), P(t1, .5, 1.25), P(t0, .5, 1.19), P(t1, .5, 1.19); Un = P(0, 0, 1.4); [bm.faces.new(q) for q in ((T_, A, B), (A, A2, B2, B), (A2, Ad, Bd, B2), (Un, Bd, Ad))]; obj(bm, c if k % 2 else 'ltela')
        ball('laton', a, b, 1.47, .025, s=7); lathe('blancol', [(0, 0), (.07, .0), (.09, .015), (0, .01)], (a - .12, b - .08, .57), 'Z', 12); ball('masa', a - .12, b - .08, .59, .045, .04, .02, 8); lathe('coral', [(0, 0), (.025, 0), (.03, .07), (0, .07)], (a + .1, b + .08, .565), 'Z', 8)
        for s in (-1, 1):
            cx = a + s * .4; box('roble_', cx, b, .36, .2, .22, .03, bevel=.008, seg=1); [box('roble_', cx + p * .08, b + q * .09, .22, .024, .024, .26, bevel=0) for p in (-1, 1) for q in (-1, 1)]; [box('roble_', cx + s * .09, b, z, .018, .22, .05, bevel=.005, seg=1) for z in (.52, .6)]; [box('roble_', cx + s * .09, b + q * .1, .48, .022, .022, .28, bevel=0) for q in (-1, 1)]
    for a, b in ((1.84, 1.3), (1.84, -1.3)): box('nogal', a, b, .5, .07, .07, .8, bevel=.01, seg=1); lamp(a - .02, b - .1, .98, .05)
    tube('cuerda', [(1.84, 1.3, .75), (1.84, .65, .62), (1.84, 0, .58), (1.84, -.65, .62), (1.84, -1.3, .75)], .014, 6); pot(-1.75, -1.15, .13, .2, z=.1); pot(.75, -.3, .12, .18, 'limon', z=.1); barrel(.85, 1.1, z=.1)
def tiovivo():
    lathe('marino', [(0, 0), (1.9, 0), (1.9, .05), (1.84, .07), (1.84, .13), (1.88, .15), (1.88, .18), (0, .18)], (0, 0, 0), 'Z', 40); [ball('luzc', math.cos(i * math.tau / 28) * 1.855, math.sin(i * math.tau / 28) * 1.855, .1, .024, s=6) for i in range(28)]
    G[0] = True
    for i in range(20): a = (i + .5) / 20 * math.tau; bm = bmesh.new(); t0, t1 = a - .153, a + .153; V = [bm.verts.new((math.cos(t) * r, math.sin(t) * r, .2)) for t, r in ((t0, .3), (t0, 1.76), (t1, 1.76), (t1, .3))]; f = bm.faces.new(V); q = bmesh.ops.extrude_face_region(bm, geom=[f]); [setattr(v.co, 'z', .17) for v in q['geom'] if isinstance(v, bmesh.types.BMVert)]; obj(bm, 'pino' if i % 2 else 'roble_')
    lathe('ltela', [(.34, .2), (.34, .3), (.28, .34), (.26, 1.7), (.34, 1.78), (.42, 1.92)], (0, 0, 0), 'Z', 16); [lathe('laton', [(r, z), (r + .025, z + .015), (r + .025, z + .035), (r, z + .05)], (0, 0, 0), 'Z', 16) for r, z in ((.34, .24), (.272, .6), (.27, 1.3), (.3, 1.7))]
    for i in range(8): a = i / 8 * math.tau; box('cristal', math.cos(a) * .285, math.sin(a) * .285, .95, .012, .13, .46, (0, 0, a), bevel=0); box('laton', math.cos(a + .39) * .275, math.sin(a + .39) * .275, .95, .02, .025, .62, (0, 0, a + .39), bevel=.004, seg=1)
    n = 16
    for k in range(n):
        t0, t1 = k / n * math.tau, (k + 1) / n * math.tau; bm = bmesh.new(); P = lambda t, r, z: bm.verts.new((math.cos(t) * r, math.sin(t) * r, z)); R_ = [(.1, 2.62), (.5, 2.42), (1.1, 2.18), (1.86, 1.98), (1.86, 1.9), (1.0, 1.9), (.3, 1.9)]; A, B = [P(t0, *q) for q in R_], [P(t1, *q) for q in R_]; [bm.faces.new((A[j], A[j + 1], B[j + 1], B[j])) for j in range(len(R_) - 1)]; obj(bm, 'coral' if k % 2 else 'ltela')
        tm = (t0 + t1) / 2; bm = bmesh.new(); W_ = [(-.36, 1.99), (.36, 1.99), (.36, 1.82), (.2, 1.74), (0, 1.71), (-.2, 1.74), (-.36, 1.82)]; F = [[bm.verts.new((math.cos(tm) * (1.85 + o) - math.sin(tm) * x, math.sin(tm) * (1.85 + o) + math.cos(tm) * x, z)) for x, z in W_] for o in (0, .03)]; bm.faces.new(F[0]); bm.faces.new(F[1][::-1]); [bm.faces.new((F[0][j], F[1][j], F[1][(j + 1) % 7], F[0][(j + 1) % 7])) for j in range(7)]; obj(bm, 'marinot' if k % 2 else 'sol'); ball('luzc', math.cos(tm) * 1.895, math.sin(tm) * 1.895, 1.86, .03, s=6); ball('laton', math.cos(t0) * 1.87, math.sin(t0) * 1.87, 2.02, .03, s=6)
    lathe('laton', [(.12, 2.58), (.14, 2.64), (.05, 2.68), (.04, 2.76), (.085, 2.82), (.06, 2.9), (0, 2.98)], (0, 0, 0), 'Z', 12)
    # monturas: caracolas con riendas (caracol marino tallado)
    for i in range(6):
        a = i * math.tau / 6; r = 1.25; dz = .1 if i % 2 else 0; o0 = len(piezas.PARTS); c = ('coral', 'sol', 'turq')[i % 3]
        for j in range(15): t = j / 14; th = t * 9.2 + .4; rr = .21 * (1 - t) ** 1.15 + .02; ball(('rosa', 'limon', 'calv')[i % 3] if j % 2 else 'blancol', -.02 + math.cos(th) * rr * .62, 0, .02 + math.sin(th) * rr * .62 + .03, .035 + rr * .55, .05 + rr * .62, .035 + rr * .55, 9)
        ball('masa', .2, 0, -.11, .22, .085, .055, 10); ball('masa', .38, 0, -.03, .075, .065, .12, 10, (0, .35, 0)); ball('masa', .43, 0, .075, .085, .07, .065, 10); [tube('masa', [(.45, q * .035, .11), (.49, q * .06, .22)], .013, 6) for q in (-1, 1)]; [ball('blancol', .49, q * .06, .23, .026, s=8) for q in (-1, 1)]; [ball('negro', .508, q * .066, .234, .013, s=6) for q in (-1, 1)]; box(c, .03, 0, .215, .2, .17, .03, bevel=.014, seg=1); tube('laton', [(.03, 0, -.5 - dz), (.03, 0, 1.3)], .016, 8)
        for o in piezas.PARTS[o0:]: o.data.transform(Matrix.Translation((math.cos(a) * r, math.sin(a) * r, .62 + dz)) @ Matrix.Rotation(a + math.pi / 2, 4, 'Z'))
        box('hierro', math.cos(a) * r, math.sin(a) * r, .21, .1, .1, .02, bevel=.005, seg=1)
    G[0] = False
def fuente():
    paving(1.86, 1.86, 5)
    for i in range(16): a = i / 16 * math.tau; box('losa', math.cos(a) * .8, math.sin(a) * .8, .15, .16, .315, .24, (0, 0, a), bevel=.018, seg=1); box('piedra', math.cos(a + .1) * .8, math.sin(a + .1) * .8, .29, .21, .318, .05, (0, 0, a + .1), bevel=.016, seg=1)
    lathe('agua', [(0, .235), (.4, .232), (.73, .235)], (0, 0, 0), 'Z', 24); [lathe('espuma', [(r, .238), (r + .018, .243), (r + .036, .238)], (0, 0, 0), 'Z', 24) for r in (.3, .47, .62)]; lathe('piedra', [(0, 0), (.3, 0), (.3, .3), (.24, .34), (.17, .38), (.15, .5), (.24, .56), (.3, .58), (.3, .62), (0, .62)], (0, 0, 0), 'Z', 18)
    lathe('rosa', [(0, 1.18), (.1, 1.165), (.2, 1.1), (.25, 1.0), (.245, .9), (.19, .8), (.16, .72), (.2, .64), (.24, .61)], (0, .03, 0), 'Z', 20); [ball('blancol', q * .1, -.17, .95, .062, .05, .07, 10) for q in (-1, 1)]; [ball('negro', q * .1, -.215, .95, .03, .015, .038, 8) for q in (-1, 1)]; [ball('blancol', q * .1 - .01, -.23, .968, .009, s=5) for q in (-1, 1)]; tube('negro', [(-.05, -.175, .83), (0, -.185, .815), (.05, -.175, .83)], .008, 5)
    for i in range(8):
        a = (i + .5) / 8 * math.tau; P = [(.17, .66), (.3, .6), (.43, .6), (.53, .68), (.57, .79), (.53, .86), (.47, .84)]; R_ = (.065, .056, .047, .038, .03, .022, .014); bm = bmesh.new(); rings = []
        for j, ((r, z), q) in enumerate(zip(P, R_)):
            u = Vector((P[min(6, j + 1)][0] - P[max(0, j - 1)][0], 0, P[min(6, j + 1)][1] - P[max(0, j - 1)][1])).normalized(); v = u.cross(Vector((0, 1, 0))); rings.append([bm.verts.new(Vector((r, 0, z)) + (Vector((0, 1, 0)) * math.cos(t) + v * math.sin(t)) * q) for t in [k / 7 * math.tau for k in range(7)]])
        for A, B in zip(rings, rings[1:]): [bm.faces.new((A[k], A[(k + 1) % 7], B[(k + 1) % 7], B[k])) for k in range(7)]
        bm.faces.new(rings[-1]); bm.transform(Matrix.Rotation(a, 4, 'Z')); obj(bm, 'rosa'); [ball('blancol', math.cos(a) * r, math.sin(a) * r, z, .016, .016, .01, 6) for r, z in ((.34, .55), (.44, .557))]
        c, s = math.cos(a), math.sin(a); tube('espuma', [(c * r, s * r, z) for r, z in ((.47, .85), (.52, .93), (.59, .9), (.64, .7), (.66, .45), (.665, .24))], .012, 6); ball('espuma', c * .665, s * .665, .24, .045, .045, .012, 7)
def veleta():
    paving(1.86, 1.86, 5); lathe('piedra', [(0, 0), (.68, 0), (.66, .3), (0, .3)], (0, .1, .02), 'Z', 20)
    for j in range(2):
        for i in range(16): a = (i + j * .5) / 16 * math.tau; box('piedra', math.cos(a) * .66, .1 + math.sin(a) * .66, .1 + j * .145, .06, .25, .135, (0, 0, a), bevel=.016, seg=1)
    lathe('cal', [(.62, .3), (.56, .6), (.46, 1.2), (.4, 1.62), (.44, 1.64), (.44, 1.7), (0, 1.7)], (0, .1, .02), 'Z', 24)
    n = 18
    for j in range(5):
        for i in range(n - j * 3): m_ = n - j * 3; a = (i + .5 * (j % 2)) / m_ * math.tau; r0, r1 = .54 - j * .1, .54 - (j + 1.25) * .1; z0, z1 = 1.68 + j * .115, 1.68 + (j + 1.25) * .115; bm = bmesh.new(); h = math.pi / m_ * .96; V = [bm.verts.new((math.cos(a + s * h) * max(.0, r), .1 + math.sin(a + s * h) * max(.0, r), z + .02 * (1 - u))) for r, z, u in ((r0, z0, 0), (max(.02, r1), z1, 1)) for s in (-1, 1)]; L_ = [bm.verts.new((math.cos(a + s * h) * r0, .1 + math.sin(a + s * h) * r0, z0 - .02)) for s in (-1, 1)]; bm.faces.new((V[0], V[1], V[3], V[2])); bm.faces.new((V[0], L_[0], L_[1], V[1])); obj(bm, 'teja_')
    lathe('nogal', [(0, 1.66), (.5, 1.66), (.5, 1.68), (0, 1.9)], (0, .1, 0), 'Z', 18); lathe('laton', [(.03, 2.2), (.05, 2.24), (.02, 2.28), (0, 2.4)], (0, .1, .0), 'Z', 8); door('azul', 0, -.5, .05, .36, .68); box('losa', 0, -.66, .05, .5, .26, .06, bevel=.014, seg=1); window(0, -.35, 1.13, .22, .26, 'azul', (1, 1)); window(.52, .1, .85, .2, .24, 'azul', (1, 1), side=1); window(-.52, .1, .85, .2, .24, 'azul', (1, 1), side=-1)
    lathe('nogal', [(0, -.5), (.05, -.5), (.05, .1), (0, .1)], (0, -.18, 1.56), 'Y', 10); pot(.5, -.68); pot(-.5, -.66, flor='limon'); tube('hierro', [(.74, -.3, .0), (.74, -.3, .2)], .01, 5); crate_(-.72, -.2, .04, .24, .22, .16)
    G[0] = True; y = -.62; z = 1.56; lathe('laton', [(0, -.07), (.05, -.06), (.085, -.02), (.085, .03), (0, .03)], (0, y, z), 'Y', 12)
    for i in range(4):
        R_ = Matrix.Translation((0, y, z)) @ Matrix.Rotation(i * math.pi / 2, 4, 'Y'); o0 = len(piezas.PARTS); box('nogal', .5, 0, 0, 1.0, .035, .045, bevel=.006, seg=1); [box('pino', .3 + k * .11, 0, .1, .018, .014, .2, bevel=0) for k in range(7)]; [box('pino', .63, 0, q, .7, .014, .018, bevel=0) for q in (.1, .2)]
        bm = bmesh.new(); N_ = 6; V = [[bm.verts.new((.27 + .7 * k / N_, .012 + .022 * math.sin(math.pi * k / N_) + o, zz)) for k in range(N_ + 1)] for zz, o in ((.025, 0), (.195, 0))]; V2 = [[bm.verts.new(v.co + Vector((0, .008, 0))) for v in q] for q in V]; [bm.faces.new((V[0][k], V[0][k + 1], V[1][k + 1], V[1][k])) for k in range(N_)]; [bm.faces.new((V2[0][k], V2[1][k], V2[1][k + 1], V2[0][k + 1])) for k in range(N_)]; obj(bm, 'ltela' if i % 2 else 'coral')
        for o in piezas.PARTS[o0:]: o.data.transform(R_)
    G[0] = False
def banco():
    for i in range(4): box('roble_', 0, -.17 + i * .095, .3, .92, .082, .035, bevel=.01, seg=1)
    for i in range(3): box('roble_', 0, .2 + i * .022, .42 + i * .1, .92, .03, .08, (-.2, 0, 0), bevel=.01, seg=1)
    for x in (-.37, .37): tube('hierro', [(x, -.22, 0), (x, -.18, .27), (x, .13, .27), (x, .2, .36), (x, .27, .69)], .017, 7); tube('hierro', [(x, .28, 0), (x, .12, .27)], .017, 7); tube('hierro', [(x, -.18, .27), (x, -.2, .44), (x, -.12, .47), (x, .21, .46)], .014, 7); box('roble_', x, .02, .485, .06, .34, .022, bevel=.008, seg=1); [ball('hierro', x, q, .01, .028, .035, .012, 7) for q in (-.22, .28)]
def farola():
    lathe('hierro', [(0, 0), (.13, 0), (.13, .03), (.1, .05), (.085, .12), (.05, .15), (.045, .2), (.032, .22), (.026, 1.2), (.04, 1.22), (.04, 1.25), (.02, 1.28), (.018, 1.4), (0, 1.42)], (0, 0, 0), 'Z', 12); [lathe('laton', [(.03, z), (.04, z + .01), (.03, z + .025)], (0, 0, 0), 'Z', 10) for z in (.35, 1.0)]
    for k in (-1, 1): tube('hierro', [(0, 0, 1.12), (k * .14, 0, 1.22), (k * .24, 0, 1.3), (k * .25, 0, 1.22)], .013, 7); ball('luzc', k * .25, 0, 1.1, .062, .062, .07, 10); lathe('hierro', [(0, .13), (.02, .11), (.08, .05), (.095, .015), (.085, .015), (0, .06)], (k * .25, 0, 1.1), 'Z', 12); [tube('laton', [(k * .25 + math.cos(a) * .078, math.sin(a) * .078, 1.12), (k * .25 + math.cos(a) * .06, math.sin(a) * .06, 1.03)], .005, 5) for a in (.8, 2.4, 3.9, 5.5)]; ball('laton', k * .25, 0, 1.02, .022, s=7)
    for i in range(5): a = -.9 + i * .45; ball('tejac', math.sin(a) * .06, 0, 1.43 + math.cos(a) * .05, .022, .02, .065, 8, (0, a, 0))
def faro():
    random.seed(3)
    for i in range(26): a = i * 2.4; r = .4 + 1.9 * math.sqrt(i / 26); s = U(.5, 1.05); bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=2, radius=1); [setattr(v, 'co', Vector((v.co.x * (1 + .2 * math.sin(v.co.z * 4 + i)), v.co.y * (1 + .2 * math.sin(v.co.x * 5 + i)), v.co.z * (1 + .16 * math.sin(v.co.y * 6 + i))))) for v in bm.verts]; bm.transform(Matrix.Translation((math.cos(a) * r, math.sin(a) * r, .25 - r * .22)) @ Matrix.Diagonal((s, s * .85, s * .8, 1))); obj(bm, 'piedra', smooth=False)
    lathe('losa', [(0, 0), (1.35, 0), (1.35, .14), (1.28, .16), (0, .16)], (0, 0, .85), 'Z', 26); n = 7
    for i in range(n): a, b = .98 - i * .055, .98 - (i + 1) * .055; lathe('cal' if i % 2 else 'barro', [(a, 0), (b, .62)] + ([(b, .62)] if 0 else []), (0, 0, 1.0 + i * .62), 'Z', 30)
    lathe('blanco', [(.6, 5.3), (.66, 5.34), (.92, 5.4), (.92, 5.47), (0, 5.47)], (0, 0, 0), 'Z', 26); [tube('hierro', [(math.cos(a) * .87, math.sin(a) * .87, 5.47), (math.cos(a) * .87, math.sin(a) * .87, 5.78)], .013, 5) for a in [i / 16 * math.tau for i in range(16)]]; [lathe('hierro', [(.86, z), (.885, z), (.885, z + .022), (.86, z + .022)], (0, 0, 0), 'Z', 26) for z in (5.62, 5.77)]
    lathe('luzc', [(.3, 5.47), (.36, 5.6), (.36, 6.05), (.28, 6.2)], (0, 0, 0), 'Z', 12); lathe('marino', [(.56, 5.47), (.56, 5.6), (.53, 5.6)], (0, 0, 0), 'Z', 12); [tube('marino', [(math.cos(a) * .54, math.sin(a) * .54, 5.55), (math.cos(a) * .54, math.sin(a) * .54, 6.25)], .022, 6) for a in [i / 8 * math.tau for i in range(8)]]; lathe('tejam', [(0, 6.24), (.68, 6.24), (.68, 6.3), (.5, 6.5), (.24, 6.68), (.07, 6.76), (.07, 6.84), (0, 6.95)], (0, 0, 0), 'Z', 16); tube('hierro', [(0, 0, 6.9), (0, 0, 7.3)], .014, 5)
    door('azul', 0, -1.0, 1.0, .5, .95); box('losa', 0, -1.2, .92, .8, .5, .12, bevel=.02, seg=1); box('losa', 0, -1.5, .78, .8, .3, .12, bevel=.02, seg=1); [window(0, -.86 + i * .1, 2.6 + i * 1.25, .26, .36, 'azul', (1, 1)) for i in range(2)]
    o0 = len(piezas.PARTS); box('cal', 0, 0, .5, 1.5, 1.15, 1.0, bevel=.02); gabled('cal', 'teja_', 0, 0, 1.5, 1.15, 0, 1.0, .46, .12, 9, 5); door('azul', .35, -.59, .02, .38, .8); window(-.32, -.585, .55, .46, .4, 'blanco', (1, 1), shut='azul'); box('barro', -.45, .25, 1.45, .2, .2, .4, bevel=.01, seg=1); pot(.7, -.72)
    for o in piezas.PARTS[o0:]: o.data.transform(Matrix.Translation((-1.75, -.25, .78)) @ Matrix.Rotation(-.25, 4, 'Z'))
    box('losa', -1.75, -.3, .72, 2.0, 1.7, .14, bevel=.03, seg=1)
def nido():
    """Nido del faro: torre baja encalada con un nido trenzado enorme en lo alto y un farol que da calor a los huevos."""
    paving(2.86, 2.86, 7); lathe('piedra', [(0, 0), (1.0, 0), (.98, .26), (.9, .3), (0, .3)], (0, .12, .02), 'Z', 24)
    for i in range(20): a = i / 20 * math.tau; box('piedra', math.cos(a) * .97, .12 + math.sin(a) * .97, .16, .07, .28, .22, (0, 0, a), bevel=.018, seg=1)
    lathe('cal', [(.9, .28), (.85, .7), (.76, 1.1), (.74, 1.3), (0, 1.3)], (0, .12, .02), 'Z', 28); lathe('coral', [(.868, .62), (.845, .8), (.825, .8), (.84, .62)], (0, .12, .02), 'Z', 28)
    lathe('nogal', [(.72, 1.24), (.98, 1.3), (1.0, 1.36), (.96, 1.38), (0, 1.38)], (0, .12, .02), 'Z', 24); [tube('nogal', [(math.cos(a) * .8, .12 + math.sin(a) * .8, 1.02), (math.cos(a) * .95, .12 + math.sin(a) * .95, 1.3)], .026, 6) for a in [(i + .5) / 10 * math.tau for i in range(10)]]
    f = -.79; door('azul', 0, f, .1, .46, .78); box('losa', 0, f - .2, .06, .74, .34, .08, bevel=.018, seg=1); lamp(.38, f - .12, .98, .05)
    for s in (-1, 1): window(s * .87, .12, .78, .3, .34, 'azul', (1, 1), side=s)
    # nido: aros de ramas entrelazadas y briznas sueltas
    for j in range(7):
        r0 = .66 + .2 * math.sin((j + .6) / 7 * 2.3); z0 = 1.42 + j * .06
        for k in range(2): ph = U(0, 6.28); tube(('nogal', 'pino', 'cuerda')[(j + k) % 3], [(math.cos(t) * (r0 + .035 * math.sin(t * 5 + ph)), .12 + math.sin(t) * (r0 + .035 * math.sin(t * 5 + ph)), z0 + .03 * math.sin(t * 4 + ph * 2)) for t in [q / 16 * math.tau for q in range(17)]], U(.022, .032), 4)
    for i in range(46):
        a, r_, z = U(0, 6.28), U(.74, .9), U(1.42, 1.84); d = U(.25, .55) * random.choice((-1, 1)); tube(random.choice(('nogal', 'pino', 'cuerda')), [(math.cos(a) * r_, .12 + math.sin(a) * r_, z), (math.cos(a + d * .5) * (r_ + .03), .12 + math.sin(a + d * .5) * (r_ + .03), z + U(-.05, .07)), (math.cos(a + d) * (r_ + U(.0, .12)), .12 + math.sin(a + d) * (r_ + U(.0, .12)), z + U(-.08, .14))], .015, 3)
    lathe('paja', [(0, 1.5), (.4, 1.52), (.66, 1.68), (.7, 1.8), (.74, 1.7), (.7, 1.42), (0, 1.4)], (0, .12, 0), 'Z', 22)
    for i in range(40): a, r_ = U(0, 6.28), U(.2, .62); tube('paja', [(math.cos(a) * r_, .12 + math.sin(a) * r_, 1.53 + r_ * .16), (math.cos(a + .4) * r_, .12 + math.sin(a + .4) * r_, 1.57 + r_ * .2)], .012, 3)
    for x, y, r_, m, t in ((-.2, .0, .21, 'huevo1', .25), (.22, .04, .2, 'huevo2', -.3), (.0, .36, .22, 'huevo3', .1)): ball(m, x, y, 1.56 + r_ * .95, r_, r_, r_ * 1.32, 12, (.15, t, 0))
    tube('hierro', [(.0, 1.0, .9), (.0, 1.08, 1.7), (0, 1.1, 2.3), (0, .98, 2.56), (0, .8, 2.62), (0, .66, 2.54)], .028, 8); lathe('laton', [(0, 2.54), (.04, 2.54), (.07, 2.48), (.17, 2.4), (.18, 2.37), (0, 2.37)], (0, .66, 0), 'Z', 14); ball('luzc', 0, .66, 2.33, .1, s=10)
    pot(.72, -1.14, .13, .2); pot(-.74, -1.14, .11, .17, flor='limon'); pot(-1.12, -.9, .1, .15); crate_(1.1, -.72, .04, .34, .28, .2)
def caja():
    box('nogal', 0, 0, .33, .6, .6, .58, bevel=0)
    for k in (-1, 1): planks('pino', -.31, .31, k * .31, .04, .64, 5, .025); planks('pino', -.31, .31, k * .31, .04, .64, 5, .025, side=True); [box('roble_', k * .3, q * .33, .34, .07, .025, .66, bevel=.006, seg=1) for q in (-1, 1)]; [box('roble_', q * .33, k * .3, .34, .025, .07, .66, bevel=.006, seg=1) for q in (-1, 1)]; [box('roble_', 0, q * .333, .34 + k * .29, .54, .022, .06, bevel=.005, seg=1) for q in (-1, 1)]; [box('roble_', q * .333, 0, .34 + k * .29, .022, .54, .06, bevel=.005, seg=1) for q in (-1, 1)]; [box('hierro', k * .31, q * .31, z, .08, .08, .05, bevel=.008, seg=1) for q in (-1, 1) for z in (.05, .63)]
    for i in range(6): box('pino', -.27 + i * .108, 0, .66, .1, .66, .028, bevel=.006, seg=1)
    [box('roble_', 0, k * .24, .685, .66, .07, .025, bevel=.006, seg=1) for k in (-1, 1)]; [box('negro', 0, q * .326, .34, .2, .008, .035, bevel=0) for q in (-1, 1)]; lathe('hierro', [(.05, 0), (.062, .01), (.05, .02)], (0, 0, .7), 'Z', 12); ball('coral', 0, -.332, .46, .06, .008, .06, 10)
def globo():
    n = 16
    for k in range(n):
        t0, t1 = k / n * math.tau, (k + 1) / n * math.tau; P = [(.0, 4.3), (.4, 4.22), (.75, 4.02), (.98, 3.7), (1.06, 3.3), (1.0, 2.9), (.82, 2.5), (.58, 2.12), (.4, 1.85), (.34, 1.72)]
        for j, (A, B) in enumerate(zip(P, P[1:])):
            bm = bmesh.new(); tm = (t0 + t1) / 2; V = [bm.verts.new((math.cos(t) * r * b, math.sin(t) * r * b, z)) for (r, z) in (A, B) for t, b in ((t0, 1), (tm, 1.035), (t1, 1))]; [bm.faces.new(f) for f in ((V[0], V[3], V[4], V[1]), (V[1], V[4], V[5], V[2]))] if A[0] else [bm.faces.new((V[0], V[3], V[4])), bm.faces.new((V[1], V[4], V[5]))]; me = obj(bm, 'sol' if j in (3, 4) else 'coral' if k % 2 else 'ltela').data; me.polygons[0].normal.dot(Vector((math.cos(tm), math.sin(tm), .3))) < 0 and me.flip_normals()
    lathe('marinot', [(.345, 1.72), (.36, 1.7), (.33, 1.62), (.3, 1.64)], (0, 0, 0), 'Z', 16); [lathe('cuerda', [(r, z), (r + .018, z + .012), (r, z + .024)], (0, 0, 0), 'Z', 20) for r, z in ((1.0, 2.88), (1.0, 3.66))]
    for i in range(6): box('cesta', 0, 0, .78 + i * .06, .56 + .012 * (i % 2), .56 + .012 * (i % 2), .056, bevel=.014, seg=1)
    box('negro', 0, 0, 1.125, .46, .46, .01, bevel=0); [box('cuero', 0, k * .28, 1.15, .62, .06, .05, bevel=.018) for k in (-1, 1)]; [box('cuero', k * .28, 0, 1.15, .06, .62, .05, bevel=.018) for k in (-1, 1)]; [tube('cuerda', [(a * .27, b * .27, 1.15), (a * .24, b * .24, 1.72)], .009, 5) for a in (-1, 1) for b in (-1, 1)]; lathe('laton', [(0, 1.42), (.06, 1.42), (.05, 1.55), (.07, 1.57), (0, 1.57)], (0, 0, 0), 'Z', 10); [ball('ltela', k * .3, q * .12, .92, .05, .07, .09, 8) for k in (-1, 1) for q in (-1, 1)]; tube('cuerda', [(0, 0, .78), (0, 0, .05)], .013, 6)
SIZE = dict(banco=512, farola=512, caja=512, globo=512); PIV = dict(tiovivo=(0, 0, 0), veleta=(0, -.62, 1.56)); S = SIZE.get(NAME, 1024)
globals()[NAME](); o = finish(NAME, S, 0); me = o.data; im = bpy.data.images.new('h', S, S, float_buffer=True); im.colorspace_settings.name = 'Non-Color'
for m in me.materials: t = m.node_tree.nodes.new('ShaderNodeTexImage'); t.image = im; m.node_tree.nodes.active = t
bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o; sc.render.bake.margin = 6; res = {}
bpy.ops.mesh.primitive_plane_add(size=12, location=(0, 0, -.001 if NAME != 'faro' else -2)); pl = bpy.context.object; bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
for k in ('col', 'ao'): sc.cycles.samples = 40 if k == 'ao' else 4; bpy.ops.object.bake(type='AO' if k == 'ao' else 'EMIT'); a = np.empty(S * S * 4, 'f4'); im.pixels.foreach_get(a); res[k] = a.reshape(S, S, 4)[..., :3].copy()


a = np.clip(res['col'] * (np.clip(res['ao'], 0, 1) ** 1.15 * .84 + .16), 0, 1); a = np.where(a < .0031308, a * 12.92, 1.055 * a ** (1 / 2.4) - .055); ci = bpy.data.images.new('color', S, S); ci.pixels.foreach_set(np.concatenate([a, np.ones_like(a[..., :1])], -1).astype('f4').ravel()); ci.filepath_raw = f'{W}/{NAME}_color.png'; ci.file_format = 'PNG'; ci.save(); ci.pack()
g = np.empty(len(me.polygons), 'i4'); me.attributes['gira'].data.foreach_get('value', g); m = bpy.data.materials.new('obra'); m.use_nodes = True; N, L = m.node_tree.nodes, m.node_tree.links; t = N.new('ShaderNodeTexImage'); t.image = ci; L.new(t.outputs[0], N['Principled BSDF'].inputs[0]); N['Principled BSDF'].inputs['Roughness'].default_value = .8; me.materials.clear(); me.materials.append(m); me.polygons.foreach_set('material_index', [0] * len(g)); out = [o]
if g.any():
    q = o.copy(); q.data = me.copy(); sc.collection.objects.link(q); out.append(q); o.name, q.name = 'cuerpo', 'gira'
    for ob, keep in ((o, 0), (q, 1)): bm = bmesh.new(); bm.from_mesh(ob.data); bm.faces.ensure_lookup_table(); bmesh.ops.delete(bm, geom=[bm.faces[i] for i in np.nonzero(g != keep)[0]], context='FACES'); bm.to_mesh(ob.data); bm.free()
    p = Vector(PIV[NAME]); q.data.transform(Matrix.Translation(-p)); q.location = p; q.data.name = 'gira'
o.data.name = 'cuerpo'; bpy.ops.object.select_all(action='DESELECT')
for ob in out:
    ob.select_set(True)
    for at in ('tono', 'eje', 'gira'):
        if at in ob.data.attributes: ob.data.attributes.remove(ob.data.attributes[at])
bpy.ops.export_scene.gltf(filepath=OUT, export_format='GLB', export_image_format='WEBP', export_image_quality=82, use_selection=True, export_animations=False, export_yup=True, export_vertex_color='NONE')
# ---------- foto ----------
w_ = bpy.data.worlds.new('w'); w_.use_nodes = True; w_.node_tree.nodes['Background'].inputs[0].default_value = (.75, .85, 1, 1); w_.node_tree.nodes['Background'].inputs[1].default_value = .8; sc.world = w_; l = bpy.data.lights.new('s', 'SUN'); l.energy = 3; l.angle = .05; lo = bpy.data.objects.new('s', l); lo.rotation_euler = (.7, .2, -.6); sc.collection.objects.link(lo); gm = bpy.data.materials.new('suelo'); gm.diffuse_color = (.2, .3, .1, 1); gm.use_nodes = True; gm.node_tree.nodes['Principled BSDF'].inputs[0].default_value = (.16, .25, .07, 1); pl.data.materials.append(gm); c = bpy.data.cameras.new('c'); c.lens = 60; co = bpy.data.objects.new('c', c); sc.collection.objects.link(co); sc.camera = co; sc.render.resolution_x = sc.render.resolution_y = 520; sc.cycles.samples = 14; sc.view_settings.view_transform = 'Standard'; B = [o.matrix_world @ Vector(v) for v in o.bound_box]; r = max((v - Vector((0, 0, B[1].z / 2))).length for v in B); pos = Vector((-.62, -1, .72)).normalized() * r * 3.6 + Vector((0, 0, B[1].z / 2)); co.location = pos; co.rotation_euler = (Vector((0, 0, B[1].z / 2)) - pos).to_track_quat('-Z', 'Y').to_euler(); sc.render.filepath = f'{W}/ed_{NAME}.png'; bpy.ops.render.render(write_still=True)
