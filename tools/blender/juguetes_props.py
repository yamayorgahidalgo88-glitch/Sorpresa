# Piezas 3D de los minijuegos de «Juguetes rotos» (js/historia3d_juguetes.js). Colores en los vértices; lo blanco se tiñe en el juego. Miran a -Y.
#   python3.11 juguetes_props.py   → assets/models/hist_juguetes.glb
import sys, os, math, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from casino_props import *
MA, MO, MC, NG = '#b8764a', '#7a4a30', '#e0a86a', '#23202e'
# ---- cuartos: pared del fondo, laterales y suelo (blancos: se tiñen)
def pared(): box(0, .06, 1.9, 4.6, .12, 3.8, C(W), bev=0)
def zocalo(): box(0, -.03, .52, 4.6, .06, 1.04, C(W), bev=.01); box(0, -.05, 1.06, 4.6, .10, .07, C('#fff4e2'), bev=.02); box(0, -.05, .08, 4.6, .10, .16, C('#fff4e2'), bev=.02); [box(-2.07 + i * .46, -.07, .57, .03, .03, .82, C('#fff4e2'), bev=0) for i in range(10)]
def lado(): box(0, 0, 1.9, .12, 5.4, 3.8, C(W), bev=0); box(.07, 0, .08, .04, 5.4, .16, C('#fff4e2'), bev=0)
def tablon(): box(0, 0, -.05, .45, 1.78, .10, C(W), bev=.012)
def losa(): box(0, 0, -.05, .74, .74, .10, C(W), bev=.02)
def ventana():
    m = C('#fff4e2'); box(0, -.02, 0, 1.30, .08, 1.30, m, bev=.03); [box(x, -.05, z, .54, .04, .54, C('#8ad4ff'), bev=.01) for x in (-.29, .29) for z in (-.29, .29)]; [ball(x, -.07, z, .09, C('#ffffff'), (1.5, .25, .7), 2) for x, z in ((-.35, .3), (.30, .22), (.22, -.32))]; box(0, -.10, -.70, 1.46, .24, .08, m, bev=.02)
def barra(): cyl((-.95, -.14, 0), (.95, -.14, 0), .035, C(ORO), n=12); dos(lambda s: ball(s * .97, -.14, 0, .06, C(ORO), sub=2))
def cortina(): [cap((-.10 + i * .10, -.14, 0), (-.10 + i * .10, -.14, -1.5), .062, C(W), .072) for i in range(3)]
# ---- dormitorio
def cama():   # cabecero al fondo; 1.5 de ancho, 2.5 de largo; el faldón (bajo la cama) va aparte
    m = C('#4a8ad8'); box(0, 1.22, .62, 1.62, .12, 1.24, m, bev=.06); ball(0, 1.22, 1.24, .30, m, (1.5, .20, .5), 3); box(0, -1.22, .40, 1.62, .12, .62, m, bev=.05); dos(lambda s: (box(s * .76, 0, .32, .10, 2.4, .20, m, bev=.03), [cyl((s * .76, y, 0), (s * .76, y, .3), .06, C(ORO), n=10) for y in (-1.22, 1.22)]))
    box(0, 0, .50, 1.46, 2.34, .26, C('#fff6ea'), bev=.07); box(0, -.38, .60, 1.52, 1.60, .20, C('#ff6a5a'), bev=.07); box(0, .36, .69, 1.53, .30, .06, C('#ffe9c8'), bev=.03); [ball(x, y, .70, .085, C('#ffd23f'), (1, 1, .18), 2) for x, y in ((-.45, -.05), (.35, -.25), (-.2, -.6), (.5, -.85), (-.55, -.95), (.05, .05))]
