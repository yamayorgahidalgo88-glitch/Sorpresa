# Fondos de la historia «El Gran Circo», hechos enteros en Blender con las piezas de las otras historias.
#   python3.11 circo_fondos.py escena carpeta_salida [escala%] [muestras]      escena: una de ESC (o «lista»)
import bpy, sys, os, math, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import casino_fondos as c
from casino_fondos import *
from fogon_fondos import MAD, ventana, mesita, lamp, pizarra
from nieves_fondos import estrellas
U_ = random.uniform; co, se = math.cos, math.sin
TELA = lambda k, e=.05: M(k, .85, e, .05)
BOM = lambda k='#ffd870', e=9: M(k, .5, e, 0, fog=0)
def carpa_(x, y, r, h1, h2, A='#e02a3a', B_='#fff4e2', n=24, banderola='#ffc83a', parches=0, lum=.06, giro=0):   # carpa de rayas vista por fuera
    a, b = TELA(A, lum), TELA(B_, lum); P = lambda i, rr, z: (x + rr * co(giro + 6.2832 * i / n), y + rr * se(giro + 6.2832 * i / n), z)
    for i in range(n):
        m = a if i % 2 else b; mesh([P(i, r, 0), P(i + 1, r, 0), P(i + 1, r * .98, h1), P(i, r * .98, h1)], [(0, 1, 2, 3)], m)
        k = 7; V = []; [V.extend([P(i, r * 1.05 * (1 - t) ** 1.0, h1 + (h2 - h1) * (t ** 1.45 * .62 + t * .38)), P(i + 1, r * 1.05 * (1 - t), h1 + (h2 - h1) * (t ** 1.45 * .62 + t * .38))]) for t in [j / k * .97 for j in range(k + 1)]]; mesh(V, [(2 * j, 2 * j + 1, 2 * j + 3, 2 * j + 2) for j in range(k)], m, True)
        q = [P(i, r * 1.06, h1 + .02), P(i + .25, r * 1.07, h1 - .5), P(i + .5, r * 1.07, h1 - .68), P(i + .75, r * 1.07, h1 - .5), P(i + 1, r * 1.06, h1 + .02)]; mesh(q, [(0, 1, 2, 3, 4)], b if i % 2 else a)
    cyl((x, y, h2 - .5), (x, y, h2 + 1.6), .07, OR()); mesh([(x, y, h2 + 1.6), (x + 1.3, y, h2 + 1.25), (x, y, h2 + .9)], [(0, 1, 2)], TELA(banderola, .3)); ball(x, y, h2 + 1.7, .16, OR())
    random.seed(5)
    for g, z, k in parches or (): p = giro + g; X, Y = x + r * 1.0 * co(p), y + r * 1.0 * se(p); box(X, Y, z, 1.0, .06, .9, TELA(k), (0, U_(-14, 14), math.degrees(p) + 90), .02); [cyl((X - .6 + d * .24, Y - .06, z + .52), (X - .5 + d * .24, Y - .07, z + .36), .02, M('#3a2a3a')) for d in range(5)]
def guirnalda(p, q, n=12, cae=.7, k=('#ffd870',), e=9, r=.10, hilo='#3a2a3a'): P = [tuple(p[i] + (q[i] - p[i]) * t - (cae * 4 * t * (1 - t) if i == 2 else 0) for i in range(3)) for t in [j / n for j in range(n + 1)]]; line(P, .02, M(hilo)); [ball(a, b, z - .1, r, BOM(k[i % len(k)], e), sub=2) for i, (a, b, z) in enumerate(P) if 0 < i < n]
def banderines(p, q, n=14, cae=.7, k=('#e02a3a', '#ffc83a', '#2f8ae0', '#4aba5a')): P = [tuple(p[i] + (q[i] - p[i]) * t - (cae * 4 * t * (1 - t) if i == 2 else 0) for i in range(3)) for t in [j / n for j in range(n + 1)]]; line(P, .02, M('#fff4e2')); [mesh([(a - .2, b, z), (a + .2, b, z), (a, b, z - .5)], [(0, 1, 2)], TELA(k[i % len(k)], .15)) for i, (a, b, z) in enumerate(P) if 0 < i < n]
def carro(x, y, g, k='#2f8ae0'):   # carromato
    e = bpy.data.objects.new('e', None); h.sc.collection.objects.link(e); q = TELA(k); o = OR(); L = [box(0, 0, 1.75, 3.6, 1.8, 2.0, q, bev=.08), box(0, 0, 2.85, 4.0, 2.2, .22, o, bev=.1), box(0, 0, .72, 3.8, 1.9, .16, MAD('#7a4326'), bev=.04), box(-.7, -.93, 1.9, .95, .06, .95, BOM('#ffe0a0', 1.2), bev=.02), box(.8, -.93, 1.6, .85, .06, 1.6, MAD('#8a4a2a'), bev=.03)] + [box(-.7, -.97, 1.9, d[0], .04, d[1], o, bev=0) for d in ((.08, .95), (.95, .08), )]
    for X in (-1.15, 1.15): L += [toro((X, -1.0, .55), .5, .08, o, (90, 0, 0)), cyl((X, -1.08, .55), (X, -.92, .55), .14, o)] + [cyl((X, -1.0, .55), (X + .46 * co(a), -1.0, .55 + .46 * se(a)), .04, o) for a in [i * .785 for i in range(8)]]
    for p in L: p.parent = e
    e.location = (x, y, 0); e.rotation_euler = (0, 0, R(g))
