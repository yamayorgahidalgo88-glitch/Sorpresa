# Fondos de la historia «Guardianes de Piedra», hechos enteros en Blender con las piezas de las otras historias.
#   python3.11 guardianes_fondos.py escena carpeta_salida [escala%] [muestras]      escena: una de ESC (o «lista»)
import bpy, sys, os, math, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import casino_fondos as c
from casino_fondos import *
from descanso_fondos import antorcha, estandarte, hierba, flor, PIE, MAD, LUZ_
from nieves_fondos import estrellas
U_ = random.uniform; co, se = math.cos, math.sin
def escudo(x, y, z, r, k='#3a5fa8', b=None):   # escudo redondo de piedra y color
    cyl((x, y, z), (x, y - .10, z), r, M('#9aa0b0', .8, var=.1), n=30); cyl((x, y - .10, z), (x, y - .14, z), r * .82, M(k, .6, .05), n=30); toro((x, y - .12, z), r * .92, r * .07, OR(), (90, 0, 0)); ball(x, y - .16, z, r * .24, b or OR(), (1, .5, 1), 3)
def espada(x, y, z, s, m=None): m = m or M('#ffc84a', .3, .1, .06, metal=.4); box(x, y, z + .95 * s, .20 * s, .06 * s, 1.7 * s, m, bev=.02); box(x, y, z + 1.82 * s, .62 * s, .12 * s, .12 * s, m, bev=.03); cyl((x, y, z + 1.85 * s), (x, y, z + 2.2 * s), .06 * s, MAD('#5a3420')); ball(x, y, z + 2.26 * s, .1 * s, m)
def sillares(x, y, w, hh, d, a, b, sd=0, m=.62):   # muro de bloques de piedra
    random.seed(sd); box(x, y, hh / 2, w - .06, d - .06, hh, M('#5a5468', .95), bev=0); n = max(1, round(hh / m)); e = hh / n
    for j in range(n):
        k = max(1, round(w / (m * 1.7))); g = w / k; o = (j % 2) * g / 2
        for i in range(k + (1 if o else 0)):
            x0, x1 = max(-w / 2, -w / 2 + i * g - o), min(w / 2, -w / 2 + (i + 1) * g - o)
            if x1 - x0 > .08: box(x + (x0 + x1) / 2, y, (j + .5) * e, x1 - x0 - .05, d + U_(-.05, .08), e - .05, a if random.random() < .55 else b, bev=.07)
def suelo_piedra(k, y1=12, w=7.5, sd=2):
    a, b = (M(q, .85, .02, .16, 1.4, bump=.14) for q in k); random.seed(sd); box(0, (y1 - 10) / 2, -.35, w * 2, y1 + 10, .3, M('#3a3448', .9), bev=0)
    for j in range(20):
        y = -10 + j * 1.15; n = int(w * 2 / 1.7) + 1
        if y < y1: [box(-w + (i + .5) * 1.7 + (j % 2) * .8 - .4, y, -.1 + U_(-.02, .02), 1.63, 1.08, .2, a if random.random() < .5 else b, bev=.06) for i in range(n)]
def faroles(P, h_=3.6, k='#ffc86a', e=170):
    for x, y in P: m = M('#2f2c48', .6, metal=.3); cyl((x, y, 0), (x, y, h_), .08, m); cyl((x, y, 0), (x, y, .3), .2, m, .1); ball(x, y, h_ + .28, .27, LUZ_(k, 5), (1, 1, 1.15)); cyl((x, y, h_ + .55), (x, y, h_ + .72), .3, m, .05); point(x, y - .6, h_ + .1, e, k, .3)
def taburete(x, y, s=1): m = MAD('#8a5630'); cyl((x, y, .62 * s), (x, y, .74 * s), .40 * s, m, n=24); [cyl((x + .24 * s * co(a), y + .24 * s * se(a), .64 * s), (x + .34 * s * co(a), y + .34 * s * se(a), 0), .05 * s, m) for a in (.6, 2.2, 3.9, 5.5)]
def caja_(x, y, z, s, g=0, k='#b07a44'):
    a, b = MAD(k), MAD('#7a4c28'); box(x, y, z + s / 2, s * .94, s * .94, s * .94, a, (0, 0, g), .02); G = R(g)
    for dx in (-1, 1):
        for dz in (.06, .94): box(x + dx * 0, y, z + s * dz, s, s, s * .12, b, (0, 0, g), .015)
        box(x + dx * .46 * s * co(G), y + dx * .46 * s * se(G), z + s / 2, s * .1, s * 1.0, s, b, (0, 0, g), .015)