def almohada(): box(0, 0, .09, .86, .46, .20, C('#ffffff'), bev=.09); box(0, 0, .09, .70, .33, .215, C('#cfe6ff'), bev=.09)
def faldon(): box(0, 0, -.15, 1.5, .03, .30, C('#ff8a6a'), bev=.005); [box(-.6 + i * .3, -.02, -.15, .05, .02, .30, C('#ffd23f'), bev=0) for i in range(5)]
def cajonera():
    m = C('#f0b060'); box(0, 0, .72, 1.04, .56, 1.44, m, bev=.04); box(0, -.02, 1.47, 1.14, .64, .08, C(MO), bev=.03); box(0, -.27, .73, .92, .04, 1.30, C('#8a5630'), bev=0); dos(lambda s: cyl((s * .42, -.18, -.02), (s * .42, -.18, .06), .06, C(MO), n=10))
def cajon(): box(0, 0, 0, .90, .06, .38, C(W), bev=.03); box(0, .24, -.02, .82, .44, .26, C('#c88a4a'), bev=.01); box(0, .24, .112, .74, .36, .01, C('#5a3420'), bev=0); ball(0, -.07, 0, .055, C(ORO), sub=2)
def baul_c(): m = C('#7a5ae0'); box(0, 0, .30, 1.15, .72, .60, m, bev=.04); box(0, 0, .602, 1.0, .58, .01, C('#2a1c5a'), bev=0); dos(lambda s: box(s * .40, -.01, .30, .11, .74, .61, C(ORO), bev=.02)); box(0, -.37, .46, .22, .05, .24, C(ORO), bev=.03); box(0, -.40, .44, .05, .02, .10, C(NG), bev=0); [ball(x, y, .60, .10, C(k), sub=2) for x, y, k in ((-.2, .05, '#ff5a5a'), (.1, -.05, '#4ad08a'), (.28, .1, '#ffd23f'))]
def baul_t(): m = C('#8f70f0'); box(0, -.36, .07, 1.17, .74, .16, m, bev=.06); box(0, -.36, .16, .95, .52, .10, m, bev=.05); dos(lambda s: box(s * .40, -.36, .09, .11, .76, .20, C(ORO), bev=.03))
def alfo(): box(0, -.40, .012, 1.9, .80, .024, C(W), bev=.008); box(0, -.42, .022, 1.62, .54, .012, C('#fff4e2'), bev=0); [ball(-.6 + i * .4, -.42, .026, .12, C('#ffd23f'), (1, 1, .06), 2) for i in range(4)]; [box(-.90 + i * .15, -.84, .012, .05, .08, .015, C('#fff4e2'), bev=0) for i in range(13)]   # media alfombra; el borde de atrás en y=0
def cuadro(): box(0, 0, 0, .86, .07, .68, C(ORO), bev=.03); box(0, -.03, 0, .70, .03, .52, C('#7ac8f0'), bev=0); box(0, -.045, -.17, .70, .02, .18, C('#5ac06a'), bev=0); ball(.18, -.05, .12, .08, C('#ffe070'), (1, .2, 1), 2); box(-.12, -.055, -.05, .20, .02, .16, C('#ff7a5a'), bev=0); mesh([(-.25, -.066, .03), (.01, -.066, .03), (-.12, -.066, .16)], [(0, 1, 2)], C('#c83a4a'))
def taburete(): m = C('#ff8a5a'); cyl((0, 0, .38), (0, 0, .46), .34, m, n=26); [cap((.22 * co(a), .22 * se(a), .38), (.28 * co(a), .28 * se(a), .03), .04, C(MA)) for a in (.8, 2.4, 3.9, 5.5)]; toro((0, 0, .46), .30, .025, C(ORO), n=26)
def lampara(): cyl((0, 0, 0), (0, 0, .05), .12, C(ORO), n=18); cyl((0, 0, .05), (0, 0, .30), .025, C(ORO), n=8); torno([(.20, .28), (.12, .52), (.11, .52), (.19, .28)], C('#fff0b0'), 24)
def puerta():   # con marco; hueco de 1.1 x 2.4. La hoja va aparte, con la bisagra en x=0
    m = C('#fff4e2'); dos(lambda s: box(s * .64, -.02, 1.24, .14, .16, 2.48, m, bev=.03)); box(0, -.02, 2.52, 1.42, .16, .14, m, bev=.03); box(0, .05, 1.22, 1.16, .02, 2.44, C('#2a1c3a'), bev=0)
