# Fondos de la historia «Los Sin Descanso», hechos enteros en Blender con las piezas de las otras historias.
#   python3 descanso_fondos.py escena carpeta_salida [escala%] [muestras]      escena: una de ESC (o «lista»)
import bpy, sys, os, math, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import casino_fondos as c
from casino_fondos import *
from nieves_fondos import estrellas
U_ = random.uniform; co, se = math.cos, math.sin
MAD = lambda k='#7a4a2a', r=.7: M(k, r, var=.16, sc_=2.4)
PIE = lambda k='#8a90a4', b=.2: M(k, .9, var=.16, sc_=1.6, bump=b)
OR = lambda: M('#ffc84a', .3, .08, .06, metal=.45)
LUZ_ = lambda k, e=6: M(k, .5, e, 0, fog=0)
def hierba(n, col, y0=-6.5, y1=1, a=(.2, .5)):
    m = M(col, .9, var=.15)
    for i in range(n):
        x, y = U_(-4.6, 4.6), U_(y0, y1); [cyl((x + U_(-.1, .1), y, 0), (x + U_(-.25, .25), y, U_(*a)), .035, m, .004, 5) for _ in range(5)]
def flor(x, y, k): z = U_(.22, .42); cyl((x, y, 0), (x, y, z), .015, M('#4a9a45'), n=5); [ball(x + .07 * co(i * 1.257), y, z + .07 * se(i * 1.257), .05, M(k, .7, .15), sub=2) for i in range(5)]; ball(x, y - .03, z, .04, M('#ffd84a', .6, .2), sub=2)
def frond(x, y, h, t, L, k=9):   # árbol redondo de cuento
    cyl((x, y, -.1), (x + U_(-.3, .3), y, h * .62), h * .062, t, h * .036, 12); [cyl((x, y, h * .4), (x + s * h * .2, y, h * .62), h * .028, t, h * .012, 8) for s in (-1, 1)]
    for i in range(k): a = i * 2.4; r = h * (.10 + .20 * (i / k)); rock(x + co(a) * r, y + se(a) * r * .8, h * (.92 - .30 * (i / k)), h * U_(.16, .21), random.choice(L), amp=.20, sub=4, smooth=True)
def seta(x, y, s, k='#e8503a'): cyl((x, y, 0), (x, y, .32 * s), .08 * s, M('#f6ead2'), .06 * s); ball(x, y, .32 * s, .24 * s, M(k, .5, .1), (1, 1, .62)); [ball(x + .15 * s * co(a), y - .16 * s, .36 * s + .05 * s * se(a), .035 * s, M('#fff6e6'), sub=2) for a in (0, 2, 4)]
def claro():   # el claro del bosque donde se conocen, por la mañana
    world([(.36, '#fff0c8'), (.58, '#a8e0f4'), (1, '#4aa0ea')], '#c8e4ff', .75); fog('#d8f0dc', 12, 46, .72); sun((46, 22, 24), 3.1, '#ffe4a8', 3); cam((0, -9.6, 2.7), (0, 4, 3.5), 27); random.seed(4)
    grid(-20, 20, -12, 44, 90, 90, lambda x, y: .22 * nz(x, y, 1, .35) + .02 * max(0, y - 10), M('#7cc04a', .95, var=.22, sc_=1.4, bump=.2)); t = MAD('#8a5a38'); L = [M('#4fa83e', .9, var=.2), M('#7cc244', .9, var=.2), M('#3a9550', .9, var=.2)]
    for i in range(26): y = U_(9, 34); x = U_(-15, 15); (abs(x) > 2.6 or y > 24) and frond(x, y, U_(7, 11), t, L, 8)
    for s in (-1, 1): frond(s * 5.0, 2.6, 9.5, t, L, 12); frond(s * 6.4, -1.5, 10, t, L, 10)
    hierba(46, '#5fb03c'); random.seed(9); [flor(U_(-4.2, 4.2), U_(-5.5, 3), random.choice(('#ff8ab0', '#ffffff', '#b08aff', '#ffb84a'))) for _ in range(34)]
    [seta(x, y, s) for x, y, s in ((-3.4, .3, 1.3), (-3.0, .0, .8), (3.5, -.8, 1.1))]; [mesh([(x, 13, 13), (x + .9, 13, 13), (x - 2.2, 7, 0), (x - 3.8, 7, 0)], [(0, 1, 2, 3)], M('#fff2b8', 1, .55, 0, fog=0, trans=0)) for x in ()]
    [ball(U_(-4, 4), U_(-3, 8), U_(.8, 6), U_(.02, .045), LUZ_('#fff6b0', 5), sub=1) for _ in range(46)]
