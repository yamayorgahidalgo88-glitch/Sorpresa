# Fondos de la historia «Los Condenados», hechos enteros en Blender con las piezas de las otras historias.
#   python3.11 condenados_fondos.py escena carpeta_salida [escala%] [muestras]      escena: una de ESC (o «lista»)
import bpy, sys, os, math, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import casino_fondos as c
from casino_fondos import *
from descanso_fondos import antorcha, arbolm, alma, estandarte, PIE, MAD, OR, LUZ_
from nieves_fondos import estrellas
U_ = random.uniform; co, se = math.cos, math.sin
HUE = lambda k='#e8dcc0', e=.05: M(k, .8, e, .10)
NEG = lambda: M('#1a0a1c', .9, var=0)
def craneo(x, y, z, r, k='#e8dcc0', ojo=None, e=5):   # calavera que mira a la cámara
    m = HUE(k); ball(x, y, z, r, m, (1.04, .92, .94), 4); box(x, y - r * .28, z - r * .82, r * 1.05, r * 1.0, r * .52, m, bev=r * .14)
    for s in (-1, 1): ball(x + s * r * .40, y - r * .74, z - r * .02, r * .29, NEG() if not ojo else LUZ_(ojo, e), (1, .55, 1.12)); ball(x + s * r * .72, y - r * .5, z - r * .36, r * .20, m, (1, .8, .7), 2)
    ball(x, y - r * .90, z - r * .38, r * .11, NEG(), (1, .5, 1.4), 2); [box(x + i * r * .22, y - r * .79, z - r * .92, r * .05, r * .05, r * .34, NEG(), bev=0) for i in (-1.5, -.5, .5, 1.5)]
def losas(k, y1=11, w=6.2, sd=3):
    a, b = (M(q, .8, .02, .16, 1.4, bump=.14) for q in k); random.seed(sd); box(0, (y1 - 10) / 2, -.35, w * 2, y1 + 10, .3, M('#1e0c22', .9), bev=0)
    for j in range(17):
        y = -10 + j * 1.3; n = int(w * 2 / 1.9) + 1
        if y < y1: [box(-w + (i + .5) * 1.9 + (j % 2) * .8 - .4, y, -.1 + U_(-.02, .02), 1.84, 1.24, .2, a if random.random() < .5 else b, bev=.05) for i in range(n)]