def hoja(): box(.56, 0, 1.22, 1.12, .07, 2.42, C(W), bev=.02); [box(.56, -.04, z, .80, .02, h, C('#fff4e2'), bev=.015) for z, h in ((1.75, .95), (.62, .85))]; ball(1.0, -.08, 1.15, .06, C(ORO), sub=2); box(1.0, -.045, 1.02, .07, .02, .16, C(ORO), bev=.01)
# ---- salón
def sofa():
    m, k = C('#3a8a8a'), C('#2c6e72'); box(0, .05, .26, 2.1, .90, .34, k, bev=.07); box(0, .42, .66, 2.1, .24, .84, m, bev=.10); dos(lambda s: box(s * 1.02, .02, .46, .26, .96, .62, m, bev=.10)); [box(x, -.05, .46, .84, .74, .16, m, bev=.06) for x in (-.43, .43)]; [cyl((x, y, 0), (x, y, .1), .05, C(ORO), n=8) for x in (-.9, .9) for y in (-.3, .4)]
def cojin(): box(0, 0, .24, .50, .16, .48, C(W), bev=.08); ball(0, -.09, .24, .035, C(ORO), sub=2)
def mesita(): box(0, 0, .36, 1.1, .62, .07, C(MC), bev=.03); [cyl((x, y, 0), (x, y, .34), .04, C(MA), n=8) for x in (-.45, .45) for y in (-.22, .22)]
def revista(): box(0, 0, .02, .34, .44, .035, C('#ff5a7a'), bev=.008); box(0, -.12, .04, .24, .10, .006, C('#ffffff'), bev=0); box(0, .08, .04, .24, .20, .006, C('#ffd23f'), bev=0)
def tele():
    box(0, 0, .30, 1.5, .50, .60, C(MA), bev=.03); box(0, -.02, .62, 1.58, .56, .06, C(MO), bev=.02); box(0, .05, 1.12, 1.24, .09, .80, C(NG), bev=.04); box(0, 0, 1.13, 1.12, .02, .67, C('#3a5a9a'), bev=.01); box(0, .02, .68, .40, .26, .07, C(NG), bev=.02); box(.38, -.24, .30, .60, .03, .42, C('#8a5630'), bev=.01); ball(.38, -.27, .30, .04, C(ORO), sub=2)
def libreria():
    m = C(MA); box(0, .16, .95, 1.10, .05, 1.90, C('#8a5630'), bev=0); [box(0, 0, z, 1.10, .36, .06, m, bev=.01) for z in (.03, .64, 1.25, 1.87)]; dos(lambda s: box(s * .54, 0, .95, .07, .38, 1.90, m, bev=.02)); random.seed(8)
    for z in (.06, .67, 1.28):
        x = -.46
        while x < .42:
            w, h = random.uniform(.06, .11), random.uniform(.36, .50)
            if not (z == .67 and -.10 < x + w / 2 < .12): box(x + w / 2, .02, z + h / 2, w - .008, .26, h, C(random.choice(('#e2404a', '#3a8ae0', '#ffc23a', '#4ab868', '#8a5ae0', '#ff8a4a'))), bev=.008)
            x += w