def estandarte(x, y, z, w, hh, k, em=1): q = M(k, .85, var=.06); mesh([(-w / 2, 0, 0), (w / 2, 0, 0), (w / 2, 0, -hh), (0, 0, -hh - w * .35), (-w / 2, 0, -hh)], [(0, 1, 2, 3, 4)], q, loc=(x, y, z)); cyl((x - w * .6, y, z), (x + w * .6, y, z), .05, OR()); em and [mesh([(0, 0, 0)] + [((.32 if i % 2 else .14) * w * se(i * .3927), 0, (.32 if i % 2 else .14) * w * co(i * .3927)) for i in range(16)], [(0, i + 1, (i + 1) % 16 + 1) for i in range(16)], OR(), loc=(x, y - .03, z - hh * .5))]
def antorcha(x, y, z, k='#ff9a2a', e=150): cyl((x, y, z), (x, y - .22, z + .6), .06, MAD('#4a2c1a')); cyl((x, y - .22, z + .55), (x, y - .24, z + .72), .11, M('#3a3444', .5, metal=.5), .15); [cyl((x, y - .24, z + .7), (x + d, y - .24, z + .7 + a), r, LUZ_(c_, m), .01, 9) for d, a, r, c_, m in ((0, .62, .15, k, 5), (.03, .42, .09, '#ffe08a', 10))]; point(x, y - .6, z + 1.0, e, k, .25)
def castillo():   # el salón del príncipe Artur
    world([(0, '#2a2440'), (1, '#2a2440')], '#b8a8d0', .55); fog('#8a7a9a', 14, 40, .5); cam((0, -9.6, 2.9), (0, 4, 3.6), 27); random.seed(3); pi = PIE('#a89cae', .12)
    [box(x * 1.5, y * 1.5, -.05, 1.46, 1.46, .1, M('#cfc0b4' if (x + y) % 2 else '#8f7f8c', .35, var=.08), bev=.02) for x in range(-5, 6) for y in range(-7, 10)]; box(0, 2.5, .03, 2.7, 26, .06, M('#a8202f', .95, var=.08)); [box(s * 1.28, 2.5, .05, .12, 26, .06, OR()) for s in (-1, 1)]
    box(0, 13.6, 5.5, 18, .6, 12, pi); [[box(-8 + i * 1.6 + (j % 2) * .8, 13.25, .5 + j * .85, 1.52, .1, .78, PIE(random.choice(('#a89cae', '#9a8ea4', '#b4a8b8')), .1), bev=.04) for i in range(11)] for j in range(13)]
    for s in (-1, 1):
        for y in (0, 4.6, 9.2): cyl((s * 4.5, y, 0), (s * 4.5, y, 10), .48, pi, n=20); cyl((s * 4.5, y, 0), (s * 4.5, y, .5), .72, pi, .6); toro((s * 4.5, y, .55), .56, .09, OR()); cyl((s * 4.5, y, 7.2), (s * 4.5, y, 7.8), .5, pi, .85); y < 9 and (estandarte(s * 5.5, y + 2.3, 8, 1.5, 3.6, '#2f5ac0' if s < 0 else '#a8202f'), antorcha(s * 4.05, y - .15, 3.0))
        box(s * 6.6, 3, 5, .4, 26, 11, pi)
    [box(0, 10.6 - i * .0, .16 + i * .3, 6 - i * 1.2, 4.4 - i * .8, .32, PIE('#c8bccc', .08), bev=.05) for i in range(3)]; r = M('#8a1a2a', .8, var=.06); o = OR()   # trono
    box(0, 11, 2.0, 1.9, 1.3, 1.5, o, bev=.08); box(0, 10.7, 2.8, 1.5, 1.1, .22, r, bev=.08); box(0, 11.6, 4.2, 1.9, .35, 3.4, o, bev=.1); box(0, 11.38, 4.1, 1.4, .1, 2.6, r, bev=.06); [(cyl((s * .85, 11.6, 5.8), (s * .85, 11.6, 6.6), .16, o, .02), box(s * .95, 10.8, 3.3, .25, 1.4, .22, o, bev=.06)) for s in (-1, 1)]; cyl((0, 11.6, 5.8), (0, 11.6, 7.0), .24, o, .02)
    for s in (-1, 1): box(s * 2.9, 13.1, 6.4, 1.5, .1, 4.4, LUZ_('#ffe6a8', 1.9), bev=.02); cyl((s * 2.9, 13.05, 8.6), (s * 2.9, 13.15, 8.6), .75, LUZ_('#ffe6a8', 1.9), n=30); [box(s * 2.9 + k * .37, 13.0, 6.6, .06, .1, 4.8, M('#4a4256')) for k in (-1, 0, 1)]; [box(s * 2.9, 13.0, z, 1.5, .1, .06, M('#4a4256')) for z in (5, 6.2, 7.4, 8.6)]; area((s * 2.9, 12.6, 7), (s * .8, 0, 0), 420, '#ffe0a0', 2)
    box(0, 4, 11.2, 18, 24, .3, MAD('#5a3a34')); [box(0, y, 10.8, 18, .5, .6, MAD('#6a4438'), bev=.05) for y in (0, 4.6, 9.2, 13)]; area((0, -9, 8), (0, 3, 1.5), 520, '#ffd8b8', 5); lampara(0, 3.5, 7.4, 1.15, 380)