def rio(x0, x1, y0, y1, z, k='#3af0c8', e=1.5): return mesh([(x0, y0, z), (x1, y0, z), (x1, y1, z), (x0, y1, z)], [(0, 1, 2, 3)], M(k, .15, e, .35, .5))
def farolv(x, y, h, k='#7affd8', e=170): m = M('#2a2038', .6, metal=.3); cyl((x, y, 0), (x, y, h), .08, m); cyl((x, y, h), (x + (.5 if x < 0 else -.5), y, h + .2), .06, m); q = x + (.5 if x < 0 else -.5); cyl((q, y, h + .2), (q, y, h - .15), .03, m); ball(q, y, h - .42, .25, LUZ_(k, 5), (1, 1, 1.2)); toro((q, y, h - .13), .18, .05, OR()); point(q, y - .5, h - .5, e, k, .3)
def embarcadero():   # donde Caros lleva toda la vida: el muelle de madera, el río y la cola que no se acaba
    world([(.3, '#2a9aa8'), (.52, '#3a2a8a'), (1, '#140a30')], '#7a68d8', .52); fog('#3a4a9a', 12, 46, .76); cam((0, -9.8, 2.9), (0, 4, 3.6), 27); random.seed(5); ro = M('#46386a', .9, var=.3, sc_=.8, bump=.35)
    rio(-30, 30, -2.0, 60, -.55); ma, mb = MAD('#7a5678'), MAD('#8c6686')
    [box(0, -9.7 + i * .72, -.08, 13, .66, .18, ma if i % 2 else mb, (0, 0, U_(-.5, .5)), .03) for i in range(12)]   # tarima
    [box(U_(-.03, .03), -.9 + i * .72, -.06, 3.5, .64, .18, mb if i % 2 else ma, (0, 0, U_(-.8, .8)), .03) for i in range(14)]
    for s in (-1, 1):
        for y in (-1.0, 3.0, 7.0): cyl((s * 1.85, y, -1.6), (s * 1.85, y, 1.15), .15, ma, .13); ball(s * 1.85, y, 1.2, .18, HUE(), sub=2)
        line([(s * 1.85, -1 + i * .5, 1.0 - .30 * math.sin((i % 8) / 8 * math.pi)) for i in range(17)], .045, MAD('#c8a878'))
        cyl((s * 3.6, -1.4, -1.6), (s * 3.6, -1.4, 1.0), .15, ma); ball(s * 3.6, -1.4, 1.05, .18, HUE(), sub=2)
    farolv(-4.5, -1.3, 4.3); farolv(4.5, -1.3, 4.3); farolv(-1.85, 8.6, 3.2, e=90)
    # la barca, amarrada a la derecha
    m, o = M('#4a2f5a', .7), OR(); n = 14; V = []; w_ = lambda y: 1.05 * max(.03, 1 - abs(y / 2.6) ** 2.6)
    for j in range(n + 1): y = -2.6 + 5.2 * j / n; V += [(3.7 + w_(y) * co(R(a)), 4.6 + y, -.5 + .7 * abs(y / 2.6) ** 3 + (.75 + .3 * abs(y / 2.6) ** 2) * (1 + se(R(a)))) for a in (180, 205, 235, 270, 305, 335, 360)]
    mesh(V, [(j * 7 + i, j * 7 + i + 1, j * 7 + i + 8, j * 7 + i + 7) for j in range(n) for i in range(6)], m, True); [line([V[j * 7 + i] for j in range(n + 1)], .08, o) for i in (0, 6)]; cyl((3.7, 7.1, .9), (3.7, 7.1, 2.5), .06, o); ball(3.7, 7.1, 2.1, .22, LUZ_('#8affe0', 6), (1, 1, 1.3)); point(3.7, 6.6, 2.2, 160, '#7affd8'); cyl((2.9, 3.0, .4), (4.7, 5.6, 1.5), .06, MAD('#c89a6a'))
    # otra orilla: rocas, cola de almas y la puerta que brilla
    [stal(s * U_(4.5, 12), U_(14, 32), -.6, U_(2, 7), U_(.5, 1.3), ro, True) for s in (-1, 1) for _ in range(11)]; [stal(U_(-9, 9), U_(5, 26), 15, U_(2, 6), U_(.4, 1.1), ro) for _ in range(24)]
    pi = PIE('#6a5a8a', .2); [cyl((s * 2.7 - .6, 30, -1), (s * 2.7 - .6, 30, 7), .9, pi, .8) for s in (-1, 1)]; [box(-.6 + 2.7 * co(a), 30, 7 + 2.7 * se(a), 1.2, 1.5, 1.0, pi, (0, -math.degrees(a) + 90, 0), .1) for a in [i * .349 for i in range(10)]]; box(-.6, 30.3, 3.4, 4.8, .1, 8, LUZ_('#ffb0d0', 1.3)); cyl((-.6, 30.2, 7), (-.6, 30.4, 7), 2.3, LUZ_('#ffb0d0', 1.3), n=40); craneo(-.6, 29, 10.4, .8); point(-.6, 26, 5, 900, '#ff9ad0', 2)
    [alma(x, y, z, s) for x, y, z, s in ((-3.6, 8, 1.6, 1.7), (-2.5, 13, 1.7, 1.9), (-4.4, 5, 2.0, 1.4), (-1.6, 18, 1.8, 2.1), (-3.2, 22, 2.0, 2.3), (1.8, 20, 2.6, 2.0), (4.6, 12, 4.6, 1.6))]
    me = M('#241a3a', .8, var=.1); [arbolm(x, y, h_, me, sd) for x, y, h_, sd in ((-6.2, 9, 8.5, 5), (7.0, 10, 9, 7))]; area((0, -9, 7), (0, 3, 1.5), 480, '#c8b0ff', 5)