def barrica(x, y, s=1): m = MAD('#9a6236'); cyl((x, y, 0), (x, y, .5 * s), .36 * s, m, .46 * s, 22); cyl((x, y, .5 * s), (x, y, 1.0 * s), .46 * s, m, .36 * s, 22); [toro((x, y, z * s), r * s, .03 * s, M('#4a4458', .5, metal=.5)) for z, r in ((.2, .42), (.8, .42))]
def murallas():   # una puerta cualquiera de las mil que guardó Crowan él solo: de noche, un taburete y una antorcha
    world([(.3, '#5a62c8'), (.55, '#2a2f86'), (1, '#0e1040')], '#7a80d8', .55); fog('#3a429a', 13, 52, .72); cam((0, -9.8, 2.7), (0, 4, 3.8), 27); random.seed(4); estrellas(); ball(8, 60, 30, 3.0, M('#fff4d0', .5, 5, 0, fog=0)); suelo_piedra(('#5e6096', '#54568a'), 11); a, b = PIE('#7c80ac', .2), PIE('#6c709e', .2); Y = 11.5
    for s in (-1, 1): sillares(s * 7.0, Y, 6.6, 6.4, 1.6, a, b, 3 + s); [box(s * (4.3 + i * 1.3), Y, 6.85, .8, 1.7, .9, b, bev=.08) for i in range(5)]; sillares(s * 3.1, Y - .5, 2.0, 7.6, 2.2, b, a, 6 + s); [box(s * 3.1 + i * .78, Y - .5, 8.0, .5, 2.4, .8, a, bev=.07) for i in (-1, 0, 1)]; estandarte(s * 3.1, Y - 1.72, 6.9, 1.1, 3.0, '#3a5ad8'); escudo(s * 3.1, Y - 1.8, 5.6, .40, '#ffc84a', M('#7a4a1a')); antorcha(s * 1.95, Y - 1.7, 2.6, e=330)
    [box(2.15 * co(q), Y - .3, 4.0 + 2.15 * se(q), .9, 1.9, .85, b if i % 2 else a, (0, -math.degrees(q) + 90, 0), .08) for i, q in enumerate([i * math.pi / 10 for i in range(11)])]; md = MAD('#7a4a2a'); [box(-1.75 + i * .5, Y + .3, 3.0, .47, .3, 6.0, md, bev=.03) for i in range(8)]; [box(0, Y + .1, z, 3.9, .12, .34, M('#3c3a58', .5, metal=.6), bev=.03) for z in (1.0, 3.0, 4.8)]; toro((.45, Y - .05, 2.6), .26, .06, OR(), (90, 0, 0)); toro((-.45, Y - .05, 2.6), .26, .06, OR(), (90, 0, 0)); sillares(0, Y + .5, 4.4, 9.0, .8, a, b, 9) if 0 else None
    taburete(-3.4, 4.6, 1.15); ball(-3.4, 4.6, .98, .12, M('#e23b32', .4)); [ball(3.5 + (i % 3) * .30, 4.4 + (i % 2) * .2, .12 + (i // 3) * .2, .15, PIE('#9aa0c0'), sub=2) for i in range(6)]; [cyl((-5.2 + i * .16, 10.62, 1.5), (-5.2 + i * .16, 10.62, 2.0), .025, M('#dfe4ff', .7, .3)) for i in range(4)]; line([(-5.32, 10.6, 1.55), (-4.6, 10.6, 1.95)], .025, M('#dfe4ff', .7, .3)); [cyl((-5.2 + i * .16, 10.62, 2.2), (-5.2 + i * .16, 10.62, 2.7), .025, M('#dfe4ff', .7, .3)) for i in range(4)]; line([(-5.32, 10.6, 2.25), (-4.6, 10.6, 2.65)], .025, M('#dfe4ff', .7, .3))   # los días que lleva, rayados en el muro
    area((0, -9, 7), (0, 3, 1.5), 520, '#b8c0ff', 5)
def cuartel():   # la casa de los guardianes: torre de piedra baja, letrero, mesa y el manzano de Pomona
    world([(0, '#ffe0b0'), (.42, '#a8dcff'), (1, '#4a9af0')], '#d8e8ff', .75); fog('#cfe8ff', 18, 70, .55); sun((50, 6, -34), 2.8, '#fff0d0', 3); cam((0, -9.8, 2.7), (0, 4, 3.8), 27); random.seed(7); grid(-26, 26, -11, 60, 90, 90, lambda x, y: .10 * nz(x, y, 1, .5) + max(0, abs(x) - 7) * .10, M('#7cc04a', .95, .02, .22, 1.2)); mesh([(-2.6, -11, .13), (2.6, -11, .13), (1.5, 9.6, .13), (-1.5, 9.6, .13)], [(0, 1, 2, 3)], M('#dcb884', .95, .02, .16)); [hierba_(s) for s in (-1, 1)]; a, b = PIE('#b8b4c4', .2), PIE('#a29eb4', .2); Y = 11
    sillares(0, Y, 6.4, 5.4, 3.0, a, b, 5); [box(-2.8 + i * 1.12, Y - .1, 5.85, .7, 3.2, .8, b, bev=.08) for i in range(6)]; sillares(-4.3, Y + .4, 2.6, 7.6, 2.6, b, a, 8); [box(-5.2 + i * .9, Y + .3, 8.0, .56, 2.9, .7, a, bev=.07) for i in range(3)]; cyl((-4.3, Y + .4, 8.2), (-4.3, Y + .4, 10.6), .06, MAD('#7a4a2a')); mesh([(0, 0, 0), (1.7, 0, -.35), (0, 0, -.9)], [(0, 1, 2)], M('#3a5fd8', .8, .15), loc=(-4.26, Y + .4, 10.5))
    [box(1.35 * co(q), Y - 1.55, 2.5 + 1.35 * se(q), .62, .5, .55, a if i % 2 else b, (0, -math.degrees(q) + 90, 0), .06) for i, q in enumerate([i * math.pi / 8 for i in range(9)])]; md = MAD('#a8683a'); cyl((0, Y - 1.45, 2.5), (0, Y - 1.62, 2.5), 1.1, md, n=36); box(0, Y - 1.53, 1.25, 2.2, .17, 2.5, md, bev=.03); [box(0, Y - 1.64, z, 2.1, .05, .2, M('#4a4a60', .5, metal=.6), bev=.02) for z in (.6, 2.2)]; ball(.7, Y - 1.72, 1.5, .1, OR())
    box(0, Y - 1.75, 4.75, 4.5, .22, 1.0, MAD('#7a4a2a'), bev=.08); text('GUARDIANES', 0, Y - 1.88, 4.50, .58, LUZ('#ffd860', 1.4), ext=.04); escudo(2.35, Y - 1.6, 3.0, .55, '#3a5fa8'); escudo(-2.2, Y - 1.6, 3.0, .55, '#e0a83a', M('#e23b32', .5)); espada(-4.3, Y - 1.05, 2.6, 1.3)
    tree(5.0, 9.6, 0, 6.8, MAD('#7a4e2c'), M('#4fae3e', .85, .03, .2)); [ball(5.0 + U_(-1.6, 1.6), 8.0 + U_(-.4, .4), 4.6 + U_(-1.1, 1.6), .20, M('#e8342c', .35, .12), sub=2) for _ in range(14)]
    x, y = 4.0, 3.6; cyl((x, y, 1.0), (x, y, 1.14), 1.0, MAD('#b87a48'), n=30); cyl((x, y, 0), (x, y, 1.0), .2, MAD('#8a5630')); [ball(x + dx, y + dy, 1.28, .16, M('#e8342c', .35, .1), sub=2) for dx, dy in ((-.3, .1), (0, -.2), (.25, .2))]; taburete(2.7, 2.7, .8); taburete(5.2, 2.6, .8); caja_(-4.6, 4.4, .05, 1.2, 12); caja_(-3.5, 5.2, .05, .9, -20); barrica(-5.6, 6.0, 1.3)
    [flor(random.choice((-1, 1)) * U_(2.8, 6.5), U_(-4, 6), random.choice(('#ff7ab0', '#ffd84a', '#ffffff'))) for _ in range(34)]; [cloud(x, 40, z, s, M('#ffffff', 1, .5, 0, fog=0)) for x, z, s in ((-9, 17, 2.4), (9, 20, 2.8), (1, 25, 2.2))]; area((0, -9, 7), (0, 3, 1.5), 260, '#fff0dc', 5)
def hierba_(s):   # matas a cada lado, sin tapar el camino
    V, F = [], []
    for _ in range(190):
        x, y = s * U_(2.7, 8), U_(-7, 7); hh = U_(.2, .45)
        for k in range(4): a = U_(0, 6.28); b = len(V); V += [(x + .05 * co(a + 1.57), y + .05 * se(a + 1.57), .05), (x - .05 * co(a + 1.57), y - .05 * se(a + 1.57), .05), (x + .16 * co(a), y + .16 * se(a), .05 + hh)]; F.append((b, b + 1, b + 2))
    mesh(V, F, M('#5fa83a', .9, .03, .2))
def _casas(P, hv, ab=1):   # fachadas de ciudad a los dos lados de la calle
    for x, y, w, hh, k, sd in P:
        random.seed(sd); s = 1 if x > 0 else -1; q = M(k, .9, var=.10); box(x, y, hh / 2, w, 4.2, hh, q, bev=.05); box(x, y, hh + .15, w + .3, 4.5, .3, M('#4a3a6a', .8), bev=.05); fx = x - s * (w / 2 + .03)
        for j in range(int(hh / 1.9)):
            for i in (-1.2, .2, 1.5):
                on = random.random() < .62; box(fx, y + i, 1.5 + j * 1.8, .08, .85, 1.1, M('#5a3a5a', .8), bev=.02); box(fx - s * .04, y + i, 1.5 + j * 1.8, .06, .68, .92, LUZ_('#ffd884', 1.8 * hv) if on else M('#2f3a74', .3, .2), bev=0)
def avenida():   # la ciudad de noche: por aquí tiene que cruzar el cargamento
    world([(.3, '#a85ac8'), (.5, '#4a3aa8'), (1, '#14124a')], '#8a78d8', .55); fog('#5a48b0', 14, 58, .68); cam((0, -9.8, 2.9), (0, 4, 3.7), 27); estrellas(90); random.seed(3); box(0, 16, -.15, 5.6, 60, .2, M('#4a4672', .8, .02, .12, bump=.05), bev=0); [box(0, -8 + i * 3.0, -.04, .2, 1.4, .02, M('#ffe08a', .6, .4), bev=0) for i in range(14)]
    [box(s * 4.4, 16, -.02, 3.2, 60, .28, M('#7a74a8', .85, .02, .14, bump=.1), bev=.04) for s in (-1, 1)]; [box(s * 2.86, -9 + i * 1.6, .02, .3, 1.54, .3, M('#a09aca', .85), bev=.05) for s in (-1, 1) for i in range(26)]
    _casas(((-7.4, 3.0, 4, 8.5, '#7a4a9a', 1), (-7.4, 7.6, 4, 11, '#4a5ab0', 2), (-7.2, 12.4, 4, 9, '#a04a7a', 3), (-7.0, 17.4, 4, 13, '#5a4aa8', 4), (7.4, 3.0, 4, 10, '#4a5ab8', 5), (7.4, 7.6, 4, 8, '#a85a6a', 6), (7.2, 12.4, 4, 12, '#5a4a9a', 7), (7.0, 17.4, 4, 9.5, '#7a4a9a', 8)), 1); L = ((-14, 20), (-8.5, 26), (-3, 17), (3, 23), (8, 19), (14, 27)); [box(x, 50, z / 2, 5, 4, z, M('#4a3a98', .9, .12, fog=0), bev=.1) for x, z in L]; [box(x - 1.6 + i * 1.07, 47.9, 1.5 + j * 1.9, .5, .1, .8, LUZ_('#ffdf90', 1.6), bev=0) for x, z in L for i in range(4) for j in range(int(z / 1.9) - 1) if random.random() < .5]
    faroles([(s * 3.4, y) for s in (-1, 1) for y in (2.4, 9.6, 17.5)], 3.9, e=210); box(-5.35, 5.2, 5.0, .14, 2.6, 1.2, M('#2a1a4a', .5), bev=.06); neon([(-5.24, 4.05, 4.5), (-5.24, 6.35, 4.5), (-5.24, 6.35, 5.5), (-5.24, 4.05, 5.5), (-5.24, 4.05, 4.5)], '#ff5ab0'); neon([(5.24, 9.0, 5.0), (5.24, 10.2, 6.0), (5.24, 11.4, 5.0), (5.24, 10.2, 4.0), (5.24, 9.0, 5.0)], '#5ae0ff')
    m = M('#3a5a4a', .5, metal=.3); cyl((-4.6, 1.0, .1), (-4.6, 1.0, 1.1), .42, m, .46, 20); cyl((-4.6, 1.0, 1.1), (-4.6, 1.0, 1.22), .52, m, .3, 20); caja_(4.7, .6, .12, 1.0, 16); caja_(4.4, 1.9, .12, .8, -10); area((0, -9, 7), (0, 3, 1.5), 520, '#c8b8ff', 5)
def almacen():   # la otra punta de la ciudad, al amanecer: el almacén donde había que entregar el cofre
    world([(0, '#ffd08a'), (.42, '#ff9a8a'), (.7, '#8a7ae0'), (1, '#4a5ac8')], '#ffd0c0', .68); fog('#ffb8a0', 16, 62, .55); sun((60, 6, 24), 2.4, '#ffd8a8', 3); cam((0, -9.8, 2.7), (0, 4, 3.8), 27); random.seed(6); suelo_piedra(('#b08a8e', '#a27e88'), 11.5); Y = 12; p = M('#a8503a', .88, var=.12)
    box(0, Y + 1.5, 4.0, 11.6, 3, 8.0, p, bev=.05); mesh([(-6.2, 0, 0), (6.2, 0, 0), (0, 0, 2.6), (-6.2, 3.4, 0), (6.2, 3.4, 0), (0, 3.4, 2.6)], [(0, 1, 2), (4, 3, 5), (0, 2, 5, 3), (1, 4, 5, 2)], M('#6a4a7a', .85), loc=(0, Y - .1, 7.95)); [box(-5.5 + (j % 2) * .35 + i * .72, Y - .02, .4 + j * .42, .66, .05, .34, M('#b85e42', .88, var=.14), bev=.02) for j in range(18) for i in range(16) if random.random() < .42]
    box(0, Y - .1, 2.6, 5.4, .3, 5.2, MAD('#5a3626'), bev=.06); [box(-2.4 + i * .53, Y - .28, 2.5, .50, .12, 5.0, MAD('#c08650'), bev=.03) for i in range(10)]; [box(s * 1.28, Y - .38, 2.5, .2, .1, 5.6, MAD('#7a4a2a'), (0, s * 26, 0), .03) for s in (-1, 1)]; [box(0, Y - .36, z, 5.2, .1, .24, MAD('#7a4a2a'), bev=.03) for z in (.3, 4.7)]; box(0, Y - .4, 6.5, 5.6, .24, 1.1, MAD('#4a2a4a'), bev=.08); text('ALMACÉN', 0, Y - .55, 6.18, .78, LUZ('#ffe0a0', 1.3), ext=.05)
    for s in (-1, 1): box(s * 4.3, Y - .1, 4.6, 1.5, .2, 1.5, MAD('#4a2a2a'), bev=.05); box(s * 4.3, Y - .22, 4.6, 1.2, .1, 1.2, LUZ_('#ffd890', 1.6), bev=.02); box(s * 4.3, Y - .3, 4.6, .1, .1, 1.3, MAD('#4a2a2a'), bev=0); caja_(s * 4.8, 7.6, 0, 1.7, s * 8); caja_(s * 4.6, 7.8, 1.7, 1.2, -s * 14); caja_(s * 6.4, 6.4, 0, 1.4, 10); barrica(s * 3.4, 8.6, 1.3)
    faroles([(-5.6, 3.2), (5.6, 3.2)], 3.8, e=120); [cloud(x, 44, z, s, M('#ffe0d0', 1, .4, 0, fog=0)) for x, z, s in ((-10, 20, 2.6), (10, 24, 3))]; area((0, -9, 7), (0, 3, 1.5), 330, '#ffe4d0', 5)
ESC = {k: globals()[k] for k in 'murallas cuartel avenida almacen'.split()}
if __name__ == '__main__':
    import nieves_fondos as nf
    nf.ESC.clear(); nf.ESC.update(ESC); exec(open(nf.__file__).read().split("if __name__ == '__main__':")[1].replace('\n    ', '\n').strip(), {**nf.__dict__, 'ESC': ESC})
