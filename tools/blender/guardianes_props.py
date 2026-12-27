# Piezas 3D de los minijuegos de «Guardianes de Piedra» (js/historia3d_guardianes.js). Colores en los vértices; lo blanco se tiñe en el juego.
#   python3.11 guardianes_props.py   → assets/models/hist_guarda.glb
import sys, os, math, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from casino_props import *
MA, MO, PI_, PJ = '#a8683a', '#6e3f22', '#a4a2ba', '#8784a2'
# ---- la guardia: arco de piedra visto desde dentro (2,1 de ancho) y hachón
def arco_g():
    a, b = C(PI_), C(PJ)
    for s in (-1, 1): [box(s * .93, 0, .19 + i * .38, .30, .46 + .05 * (i % 2), .35, a if (i + (s > 0)) % 2 else b, bev=.05) for i in range(4)]
    [box(.93 * co(R(q)), 0, 1.52 + .55 * se(R(q)), .32, .48, .30, b if i % 2 else a, (0, 90 - q, 0), .05) for i, q in enumerate(range(8, 180, 27))]; ball(0, -.26, 2.10, .15, C(ORO), (1, .5, 1), 3)
def hachon(): cyl((0, 0, 0), (0, 0, .95), .055, C(MO), .07, 10); torno([(0, .90), (.12, .94), (.15, 1.08), (0, 1.08)], C('#3a3444'), 14); torno([(0, 1.04), (.11, 1.14), (.09, 1.28), (0, 1.52)], C('#ff9a2a'), 12); torno([(0, 1.08), (.06, 1.18), (0, 1.38)], C('#fff0a0'), 10)
def losa_g(): random.seed(4); [box(i * .7 + (j % 2) * .35 - .17, j * .7, -.06, .66, .66, .12, C(('#6c70a6', '#6266a0', '#757ab0')[(i * 5 + j * 3) % 3]), (0, 0, 0), .05) for i in range(-5, 6) for j in range(-9, 10)]
# ---- la ciudad desde arriba: cada casa ocupa una manzana de 1 × 1
def _casa(hh, k, te, sd, alero=0):
    def f():
        random.seed(sd); box(0, 0, hh / 2, .84, .84, hh, C(k), bev=.04); box(0, 0, hh + .03, .92, .92, .09, C(te), bev=.03)
        if alero: mesh([(-.46, -.46, 0), (.46, -.46, 0), (.46, .46, 0), (-.46, .46, 0), (0, 0, .36)], [(0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4)], C(te), loc=(0, 0, hh + .06))
        else: box(.18, .12, hh + .16, .24, .24, .20, C('#c8c4d8'), bev=.03); cyl((-.2, -.14, hh + .06), (-.2, -.14, hh + .24), .09, C('#8a86a8'), n=14)
        for z in [.24 + .30 * i for i in range(int((hh - .1) / .30))]:
            for x in (-.24, 0, .24):
                for q in (0, 1): on = random.random() < .7; k2 = C('#ffe08a' if on else '#39407c'); box(*((x, -.425, z) if q == 0 else (.425, x, z)), *((.14, .03, .17) if q == 0 else (.03, .14, .17)), k2, bev=0)
    return f
def parque(): box(0, 0, .04, .92, .92, .08, C('#6cc24a'), bev=.03); [(cyl((x, y, .06), (x, y, .28), .04, C(MO), n=8), ball(x, y, .42, .21, C('#3f9a3c'), (1, 1, .95), 2)) for x, y in ((-.2, .18), (.22, .2), (.18, -.22))]; ball(-.2, -.2, .13, .09, C('#ff8ac0'), sub=2)
def coche():   # el coche negro de Don Ruleta (mira a -Y)
    n, o = C('#23202e'), C(ORO); box(0, .02, .17, .36, .76, .15, n, bev=.06); box(0, .10, .30, .32, .38, .17, C('#a8283a'), bev=.06); box(0, .10, .30, .335, .28, .11, C('#9ad8ff'), bev=.02); box(0, .10, .39, .30, .34, .03, n, bev=.01); box(0, -.37, .16, .30, .03, .10, o, bev=.01); dos(lambda s: (ball(s * .14, -.38, .20, .045, C('#fff6b0'), sub=2), [cyl((s * .20, y, .09), (s * .15, y, .09), .09, C('#15131c'), n=16) for y in (-.22, .25)], [cyl((s * .205, y, .09), (s * .20, y, .09), .05, o, n=12) for y in (-.22, .25)])); cyl((0, .10, .40), (0, .10, .43), .12, C('#ffffff'), n=20); cyl((0, .10, .425), (0, .10, .44), .06, C('#e0283a'), n=14)