def puertainf():   # las puertas del infierno, con la caseta de Cerbi
    world([(.3, '#ff7a3a'), (.52, '#a82a4a'), (1, '#240a28')], '#d87a90', .52); fog('#8a2a4a', 12, 46, .74); cam((0, -9.8, 2.8), (0, 4, 3.9), 27); random.seed(9); losas(('#6a3a5a', '#5a304e'), 13, 7); pi, pj = PIE('#6e4664', .25), PIE('#83546f', .22); Y = 12
    for s in (-1, 1):
        box(s * 3.7, Y, 3.2, 2.2, 2.2, 6.6, pi, bev=.12); [box(s * 3.7, Y, z, 2.6, 2.6, .4, pj, bev=.08) for z in (.25, 6.3)]; [box(s * 3.7 + U_(-.6, .6), Y - 1.12, z, U_(.6, 1.0), .1, .4, pj, bev=.05) for z in (1.3, 2.2, 3.2, 4.1, 5.1)]; mesh([(-1.1, -1.1, 0), (1.1, -1.1, 0), (1.1, 1.1, 0), (-1.1, 1.1, 0), (0, 0, 3.0)], [(0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4)], pj, loc=(s * 3.7, Y, 6.5)); craneo(s * 3.7, Y - 1.1, 4.9, .52, ojo='#ff8a2a')
        box(s * 8.2, Y + .5, 2.1, 7, 1.4, 4.4, pi, bev=.1); [mesh([(-.35, -.3, 0), (.35, -.3, 0), (.35, .3, 0), (-.35, .3, 0), (0, 0, 1.2)], [(0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4)], pj, loc=(s * (5.4 + i * 1.1), Y + .5, 4.25)) for i in range(6)]
        antorcha(s * 2.45, Y - 1.3, 2.4, e=260); antorcha(s * 5.6, Y - .5, 2.2, e=200)
    r = 2.6; [box(r * 1.14 * co(a), Y, 5.2 + r * 1.14 * se(a), 1.1, 2.0, 1.0, pj if i % 2 else pi, (0, -math.degrees(a) + 90, 0), .08) for i, a in enumerate([i * math.pi / 11 for i in range(12)])]; craneo(0, Y - 1.1, 9.0, 1.15, ojo='#ffb03a', e=8); [(cyl((s * .8, Y - 1.0, 9.6), (s * 1.9, Y - 1.0, 10.4), .28, HUE('#c8b89a'), .16), cyl((s * 1.9, Y - 1.0, 10.4), (s * 2.1, Y - 1.0, 11.4), .16, HUE('#c8b89a'), .02)) for s in (-1, 1)]
    box(0, Y + 1.0, 2.6, 5.2, .1, 5.4, LUZ_('#ff6a2a', 1.3)); cyl((0, Y + .95, 5.2), (0, Y + 1.05, 5.2), 2.6, LUZ_('#ff6a2a', 1.3), n=44); hi = M('#241626', .5, metal=.6)
    for s in (-1, 1): [cyl((s * (.25 + i * .46), Y - .2, 0), (s * (.25 + i * .46), Y - .2, 5.0 + (2.6 ** 2 - (.25 + i * .46) ** 2) ** .5 if i < 5 else 5.2), .075, hi) for i in range(5)]; [box(s * 1.25, Y - .2, z, 2.4, .14, .18, hi, bev=.02) for z in (.6, 2.8, 5.0)]
    toro((0, Y - .4, 2.8), .42, .09, OR(), (90, 0, 0)); point(0, Y - 2.4, 3, 700, '#ff8a4a', 1.2)
    # la caseta, con tres huecos (una cabeza por hueco), su hueso y su plato
    X, Yc = -3.1, 2.6; ma, ro = MAD('#8a5236'), M('#c8343c', .7, .02, .10); box(X, Yc, .95, 3.3, 2.0, 1.9, ma, bev=.05); [box(X, Yc - 1.02, z, 3.34, .05, .05, MAD('#5e3420'), bev=0) for z in (.5, .95, 1.4)]; mesh([(-1.95, -1.25, 0), (1.95, -1.25, 0), (1.95, 1.25, 0), (-1.95, 1.25, 0), (0, -1.25, 1.35), (0, 1.25, 1.35)], [(0, 1, 4), (3, 5, 2), (0, 4, 5, 3), (1, 2, 5, 4)], ro, loc=(X, Yc, 1.88)); craneo(X, Yc - 1.28, 2.42, .27)
    for i in (-1, 0, 1): cyl((X + i * 1.0, Yc - 1.10, .82), (X + i * 1.0, Yc - .9, .82), .40, NEG(), n=28); box(X + i * 1.0, Yc - 1.0, .42, .80, .2, .82, NEG(), bev=0); toro((X + i * 1.0, Yc - 1.10, .82), .42, .06, MAD('#e0b070'), (90, 0, 0))
    def hueso(x, y, z, l, g): m = HUE('#fff2d8', .1); a = R(g); p, q = (x - l * co(a), y - l * se(a), z), (x + l * co(a), y + l * se(a), z); cyl(p, q, .10, m); [ball(e[0] + .09 * co(a + t), e[1] + .09 * se(a + t), z, .14, m, sub=2) for e in (p, q) for t in (1.57, -1.57)]
    hueso(-1.0, .5, .12, .45, 24); hueso(3.4, 1.8, .12, .5, -30); hueso(4.1, 2.4, .13, .4, 40); cyl((3.6, 3.6, 0), (3.6, 3.6, .38), .72, M('#c8343c', .5), .6); cyl((3.6, 3.6, .34), (3.6, 3.6, .40), .55, M('#6a2a1a', .8)); ball(3.6, 3.6, .40, .42, M('#8a4a2a', .8), (1, 1, .5))
    lv = M('#ff7a1a', .3, 3, .3, 1.5); [line([(x0 + .25 * se(i * 1.7 + x0), y0 + i * .8, .03) for i in range(6)], .05, lv) for x0, y0 in ((-6, -3), (5.6, -4), (5.9, 4), (1.2, 5.6))]; area((0, -9, 7), (0, 3, 1.5), 520, '#ffc8b8', 5); [ball(U_(-6, 6), U_(-3, 11), U_(.5, 8), U_(.03, .06), LUZ_('#ffb04a', 10), sub=1) for _ in range(46)]
