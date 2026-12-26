# Fondos de la historia «Los Celestiales», hechos enteros en Blender: ciudad de nubes con columnas de mármol, oro e islas flotantes (como el fondo de ficha del trío).
#   python3.11 celestial_fondos.py escena carpeta_salida [escala%] [muestras]      escena: una de ESC (o «lista»)
import bpy, sys, os, math, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import casino_fondos as c
from casino_fondos import *
from descanso_fondos import frond, seta, flor, hierba
from fogon_fondos import MAD
from nieves_fondos import estrellas
U_ = random.uniform; co, se = math.cos, math.sin
NUB = lambda k='#f4ecff', e=.12: M(k, .95, e, .04, 1.2)
MAR = lambda k='#fff0e0', e=.04: M(k, .5, e, .07, 1.1)
VIO = lambda k='#9a86d8': M(k, .85, .02, .2, 1.0, bump=.3)
BOM = lambda k='#fff0a0', e=6: M(k, .5, e, 0, fog=0)
def nubes(L, k='#e6dcfa', e=.0):
    m = NUB(k, e)
    for x, y, z, s in L:
        for i in range(9): a = i * 2.4; r = s * (.22 + .09 * i); ball(x + r * co(a), y + r * .5 * se(a), z + U_(-.05, .22) * s - r * .10, s * U_(.42, .62) * (1.1 - i * .05), m, (1.15, 1, .82), 3)
def mar(k='#e2d8fa', y0=8, y1=46, n=60, z=-1.2, e=.0): random.seed(21); nubes([(U_(-1, 1) * (6 + y * .42), y, z + U_(-.3, .5) + (y - y0) * .02, U_(1.8, 3.2) * (1 + y * .015)) for y in [y0 + (y1 - y0) * i / n for i in range(n)]], k, e)
def estrella(x, y, z, r, m, g=.22): P = [((r if i % 2 == 0 else r * .46) * se(i * .6283), (r if i % 2 == 0 else r * .46) * co(i * .6283)) for i in range(10)]; mesh([(0, -g, 0)] + [(a, 0, b) for a, b in P] + [(0, g, 0)], [(0, i + 1, (i + 1) % 10 + 1) for i in range(10)] + [(11, (i + 1) % 10 + 1, i + 1) for i in range(10)], m, loc=(x, y, z))
def columna(x, y, H_, r=.42, z=0, k='#fff0e0', luz=0):
    m = MAR(k); box(x, y, z + .16, r * 3.0, r * 3.0, .32, m, bev=.05); toro((x, y, z + .42), r * 1.12, r * .22, OR()); cyl((x, y, z + .3), (x, y, z + H_ - .5), r, m, r * .86, 26)
    [cyl((x + r * .93 * co(a), y + r * .93 * se(a), z + .6), (x + r * .80 * co(a), y + r * .80 * se(a), z + H_ - .6), r * .10, MAR('#ecd8d0'), n=8) for a in [i * .5236 for i in range(12)]]; toro((x, y, z + H_ - .55), r * .98, r * .2, OR()); box(x, y, z + H_ - .22, r * 3.0, r * 3.0, .44, m, bev=.06); box(x, y, z + H_ + .05, r * 3.3, r * 3.3, .12, OR(), bev=.04)
    if luz: ball(x, y, z + H_ + .5, r * .9, BOM('#fff2b0', 6)); toro((x, y, z + H_ + .18), r * .7, r * .16, OR()); point(x, y - .8, z + H_ + .4, 90, '#ffe0a0', .3)