def runa(P, x, y, s, m, g=0): line([(x + s * (a * co(g) - b * se(g)), y + s * (a * se(g) + b * co(g)), .30) for a, b in P], .035, m)
RUN = [[(0, -1), (0, 1), (.6, .5), (0, 0)], [(-.5, -1), (0, 1), (.5, -1)], [(-.5, 1), (.5, 0), (-.5, -1)], [(-.5, -1), (-.5, 1), (.5, -1), (.5, 1)], [(0, -1), (0, 1), (-.5, .4), (0, 1), (.5, .4)], [(-.5, 0), (0, 1), (.5, 0), (0, -1), (-.5, 0)]]
def circulo():   # el claro del mago: piedras altas y círculo de runas, de noche
    world([(.36, '#3a4ab8'), (.6, '#2a1f7a'), (1, '#120a3a')], '#7a6ae0', .55); fog('#4a3ab0', 11, 40, .72); sun((44, -22, 10), 1.2, '#b0b0ff'); cam((0, -9.6, 3.3), (0, 4, 3.1), 27); random.seed(6); grid(-20, 20, -12, 40, 80, 80, lambda x, y: .2 * nz(x, y, 1, .35) * min(1, max(0, (math.hypot(x, y - 3) - 3.4) / 3)), M('#3a6a5a', .95, var=.25, sc_=1.5, bump=.25))
    t = MAD('#4a3450'); L = [M('#2a6a72', .9, var=.2), M('#3a4a8a', .9, var=.2)]; [frond(x, y, U_(8, 12), t, L, 8) for x, y in [(U_(-14, 14), U_(12, 30)) for _ in range(20)]]; [frond(s * 5.6, 1.5, 11, t, L, 11) for s in (-1, 1)]
    v = LUZ_('#6affc8', 7); cyl((0, 3, .0), (0, 3, .22), 3.5, PIE('#6a6a8c', .15), 3.4, 60); [line([(r * co(i * .1047), 3 + r * se(i * .1047), .27) for i in range(61)], .045, v) for r in (3.0, 2.2)]; [line([(2.2 * co(a), 3 + 2.2 * se(a), .27), (2.2 * co(a + 2.0944 * 1), 3 + 2.2 * se(a + 2.0944), .27)], .035, v) for a in [i * 1.0472 for i in range(6)]]; [runa(RUN[i % 6], 2.6 * co(i * .5236), 3 + 2.6 * se(i * .5236), .26, v, i * .5236 - 1.57) for i in range(12)]
    for i in range(7):   # menhires con runas
        a = .30 + i * .425; x, y = 4.7 * co(a), 3 + 5.2 * se(a); h_ = U_(2.6, 4.0); box(x, y, h_ / 2 - .1, 1.0, .6, h_, PIE('#7a7a9c', .3), (U_(-4, 4), U_(-5, 5), math.degrees(a) - 90), .14); line([(x + .5 * co(a + math.pi) + p[0] * .3, y - .42, h_ * .58 + p[1] * .42) for p in RUN[i % 6]], .04, v)
    point(0, 3, 1.6, 420, '#6affd0', 1.4); area((0, -9, 7), (0, 3, 1), 300, '#a8a0ff', 5); ball(-3.2, 50, 27, 2.6, M('#fff2d8', .8, 3, .08, .6, fog=0)); estrellas(130); hierba(30, '#3a8a6a', -6.5, -1); [seta(x, y, s, '#5ae0d0') for x, y, s in ((-3.6, -1.2, 1.2), (3.4, -1.8, 1.0), (3.8, -1.3, .7))]; [ball(U_(-4, 4), U_(-2, 8), U_(.5, 6), .04, LUZ_('#b0ffe0', 9), sub=1) for _ in range(50)]