def suelo_hierba(k='#7cc04a', camino='#e0b878'):
    grid(-40, 40, -12, 80, 90, 90, lambda x, y: .10 * nz(x, y, 1, .35) * (abs(x) > 2.4) + .01 * max(0, y - 20), M(k, .95, var=.18, sc_=1.2, bump=.15)); mesh([(-2.0, -12, .06), (2.0, -12, .06), (1.5, 9.5, .06), (-1.5, 9.5, .06)], [(0, 1, 2, 3)], M(camino, .95, var=.14, sc_=1.4, bump=.15)); random.seed(3)
    m = M('#5aa83c', .9, var=.15); [[cyl((x, y, 0), (x + U_(-.12, .12), y, U_(.18, .38)), .035, m, .004, 5) for _ in range(4)] for x, y in [(random.choice((-1, 1)) * U_(2.4, 5), U_(-5.5, 5)) for _ in range(60)]]
def casa():   # el salón de la abuela: chimenea, sofá, fotos y diplomas
    sala_('#f0c088', '#a8603a', ('#c8874e', '#b8763e'), '#3a8a8a', '#e8d0b0', '#ffe8c8', .62); ventana(-3.7, 11.8, 5.0, 2.3, 2.8, '#9ad8ff', 1.1); w = MAD('#7a4326'); [cortina(-3.7 + s * 1.45, 11.45, .8, 6.9, '#e8604a', 4) for s in (-1, 1)]
    la = M('#c8644a', .9, var=.14); [box(3.2 + (i - 2) * .72 + (j % 2) * .1, 11.3, .3 + j * .5, .68, .9, .46, M(random.choice(('#c8644a', '#b8563e', '#d0705a')), .9, var=.08), bev=.05) for i in range(5) for j in range(9) if not (1 <= i <= 3 and j < 4)]; box(3.2, 11.0, 4.7, 4.2, 1.3, .22, w, bev=.05); box(3.2, 11.5, 1.1, 2.1, .4, 2.0, M('#2a1a20', .9)); [cyl((2.6, 10.9, .25 + i * .2), (3.8, 11.0, .25 + i * .2), .14, w) for i in range(2)]; [cyl((3.2 + d, 10.95, .5), (3.2 + d * .6, 10.95, .5 + a), r, BOM(k, e), .01, 10) for d, a, r, k, e in ((0, 1.2, .28, '#ff8a2a', 5), (-.3, .8, .2, '#ff6a1a', 5), (.3, .9, .2, '#ffb02a', 5), (0, .7, .15, '#ffe890', 9))]; point(3.2, 9.9, 1.4, 260, '#ff9a4a', .4)
    [(cyl((x, 11, 4.8), (x, 11, 5.1), .1, M('#fff4e2', .5)), ball(x, 11, 5.16, .06, BOM(), (1, 1, 1.7), 2)) for x in (1.6, 4.8)]; box(3.2, 11.65, 6.3, 1.7, .1, 1.5, OR(), bev=.04); box(3.2, 11.58, 6.3, 1.4, .06, 1.2, M('#a8d8f0', .8, var=.05)); ball(3.2, 11.52, 6.1, .34, M('#b87a3a', .8), (1, .15, 1)); [ball(3.2 + s * .3, 11.5, 6.28, .16, M('#7a4a22', .8), (.6, .15, 1.3)) for s in (-1, 1)]; ball(3.2, 11.45, 6.0, .07, M('#1a1218')); [ball(3.2 + s * .12, 11.45, 6.18, .045, M('#1a1218')) for s in (-1, 1)]   # el retrato del perro
    s_ = M('#4a7ac8', .9, var=.06); box(-3.6, 8.2, .75, 3.6, 1.6, .8, s_, bev=.18); box(-3.6, 8.95, 1.7, 3.6, .5, 1.7, s_, bev=.2); [box(-3.6 + s * 1.95, 8.2, 1.05, .5, 1.7, 1.4, s_, bev=.18) for s in (-1, 1)]; [box(-3.6 + s * .8, 8.35, 1.5, .85, .3, .8, TELA(k), (18, s * 10, 0), .14) for s, k in ((-1, '#ffc83a'), (1, '#e8604a'))]
    [box(-.55 + i * 1.15, 11.72, 6.2, .95, .08, 1.15, OR(), bev=.03) for i in range(2)]; [(box(-.55 + i * 1.15, 11.66, 6.2, .8, .05, 1.0, M('#fff8e8', .8, var=.02)), [box(-.55 + i * 1.15, 11.62, 6.45 - d * .17, .55 - d * .08, .02, .05, M('#5a4a6a'), bev=0) for d in range(3)], cyl((-.55 + i * 1.15, 11.63, 5.88), (-.55 + i * 1.15, 11.60, 5.88), .11, M('#e02a3a', .5))) for i in range(2)]   # matrículas de honor
    cyl((.1, 11, 0), (.1, 11, 1.4), .55, w, .5, 28); cyl((.1, 11, 1.4), (.1, 11, 1.5), .75, w, n=28); cyl((.1, 11, 1.5), (.1, 11, 2.0), .16, M('#4aa8c8', .3), .24); [ball(.1 + .26 * co(a), 11 + .2 * se(a), 2.3 + .12 * se(a * 2), .17, M(k, .8, .08), sub=2) for a, k in zip([i * 1.0472 for i in range(6)], ('#ff7aa0', '#ffc83a', '#ff7aa0', '#fff4e2', '#ffc83a', '#ff7aa0'))]
    [area((s * 4.5, -2, 8), (0, 6, 1), 330, '#ffe0b0', 3) for s in (-1, 1)]; area((0, -9, 8), (0, 6, 2), 520, '#ffe8d0', 5)
