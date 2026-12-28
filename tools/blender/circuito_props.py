# Piezas 3D de los minijuegos de «Circuito Prime» (js/historia3d_circuito.js). Colores en los vértices; lo blanco se tiñe en el juego. Miran a -Y.
#   python3.11 circuito_props.py   → assets/models/hist_circuito.glb
import sys, os, math, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from casino_props import *
MA, MO, MC, AC, AO = '#a8683a', '#6e3f22', '#d09a5c', '#aab4d8', '#5a6290'
r_ = random.uniform
# ---- laboratorio
def losa_l(): box(0, 0, -.05, .98, .98, .10, C(W), bev=.03)
def muro_l(): box(0, 0, .30, 1, .24, .60, C('#5a5a9a'), bev=.03); box(0, 0, .63, 1.02, .32, .09, C('#8a88c8'), bev=.03); box(0, -.13, .38, 1, .02, .07, C('#ffc84a'), bev=0)
def espejo():   # largo 1 a lo largo de X (se estira)
    box(0, 0, .30, 1.0, .07, .46, C('#c8f4ff'), bev=.01); box(0, 0, .56, 1.04, .13, .07, C(ORO), bev=.02); box(0, 0, .05, 1.04, .15, .10, C(AO), bev=.02); dos(lambda s: cyl((s * .5, 0, 0), (s * .5, 0, .64), .07, C(ORO), n=14))
def mesa_l():
    m, t = C('#e8ecfa'), C('#6a72b0'); box(0, 0, .40, 1.0, .50, .07, m, bev=.02); [box(x, 0, .19, .28, .44, .38, t, bev=.02) for x in (-.34, .34)]; [box(x, -.225, z, .16, .02, .03, C(ORO), bev=0) for x in (-.34, .34) for z in (.14, .28)]
    cyl((-.3, .05, .43), (-.3, .05, .52), .07, C('#5ad8ff'), .035, 14); cyl((-.3, .05, .52), (-.3, .05, .60), .03, C('#dff6ff'), n=10); box(.22, .05, .55, .32, .05, .22, C('#2a2f5a'), bev=.02); box(.22, .02, .55, .27, .01, .17, C('#6af0c0'), bev=0); cyl((0, -.1, .43), (0, -.1, .56), .025, C('#ff6ab0'), n=10)
def tubo():
    cyl((0, 0, 0), (0, 0, .16), .30, C(AO), .27, 26); cyl((0, 0, .16), (0, 0, .95), .22, C(W), n=26); cyl((0, 0, .95), (0, 0, 1.10), .27, C(AO), .22, 26); [toro((0, 0, z), .235, .022, C(ORO), n=26) for z in (.18, .93)]
def humo(): ball(0, 0, 0, .3, C(W), sub=2); [ball(.25 * co(a), .25 * se(a), r_(-.1, .1), r_(.14, .20), C(W), sub=2) for a in [i * 1.05 for i in range(6)]]
# ---- sombreros
def sombre():   # como el de Ogul: de mago, con la punta doblada
    m = C('#5a36b8'); k = C('#8a5ae8'); torno([(0, .05), (.50, .03), (.52, .05), (.50, .08), (.30, .10), (.27, .16), (.22, .34), (.16, .52), (.11, .66)], m, 30); ball(.02, 0, .67, .11, m, (1, 1, .8), 3); cap((.03, 0, .69), (.17, -.02, .82), .085, m, .05); cap((.17, -.02, .82), (.30, -.04, .80), .05, m, .02)
    toro((0, 0, .15), .275, .035, C(ORO), s=(1, 1, 1.6), n=28); box(0, -.29, .15, .13, .03, .11, C(ORO), bev=.01); box(0, -.31, .15, .06, .02, .05, m, bev=0); [ball(.30 * co(a) * f, .30 * se(a) * f, z, .022, k, sub=1) for a, f, z in ((-1.9, .75, .40), (-1.0, .70, .46), (-2.4, .55, .56), (-.4, .78, .36))]
def bolita_h(): ball(0, 0, 0, .13, C('#ff4a6a'), sub=3); ball(-.045, -.09, .06, .03, C('#ffd8e0'), sub=2)
def mesa_h():   # tablero con mantel
    box(0, 0, -.08, 3.9, 1.9, .16, C(MO), bev=.04); box(0, 0, .005, 3.7, 1.72, .02, C('#c8283a'), bev=0); [box(0, s * .82, .018, 3.7, .06, .01, C(ORO), bev=0) for s in (-1, 1)]; [box(s * 1.80, 0, .018, .06, 1.72, .01, C(ORO), bev=0) for s in (-1, 1)]
    [ball(-1.75 + i * .25, -.95, -.10, .125, C('#e23a4c') if i % 2 else C('#fff0d8'), (1, .35, 1.2), 2) for i in range(15)]; box(0, .1, -.7, 3.5, 1.5, 1.1, C('#7a3a24'), bev=.03); [box(-1.5 + i * .6, -.67, -.72, .04, .03, 1.0, C(MO), bev=0) for i in range(6)]