def isla(x, y, z, s, arb=1, cas=0, cae=0):   # isla flotante: hierba arriba y roca violeta en punta
    V = []; n = 18
    for j, (q, zz) in enumerate(((.98, 0), (.92, -.3), (.62, -.85), (.32, -1.45), (.05, -1.9))): V += [(q * s * co(i * math.tau / n) * (1 + .16 * nz(co(i * math.tau / n) * 2 + x, se(i * math.tau / n) * 2, j)), q * s * se(i * math.tau / n) * (1 + .16 * nz(i, x, j)), zz * s) for i in range(n)]
    mesh(V, [(j * n + i, (j + 1) * n + i, (j + 1) * n + (i + 1) % n, j * n + (i + 1) % n) for j in range(4) for i in range(n)], VIO(), loc=(x, y, z)); g = M('#7ccf4a', .9, .03, .16); o = ball(x, y, z + .02 * s, s, g, (1.02, 1.0, .20)); [ball(x + s * .95 * co(a), y + s * .95 * se(a), z - .05 * s, s * .16, g, (1, 1, 1.0), 2) for a in [i * .45 for i in range(14)]]
    if arb: [frond(x + a * s, y + b * s, s * 1.5, MAD('#8a5a48'), [M('#5fb84a', .9, .03, .2), M('#8ad05a', .9, .03, .2)], 7) if 0 else (cyl((x + a * s, y + b * s, z), (x + a * s, y + b * s, z + .7 * s), .07 * s, MAD('#8a5a48')), [ball(x + a * s + .2 * s * co(q), y + b * s, z + (.85 + .16 * se(q * 2)) * s, .28 * s, M('#6cc04e', .9, .04, .2)) for q in (0, 1.6, 3.2, 4.8)]) for a, b in ((-.4, .2), (.45, .1))[:arb]]
    if cas: m = MAR(); cyl((x, y, z), (x, y, z + 1.3 * s), .34 * s, m, .30 * s, 24); cyl((x, y, z + 1.28 * s), (x, y, z + 1.38 * s), .40 * s, OR(), n=24); ball(x, y, z + 1.40 * s, .33 * s, OR(), (1, 1, 1.1)); cyl((x, y, z + 1.7 * s), (x, y, z + 2.1 * s), .03 * s, OR(), .005); [box(x + a * s, y - .31 * s, z + .75 * s, .12 * s, .06 * s, .26 * s, BOM('#ffe08a', 2.4), bev=.03) for a in (-.0,)]
    if cae: m = M('#c8f0ff', .2, .7, .2, 3); mesh([(x + s * .3, y - s * .92, z + .06 * s), (x + s * .62, y - s * .80, z + .06 * s), (x + s * .60, y - s * .95, z - 3.6 * s), (x + s * .34, y - s * 1.05, z - 3.6 * s)], [(0, 1, 2, 3)], m)
def torre(x, y, H_, r, z=0, k='#fff0e0', cup='#ffc23a', luz=1):
    m = MAR(k); cyl((x, y, z), (x, y, z + H_), r, m, r * .9, 30); [cyl((x, y, z + H_ * q), (x, y, z + H_ * q + .16), r * 1.08, OR(), n=30) for q in (.02, .5, .97)]; ball(x, y, z + H_ + .1, r * .98, M(cup, .3, .06, .05, metal=.5), (1, 1, 1.15)); cyl((x, y, z + H_ + r * 1.1), (x, y, z + H_ + r * 2.3), .07 * r, OR(), .01); ball(x, y, z + H_ + r * 1.5, .13 * r, OR())
    [(box(x + r * .93 * se(a), y - r * .93 * co(a), z + H_ * q, r * .34, .14, r * .75, BOM('#ffdf8a', 2.6) if luz else M('#8ab8f0', .3), (0, 0, math.degrees(a)), .1), box(x + r * .96 * se(a), y - r * .96 * co(a), z + H_ * q - r * .45, r * .5, .22, .1, OR(), (0, 0, math.degrees(a)), .03)) for a in (-.6, .6, 0) for q in (.28, .72)]
def suelo_c(k=('#c8b8f0', '#b4a2e6'), y1=9.5, w=5.4):   # losas lilas con borde de oro que acaban en las nubes
    a, b = M(k[0], .6, .02, .10, .8, bump=.06), M(k[1], .6, .02, .10, .8, bump=.06); random.seed(3)
    box(0, (y1 - 10) / 2, -.35, w * 2, y1 + 10, .3, VIO('#7a68b8'), bev=0)
    for j in range(16):
        y = -10 + j * 1.25; m = int(w * 2 / 1.7) + 1; [box(-w + (i + .5) * 1.7 + (j % 2) * .5 - .2, y, -.1 + U_(-.012, .012), 1.64, 1.19, .2, a if random.random() < .5 else b, bev=.05) for i in range(m)] if y < y1 else None
    [box(s * (w + .1), (y1 - 10) / 2, .10, .42, y1 + 10, .44, MAR(), bev=.06) for s in (-1, 1)]; [box(s * (w + .1), (y1 - 10) / 2, .34, .5, y1 + 10, .08, OR(), bev=.03) for s in (-1, 1)]