def callejon():   # de noche y lloviendo: la caja donde aparece el gatito
    world([(.3, '#3a4a8a'), (.6, '#1e2758'), (1, '#0c1030')], '#8a9ae0', .5); fog('#3a4a90', 13, 44, .65); cam((0, -9.6, 2.8), (0, 4, 3.6), 27); random.seed(8); su = M('#4a5078', .22, var=.12, sc_=1.6); grid(-9, 9, -12, 26, 60, 60, lambda x, y: .03 * nz(x, y, 2, .7), su)
    for s in (-1, 1):
        for j in range(17):
            for i in range(14): Y = -6 + i * 1.62 + (j % 2) * .8; box(s * 5.3, Y, .35 + j * .72, .5, 1.54, .66, M(random.choice(('#7a4a5e', '#6e4258', '#865468')), .9, var=.08), bev=.05)
        [(box(s * 5.0, y, z, .12, 1.9, 1.7, MAD('#4a3a4a'), bev=.04), box(s * 4.95, y, z, .1, 1.6, 1.4, BOM('#ffcf70', 1.5) if l else M('#2a3468', .2))) for y, z, l in ((3.4, 6.2, s > 0), (8.6, 6.4, s < 0), (8.4, 2.8, s > 0))]
    box(0, 21, 6, 14, .6, 13, M('#5a3e60', .9, var=.1)); [box(x, 20.6, z, 1.5, .1, 1.8, BOM('#ffcf70', 1.3) if (x > 0) == (z > 6) else M('#2a3468', .2)) for x in (-2.6, 2.6) for z in (4, 8)]
    cyl((-4.3, 5.4, 0), (-4.3, 5.4, 6.4), .09, M('#2a2a40', .5, metal=.4)); cyl((-4.3, 5.4, 6.3), (-3.1, 5.2, 6.6), .06, M('#2a2a40', .5, metal=.4)); cyl((-3.1, 5.2, 6.55), (-3.1, 5.2, 6.15), .16, M('#2a2a40', .5), .42); ball(-3.1, 5.2, 6.1, .24, BOM('#ffe0a0', 14)); point(-3.1, 5.0, 5.7, 900, '#ffcf80', .3); mesh([(-3.1 + .3 * co(a), 5.2 + .3 * se(a), 6.0) for a in [i * .2618 for i in range(24)]] + [(-3.0 + 2.0 * co(a), 5.0 + 1.8 * se(a), .1) for a in [i * .2618 for i in range(24)]], [(i, (i + 1) % 24, 24 + (i + 1) % 24, 24 + i) for i in range(24)], cono('#ffe0a0', .035))
    k = MAD('#e0a860'); e = bpy.data.objects.new('e', None); h.sc.collection.objects.link(e)   # la caja, bajo la farola
    L = [box(0, .62, .5, 1.9, .06, 1.0, k, bev=.01), box(0, -.62, .5, 1.9, .06, 1.0, k, bev=.01), box(-.92, 0, .5, .06, 1.3, 1.0, k, bev=.01), box(.92, 0, .5, .06, 1.3, 1.0, k, bev=.01), box(0, 0, .05, 1.9, 1.3, .06, k), box(0, .1, .35, 1.6, 1.0, .4, M('#e8604a', .9), bev=.12), box(0, -.92, .92, 1.85, .62, .04, k, (24, 0, 0), .01), box(0, .92, 1.1, 1.85, .62, .04, k, (28, 0, 0), .01), box(-1.2, 0, .9, .62, 1.25, .04, k, (0, -28, 0), .01), box(1.2, 0, .9, .62, 1.25, .04, k, (0, 28, 0), .01), box(0, -.66, .45, 1.0, .02, .42, M('#fff4e2', .8), bev=0), text('GRATIS', 0, -.70, .37, .26, M('#c8283a'), ext=.002)]
    for q in L: q.parent = e
    e.location = (-2.3, 3.4, 0); e.rotation_euler = (0, 0, R(12)); e.scale = (1.1,) * 3; point(-2.2, 2.2, 3.4, 160, '#ffd890', .5)
    m = M('#3a6a6a', .4, var=.08, metal=.3)   # contenedores
    for x, y, g in ((3.9, 4.2, -8), (4.0, 7.4, 4)): box(x, y, 1.0, 1.7, 1.5, 1.8, m, (0, 0, g), .1); box(x, y - .1, 2.0, 1.85, 1.7, .22, M('#2a4a50', .4), (6, 0, g), .08)
    [ball(3.3 + i * .6, 2.6 + (i % 2) * .4, .42, .45, M('#2a2438', .3), (1, 1, .9)) for i in range(3)]; [charco(x, y, .035, a, b, M('#8aa8e8', .03, .06, 0)) for x, y, a, b in ((.6, 1.6, 1.6, .7), (-1.0, -1.8, 1.2, .5), (1.8, 7.5, 1.3, .6))]
    li = M('#c8dcff', .4, .9, 0, fog=0); [cyl((x, y, z), (x + .05, y, z - U_(.35, .8)), .010, li, n=4) for x, y, z in [(U_(-4.8, 4.8), U_(-4, 12), U_(.8, 9)) for _ in range(190)]]; area((0, -8, 8), (0, 5, 2), 420, '#9ab0ff', 5)