# ---- cementerio
def lapida(): m = C('#8f8cc0'); box(0, 0, .06, .62, .34, .12, C('#6f6ca4'), bev=.03); box(0, 0, .36, .46, .16, .52, m, bev=.03); cyl((0, -.08, .60), (0, .08, .60), .23, m, n=26); box(0, -.09, .48, .05, .03, .26, C('#5a5890'), bev=0); box(0, -.09, .53, .17, .03, .05, C('#5a5890'), bev=0)
def lapida2(): m = C('#a09cd0'); box(0, 0, .05, .56, .32, .10, C('#6f6ca4'), bev=.03); box(0, 0, .40, .13, .13, .66, m, bev=.03); box(0, 0, .53, .42, .13, .13, m, bev=.03); ball(.2, -.12, .10, .08, C('#4a9a7a'), sub=2)
def alma():   # fantasmita: mira a -Y
    m = C(W); ball(0, 0, .42, .20, m, (1, .92, 1), 3); torno([(.198, .42), (.21, .28), (.235, .14), (.20, .12), (0, .16)], m, 20); [ball(.185 * co(a), .185 * se(a), .13, .062, m, sub=2) for a in [i * math.pi / 3 for i in range(6)]]; dos(lambda s: (ball(s * .07, -.172, .45, .034, C('#22304a'), (1, .5, 1.35), 2), ball(s * .125, -.155, .385, .024, C('#ff9ab8'), (1.2, .4, .8), 2))); ball(0, -.185, .375, .022, C('#22304a'), (1, .5, 1.2), 2); dos(lambda s: ball(s * .22, -.04, .30, .055, m, (1.3, .9, .9), 2))
def red(): m = C(MC); cyl((0, 0, -.55), (0, 0, .30), .026, m, n=10); toro((0, 0, .52), .22, .026, C(ORO), (90, 0, 0), n=26); [line([(x, 0, .52 - math.sqrt(max(0, .046 - x * x))), (x * .5, .24, .52), (x, 0, .52 + math.sqrt(max(0, .046 - x * x)))], .008, C(W)) for x in (-.14, -.07, 0, .07, .14)]; [line([(-math.sqrt(max(0, .046 - z * z)), 0, .52 + z), (0, .24, .52 + z * .5), (math.sqrt(max(0, .046 - z * z)), 0, .52 + z)], .008, C(W)) for z in (-.14, -.07, 0, .07, .14)]
def arbolc():
    m = C('#4a3868'); cap((0, 0, 0), (.06, 0, .8), .14, m, .09); cap((.06, 0, .8), (-.10, .05, 1.5), .09, m, .05); [cap(a, b, .05, m, .02) for a, b in (((.05, 0, .75), (.55, 0, 1.15)), ((.55, 0, 1.15), (.62, 0, 1.45)), ((.0, 0, 1.0), (-.5, .05, 1.3)), ((-.5, .05, 1.3), (-.72, .02, 1.28)), ((-.05, .03, 1.35), (.25, 0, 1.72)), ((-.10, .05, 1.5), (-.3, .05, 1.85)))]
def verja(): m = C('#3a3a66'); [(cyl((x, 0, 0), (x, 0, .62), .026, m, n=8), cyl((x, 0, .62), (x, 0, .74), .045, m, .005, 8)) for x in (-.4, -.2, 0, .2, .4)]; [cyl((-.5, 0, z), (.5, 0, z), .026, m, n=8) for z in (.16, .50)]
def farolc(): m = C('#3a3a66'); cyl((0, 0, 0), (0, 0, .08), .14, m, .10, 16); cyl((0, 0, .05), (0, 0, .95), .035, m, n=10); box(0, 0, 1.09, .19, .19, .24, C('#ffd86a'), bev=.02); [box(x, y, 1.09, .03, .03, .28, m, bev=0) for x in (-.1, .1) for y in (-.1, .1)]; cyl((0, 0, 1.22), (0, 0, 1.38), .17, m, .02, 4)
# ---- circuito: coche rival (chasis blanco: se tiñe), con piloto; mira a -Y
def coche_r():
    m, k, g = C(W), C('#23202e'), C('#aab4d0'); box(0, .02, .15, .34, .98, .15, m, bev=.06); ball(0, -.45, .15, .17, m, (1, 1.35, .52), 3); box(0, .30, .24, .26, .34, .16, m, bev=.06); box(0, -.60, .09, .62, .13, .035, k, bev=.01); box(0, .52, .36, .56, .13, .04, k, bev=.01); dos(lambda s: (box(s * .27, .52, .30, .03, .16, .17, m, bev=.01), box(s * .22, .08, .13, .14, .40, .12, m, bev=.04)))
    [(cyl((s * .24, y, .13), (s * .40, y, .13), .135, k, n=20), cyl((s * .40, y, .13), (s * .408, y, .13), .07, g, n=14)) for s in (-1, 1) for y in (-.36, .36)]; ball(0, .06, .33, .115, C('#fff4e2'), sub=3); box(0, -.045, .335, .17, .04, .06, C('#2a3a6a'), bev=.015)