def libro(): box(0, 0, .24, .15, .28, .48, C('#fff0c0'), bev=.012); box(0, -.145, .32, .10, .01, .05, C('#e2404a'), bev=0); box(0, -.145, .14, .10, .01, .03, C('#e2404a'), bev=0)
def jarron(): torno([(0, .0), (.13, .0), (.22, .14), (.23, .26), (.12, .44), (.10, .52), (.14, .58), (.11, .58), (.08, .5), (0, .1)], C('#3a6ae0'), 28); ball(0, -.215, .24, .09, C('#ffffff'), (1, .25, 1), 2); [cap((0, 0, .5), (x, y, .92), .012, C('#4ab868')) for x, y in ((-.14, 0), (.12, .05), (0, -.08))]; [ball(x, y, .95, .08, C(k), sub=2) for x, y, k in ((-.15, 0, '#ff6a8a'), (.13, .05, '#ffd23f'), (0, -.09, '#ff8a4a'))]
def chimenea():
    p, q = C('#c86a50'), C('#e8927a'); dos(lambda s: box(s * .62, 0, .62, .28, .40, 1.24, p, bev=.03)); box(0, 0, 1.22, 1.56, .46, .20, q, bev=.03); box(0, .02, 1.36, 1.72, .54, .09, C(MO), bev=.03); box(0, .17, .55, 1.0, .05, 1.1, C('#2a1a24'), bev=0); box(0, .02, .04, 1.0, .40, .08, C('#6a4a50'), bev=0); [cap((-.28, y, z), (.28, y + .03, z), .06, C(MA)) for y, z in ((-.05, .14), (.08, .15), (.01, .25))]; [box(s * .62, -.205, .22 + i * .25, .24, .01, .20, q, bev=.02) for s in (-1, 1) for i in range(4)]; box(0, .05, 2.6, 1.0, .30, 2.4, p, bev=.02)