def vela(x, y, z, w, hh, k='#f4ead2', cal=0):
    n = 14; f = lambda u, v: (x + (u - .5) * w * (1 - .12 * v), y - .9 * math.sin(math.pi * u) * math.sin(math.pi * (.15 + v * .8)), z + v * hh); V = [f(i / n, j / n) for j in range(n + 1) for i in range(n + 1)]; mesh(V, [(j * (n + 1) + i, j * (n + 1) + i + 1, (j + 1) * (n + 1) + i + 1, (j + 1) * (n + 1) + i) for j in range(n) for i in range(n)], M(k, .95, var=.08, sc_=1.2), True); w_ = MAD('#6a4026'); cyl((x - w * .55, y, z + hh), (x + w * .55, y, z + hh), .12, w_)
    if cal: b = M('#1c1628', .9); Y = y - 1.25; ball(x, Y, z + hh * .56, .62, M('#fff8ea', .7, .1), (1, .3, .92)); box(x, Y, z + hh * .56 - .60, .62, .2, .34, M('#fff8ea', .7, .1), bev=.06); [ball(x + s * .24, Y - .17, z + hh * .56 - .02, .16, b, (1, .4, 1.1)) for s in (-1, 1)]; [line([(x - s * .95, Y + .1, z + hh * .56 - .95), (x + s * .95, Y + .1, z + hh * .56 + .5)], .09, M('#fff8ea', .7, .1)) for s in (-1, 1)]