def grada():   # 3 × 1: tribuna con gente de bolitas
    random.seed(4); b = C('#6a62a8'); [box(0, .15 + i * .35, .14 + i * .22, 3.0, .36, .28 + i * .44, b, bev=.02) for i in range(3)]; [(ball(-1.35 + j * .30 + r_(-.04, .04), .15 + i * .35, .28 + i * .44 + .22, .085, C(random.choice(('#ffd8b0', '#e8b088', '#a8704a'))), sub=2), ball(-1.35 + j * .30, .15 + i * .35, .28 + i * .44 + .09, .11, C(random.choice(('#ff5a5a', '#4ab8ff', '#ffd23f', '#7ae06a', '#ff8ad0', '#fff4e2'))), (1, .8, 1), 2)) for i in range(3) for j in range(10)]
    [cyl((x, 1.0, 0), (x, 1.0, 2.1), .04, C(AO), n=8) for x in (-1.4, 0, 1.4)]; box(0, .55, 2.14, 3.2, 1.25, .08, C('#e2404a'), (8, 0, 0), .02); [box(-1.35 + i * .54, -.06, 2.02, .27, .02, .16, C('#fff4e2') if i % 2 else C('#e2404a'), bev=0) for i in range(6)]
def goma(): [toro((0, 0, .07 + i * .13), .13, .07, C(('#23202e', '#e8ecfa', '#e2404a')[i]), n=20) for i in range(3)]
def meta():   # arco de meta: 2.6 de ancho
    m = C('#e2404a'); dos(lambda s: (cyl((s * 1.35, 0, 0), (s * 1.35, 0, 1.5), .07, C(AO), n=12), ball(s * 1.35, 0, 1.55, .11, C(ORO), sub=2))); box(0, 0, 1.36, 2.7, .10, .38, m, bev=.02); [box(-1.2 + i * .2, -.055, 1.27 + (j) * .17, .2, .02, .17, C('#23202e') if (i + j) % 2 else C('#ffffff'), bev=0) for i in range(13) for j in range(2)]