def carreta():   # el cofre del casino en su carreta (mira a -Y)
    m, k, o = C(MA), C(MO), C(ORO); box(0, 0, .22, .44, .62, .06, m, bev=.02); dos(lambda s: (box(s * .22, 0, .30, .04, .62, .13, k, bev=.01), [cyl((s * .29, y, .15), (s * .24, y, .15), .145, k, n=18) for y in (-.17, .19)], [cyl((s * .30, y, .15), (s * .285, y, .15), .05, o, n=10) for y in (-.17, .19)], cyl((s * .15, .30, .27), (s * .15, .58, .36), .025, k, n=8)))
    box(0, -.02, .36, .32, .44, .22, C('#a8344a'), bev=.02); cyl((-.16, -.02, .47), (.16, -.02, .47), .22, C('#c84a5a'), n=20) if 0 else None; box(0, -.02, .50, .34, .46, .08, C('#c84a5a'), bev=.04); [box(0, y, .42, .35, .06, .28, o, bev=.01) for y in (-.16, .12)]; box(0, -.25, .43, .09, .04, .10, o, bev=.01)
def saco(): ball(0, 0, .16, .18, C('#c89a5a'), (1, 1, .95), 3); cyl((0, 0, .30), (0, 0, .38), .06, C('#c89a5a'), .11, 12); toro((0, 0, .31), .065, .02, C('#a8283a'), n=14); [cyl((x, y, z), (x, y, z + .035), .09, C(q), n=16) for x, y, z, q in ((.2, -.1, 0, '#e0283a'), (.2, -.1, .04, '#fff6e0'), (.2, -.1, .08, '#2f8ae0'), (-.18, -.12, 0, ORO))]
def llegada(): box(0, .12, .40, .94, .5, .80, C('#b0563c'), bev=.03); mesh([(-.52, -.18, 0), (.52, -.18, 0), (0, -.18, .30), (-.52, .42, 0), (.52, .42, 0), (0, .42, .30)], [(0, 1, 2), (4, 3, 5), (0, 2, 5, 3), (1, 4, 5, 2)], C('#6a4a8a'), loc=(0, 0, .80)); box(0, -.15, .29, .56, .05, .58, C(W), bev=.02); ball(0, -.2, .92, .07, C(ORO), sub=2)
def dado_g():
    box(0, 0, 0, .5, .5, .5, C('#fffaf0'), bev=.07); r = C('#e0283a'); g = .13; P = {1: [(0, 0)], 6: [(a, b) for a in (-g, g) for b in (-g, 0, g)], 2: [(-g, g), (g, -g)], 5: [(0, 0), (g, g), (-g, g), (g, -g), (-g, -g)], 3: [(0, 0), (g, g), (-g, -g)], 4: [(g, g), (-g, g), (g, -g), (-g, -g)]}
    for n, f in ((1, lambda a, b: (a, -.25, b)), (6, lambda a, b: (a, .25, b)), (2, lambda a, b: (.25, a, b)), (5, lambda a, b: (-.25, a, b)), (3, lambda a, b: (a, b, .25)), (4, lambda a, b: (a, b, -.25))): [ball(*f(a, b), .045 if n > 1 else .07, r, sub=2) for a, b in P[n]]