def barco_(noche):   # la cubierta del barco de Jess, mirando a popa
    if noche: world([(.34, '#4a6a9a'), (.6, '#26305e'), (1, '#0c1030')], '#6a80c8', .5); fog('#3a4a80', 16, 70, .7); sun((50, -25, 15), 1.1, '#a8c0ff')
    else: world([(.34, '#fff0d0'), (.55, '#8ad4f4'), (1, '#2f8ae8')], '#b8dcff', .7); fog('#c8ecff', 20, 90, .6); sun((44, 24, 20), 2.9, '#ffe8b8')
    cam((0, -9.8, 3.4), (0, 4, 4.0), 27); random.seed(5); wa = M('#2a4a8a' if noche else '#2fa0d8', .12, .02, .12); grid(-70, 70, 14, 130, 90, 60, lambda x, y: -1.6 + .5 * nz(x, y, 1, .35), wa); d1, d2, ca = MAD('#a86c3c'), MAD('#96592f'), MAD('#6a3820'); ro = M('#8a2430', .6, var=.08)
    [box(-4.7 + i * .52, 3, -.06, .49, 26, .12, d1 if i % 2 else d2, bev=.02) for i in range(19)]
    for s in (-1, 1): [box(s * 5.1, 3, z, .22, 26, .22, ca, bev=.04) for z in (.2, 1.55)]; [cyl((s * 5.1, y, 0), (s * 5.1, y, 1.5), .13, ca) for y in [-6 + i * 1.3 for i in range(14)]]; box(s * 5.15, 3, .75, .08, 26, .9, ro)
    box(0, 13, 1.5, 10.4, 5, 3.0, d2, bev=.05); [box(-4.4 + i * .8, 10.45, 1.5, .7, .06, 2.9, d1 if i % 2 else d2, bev=.02) for i in range(12)]; box(0, 10.38, 1.25, 1.7, .1, 2.4, ca, bev=.05); ball(.5, 10.28, 1.2, .1, OR()); [box(s * 2.9, 10.36, 1.7, 1.1, .1, 1.0, LUZ_('#ffcf6a', 2.2 if noche else .8), bev=.03) for s in (-1, 1)]; [(box(s * 2.9, 10.3, 1.7, .07, .08, 1.0, ca), box(s * 2.9, 10.3, 1.7, 1.1, .08, .07, ca)) for s in (-1, 1)]
    [box(0, 10.5, z, 10.6, .2, .18, ca, bev=.04) for z in (3.1, 4.2)]; [cyl((x, 10.5, 3.1), (x, 10.5, 4.2), .09, ca) for x in [-4.8 + i * .8 for i in range(13)]]
    cyl((0, 12, 3.0), (0, 12, 4.3), .16, ca); toro((0, 11.8, 4.7), .85, .09, MAD('#7a4526'), rot=(90, 0, 0)); [line([(0, 11.8, 4.7), (1.15 * co(a), 11.8, 4.7 + 1.15 * se(a))], .05, MAD('#7a4526')) for a in [i * .7854 for i in range(8)]]   # timón
    cyl((0, 7.6, 0), (0, 7.6, 15), .36, ca, .26); [toro((0, 7.6, z), .36, .06, M('#3a2a2a')) for z in (1, 1.3, 4)]; vela(0, 7.3, 6.2, 7.2, 5.0, '#e8dcc8' if not noche else '#8a90b8', 1); [line([(s * 5.0, y, 1.6), (s * .3, 7.6, 11)], .035, MAD('#4a3020')) for s in (-1, 1) for y in (4.6, 6.0, 7.4)]; [line([(s * (5.0 - .47 * j * 1.0), 4.6 + j * .3, 1.6 + j * .94), (s * (5.0 - .47 * j), 7.4 + j * .02, 1.6 + j * .94)], .025, MAD('#4a3020')) for s in (-1, 1) for j in range(1, 8)]
    for s, y in ((-1, 2.4), (1, 4.4)):   # cañones, barriles y cajas
        box(s * 3.7, y, .42, 1.5, .9, .42, ca, bev=.05); cyl((s * 3.0, y, .85), (s * 4.7, y, .95), .30, M('#3a3e50', .4, var=.08, metal=.5), .22, 20); [cyl((s * (3.7 + e * .45), y - .52, .24), (s * (3.7 + e * .45), y + .52, .24), .24, MAD('#5a3420'), n=18) for e in (-1, 1)]
    [(cyl((x, y, 0), (x, y, .55), .36, d1, .44), cyl((x, y, .55), (x, y, 1.1), .44, d1, .36), [toro((x, y, z), .42, .035, M('#4a4a5a', .4, metal=.5)) for z in (.2, .9)]) for x, y in ((3.9, 7.6), (4.3, 8.6), (3.4, 8.8), (-4.2, 6.8))]; box(-3.8, 8.7, .55, 1.3, 1.1, 1.1, MAD('#c08a4e'), (0, 0, 12), .05); [lantern(s * 4.9, 10.2, 4.5, 1.3, 160 if noche else 25) for s in (-1, 1)]; area((0, -10, 8), (0, 3, 1.5), 380 if noche else 260, '#ffc890' if noche else '#fff0d8', 5)
    if noche: lantern(-2.3, 6.9, 2.8, 1.5, 200); line([(-2.3, 6.9, 3.4), (-.2, 7.4, 4.2)], .03, ca); ball(3.4, 90, 48, 4, M('#fff2d8', .8, 2.6, .08, .6, fog=0)); estrellas(90)
    else: [cloud(x, 70, z, s, M('#ffffff', 1, .35, 0, fog=0)) for x, z, s in ((-15, 27, 4.4), (14, 34, 5), (2, 20, 3))]