def porton(y=11, abierto=0, luz='#8adcff', z=0, e=1.6):   # la puerta principal: arco de mármol, estrella de oro y dos hojas
    m = MAR('#ffe8d4'); w = 2.35; H_ = 5.0
    for s in (-1, 1): box(s * 3.3, y, z + 2.9, 1.7, 1.6, 5.8, m, bev=.12); [box(s * 3.3, y, z + q, 2.0, 1.9, .28, OR(), bev=.06) for q in (.2, 5.85)]; box(s * 3.3, y - .85, z + 3.2, .8, .12, 2.6, MAR('#e8c8c0'), bev=.05); estrella(s * 3.3, y - .95, z + 3.4, .42, OR(), .12); box(s * 5.4, y + .3, z + 2.1, 2.8, 1.2, 4.2, MAR('#f4dccc'), bev=.1); box(s * 5.4, y + .3, z + 4.3, 3.0, 1.4, .24, OR(), bev=.05); torre(s * 7.0, y + .6, 6.4, 1.0, z)
    [box(w * 1.16 * co(a), y, z + H_ - 1.2 + w * 1.16 * se(a), 1.0, 1.7, .95, m if i % 2 else MAR('#ffd8c0'), (0, -math.degrees(a) + 90, 0), .08) for i, a in enumerate([i * math.pi / 11 for i in range(12)])]; toro((0, y - .9, z + H_ - 1.2), w * .98, .10, OR(), (90, 0, 0), n=56)
    box(0, y, z + 7.0, 5.6, 1.5, .5, m, bev=.1); box(0, y, z + 7.32, 6.0, 1.7, .2, OR(), bev=.05); mesh([(-2.7, y - .7, z + 7.4), (2.7, y - .7, z + 7.4), (0, y - .7, z + 9.0), (-2.7, y + .7, z + 7.4), (2.7, y + .7, z + 7.4), (0, y + .7, z + 9.0)], [(0, 1, 2), (3, 5, 4), (0, 2, 5, 3), (1, 4, 5, 2)], m); estrella(0, y - 1.0, z + 7.75, 1.05, M('#ffd23a', .3, .5, .04, metal=.3), .35)
    disc = lambda yy, mm, r=w * .97: mesh([(0, yy, z + 2)] + [(r, yy, z)] + [(r * co(a), yy, z + H_ - 1.2 + r * se(a)) for a in [i * math.pi / 30 for i in range(31)]] + [(-r, yy, z)], [(0, i, i + 1) for i in range(1, 33)], mm)
    if abierto: disc(y + .5, BOM(luz, e)); point(0, y - 1.5, z + 2.5, 500, luz, 1)
    else:
        disc(y - .15, M('#f6d060', .35, .10, .06, metal=.35)); box(0, y - .3, z + 3.0, .16, .2, 6.0, M('#c8862a', .5), bev=.02)
        for s in (-1, 1): [box(s * 1.12, y - .3, z + q, 1.7, .12, 1.5, MAR('#fff6e8', .08), bev=.08) for q in (1.0, 2.9)]; [box(s * 1.12, y - .38, z + q, 1.15, .10, 1.0, OR(), bev=.06) for q in (1.0, 2.9)]; [estrella(s * 1.12, y - .5, z + q, .34, MAR('#fffaf0', .25), .08) for q in (1.0, 2.9)]; toro((s * .42, y - .62, z + 2.0), .28, .06, OR(), (90, 0, 0))
    [box(0, y - 1.3 - i * .55, z + .30 - i * .11, 5.0 + i * .7, .6, .22, MAR('#fff0e0'), bev=.04) for i in range(3)]