def circofuera():   # el primer circo de Barwinn: carpa pequeña y remendada en un descampado
    world([(.34, '#fff0c8'), (.56, '#a8e0f8'), (1, '#3a98ec')], '#c8e4ff', .75); fog('#d0ecf8', 18, 90, .6); sun((48, 10, 30), 2.9, '#ffe8b8', 3); cam((0, -9.8, 2.8), (0, 5, 4.3), 26); suelo_hierba(); random.seed(6)
    carpa_(0, 15.5, 6.0, 4.0, 10.2, parches=((-2.12, 2.4, '#4a90d8'), (-1.05, 2.7, '#ffc83a'), (-1.86, 3.0, '#5ab86a')), giro=.13); [cyl((s * 1.25, 9.3, 0), (s * 1.25, 9.3, 4.6), .10, OR()) for s in (-1, 1)]; mesh([(-1.1, 9.5, 0), (1.1, 9.5, 0), (1.1, 9.5, 3.4), (0, 9.5, 4.2), (-1.1, 9.5, 3.4)], [(0, 1, 2, 3, 4)], M('#3a1420', .9)); [cortina(s * .92, 9.42, .5, 3.6, '#c8202e', 3) for s in (-1, 1)]
    box(0, 9.2, 5.2, 4.6, .16, 1.0, MAD('#8a4a2a'), bev=.06); box(0, 9.1, 5.2, 4.3, .06, .76, M('#c8202e', .7, .1)); text('EL GRAN CIRCO', 0, 9.03, 4.99, .46, BOM('#ffe08a', 1.8), ext=.02); [ball(-2.2 + i * .4, 9.05, 5.2 + z, .06, BOM(), sub=2) for i in range(12) for z in (-.5, .5)]
    carro(-4.5, 5.0, 24); carro(5.0, 8.2, -28, '#8a4ac8'); [cyl((x, y, 0), (x, y, 5.6), .08, MAD()) for x, y in ((-3.6, 1.6), (3.6, 1.6))]; banderines((-3.6, 1.6, 5.5), (-1.25, 9.3, 4.7), 12, .5); banderines((3.6, 1.6, 5.5), (1.25, 9.3, 4.7), 12, .5)
    [cloud(x, y, z, s, M('#ffffff', 1, .35, 0, fog=0)) for x, y, z, s in ((-12, 46, 21, 2.8), (10, 52, 27, 3.4))]; [tree(x, y, 0, U_(6, 8.5), MAD('#8a5a38'), M(random.choice(('#4fa83e', '#6cb848')), .9, var=.2)) for x, y in ((-11, 26), (-15, 32), (11, 27), (16, 33), (-9, 40), (9, 41))]; box(3.3, 3.4, .5, 1.0, 1.0, 1.0, MAD('#c89250'), (0, 0, 20)); ball(3.3, 3.4, 1.35, .36, M('#ffc83a', .5)); ball(-2.9, 2.6, .4, .4, M('#e02a3a', .5))