def barco(): barco_(0)
def barconoche(): barco_(1)
def alma(x, y, z, s, k='#7af0ff', e=2.6): m = LUZ_(k, e); ball(x, y, z, .22 * s, m, (1, .9, 1.1)); cyl((x, y, z - .05 * s), (x + .12 * s, y, z - .62 * s), .20 * s, m, .01, 14); [ball(x + a * .08 * s, y - .2 * s, z + .02, .035 * s, M('#0a2a3a', fog=0), sub=2) for a in (-1, 1)]
def arbolm(x, y, h, m, sd=0):   # árbol seco y retorcido
    random.seed(sd); P = [(x, y, 0)]; [P.append((P[-1][0] + U_(-.25, .25), y, P[-1][2] + h / 6)) for _ in range(6)]; [cyl(P[i], P[i + 1], h * .05 * (1 - i * .13), m, h * .05 * (1 - (i + 1) * .13), 9) for i in range(6)]
    for i in range(2, 7):
        for s in (-1, 1): q = P[i]; a = U_(.3, 1.0); l = h * U_(.16, .30); p1 = (q[0] + s * l * co(a), y + U_(-.3, .3), q[2] + l * se(a)); cyl(q, p1, h * .018, m, h * .010, 7); [cyl(p1, (p1[0] + s * l * .5 * co(b), p1[1], p1[2] + l * .5 * se(b)), h * .009, m, .004, 6) for b in (a - .6, a + .6)]
def inframundo():   # la orilla del río de las almas: aquí manda Caros
    world([(.3, '#8a3ae0'), (.55, '#4a1a8a'), (1, '#180830')], '#8a5ad8', .5); fog('#5a2aa8', 11, 44, .78); cam((0, -9.6, 3.0), (0, 4, 3.6), 27); random.seed(8); ro = M('#4a3a6a', .9, var=.3, sc_=.8, bump=.35); rio = lambda y: 1.6 * se(y * .22) + .4
    grid(-20, 20, -12, 44, 110, 110, lambda x, y: (.25 * nz(x, y, 1, .5) if y < 4 else .25 * nz(x, y, 1, .5) - 1.5 * math.exp(-((x - rio(y)) / 2.1) ** 4)) + .06 * max(0, abs(x) - 5) ** 1.5, ro); mesh([(rio(y) + s * 2.6, y, -.55) for y in [3 + i * .8 for i in range(50)] for s in (-1, 1)], [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(49)], M('#3af0c8', .15, 1.7, .35, 1.2, fog=1)); charco(.4, 3.6, .06, 4.2, 1.2, M('#3af0c8', .15, 1.7, .3, 1.2))
    for s in (-1, 1): [stal(s * U_(3.6, 8), U_(3, 20), -.2, U_(2, 6), U_(.4, 1), ro, True) for _ in range(9)]
    [stal(U_(-8, 8), U_(4, 22), 14.5, U_(2, 6), U_(.4, 1), ro) for _ in range(20)]; me = M('#2a2040', .8, var=.1); [arbolm(x, y, h_, me, sd) for x, y, h_, sd in ((-4.4, 1.6, 6.2, 3), (4.7, .6, 7, 5), (-6, 9, 8, 7))]
    # puerta del inframundo, al fondo
    pi = PIE('#6a5a8a', .2); [cyl((s * 2.6 + .8, 26, -1), (s * 2.6 + .8, 26, 8), .8, pi, .7) for s in (-1, 1)]; [box(.8 + 2.6 * co(a), 26, 8 + 2.6 * se(a), 1.1, 1.4, .95, pi, (0, -math.degrees(a) + 90, 0), .1) for a in [i * .349 for i in range(10)]]; box(.8, 26.3, 4, 4.6, .1, 10, LUZ_('#d89aff', 1.6)); cyl((.8, 26.2, 8), (.8, 26.4, 8), 2.2, LUZ_('#d89aff', 1.6), n=40); ball(.8, 25, 11.2, .75, M('#e8e0c8', .8, .15), (1, .8, .95)); [ball(.8 + s * .28, 24.4, 11.2, .2, M('#1a0a2a')) for s in (-1, 1)]; point(.8, 22, 5, 900, '#d08aff', 2)
    [alma(x, y, z, s) for x, y, z, s in ((-2.6, 7, 3.6, 1.5), (3.4, 9, 5.2, 1.7), (-1.0, 14, 6.4, 2), (2.6, 16, 3.4, 2), (-4.6, 5, 5.6, 1.2), (4.2, 4, 3.0, 1.1))]; point(.4, 5, .8, 340, '#3affd0', 1); area((0, -9, 7), (0, 3, 1.5), 460, '#c8a0ff', 5)
    for x, y in ((-3.5, -.6), (3.3, -1.6)): ball(x, y, .2, .24, M('#e8e0c8', .8, .05), (1, .9, .85)); [ball(x + s * .09, y - .2, .22, .06, M('#1a0a2a'), sub=2) for s in (-1, 1)]