def rejilla(): m = C('#4a4660'); [box(x, 0, .40, .03, .03, .74, m, bev=0) for x in [-.42 + i * .12 for i in range(8)]]; [box(0, 0, z, .92, .04, .04, m, bev=0) for z in (.05, .42, .76)]
def vitrina(): m = C(MO); box(0, .16, .85, .92, .05, 1.70, C('#5a3420'), bev=0); [box(0, 0, z, .92, .40, .06, m, bev=.01) for z in (.03, .58, 1.10, 1.68)]; dos(lambda s: box(s * .45, 0, .85, .07, .42, 1.70, m, bev=.02)); [cyl((x, 0, z), (x, 0, z + .04), .10, C('#ffffff'), n=16) for x, z in ((-.2, 1.13), (.18, .61))]; torno([(0, 1.14), (.05, 1.14), (.03, 1.2), (.10, 1.34), (.08, 1.34), (0, 1.22)], C(ORO), 16); ball(-.2, 0, .70, .09, C('#ff8ad0'), sub=2)
def vit_p(): m = C(MO); [box(.43, 0, z, .86, .04, .07, m, bev=.01) for z in (.05, 1.62)]; [box(x, 0, .84, .07, .04, 1.62, m, bev=.01) for x in (.035, .825)]; box(.43, .01, .84, .74, .012, 1.52, C('#bfe8ff'), bev=0); ball(.76, -.05, .84, .04, C(ORO), sub=2)
# ---- entrada
def felpudo(): box(0, -.32, .02, 1.05, .64, .04, C('#8a9a4a'), bev=.012); box(0, -.32, .04, .90, .50, .012, C('#b8c86a'), bev=0); [box(-.24 + i * .16, -.32, .048, .06, .22, .006, C('#5a6a2a'), bev=0) for i in range(4)]
def paraguero(): cyl((0, 0, 0), (0, 0, .62), .20, C('#c8703a'), .23, 24); toro((0, 0, .62), .23, .03, C(ORO), n=24); cyl((0, 0, .615), (0, 0, .62), .20, C(NG), n=24)
def paraguas(): cyl((0, 0, -.1), (0, 0, 1.05), .02, C(NG), n=8); torno([(.02, .20), (.09, .45), (.10, .80), (.03, .92)], C(W), 12); toro((.07, 0, 1.05), .07, .02, C(MA), (90, 0, 0), n=16)
def perchero(): box(0, 0, 0, 1.7, .08, .16, C(MA), bev=.03); [cap((x, -.05, 0), (x, -.18, .05), .025, C(ORO)) for x in (-.6, -.2, .2, .6)]
def abrigo(): m = C(W); box(0, 0, -.62, .50, .20, .98, m, bev=.09); ball(0, 0, -.12, .22, m, (1.2, .5, .7), 2); dos(lambda s: cap((s * .24, 0, -.22), (s * .33, -.02, -.78), .09, m, .08)); box(0, -.105, -.62, .02, .01, .90, C('#3a2a4a'), bev=0); [ball(.05, -.11, z, .025, C(ORO), sub=1) for z in (-.35, -.6, -.85)]
def zapatero(): m = C('#f0d0a0'); box(0, 0, .44, 1.15, .40, .88, m, bev=.03); box(0, 0, .90, 1.22, .46, .06, C(MA), bev=.02); box(0, -.19, .44, 1.02, .03, .74, C('#5a3420'), bev=0); [ball(x, -.16, z, .10, C(k), (.7, 1.2, .6), 2) for x, z, k in ((-.32, .24, '#e2404a'), (-.12, .24, '#e2404a'), (.18, .24, '#3a6ae0'), (.36, .24, '#3a6ae0'), (-.2, .60, '#4ab868'), (.0, .60, '#4ab868'))]
def zap_p(): box(0, 0, .37, 1.0, .05, .74, C(W), bev=.02); [box(0, -.03, z, .84, .012, .05, C('#d0a878'), bev=0) for z in (.16, .28, .40, .52)]; ball(0, -.05, .65, .04, C(ORO), sub=2)
def maceta(): torno([(0, 0), (.17, 0), (.24, .36), (.27, .36), (.27, .44), (.22, .44), (0, .40)], C('#d86a4a'), 24); [cap((0, 0, .4), (.38 * co(a), .30 * se(a), z), .035, C('#4ab868'), .09) for a, z in ((.4, .95), (1.5, 1.2), (2.7, .9), (3.8, 1.05), (5.2, 1.1))]; ball(0, 0, 1.05, .16, C('#5ad07a'), (1, 1, 1.4), 2)
def espejo(): toro((0, 0, 0), .42, .06, C(ORO), (90, 0, 0), n=36); cyl((0, .02, 0), (0, -.01, 0), .41, C('#c8ecff'), n=36); box(-.1, -.02, .08, .05, .01, .42, C('#ffffff'), (0, 35, 0), 0); box(.05, -.02, .02, .03, .01, .30, C('#ffffff'), (0, 35, 0), 0)
def buzon(): box(0, 0, .22, .52, .26, .44, C('#e2404a'), bev=.04); box(0, -.135, .33, .30, .01, .05, C(NG), bev=0); box(0, -.12, .16, .40, .02, .20, C('#5a1a2a'), bev=0)
def buz_p(): box(0, 0, .10, .42, .03, .22, C('#ff6a6a'), bev=.02); box(0, -.02, .10, .05, .01, .08, C(ORO), bev=0)
def reloj(): m = C(MO); box(0, 0, .90, .60, .34, 1.80, m, bev=.04); ball(0, 0, 1.84, .22, m, (1.25, .75, .6), 3); cyl((0, -.17, 1.42), (0, -.19, 1.42), .21, C('#fff4e2'), n=30); [box(0, -.20, 1.42 + z / 2, .02, .01, z, C(NG), (0, a, 0), 0) for z, a in ((.14, 0), (.10, 60))]; box(0, -.165, .72, .42, .02, .84, C('#3a2020'), bev=0); cyl((0, -.17, .85), (0, -.17, .5), .012, C(ORO), n=6); cyl((0, -.18, .45), (0, -.16, .45), .08, C(ORO), n=18)
def rel_p(): m = C(MA); [box(.23, 0, z, .46, .03, .05, m, bev=.01) for z in (.03, .87)]; [box(x, 0, .45, .05, .03, .88, m, bev=.01) for x in (.025, .435)]; box(.23, .005, .45, .38, .01, .80, C('#bfe8ff'), bev=0); ball(.41, -.03, .45, .025, C(ORO), sub=1)
def altillo(): m = C('#f0d0a0'); box(0, 0, .30, 1.10, .36, .60, m, bev=.03); box(0, -.17, .30, .98, .03, .48, C('#5a3420'), bev=0); [box(x, -.15, .18, .24, .04, .20, C(k), bev=.01) for x, k in ((-.25, '#4ab8ff'), (.10, '#ff8a4a'))]
def alt_p(): box(0, 0, -.24, .98, .04, .48, C(W), bev=.02); ball(0, -.04, -.40, .035, C(ORO), sub=2)
# ---- cosas que se encuentran
def llavec(): m = C('#ffd23f'); toro((0, 0, .28), .11, .035, m, (90, 0, 0), n=22); cyl((0, 0, .18), (0, 0, -.16), .03, m, n=10); [box(.06, 0, z, .10, .05, .05, m, bev=.008) for z in (-.13, -.03)]
def mando(): box(0, 0, 0, .46, .12, .30, C('#3a3a5a'), bev=.05); [cyl((s * .13, -.05, .01), (s * .13, -.10, .01), .05, C(k), n=14) for s, k in ((-1, '#ff5a5a'), (1, '#4ad08a'))]; cyl((.15, 0, .14), (.15, 0, .48), .012, C('#c8d0e0'), n=6); ball(.15, 0, .49, .03, C('#ff5a5a'), sub=2)
def coche_j(): m = C('#ff4a4a'); box(0, 0, .18, .46, .84, .18, m, bev=.07); box(0, .08, .33, .36, .40, .18, C('#8ad4ff'), bev=.07); box(0, .08, .43, .30, .30, .04, m, bev=.02); [(cyl((s * .20, y, .12), (s * .29, y, .12), .12, C(NG), n=18), cyl((s * .29, y, .12), (s * .30, y, .12), .06, C(ORO), n=12)) for s in (-1, 1) for y in (-.27, .27)]; dos(lambda s: ball(s * .14, -.42, .20, .05, C('#fff0a0'), sub=2)); cyl((-.14, .3, .3), (-.14, .3, .72), .01, C('#c8d0e0'), n=6); box(-.07, .3, .68, .14, .01, .08, C('#ffd23f'), bev=0)
# ---- callejón
def cubo(): m = C('#4a8a6a'); box(0, 0, .55, 1.10, .74, .92, m, bev=.05); box(0, -.02, 1.05, 1.18, .84, .12, C('#3a6e56'), bev=.04); [box(x, -.38, .55, .06, .03, .74, C('#3a6e56'), bev=0) for x in (-.35, 0, .35)]; [cyl((x, -.2, .08), (x + .08, -.2, .08), .09, C(NG), n=12) for x in (-.4, .32)]; box(0, -.39, .80, .34, .02, .14, C('#fff4e2'), bev=.01)
def bolsa(): m = C('#3a3650'); ball(0, 0, .26, .30, m, (1, .9, .9), 3); ball(.05, 0, .53, .09, m, (1, 1, 1), 2); [cap((.05, 0, .54), (.05 + x, 0, .68), .025, m) for x in (-.08, .08)]; ball(-.12, -.22, .32, .05, C('#6a6688'), (1, .3, 1), 2)
def cajac(): m = C('#c89858'); box(0, 0, .30, .74, .60, .60, m, bev=.02); box(0, 0, .603, .14, .60, .008, C('#f0d8a0'), bev=0); dos(lambda s: box(s * .46, 0, .58, .24, .58, .02, C('#b88848'), (0, s * 28, 0), 0)); box(-.15, -.305, .25, .20, .01, .20, C('#a87840'), bev=0)
def latas(): [cyl((x, y, 0), (x, y, .22), .08, C(k), n=14) for x, y, k in ((0, 0, '#e2404a'), (.2, .05, '#c8d0e0'))]; cyl((-.28, .1, .08), (-.06, .16, .08), .08, C('#ffc23a'), n=14)
# ---- bajo los muebles (francotirador)
def bloque(): box(0, 0, .5, 1, .5, 1.0, C(W), bev=.05); box(0, -.26, .5, .72, .02, .72, C('#ffffff'), bev=.02)
def patam(): torno([(0, 0), (.16, 0), (.17, .08), (.10, .20), (.14, .55), (.20, .95), (.20, 2.6), (0, 2.6)], C(MA), 20)
def librot(): [box(0, 0, .12 + i * .23, 1.05 - i * .06, .70, .20, C(k), (0, 0, a), .02) for i, (k, a) in enumerate((('#e2404a', 3), ('#3a8ae0', -4), ('#ffc23a', 2)))]
def soldadito():   # soldado de plástico, de pie; blanco: se tiñe
    m = C(W); cyl((0, 0, 0), (0, 0, .05), .24, m, n=22); dos(lambda s: cap((s * .08, 0, .08), (s * .07, 0, .34), .06, m)); box(0, 0, .48, .27, .18, .30, m, bev=.05); ball(0, -.01, .74, .115, m, sub=3); ball(0, .0, .80, .14, m, (1, 1.08, .62), 3); dos(lambda s: cap((s * .15, 0, .58), (s * .06, -.18, .50), .05, m)); cap((-.12, -.20, .44), (.12, -.34, .58), .025, m); box(0, -.095, .55, .08, .01, .08, C('#ffe070'), bev=0)