def fabuloso():   # el circo rival, enorme y de lujo, de noche
    world([(.32, '#7a4ab8'), (.58, '#34207a'), (1, '#120a3a')], '#a08ae8', .55); fog('#5a3a98', 18, 85, .55); sun((50, -14, -24), 1.2, '#b8a8ff', 4); cam((0, -9.8, 2.8), (0, 5, 4.3), 26); suelo_hierba('#3a6a5a', '#a88ac0'); estrellas(110)
    for x, y, r, a, b in ((-10, 25, 6, 3.6, 9), (10, 25, 6, 3.6, 9), (0, 20, 8.4, 5.4, 14.5)): carpa_(x, y, r, a, b, '#1f9a5a', '#ffe08a', 28, '#ffe08a', lum=.35, giro=.112)
    box(0, 9.6, 3.0, .1, .1, .1, OR()); [cyl((s * 2.6, 9.6, 0), (s * 2.6, 9.6, 5.6), .34, OR(), .28, 24) for s in (-1, 1)]; [ball(s * 2.6, 9.6, 5.9, .42, BOM('#fff0a0', 7)) for s in (-1, 1)]; box(0, 9.5, 5.6, 6.6, .3, 1.5, M('#0f5a38', .5, .12), bev=.1); text('FABULOSO', 0, 9.3, 5.25, .92, BOM('#ffe070', 3), ext=.05); [ball(-3.1 + i * .443, 9.3, 5.6 + z, .08, BOM(('#ffd870', '#ffffff')[i % 2], 9), sub=2) for i in range(15) for z in (-.72, .72)]
    mesh([(-1.7, 11.3, 0), (1.7, 11.3, 0), (1.7, 11.3, 4.2), (-1.7, 11.3, 4.2)], [(0, 1, 2, 3)], BOM('#ffd890', .8)); [cortina(s * 1.7, 11.0, .9, 4.4, '#0f7a48', 4) for s in (-1, 1)]; cuerda([(-2.0, y) for y in (-1.5, 1.6, 4.7)] + [(-2.4, 8.4)]); cuerda([(2.0, y) for y in (-1.5, 1.6, 4.7)] + [(2.4, 8.4)])
    [cyl((x, 3.6, 0), (x, 3.6, 5.8), .09, OR()) for x in (-4.6, 4.6)]; [guirnalda((s * 4.6, 3.6, 5.7), (s * 2.6, 9.6, 6.0), 9, .6) for s in (-1, 1)]; [area((s * 5, 2, 7), (0, 12, 4), 700, '#ffe0a0', 3) for s in (-1, 1)]; point(0, 8, 3, 350, '#ffd890', .5)
    for s in (-1, 1): mesh([(s * 9, 30, 12)] + [(s * 15 + 6 * co(a), 60, 90 + 6 * se(a)) for a in [i * .3927 for i in range(16)]], [(0, i + 1, (i + 1) % 16 + 1) for i in range(16)], cono('#fff0b0', .16))