def tumba(x, y, s, g=0, cruz=0):
    q = PIE('#8a92ac', .2); r = lambda a, b, zz: (x + s * (a * co(R(g)) - b * se(R(g))), y + s * (a * se(R(g)) + b * co(R(g))), zz * s)
    if cruz: box(*r(0, 0, .75), .24 * s, .2 * s, 1.6 * s, q, (0, U_(-6, 6), g), .04); box(*r(0, 0, 1.05), .9 * s, .2 * s, .24 * s, q, (0, U_(-6, 6), g), .04)
    else: box(*r(0, 0, .5), .9 * s, .24 * s, 1.0 * s, q, (0, 0, g), .04); cyl(r(0, -.12, 1.0), r(0, .12, 1.0), .45 * s, q, n=30); box(*r(0, -.13, .85), .42 * s, .04, .07 * s, M('#4a5070')); box(*r(0, -.13, .68), .5 * s, .04, .06 * s, M('#4a5070'))
    box(*r(0, 0, .04), 1.2 * s, .6 * s, .14 * s, q, (0, 0, g), .03)
def cementerio():   # donde los tres hacen guardia
    world([(.34, '#3a9aa0'), (.6, '#1f4a7a'), (1, '#0a1640')], '#5aa0c8', .5); fog('#2f7a8a', 11, 44, .76); sun((46, -24, 12), 1.5, '#b8e8ff'); cam((0, -9.6, 2.8), (0, 4, 3.5), 27); random.seed(11); grid(-20, 20, -12, 44, 90, 90, lambda x, y: .25 * nz(x, y, 1, .4) + .05 * max(0, y - 9), M('#3a6a5a', .95, var=.25, sc_=1.5, bump=.25)); mesh([(se(y * .3) * .7 + s * (1.2 - y * .012), y, .30 + .05 * max(0, y - 9)) for y in [-11 + i for i in range(34)] for s in (-1, 1)], [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(33)], M('#8a8494', .95, var=.25, sc_=3, bump=.2))
    [tumba(x, y, s, g, k) for x, y, s, g, k in ((-2.8, 1.5, 1.25, 8, 0), (3.0, 2.6, 1.3, -10, 1), (-3.6, 5, 1.2, 4, 1), (2.7, 6.2, 1.2, -5, 0), (4.4, 5.2, 1.3, -14, 0), (-2.4, 8.4, 1.2, 6, 0), (-4.6, 9.4, 1.4, 10, 0), (3.4, 10, 1.3, -6, 1), (-4.2, .2, 1.1, 16, 0), (4.3, -.3, 1.1, -18, 0))]
    pi = PIE('#6a7494', .2); hi = M('#1c2238', .5, metal=.5); [(box(s * 2.2, 14, 2.4, 1.0, 1.0, 5, pi, bev=.08), box(s * 2.2, 14, 5.0, 1.3, 1.3, .3, pi, bev=.06), ball(s * 2.2, 14, 5.6, .42, LUZ_('#6affd8', 3)), point(s * 2.2, 13, 5.4, 220, '#6affd8')) for s in (-1, 1)]; line([(2.0 * co(i * .1571), 14, 5.2 + 1.7 * se(i * .1571)) for i in range(21)], .1, hi); [cyl((s * (2.9 + i * .5), 14, .2), (s * (2.9 + i * .5), 14, 3.4), .05, hi) for s in (-1, 1) for i in range(18)]; [box(s * 7.2, 14, z, 9, .1, .1, hi) for s in (-1, 1) for z in (.9, 3.0)]
    me = M('#2a2a44', .85, var=.1); [arbolm(x, y, a, me, k) for x, y, a, k in ((-4.9, 3.4, 7.4, 2), (5.1, 7, 8.5, 9), (-7.5, 16, 9, 4))]; pi2 = PIE('#5a6488', .2); box(0, 30, 5, 7, 5, 9, pi2); mesh([(-4, -3, 0), (4, -3, 0), (4, 3, 0), (-4, 3, 0), (0, -3, 4.5), (0, 3, 4.5)], [(0, 1, 4), (3, 5, 2), (0, 4, 5, 3), (1, 2, 5, 4)], M('#33406a', .8), loc=(0, 30, 9.4)); [box(x, 27.4, 6, 1.0, .1, 2.2, LUZ_('#ffd88a', 2)) for x in (-2, 0, 2)]
    ball(3.0, 60, 33, 4.2, M('#fdf6da', .8, 2.6, .08, .5, fog=0)); estrellas(120); [ball(U_(-4.4, 4.4), U_(-2, 10), U_(.4, 4), .045, LUZ_('#8affe0', 8), sub=1) for _ in range(40)]; hierba(34, '#3f8a72'); area((0, -9, 7), (0, 3, 1), 380, '#b0f0ff', 5); [cloud(x, U_(3, 9), .1, .9, M('#6ab8c0', 1, .12, 0, fog=0, trans=.6)) for x in ()]