def arbolk(): cyl((0, 0, 0), (0, 0, .4), .08, C(MO), n=10); [ball(x, y, z, r, C(k), sub=3) for x, y, z, r, k in ((0, 0, .72, .38, '#3aa05a'), (.2, -.1, .92, .25, '#4ab868'), (-.2, .05, .95, .26, '#329050'))]
# ---- taller de juguetes: nudos del enredo (base redonda para agarrarlos)
def peana(): cyl((0, 0, 0), (0, 0, .06), .30, C(W), .27, 28); toro((0, 0, .06), .265, .018, C(ORO), n=28)
def j_oso(): m, n = C('#b8763a'), C('#e8c08a'); ball(0, 0, .26, .19, m, (1, .85, 1.05), 3); ball(0, -.12, .25, .12, n, (1, .5, 1.1), 2); ball(0, -.02, .55, .17, m, sub=3); dos(lambda s: (ball(s * .13, 0, .69, .065, m, sub=2), ball(s * .17, -.06, .32, .07, m, (1, 1, 1.3), 2), ball(s * .11, -.10, .10, .085, m, (1, 1.3, .9), 2), ball(s * .06, -.165, .58, .022, C(NE), sub=1))); ball(0, -.16, .51, .06, n, (1.1, .8, .8), 2); ball(0, -.21, .53, .02, C(NE), sub=1)
def j_robot(): m, a = C('#5ab8f0'), C('#c8d4f0'); box(0, 0, .30, .32, .24, .30, m, bev=.04); box(0, 0, .58, .26, .22, .20, a, bev=.04); dos(lambda s: (box(s * .10, 0, .10, .10, .16, .14, a, bev=.02), box(s * .21, -.02, .32, .08, .11, .24, a, bev=.02), ball(s * .06, -.115, .59, .032, C('#ffe06a'), sub=2))); cyl((0, 0, .68), (0, 0, .78), .012, C(NE), n=6); ball(0, 0, .80, .03, C('#ff4a5a'), sub=2); box(0, -.125, .32, .16, .02, .10, C('#ffc84a'), bev=0)
def j_pato(): m = C('#ffd23f'); ball(0, .04, .22, .20, m, (1, 1.2, .85), 3); ball(0, -.12, .46, .14, m, sub=3); ball(0, .27, .30, .07, m, (1, 1.2, .8), 2); ball(0, -.26, .44, .06, C('#ff8a2a'), (1.2, 1.1, .5), 2); dos(lambda s: (ball(s * .06, -.235, .50, .02, C(NE), sub=1), ball(s * .18, .06, .24, .09, C('#f0b820'), (.4, 1.2, .8), 2)))
def j_peonza(): torno([(0, 0), (.04, .06), (.20, .26), (.24, .34), (.20, .42), (.06, .47), (.035, .62), (0, .63)], C('#e2404a'), 26); [toro((0, 0, z), r, .02, C(ORO), n=26) for z, r in ((.34, .24), (.42, .20))]
def j_soldado(): m = C('#e2404a'); [box(s * .06, 0, .10, .09, .12, .18, C('#2a3a7a'), bev=.02) for s in (-1, 1)]; box(0, 0, .30, .26, .17, .24, m, bev=.04); ball(0, 0, .50, .10, C('#ffd8b0'), sub=3); cyl((0, 0, .55), (0, 0, .76), .105, C('#23202e'), .115, 20); dos(lambda s: (box(s * .16, -.01, .31, .07, .10, .22, m, bev=.02), ball(s * .035, -.09, .50, .014, C(NE), sub=1))); [box(0, -.09, z, .05, .02, .03, C(ORO), bev=0) for z in (.24, .31, .38)]
def j_caja(): box(0, 0, .20, .36, .36, .36, C('#7a5ae0'), bev=.03); [box(0, y, .20, .37, .02, .07, C(ORO), bev=0) for y in (-.18, .18)]; [toro((0, 0, .42 + i * .055), .07, .014, C('#c8d0e0'), n=14) for i in range(4)]; ball(0, 0, .72, .11, C('#ffd8b0'), sub=3); cyl((0, 0, .79), (0, 0, .98), .10, C('#4ac07a'), .01, 16); ball(0, -.11, .71, .03, C('#ff4a5a'), sub=2); dos(lambda s: ball(s * .045, -.095, .75, .015, C(NE), sub=1))
def tabla(): box(0, 0, -.04, .97, 2.4, .08, C(W), bev=.02)
def estanteria(): m = C(MA); [box(0, 0, z, 1.6, .30, .06, m, bev=.01) for z in (.04, .50, .96, 1.40)]; dos(lambda s: box(s * .8, 0, .72, .07, .32, 1.44, m, bev=.01)); random.seed(6); [ball(-.6 + i * .24, -.02, z + .13, .095, C(random.choice(('#ff5a5a', '#4ab8ff', '#ffd23f', '#7ae06a', '#ff8ad0'))), sub=2) if (i + int(z * 10)) % 2 else box(-.6 + i * .24, 0, z + .12, .16, .16, .18, C(random.choice(('#8a5ae8', '#e2404a', '#3aa0e0', '#ffb03a'))), bev=.02) for z in (.07, .53, .99) for i in range(6)]
# ---- el ojo de Ogul: botones y marco
def boton(): cyl((0, 0, 0), (0, 0, .10), .42, C(W), .40, 34); ball(0, 0, .10, .38, C(W), (1, 1, .28), 3)
def marcob(): cyl((0, 0, -.06), (0, 0, .05), .47, C('#3a3a66'), n=34); toro((0, 0, .05), .45, .035, C(ORO), n=34)
def panel(): box(0, 0, -.12, 1, 1, .16, C('#5a5a9a'), bev=.05)
L = 'losa_l muro_l espejo mesa_l tubo humo sombre bolita_h mesa_h lapida lapida2 alma red arbolc verja farolc coche_r grada goma meta arbolk peana j_oso j_robot j_pato j_peonza j_soldado j_caja tabla estanteria boton marcob panel'.split()
if __name__ == '__main__':
    nuevo(); [pieza(n, globals()[n]) for n in L]
    sale('hist_circuito'); print(os.path.getsize(A + 'models/hist_circuito.glb') // 1024, 'KB')