def dia(k=.56): world([(.28, '#fff0fa'), (.46, '#b8dcff'), (.75, '#4a98f4'), (1, '#1f5ad8')], '#d8d8ff', k); fog('#e0dcff', 16, 80, .62); sun((46, 12, 32), 2.2, '#ffe2b0', 3)
def cam1(z=2.8, tz=3.9, l=27): cam((0, -9.8, z), (0, 4, tz), l)
def lejos(luz=1):   # islas y torres del fondo
    isla(-7.6, 26, 9.4, 2.3, 1, 1, 1); isla(8.4, 30, 12.4, 2.6, 1, 1, 1); isla(-3.6, 42, 15.4, 2.4, 1, 1); isla(4.2, 24, 6.0, 1.3, 1, 0, 1)
# ---------- escenas ----------
def ciudad():   # la plaza de la ciudad celestial
    dia(); cam1(); suelo_c(y1=10); mar(); lejos(); random.seed(4); [columna(s * 4.9, y, 6.4, .42, luz=1) for s in (-1, 1) for y in (1.2, 7.0)]
    [torre(x, y, H_, r) for x, y, H_, r in ((-5.4, 16, 6.0, 1.5), (5.6, 17, 7.4, 1.6), (0, 24, 10.5, 2.3), (-2.8, 21, 7.6, 1.2), (3.0, 21, 6.6, 1.2))]; m = MAR(); toro((0, 6.2, .3), 1.9, .28, m, n=48); cyl((0, 6.2, 0), (0, 6.2, .22), 1.85, M('#7ad8ff', .1, .5, .1), n=48); cyl((0, 6.2, 0), (0, 6.2, 1.5), .28, m, .2); cyl((0, 6.2, 1.5), (0, 6.2, 1.62), .3, OR(), .95, 32); estrella(0, 6.2, 2.5, .72, M('#ffd23a', .3, .8, 0, metal=.2))
    [line([(.8 * co(a) * t, 6.2 + .8 * se(a) * t, 1.65 + .5 * t - 1.7 * t * t) for t in [i / 8 * 1.5 for i in range(9)]], .035, M('#c8f4ff', .2, 1.2, 0)) for a in [i * .7854 for i in range(8)]]; nubes([(-5.6, -2.6, -.2, 1.1), (5.8, -3.0, -.2, 1.2), (-6.6, 4, .2, 1.4), (6.8, 5, .1, 1.5)]); area((0, -9, 8), (0, 5, 2), 200, '#ffe8f4', 5)
def puertacel():   # delante de la puerta principal
    dia(); cam1(2.8, 4.2); suelo_c(y1=11); mar(); lejos(); porton(11.5); [columna(s * 4.5, y, 4.4, .36, luz=1) for s in (-1, 1) for y in (-.2, 5.4)]; nubes([(-5.6, -3.4, -.2, 1.2), (5.8, -2.6, -.2, 1.2), (-6.8, 8, .6, 1.8), (7, 8.6, .4, 1.9)]); area((0, -9, 8), (0, 8, 2), 230, '#ffe8f4', 5)