# ---- los manzanazos: balcones, cestas y manzanas
def balcon(): k, o = C('#5a4a8a'), C(ORO); box(0, .10, -.05, 1.16, .60, .10, C('#8a7ac0'), bev=.03); [cyl((x, -.18, 0), (x, -.18, .34), .02, k, n=8) for x in [-.52 + i * .13 for i in range(9)]]; cyl((-.55, -.18, .35), (.55, -.18, .35), .032, o, n=10); dos(lambda s: (cyl((s * .54, -.18, .35), (s * .54, .36, .35), .028, o, n=10), [cyl((s * .54, y, 0), (s * .54, y, .34), .02, k, n=8) for y in (0, .18)])); [mesh([(s * .4, .36, -.45), (s * .4, .36, -.08), (s * .4, -.08, -.08), (s * .46, .36, -.45), (s * .46, .36, -.08), (s * .46, -.08, -.08)], [(0, 1, 2), (5, 4, 3), (0, 2, 5, 3), (0, 3, 4, 1)], k) for s in (-1, 1)]
def ventanal(): box(0, .42, .62, .78, .06, 1.16, C('#3a2f6a'), bev=.02); box(0, .39, .62, .64, .04, 1.02, C('#ffd884'), bev=0); box(0, .36, .62, .04, .03, 1.02, C('#3a2f6a'), bev=0); box(0, .36, .72, .64, .03, .04, C('#3a2f6a'), bev=0)
def toldo_g(): [box(-.55 + i * .22, 0, 0, .22, .74, .05, C('#e0405a' if i % 2 else '#fff4e2'), (24, 0, 0), 0) for i in range(6)]; [ball(-.55 + i * .22, -.34, -.16, .11, C('#e0405a' if i % 2 else '#fff4e2'), (1, .3, .7), 2) for i in range(6)]
def manzana_g(): torno([(0, .04), (.09, 0), (.17, .06), (.21, .18), (.18, .30), (.10, .34), (.03, .30), (0, .29)], C('#e23b32'), 22); cyl((0, 0, .28), (.02, 0, .42), .016, C(MO), n=7); ball(.08, 0, .39, .07, C('#6cc24a'), (1.4, .5, .5), 2)
def cesta_g(): torno([(0, 0), (.42, 0), (.52, .36), (.46, .36), (.38, .06), (0, .06)], C('#c89a5a'), 26); toro((0, 0, .36), .5, .045, C(MA), n=28); [toro((0, 0, z), r, .02, C(MA), n=26) for z, r in ((.12, .46), (.24, .50))]; dos(lambda s: line([(s * .5, 0, .36), (s * .3, 0, 1.0), (0, 0, 1.5)], .018, C('#e8d8b0')))
def escudo_g(): cyl((0, 0, 0), (0, .10, 0), .52, C('#8d8aa6'), n=34); cyl((0, -.05, 0), (0, 0, 0), .42, C('#3a5fa8'), n=34); toro((0, -.02, 0), .47, .05, C(ORO), (90, 0, 0), n=36); ball(0, -.08, 0, .13, C(ORO), (1, .6, 1), 3); [ball(.47 * co(a), -.07, .47 * se(a), .035, C('#fff0a8'), sub=2) for a in [i * .785 for i in range(8)]]
def pase(): cyl((0, .03, 0), (0, -.03, 0), .24, C('#3ac86a'), n=30); toro((0, 0, 0), .24, .035, C(W), (90, 0, 0), n=30); line([(-.11, -.05, .0), (-.03, -.05, -.09), (.13, -.05, .10)], .032, C(W))
# ---- los novios: jardín de losas
def losa_j(): box(0, 0, -.06, .94, .94, .12, C(W), bev=.06)
def seto(): random.seed(2); box(0, 0, .24, .78, .78, .48, C('#3f9a3c'), bev=.16); [ball(random.uniform(-.34, .34), random.uniform(-.34, .34), random.uniform(.34, .5), .12, C(random.choice(('#4fae44', '#5fbe50', '#3a8c38'))), sub=2) for _ in range(14)]; [ball(x, y, .54, .055, C(q), sub=2) for x, y, q in ((-.2, -.2, '#ff7ab0'), (.22, .05, '#ffffff'), (0, .25, '#ffd84a'))]
def corazon_g(): m = C('#ff5a8a'); P = [(16 * se(t) ** 3, 13 * co(t) - 5 * co(2 * t) - 2 * co(3 * t) - co(4 * t)) for t in [i * math.tau / 40 for i in range(40)]]; V = [(x * .02, y * .02, z) for z in (.03, 0) for x, y in P]; mesh(V, [tuple(range(39, -1, -1))[::-1], tuple(range(40, 80))[::-1]] + [(i, (i + 1) % 40, 40 + (i + 1) % 40, 40 + i) for i in range(40)], m)
def verja(): [cyl((0, y, 0), (0, y, .42), .03, C('#fff4e2'), n=8) for y in (-.36, -.12, .12, .36)]; [cyl((0, -.5, z), (0, .5, z), .025, C('#fff4e2'), n=8) for z in (.16, .34)]; [ball(0, y, .44, .045, C(ORO), sub=2) for y in (-.36, -.12, .12, .36)]
# ---- la carreta grande: cajas de 1 × 1 con el dibujo de cada cliente
def cubo_g(): box(0, 0, .22, .97, .97, .44, C(W), bev=.09)
def suelo_c(): box(0, 0, -.05, 1, 1, .10, C('#b87a44'), bev=.03); [box(0, y, .003, .98, .02, .01, C('#8a5630'), bev=0) for y in (-.25, 0, .25)]
def e_olla(): torno([(0, 0), (.22, .02), (.27, .12), (.25, .26), (.28, .28), (.24, .28), (0, .27)], C('#4a4a60'), 24); dos(lambda s: toro((s * .28, 0, .19), .05, .018, C('#4a4a60'), n=12)); torno([(0, .275), (.23, .275)], C('#ff8a3a'), 20); [ball(x, y, .29, .05, C(k), sub=2) for x, y, k in ((-.08, 0, '#e23b32'), (.09, .06, '#6cc24a'), (.03, -.10, '#fff0b0'))]
def e_tigre(): o, n, w = C('#ff9a2a'), C('#2a1c1c'), C('#fff4e2'); ball(0, 0, .20, .25, o, (1.05, .9, .95), 3); dos(lambda s: (ball(s * .18, .02, .40, .08, o, sub=2), ball(s * .09, -.20, .25, .035, n, sub=2), ball(s * .06, -.20, .13, .07, w, (1.1, .7, .8), 2), [line([(s * .25, -.02 + .0 * i, .20 + .07 * i), (s * .17, -.15, .21 + .06 * i)], .014, n) for i in range(3)])); ball(0, -.25, .17, .03, C('#ff7a9a'), sub=2); [line([(x, -.10, .43), (x * .7, -.19, .36)], .014, n) for x in (-.07, 0, .07)]
def e_gema(): crystal(0, 0, 0, .46, .13, C('#b06af8'), (0, 0), 6); crystal(-.16, -.04, 0, .30, .09, C('#c88aff'), (0, -18), 6); crystal(.16, -.02, 0, .33, .09, C('#9a4aea'), (0, 16), 6); crystal(.03, -.16, 0, .22, .08, C('#d8a8ff'), (18, 0), 6)
def e_alma(): m = C('#b8f8ee'); ball(0, 0, .27, .19, m, (1, .95, 1.05), 3); cyl((0, 0, .25), (0, 0, .03), .18, m, .21, 20); [ball(.15 * co(a), .15 * se(a), .04, .07, m, sub=2) for a in [i * 1.047 for i in range(6)]]; dos(lambda s: ball(s * .07, -.17, .29, .035, C(NE), (1, .6, 1.4), 2)); ball(0, -.185, .20, .028, C(NE), (1.2, .6, 1), 2)
L = 'escudo_g pase arco_g hachon losa_g parque coche carreta saco llegada dado_g balcon ventanal toldo_g manzana_g cesta_g losa_j seto corazon_g verja cubo_g suelo_c e_olla e_tigre e_gema e_alma'.split()
if __name__ == '__main__':
    nuevo(); [pieza(n, globals()[n]) for n in L]
    for n, a in dict(casa0=(.95, '#c85a6a', '#6a3a6a', 1, 1), casa1=(1.35, '#5a78d8', '#33407e', 2), casa2=(1.10, '#e0a04a', '#9a4a3a', 3, 1), casa3=(1.6, '#8a5ac8', '#4a2f86', 4)).items(): pieza(n, _casa(*a))
    sale('hist_guarda'); print(os.path.getsize(A + 'models/hist_guarda.glb') // 1024, 'KB')