def carpa(dia=0):   # la pista por dentro: telas de rayas, gradas, telón con estrella, trapecio y focos
    world([(0, '#a81c34'), (1, '#a81c34')], '#ffc8b0', .55); fog('#a84a50', 16, 40, .35); cam((0, -9.6, 3.0), (0, 5, 4.0), 27); random.seed(2); grid(-14, 14, -12, 22, 70, 70, lambda x, y: .05 * nz(x, y, 1, .8), M('#e0a860', .95, var=.13, sc_=1.5, bump=.12)); A, B_ = TELA('#d0243a', .10), TELA('#ffeccc', .10); n = 40; CX, CY, RR = 0, 5, 11.5
    P = lambda i, r, z: (CX + r * co(6.2832 * i / n), CY + r * se(6.2832 * i / n), z)
    for i in range(n):
        if se(6.2832 * (i + .5) / n) < -.6: continue   # por ahí mira la cámara
        m = A if i % 2 else B_; mesh([P(i, RR, 0), P(i + 1, RR, 0), P(i + 1, RR, 6.2), P(i, RR, 6.2)], [(0, 1, 2, 3)], m); mesh([P(i, RR, 6.2), P(i + 1, RR, 6.2), P(i + 1, RR * .5, 9.4), P(i, RR * .5, 9.4), P(i, .2, 15), P(i + 1, .2, 15)], [(0, 1, 2, 3), (3, 2, 5, 4)], m)
    for i in range(48):   # valla de la pista
        a = 6.2832 * i / 48; X, Y = 6.0 * co(a), 3.4 + 6.0 * se(a); (Y > -3 and not (abs(X) < 1.7 and Y > 5)) and box(X, Y, .38, .84, .42, .76, TELA('#d0243a' if i % 2 else '#ffeccc', .05), (0, 0, math.degrees(a) + 90), .06)
    for f in range(5):   # gradas
        for i in range(30):
            a = R(20 + i * 140 / 29); r = 8.2 + f * .72; X, Y = r * co(a), 4.4 + r * .92 * se(a)
            if abs(X) < 2.9: continue
            box(X, Y, .5 + f * .62, 1.0, .7, .3, MAD('#8a4a2e'), (0, 0, math.degrees(a) + 90), .04); box(X, Y + .1, .76 + f * .62, .62, .42, .2, TELA(('#ffc83a', '#2f8ae0', '#e8604a')[(i + f) % 3], .05), (0, 0, math.degrees(a) + 90), .06)
    [cyl((s * 2.5, 12.0, 0), (s * 2.5, 12.0, 6.2), .16, OR()) for s in (-1, 1)]; box(0, 12.0, 6.2, 5.8, .4, 1.1, M('#7a1428', .7, .08), bev=.1); [ball(-2.6 + i * .52, 11.75, 6.2 + z, .08, BOM(), sub=2) for i in range(11) for z in (-.55, .55)]; [cortina(s * 1.25, 12.1, 2.5, 5.8, '#b0182c', 8) for s in (-1, 1)]; mesh([(0, 11.7, 3.4)] + [((1.0 if i % 2 == 0 else .42) * se(i * .6283), 11.7, 3.4 + (1.0 if i % 2 == 0 else .42) * co(i * .6283)) for i in range(10)], [(0, i + 1, (i + 1) % 10 + 1) for i in range(10)], M('#ffd040', .4, .55)); text('EL GRAN CIRCO', 0, 11.74, 6.0, .52, BOM('#ffe08a', 2.4), ext=.02)
    [cyl((s * 4.4, 9.4, 0), (s * 4.4, 9.4, 11.5), .16, TELA('#ffeccc')) for s in (-1, 1)]; [guirnalda((s * 4.4, 9.4, 8.6), (s * 7.6, 1.5, 6.0), 12, .7) for s in (-1, 1)]; guirnalda((-4.4, 9.4, 9.2), (4.4, 9.4, 9.2), 16, .9); banderines((-4.4, 9.3, 8.0), (4.4, 9.3, 8.0), 18, .9)
    [cyl((s * .55, 7.5, 7.2), (s * .55, 7.5, 12), .02, M('#fff4e2')) for s in (-1, 1)]; cyl((-.62, 7.5, 7.2), (.62, 7.5, 7.2), .06, OR())
    for x, y, k in ((-3.6, 7.6, '#ffe8a0'), (3.6, 7.6, '#ffe8a0')): mesh([(x + .2 * co(a), y + .2 * se(a), 9.4) for a in [i * .2618 for i in range(24)]] + [(x * .25 + 2.3 * co(a), 3.2 + 1.7 * se(a), .08) for a in [i * .2618 for i in range(24)]], [(i, (i + 1) % 24, 24 + (i + 1) % 24, 24 + i) for i in range(24)], cono(k, .09)); cyl((x, y, 9.3), (x * 1.05, y + .2, 9.9), .3, M('#2a2434', .4), .2)
    area((0, 2, 11), (0, 3.4, 0), 1100, '#ffe0a8', 3); [area((s * 6, -4, 7), (0, 8, 2), 420, '#ffc890', 3) for s in (-1, 1)]; area((0, -9, 7), (0, 6, 2), 300, '#ffd8c0', 5)