def puertaroja():   # la misma puerta, atacada por los del inframundo
    world([(.28, '#ffb05a'), (.5, '#e0483a'), (.78, '#7a1a4a'), (1, '#2a0a34')], '#ffb0a0', .5); fog('#d85a4a', 14, 60, .62); sun((50, -16, -28), 2.0, '#ffb078', 4); cam1(2.8, 4.2); suelo_c(('#b88aa8', '#a47898'), 11); mar('#e8a0a0', e=.05); porton(11.5); [columna(s * 4.5, y, H_, .36) for s, y, H_ in ((-1, 5.4, 4.4), (1, 5.4, 2.6), (-1, -.2, 2.0), (1, -.2, 4.4))]; random.seed(6)
    [cyl((-4.2 + i * .1, 1.2 + i * .5, .35), (-3.4 + i * .1, 1.6 + i * .5, .35), .34, MAR('#e8c8b8')) for i in (0,)]; [rock(U_(-4.4, 4.4), U_(-1, 9), .12, U_(.14, .34), MAR('#d8b0a8'), sub=2) for _ in range(16)]
    for x, y, s in ((-3.6, 7.6, 1.0), (3.3, 2.4, .8), (4.0, 8.6, 1.2)): fire(x, y, .02, s, 260, False)
    for x, y, z, r in ((-4.2, 22, 14, .8), (3.6, 26, 17, 1.0), (6.4, 20, 10, .6)): ball(x, y, z, r, BOM('#ff8a2a', 6)); [ball(x + (k + 1) * .55 * r, y + .5, z + (k + 1) * .85 * r, r * (.85 - k * .13), BOM(('#ff6a1a', '#e0402a', '#a02a3a', '#6a1a3a')[k], 3 - k * .7)) for k in range(4)]
    mesh([(U_(-.6, .6) + 0, 44, 0)] + [(4.5 * co(a), 44, 5 + 5 * se(a)) for a in [i * .3927 for i in range(16)]], [(0, i + 1, (i + 1) % 16 + 1) for i in range(16)], BOM('#ff5a2a', .2)) if 0 else None; area((0, -9, 7), (0, 8, 2), 420, '#ffb090', 5)
def templocel():   # el templo donde nacen los celestiales: una cuna de nube bajo la luz de una estrella
    world([(0, '#7a8ae8'), (1, '#4a5ad0')], '#c8c8ff', .55); fog('#b0b0f8', 16, 44, .4); cam1(2.8, 3.8); suelo_c(('#f0e4ff', '#d8c8f4'), 12, 6.2); box(0, 12, 5, 13, .4, 11, MAR('#e8d8f8')); [box(s * 6.4, 1, 5, .4, 24, 11, MAR('#e0d0f4')) for s in (-1, 1)]; [columna(s * 4.9, y, 8.6, .46) for s in (-1, 1) for y in (.6, 5.6, 10.6)]
    [cyl((0, 11.7, 6.0), (0, 11.6 - i * .05, 6.0), 2.5 - i * .42, k, n=56) for i, k in enumerate((OR(), BOM('#8ad0ff', 1.0), BOM('#b8e8ff', 1.3), BOM('#fff6d0', 2.0)))]; estrella(0, 11.2, 6.0, 1.1, BOM('#ffe070', 3), .3); [box(1.9 * co(a), 11.5, 6 + 1.9 * se(a), 1.3, .16, .12, OR(), (0, -math.degrees(a), 0), .03) for a in [i * .7854 + .39 for i in range(8)]]
    [cortina(s * 3.4, 11.4, 1.1, 8.4, '#6a7ae8', 4) for s in (-1, 1)]; [toro((0, 4.6, .12 + i * .22), 2.5 - i * .45, .16, OR(), n=52) for i in range(2)]; cyl((0, 4.6, 0), (0, 4.6, .3), 2.2, MAR(), n=48); random.seed(2); m = NUB('#ffffff', .25); [ball(1.25 * co(a), 4.6 + .8 * se(a), .75 + .1 * se(a * 3), .55, m) for a in [i * .52 for i in range(12)]]; ball(0, 4.6, .7, 1.0, M('#ffd8ec', .9, .15, .05), (1.1, .8, .45))
    cyl((0, 4.6, 26), (0, 4.6, .9), .2, __import__('circo_fondos').cono('#fff6c8', .07), 1.7, 40); [ball(U_(-2, 2), 4.6 + U_(-1, 1), U_(1.4, 8), U_(.03, .07), BOM('#fff2a0', 7), sub=1) for _ in range(40)]; point(0, 3.6, 3.2, 420, '#fff0c0', .8); area((0, -9, 8), (0, 5, 2), 520, '#e0d8ff', 5); [area((s * 4, 0, 9), (0, 6, 1), 260, '#ffe8c0', 3) for s in (-1, 1)]