def galopa():   # telón del minijuego de galope: montañas y cielo de tarde (el suelo y los árboles los pone el juego)
    world([(.30, '#ffd8a0'), (.52, '#ffb088'), (1, '#5a8ae0')], '#ffd8c8', .7); fog('#ffd0a8', 20, 95, .72); sun((62, 0, 30), 2.4, '#ffd098'); cam((0, -10, 4.2), (0, 20, 6.4), 27); random.seed(2); grid(-60, 60, -12, 120, 90, 90, lambda x, y: 2.2 * nz(x, y, 1, .06) + .03 * y, M('#8ac050', .95, var=.2, sc_=.4)); from nieves_fondos import monte; [monte(x, 90, -2, w, a, k, i * 2.1) for i, (x, w, a, k) in enumerate(((-26, 22, 26, '#8a90c8'), (-6, 18, 20, '#9a9ad0'), (14, 22, 30, '#8088c4'), (32, 20, 22, '#9a9ad0')))]
    L = [M('#5aa848', .9, var=.2), M('#7cb848', .9, var=.2)]; t = MAD('#7a5236'); [frond(U_(-26, 26), U_(26, 60), U_(5, 8), t, L, 6) for _ in range(26)]; pi = PIE('#c8b8b4', .1); X = 7; [cyl((X + a, 66, 0), (X + a, 66, h_), 1.5, pi) for a, h_ in ((-4, 13), (4, 13), (0, 18))]; [cyl((X + a, 66, h_), (X + a, 66, h_ + 4), 1.9, M('#c8404a', .8), .05) for a, h_ in ((-4, 13), (4, 13), (0, 18))]; box(X, 67, 5, 8, 2, 10, pi); [cloud(x, 100, z, s, M('#fff2e4', 1, .3, 0, fog=0)) for x, z, s in ((-20, 44, 5), (16, 52, 6))]
ESC = {k: globals()[k] for k in 'claro castillo circulo barco barconoche inframundo cementerio galopa'.split()}
if __name__ == '__main__':
    import nieves_fondos as nf
    nf.ESC.clear(); nf.ESC.update(ESC); exec(open(nf.__file__).read().split("if __name__ == '__main__':")[1].replace('\n    ', '\n').strip(), {**nf.__dict__, 'ESC': ESC})