def tanquito(): m = C(W); box(0, 0, .26, .86, 1.0, .26, m, bev=.06); dos(lambda s: (box(s * .42, 0, .17, .20, 1.12, .28, C('#4a4a5a'), bev=.10), [cyl((s * .52, y, .16), (s * .54, y, .16), .09, m, n=14) for y in (-.36, -.12, .12, .36)])); cyl((0, .05, .38), (0, .05, .60), .27, m, .23, 24); cyl((0, -.15, .50), (0, -.80, .54), .055, m, n=14); cyl((0, -.76, .54), (0, -.86, .545), .08, m, n=14); ball(0, .08, .62, .10, m, (1, 1, .5), 2)
def avioncito(): m = C(W); cap((0, -.42, 0), (0, .42, .03), .13, m, .07); box(0, -.10, .01, 1.35, .30, .05, m, bev=.02); box(0, .42, .05, .50, .16, .04, m, bev=.015); box(0, .44, .17, .04, .18, .24, m, bev=.015); ball(0, -.12, .12, .10, C('#8ad4ff'), (1, 1.4, .8), 2); dos(lambda s: cyl((s * .40, -.10, .035), (s * .40, -.10, .045), .09, C('#ffe070'), n=14))
def helice(): box(0, 0, 0, .52, .02, .05, C(NG), bev=.01); ball(0, -.03, 0, .05, C('#ffc23a'), sub=2)
# ---- la calle de las casas (lo blanco se tiñe)
def casa_m(): box(0, 0, .55, 1.0, .85, 1.10, C(W), bev=.02); box(0, -.44, .03, 1.02, .06, .06, C('#c8bcd8'), bev=0)
def casa_t(): mesh([(-.62, -.55, 1.06), (.62, -.55, 1.06), (.62, .55, 1.06), (-.62, .55, 1.06), (-.62, 0, 1.66), (.62, 0, 1.66)], [(0, 1, 5, 4), (2, 3, 4, 5), (1, 2, 5), (3, 0, 4), (0, 3, 2, 1)], C(W)); [box(0, -.55 + i * .135, 1.075 + i * .147, 1.26, .03, .03, C('#d8d0e4'), (-47, 0, 0), 0) for i in range(4)]
def casa_p(): box(0, -.44, .27, .28, .05, .54, C(W), bev=.02); ball(.09, -.475, .27, .022, C(ORO), sub=1); box(0, -.52, .03, .40, .22, .06, C('#b8acc8'), bev=.01)
def casa_v(): box(0, -.44, 0, .27, .04, .27, C('#fff4e2'), bev=.01); box(0, -.462, 0, .21, .01, .21, C('#ffe68a'), bev=0); [box(*q, C('#fff4e2'), bev=0) for q in ((0, -.47, 0, .02, .01, .21), (0, -.47, 0, .21, .01, .02))]
def casa_c(): box(.30, .12, 1.52, .17, .17, .46, C('#c86a50'), bev=.01); box(.30, .12, 1.76, .23, .23, .06, C('#8a4a40'), bev=.01)
def casa_a(): cyl((0, 0, 0), (0, 0, .42), .05, C(MO), n=10); [ball(x, y, z, r, C(k), sub=3) for x, y, z, r, k in ((0, 0, .66, .27, '#3aa05a'), (.10, -.06, .86, .19, '#4ab868'), (-.11, .02, .88, .18, '#329050'))]
def casa_b(): cyl((0, 0, 0), (0, 0, .30), .02, C(MO), n=8); box(0, 0, .37, .14, .24, .14, C('#e2404a'), bev=.04); box(.085, .02, .45, .015, .03, .14, C('#ffd23f'), bev=0)
def acera(): box(0, 0, -.06, 1.0, 1.0, .12, C(W), bev=.02)
# ---- feria y costura
def tablero(): box(0, 0, 0, 3.6, .10, .16, C(MA), bev=.03); [box(-1.5 + i * .6, -.055, -.16, .30, .02, .22, C('#e2404a') if i % 2 else C('#fff4e2'), bev=.01) for i in range(6)]
def flecha(): cyl((0, -.62, 0), (0, .5, 0), .026, C(MC), n=10); cyl((0, -.62, 0), (0, -.72, 0), .06, C('#ff5a4a'), .11, 16); [box(.07 * co(a), .44, .07 * se(a), .12 * abs(co(a)) + .012, .20, .12 * abs(se(a)) + .012, C('#e2404a'), bev=0) for a in (0, math.pi / 2, math.pi, -math.pi / 2)]
def bola_f(): ball(0, 0, 0, .20, C(W), sub=3); toro((0, 0, 0), .20, .03, C('#fff4e2'), (90, 0, 0), n=26)
def boleto(): box(0, 0, 0, .40, .03, .22, C('#ffd23f'), bev=.02); box(0, -.02, 0, .26, .01, .12, C('#e2404a'), bev=.01)
def premio(): box(0, 0, .16, .30, .30, .30, C(W), bev=.03); box(0, 0, .16, .06, .31, .31, C(ORO), bev=0); box(0, 0, .16, .31, .06, .31, C(ORO), bev=0); dos(lambda s: ball(s * .07, 0, .35, .07, C(ORO), (1, .5, .7), 2))
L = '''pared zocalo lado tablon losa ventana barra cortina cama almohada faldon cajonera cajon baul_c baul_t alfo cuadro taburete lampara puerta hoja sofa cojin mesita revista tele libreria libro jarron chimenea rejilla vitrina vit_p
felpudo paraguero paraguas perchero abrigo zapatero zap_p maceta espejo buzon buz_p reloj rel_p altillo alt_p llavec mando coche_j cubo bolsa cajac latas bloque patam librot soldadito tanquito avioncito helice casa_m casa_t casa_p casa_v casa_c casa_a casa_b acera tablero flecha bola_f boleto premio'''.split()
if __name__ == '__main__':
    nuevo(); [pieza(n, globals()[n]) for n in L]
    sale('hist_juguetes'); print(os.path.getsize(A + 'models/hist_juguetes.glb') // 1024, 'KB')