def ciudadnoche():   # de noche, con faroles y antorchas buscando
    world([(.3, '#7a5ad8'), (.55, '#3a2a9a'), (1, '#0e0c3a')], '#8a80e8', .5); fog('#5a48b8', 14, 70, .6); sun((50, 18, -24), 1.0, '#b0b8ff', 4); cam1(); suelo_c(('#7a6ac0', '#6a5ab0'), 10); mar('#a898e8', e=.05); lejos(); estrellas(130); random.seed(4); [columna(s * 4.9, y, 6.4, .42, luz=1, k='#d8d0f4') for s in (-1, 1) for y in (1.2, 7.0)]
    [torre(x, y, H_, r, k='#c8c0f0') for x, y, H_, r in ((-5.4, 16, 6.0, 1.5), (5.6, 17, 7.4, 1.6), (0, 24, 10.5, 2.3), (-2.8, 21, 7.6, 1.2), (3.0, 21, 6.6, 1.2))]; ball(6.5, 60, 38, 3.4, BOM('#fff4d0', 1.5)); nubes([(-5.6, -2.6, -.2, 1.1), (5.8, -3.0, -.2, 1.2), (-6.6, 4, .2, 1.4), (6.8, 5, .1, 1.5)], '#a898e8', .05)
    [(cyl((x, y, 0), (x, y, 1.9), .05, MAD('#6a4a3a')), ball(x, y, 2.05, .2, BOM('#ffb04a', 8), (1, 1, 1.5), 2), point(x, y - .4, 2.2, 160, '#ffa04a', .2)) for x, y in ((-2.6, 8.2), (2.4, 9.0), (-1.2, 10.4), (3.6, 4.4))]; area((0, -9, 8), (0, 5, 2), 330, '#b0a8ff', 5)
def nidodr():   # el nido de la dragona, en lo alto de una isla
    world([(.3, '#ffe0b8'), (.5, '#ffb0b8'), (.78, '#8a8af0'), (1, '#3a4ac8')], '#ffd0d8', .7); fog('#ffd0d8', 16, 80, .6); sun((52, 20, 40), 2.6, '#ffd090', 3); cam1(2.9, 3.7); random.seed(9); r = VIO('#a48ad0'); grid(-14, 14, -12, 13, 90, 80, lambda x, y: .22 * nz(x, y, 1, .6) + max(0, abs(x) - 3.9) * .5 - max(0, y - 9.5) * 1.6, r); mar('#ffe4ec', 14); lejos()
    [rock(s * U_(4.6, 6.6), y, 1.0, U_(1.2, 2.2), r, amp=.5) for s in (-1, 1) for y in (-2, 2.5, 7)]; [stal(s * U_(4.6, 5.6), y, 1.2, U_(2.4, 4.4), .7, VIO('#b8a0e0'), True) for s in (-1, 1) for y in (1, 5.5, 9)]; w = [MAD('#a8703a'), MAD('#c88a4a'), MAD('#8a5630')]
    for i in range(110): a = U_(0, 6.28); q = 1.9 + U_(-.25, .25); z = U_(.1, .85); d = a + 1.57 + U_(-.35, .35); X, Y = q * co(a), 5.2 + q * .75 * se(a); cyl((X - .6 * co(d), Y - .5 * se(d), z + U_(-.1, .1)), (X + .6 * co(d), Y + .5 * se(d), z + U_(-.1, .15)), U_(.05, .09), random.choice(w), n=7)
    m = NUB('#d8ccf8', .1); [ball(1.4 * co(a), 5.2 + 1.0 * se(a), .55, .55, m) for a in [i * .6 for i in range(11)]]; [huevo_(x, y, .95, .52, g) for x, y, g in ((-.75, 5.0, -10), (.0, 4.5, 4), (.8, 5.1, 12), (.05, 5.7, 0))]; nubes([(-5.6, -4.0, .0, 1.0), (5.8, -4.2, .0, 1.1)], '#ffe8f0'); area((0, -9, 8), (0, 5, 2), 430, '#ffe0d0', 5)