def cono(k, a):   # haz de luz transparente
    m = bpy.data.materials.new('haz'); m.use_nodes = True; n, l = m.node_tree.nodes, m.node_tree.links; e = n.new('ShaderNodeEmission'); e.inputs[0].default_value = h.hx(k); e.inputs[1].default_value = 1.4; t = n.new('ShaderNodeBsdfTransparent'); x = n.new('ShaderNodeMixShader'); x.inputs[0].default_value = a; l.new(t.outputs[0], x.inputs[1]); l.new(e.outputs[0], x.inputs[2]); l.new(x.outputs[0], n['Material Output'].inputs[0]); return m
def barpared():   # minijuego de los dardos: la pared del bar (la diana la pone el juego en 3D)
    world([(0, '#1a1020'), (1, '#1a1020')], '#ffd0a0', .45); cam((0, -9.6, 4.6), (0, 4, 4.6), 30); random.seed(3); [box(-7 + i * .92, 6, 5, .88, .3, 20, MAD(random.choice(('#7a4326', '#6a3820', '#86502e'))), bev=.05) for i in range(16)]; box(0, 5.7, -.6, 15, .3, 5.4, MAD('#4a2618'), bev=.05); box(0, 5.5, 2.2, 15, .5, .2, MAD('#8a5230'), bev=.05); box(0, 5.7, 9.4, 15, .5, .4, MAD('#4a2618'), bev=.05)
    for s, k, t in ((-1, '#ff4a7a', 'BAR'), (1, '#4ad8ff', 'ABIERTO')): text(t, s * 2.35, 5.6, 8.1, .62 if s < 0 else .42, BOM(k, 5), ext=.03); point(s * 2.35, 4.8, 8.2, 130, k, .4)
    [cyl((x, 5.2, 9.2), (x, 4.6, 8.9), .05, OR()) for x in (0,)]; cyl((0, 4.6, 8.95), (0, 4.6, 8.55), .14, M('#1f6a48', .4), .5, 28); point(0, 4.3, 8.3, 420, '#ffdc9a', .3); [(box(x, 5.75, z, 1.0, .1, 1.25, OR(), bev=.03), box(x, 5.68, z, .84, .06, 1.08, M(k, .8, var=.2))) for x, z, k in ((-3.0, 5.6, '#4a7aa8'), (3.0, 5.4, '#a86a4a'))]; [cyl((x, 5.0, 2.3), (x, 5.0, 2.95), .2, M('#ffc060', .12, .1), .23, 20) for x in (-2.9, 2.7)]; [ball(x + d, 5.0, 3.0, .13, M('#fff8ec', .7), sub=2) for x in (-2.9, 2.7) for d in (-.1, .1)]; area((0, -8, 7), (0, 5, 4), 460, '#ffc890', 5)
ESC = {k: globals()[k] for k in 'casa callejon circofuera fabuloso carpa barpared'.split()}
if __name__ == '__main__':
    import nieves_fondos as nf
    nf.ESC.clear(); nf.ESC.update(ESC); exec(open(nf.__file__).read().split("if __name__ == '__main__':")[1].replace('\n    ', '\n').strip(), {**nf.__dict__, 'ESC': ESC})