def tronosueno():   # el sueño de Caros: el salón del trono en azul y oro, todo para él
    world([(.3, '#bff4ff'), (.55, '#5a9af0'), (1, '#3a3ab8')], '#c8d8ff', .6); fog('#a8d0ff', 14, 60, .66); sun((48, 10, 28), 1.6, '#fff0d0'); cam((0, -9.8, 2.8), (0, 4, 3.9), 27); random.seed(2); losas(('#6a8ae0', '#5a78d0'), 12, 7); o = OR(); q = PIE('#a8b8f4', .06)
    [box(0, -9 + i * 1.5, .02, 2.6, 1.52, .06, M('#2a4ab8', .9, .03, .06), bev=0) for i in range(12)]; [box(s * 1.4, 0, .04, .16, 20, .07, o, bev=0) for s in (-1, 1)]; [box(0, 8.4 + i * .8, .18 + i * .36, 8 - i * 1.1, 2.4, .36, q, bev=.05) for i in range(3)]; [box(0, 7.2 + i * .8, .37 + i * .36, 8.05 - i * 1.1, .1, .07, o, bev=.02) for i in range(3)]
    for s in (-1, 1):
        for y in (1.4, 6.6, 12): box(s * 4.9, y, .2, 1.4, 1.4, .4, q, bev=.05); toro((s * 4.9, y, .5), .52, .11, o); cyl((s * 4.9, y, .4), (s * 4.9, y, 7.4), .46, q, .40, 26); toro((s * 4.9, y, 7.3), .5, .1, o); box(s * 4.9, y, 7.65, 1.4, 1.4, .4, q, bev=.05); ball(s * 4.9, y, 8.2, .42, LUZ_('#c8f4ff', 4)); point(s * 4.6, y - .8, 7.8, 120, '#c8f0ff'); estandarte(s * 4.6, y - .5, 6.4, 1.0, 2.6, '#2a4ab8')
    Y, Z = 10.6, 1.1; box(0, Y, Z + .55, 2.5, 1.7, 1.1, o, bev=.12); box(0, Y - .15, Z + 1.16, 2.0, 1.4, .24, M('#3a5ad8', .8), bev=.10); box(0, Y + .7, Z + 2.7, 2.5, .4, 4.0, o, bev=.14); box(0, Y + .46, Z + 2.7, 1.8, .1, 3.0, M('#3a5ad8', .8), bev=.08); [(box(s * 1.2, Y - .1, Z + 1.6, .36, 1.6, .3, o, bev=.08), ball(s * 1.2, Y - .9, Z + 1.7, .26, o), cyl((s * 1.15, Y + .7, Z + 4.5), (s * 1.15, Y + .7, Z + 5.7), .14, o, .01)) for s in (-1, 1)]; craneo(0, Y + .4, Z + 5.3, .62, '#fff4d8', ojo='#7ae8ff'); point(0, Y - 3, 5, 500, '#ffe8b0', 1)
    [cloud(x, y, z, s, M('#f4f8ff', 1, .25, 0, fog=0)) for x, y, z, s in ((-6, 22, 5, 2.6), (6.5, 24, 6.5, 3), (-2, 30, 11, 3), (4, 34, 13, 3.4), (0, 26, 2, 3.2), (-9, 28, 10, 3))]; [cloud(x, y, z, s, M('#f4f8ff', 1, .15, 0, fog=0)) for x, y, z, s in ((-5.4, .2, .1, .7), (5.4, -1, .1, .8), (4.2, 8, .1, .7), (-4.0, 8.4, .1, .7))]
    [ball(U_(-6, 6), U_(-2, 12), U_(1, 10), U_(.03, .06), LUZ_('#fff0a8', 9), sub=1) for _ in range(50)]; area((0, -9, 7), (0, 3, 1.5), 420, '#fff4e0', 5)
ESC = {k: globals()[k] for k in 'embarcadero puertainf tronosueno'.split()}
if __name__ == '__main__':
    import nieves_fondos as nf
    nf.ESC.clear(); nf.ESC.update(ESC); exec(open(nf.__file__).read().split("if __name__ == '__main__':")[1].replace('\n    ', '\n').strip(), {**nf.__dict__, 'ESC': ESC})