def huevo_(x, y, z, s, g=0): o = ball(0, 0, 0, s, M('#ffb52e', .45, .08, .05), (.80, .80, 1.05), 4); o.location = (x, y, z); o.rotation_euler = (0, R(g), 0); [ball(x + s * .74 * se(a) * co(b), y - s * .74 * co(a) * co(b), z + s * .98 * se(b), s * q, M('#fff0d8', .6, .1), (1, .5, 1), 2) for a, b, q in ((-.5, .3, .20), (.5, -.1, .24), (-.2, -.5, .16), (.25, .62, .13))]
def bosquecel():   # el bosque bajo las nubes donde se esconde Serafo
    world([(.34, '#ffd8a8'), (.55, '#b88ae0'), (1, '#4a48b8')], '#d8c0ff', .62); fog('#b890d8', 12, 48, .68); sun((50, 24, 30), 2.2, '#ffd0a0', 3); cam((0, -9.6, 2.7), (0, 4, 3.6), 27); random.seed(12); grid(-20, 20, -12, 44, 90, 90, lambda x, y: .22 * nz(x, y, 1, .35) + .02 * max(0, y - 10), M('#5aa868', .95, var=.22, sc_=1.4, bump=.2)); t = MAD('#7a4a5a'); L = [M('#4a9a6a', .9, var=.2), M('#6ab86a', .9, var=.2), M('#3a8078', .9, var=.2)]
    for i in range(24): y = U_(9, 34); x = U_(-15, 15); (abs(x) > 2.8 or y > 24) and frond(x, y, U_(7, 11), t, L, 8)
    for s in (-1, 1): frond(s * 5.0, 2.6, 9.5, t, L, 12); frond(s * 6.4, -1.5, 10, t, L, 10)
    hierba(46, '#4a9a5a'); [flor(U_(-4.2, 4.2), U_(-5.5, 3), random.choice(('#ffb0e0', '#ffffff', '#b0a0ff', '#ffe07a'))) for _ in range(34)]; [seta(x, y, s, '#a86ae8') for x, y, s in ((-3.4, .3, 1.5), (-3.0, .0, .9), (3.5, -.8, 1.2))]; nubes([(-4.6, 9, .3, 1.2), (4.8, 10, .3, 1.4), (0, 24, 12.5, 3.4), (-9, 26, 13, 3.4), (9, 26, 13.4, 3.4)], '#f0dcff', .15); [ball(U_(-4, 4), U_(-3, 8), U_(.8, 6), U_(.025, .055), BOM('#fff2a0', 7), sub=1) for _ in range(60)]; area((0, -9, 7), (0, 5, 2), 330, '#ffd8f0', 5)
def cieloc(): dia(); cam1(3.4, 5.2, 25); mar('#e2d8fa', -4, 46, 95, -.9); lejos(); isla(-5.2, 14, 7.4, 1.1, 1, 0, 1)   # telón de los minijuegos de día
def cielonoche(): world([(.25, '#8a62e0'), (.5, '#3a2a9a'), (1, '#0e0c3a')], '#8a80e8', .55); fog('#6a55c8', 14, 80, .6); sun((50, 18, -24), 1.1, '#b0b8ff', 4); cam1(3.4, 5.2, 25); mar('#a090e8', -4, 46, 95, -.9, .05); estrellas(170); ball(6.0, 60, 42, 3.6, BOM('#fff4d0', 1.5)); isla(-7.6, 30, 7.4, 2.0, 1, 1)   # telón de la huida
def nidojuego(): world([(.25, '#ffe0b8'), (.5, '#ffb0b8'), (.78, '#8a8af0'), (1, '#3a4ac8')], '#ffd0d8', .6); fog('#ffd0d8', 16, 80, .6); sun((52, 20, 40), 2.3, '#ffd090', 3); cam1(3.4, 5.2, 25); mar('#f0d0e0', -4, 46, 95, -.9); lejos()   # telón del nido
ESC = {k: globals()[k] for k in 'ciudad puertacel puertaroja templocel ciudadnoche nidodr bosquecel cieloc cielonoche nidojuego'.split()}
if __name__ == '__main__':
    import nieves_fondos as nf
    nf.ESC.clear(); nf.ESC.update(ESC); exec(open(nf.__file__).read().split("if __name__ == '__main__':")[1].replace('\n    ', '\n').strip(), {**nf.__dict__, 'ESC': ESC})
