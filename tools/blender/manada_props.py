# Piezas 3D de los minijuegos de «La Manada Salvaje» (js/historia3d_manada.js). Colores en los vértices; lo blanco se tiñe en el juego. Miran a -Y.
#   python3.11 manada_props.py   → assets/models/hist_manada.glb
import sys, os, math, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from casino_props import *
MA, MO, MC, NV, PZ, PO = '#a8683a', '#6e3f22', '#d09a5c', '#f2f8ff', '#8a8fb0', '#6c7196'
r_ = random.uniform
# ---- entrenamiento: muñeco de madera, diana y dibujos
def maniqui():
    a, b = C(MC), C(MO); cyl((0, 0, 0), (0, 0, .10), .34, b, .30, 18); cyl((0, 0, .1), (0, 0, .5), .08, b, n=12); torno([(0, .42), (.24, .44), (.32, .72), (.27, 1.02), (.12, 1.10), (0, 1.10)], a, 22); [toro((0, 0, z), r, .022, b, n=24) for z, r in ((.55, .283), (.92, .295))]; ball(0, 0, 1.30, .23, a, (1, .95, 1), 3); cyl((-.52, 0, .90), (.52, 0, .90), .065, b, n=12); dos(lambda s: (ball(s * .54, 0, .90, .095, a, sub=2), ball(s * .085, -.21, 1.34, .032, C(NE), (1, .6, 1.4), 2))); line([(-.07, -.222, 1.22), (0, -.232, 1.20), (.07, -.222, 1.22)], .014, C(NE))
def diana_m(): cyl((0, .03, 0), (0, -.03, 0), .21, C(W), n=30)
def aro_m(): toro((0, 0, 0), .23, .035, C(W), (90, 0, 0), n=30)
def s_copo(): m = C(W); [line([(-.15 * co(a), 0, -.15 * se(a)), (.15 * co(a), 0, .15 * se(a))], .018, m) for a in (0.524, 1.571, 2.618)]; [[line([(.09 * co(a), 0, .09 * se(a)), (.09 * co(a) + .05 * co(a + d), 0, .09 * se(a) + .05 * se(a + d))], .013, m) for d in (-.8, .8)] for a in [.524 + i * 1.047 for i in range(6)]]
def s_hueso(): m = C(W); line([(-.09, 0, -.07), (.09, 0, .07)], .035, m); [ball(x, 0, z, .048, m, (1, .6, 1), 2) for x, z in ((-.13, -.06), (-.08, -.12), (.13, .06), (.08, .12))]
def s_aleta(): m = C(W); mesh([(-.14, 0, -.12), (.14, 0, -.12), (.10, 0, .02), (.12, 0, .16), (-.02, 0, .08), (-.10, 0, -.02)] + [(-.14, .03, -.12), (.14, .03, -.12), (.10, .03, .02), (.12, .03, .16), (-.02, .03, .08), (-.10, .03, -.02)], [(0, 1, 2, 3, 4, 5), (11, 10, 9, 8, 7, 6)] + [(i, i + 6, (i + 1) % 6 + 6, (i + 1) % 6) for i in range(6)], m)
# ---- nieve
def roca_n(): m = C(PZ); random.seed(3); rock(0, 0, .22, .42, m, seed=4, amp=.3, sub=2); rock(.28, -.10, .12, .24, C(PO), seed=9, amp=.3, sub=2); ball(-.02, .02, .52, .27, C(NV), (1.1, 1, .42), 3)
def pino_n(): cyl((0, 0, 0), (0, 0, .4), .10, C(MO), n=10); [(cyl((0, 0, .28 + .38 * i), (0, 0, .92 + .38 * i), .52 - .13 * i, C('#2f7a72'), .02, 14), cyl((0, 0, .52 + .38 * i), (0, 0, .94 + .38 * i), .335 - .085 * i, C(NV), .02, 14)) for i in range(3)]
def bola_n(): random.seed(2); rock(0, 0, 0, .5, C(W), seed=7, amp=.07, sub=3, smooth=True)
def valla_n(): m = C(MA); [cyl((x, 0, 0), (x, 0, .46), .05, m, n=8) for x in (-.5, .5)]; [cyl((-.55, 0, z), (.55, 0, z), .035, m, n=8) for z in (.18, .36)]; [ball(x, 0, .48, .08, C(NV), (1, 1, .6), 2) for x in (-.5, .5)]
# ---- la calle del casino
def poste(): o = C(ORO); cyl((0, 0, 0), (0, 0, .05), .17, o, .13, 22); cyl((0, 0, .05), (0, 0, .72), .035, o, n=12); ball(0, 0, .77, .08, o)
def alfombra(): box(0, 0, .012, 1, 1, .024, C('#c8283a'), bev=0); [box(s * .46, 0, .026, .05, 1, .008, C(ORO), bev=0) for s in (-1, 1)]
def fachada():
    box(0, .5, 1.4, 2.0, 1.0, 2.8, C(W), bev=.04); box(0, .45, 2.86, 2.14, 1.16, .14, C('#3a2f5a'), bev=.03)
    for z in (.95, 1.95):
        for x in (-.55, .55): box(x, -.01, z, .52, .06, .66, C('#4a3f7a'), bev=.02); box(x, -.04, z, .42, .04, .56, C('#ffe08a'), bev=0); box(x, -.065, z, .03, .02, .56, C('#4a3f7a'), bev=0); box(x, -.05, z - .37, .60, .12, .06, C('#4a3f7a'), bev=.01)
def farola(): m = C('#2f2c58'); cyl((0, 0, 0), (0, 0, .14), .15, m, .09, 16); cyl((0, 0, .1), (0, 0, 1.75), .04, m, n=10); ball(0, 0, 1.90, .16, C('#fff0b0'), (1, 1, 1.15), 3); cyl((0, 0, 2.05), (0, 0, 2.14), .16, m, .03, 16)
# ---- la salida de la cueva
def pilar():
    a, b = C('#7a6fc0'), C('#5a509a'); random.seed(6); n = 14; V, F = [], []; Z = [0, -.10, -.30, -.9, -1.8, -3.0, -4.6, -6.5]; Q = [.92, 1.0, .97, .80, .72, .78, .70, .9]
    for j, (z, q) in enumerate(zip(Z, Q)): [V.append((.5 * q * co(6.2832 * i / n) * (1 + (r_(-.07, .07) if j > 1 else 0)), .5 * q * se(6.2832 * i / n) * (1 + (r_(-.07, .07) if j > 1 else 0)), z + (r_(-.06, .06) if j > 1 else 0))) for i in range(n)]
    F = [(j * n + i, (j + 1) * n + i, (j + 1) * n + (i + 1) % n, j * n + (i + 1) % n) for j in range(len(Z) - 1) for i in range(n)]; mesh(V, F, b); cyl((0, 0, -.14), (0, 0, .0), .49, a, .46, n)
def gema_m(): crystal(0, 0, 0, 1.0, .20, C(W), (0, 0), 6); crystal(.20, -.08, 0, .55, .13, C(W), (0, 20), 6); crystal(-.18, -.05, 0, .42, .11, C(W), (0, -24), 6)
def estalac(): cyl((0, 0, 0), (0, 0, -1.6), .34, C('#4a4288'), .02, 9, False)
def salida_c(): a, b = C('#8a7fd0'), C('#6a5fb0'); [rock(1.5 * co(q), 0, .2 + 1.9 * se(q), .52, a if i % 2 else b, seed=i + 1, amp=.3, sub=2) for i, q in enumerate([k * math.pi / 8 for k in range(9)])]
# ---- la casita
def piedra(): rock(0, 0, .15, .23, C('#a8a4bc'), seed=3, amp=.25, sub=2)
def tronco(): cyl((-.40, 0, .13), (.40, 0, .13), .13, C(MA), n=16); [cyl((s * .40, 0, .13), (s * .412, 0, .13), .11, C('#e8c08a'), n=16) for s in (-1, 1)]; [toro((s * .412, 0, .13), .055, .010, C(MA), (0, 90, 0), n=14) for s in (-1, 1)]
def rama(): m = C(MO); line([(-.36, 0, .05), (-.1, .03, .08), (.36, -.03, .06)], .035, m); line([(-.05, .03, .08), (.10, .18, .10)], .022, m); line([(.12, 0, .07), (.24, -.15, .08)], .02, m); ball(.12, .2, .11, .07, C('#6cc24a'), (1.3, .8, .5), 2)
def hoja():
    for k, (g, c_) in enumerate(((0, '#5fb84a'), (2.1, '#4aa03e'), (4.2, '#7ccc58'))): V = [(0, 0, .03), (.12, .10, .10), (.10, .28, .10), (0, .42, .05), (-.10, .28, .10), (-.12, .10, .10), (0, .22, .06)]; o = mesh([(x * co(g) - y * se(g), x * se(g) + y * co(g), z + .012 * k) for x, y, z in V], [(0, 1, 6), (1, 2, 6), (2, 3, 6), (3, 4, 6), (4, 5, 6), (5, 0, 6)], C(c_))
def c_base(): random.seed(4); box(0, 0, .05, 2.0, 1.8, .10, C('#8a86a0'), bev=.03); [rock(x + r_(-.03, .03), y, .13, .20, C(('#a8a4bc', '#96a0b4', '#b8b0c0')[i % 3]), seed=i, amp=.2, sub=2) for i, (x, y) in enumerate([(-.95 + .27 * k, s * .84) for k in range(8) for s in (-1, 1)] + [(s * .95, -.6 + .3 * k) for k in range(5) for s in (-1, 1)]) if not (abs(x) < .3 and y < 0)]
def c_pared():   # paredes de troncos, con la puerta delante
    a, b = C(MA), C('#b87a48')
    for j in range(5):
        z = .10 + j * .215; m = a if j % 2 else b; cyl((-.98, .78, z), (.98, .78, z), .11, m, n=12); [cyl((s * .88, -.86, z), (s * .88, .86, z), .11, b if j % 2 else a, n=12) for s in (-1, 1)]; [cyl((s * .98, -.78, z), (s * .34, -.78, z), .11, m, n=12) for s in (-1, 1)]
    dos(lambda s: box(s * .33, -.80, .55, .09, .26, 1.12, C(MO), bev=.02)); box(0, -.80, 1.13, .80, .26, .10, C(MO), bev=.02); ball(.62, -.91, .62, .10, C('#ffe08a'), (1, .3, 1), 2)
def c_vigas(): m = C(MO); [[line([(s * 1.05, y, 0), (0, y, .72)], .045, m) for s in (-1, 1)] for y in (-.88, -.3, .3, .88)]; line([(0, -.92, .74), (0, .92, .74)], .055, m)
def c_techo():
    random.seed(5); g = ('#5fb84a', '#4aa03e', '#7ccc58', '#6ab850')
    for s in (-1, 1):
        for j in range(5):
            for i in range(8): t = j / 4.6; x, z = s * (1.18 - 1.12 * t), -.06 + .84 * t; ball(x, -.95 + i * .272 + (j % 2) * .1, z, .19, C(random.choice(g)), (1.15, 1, .42), 2)
    [ball(0, -.95 + i * .27, .82, .14, C('#7ccc58'), (1, 1.1, .7), 2) for i in range(8)]; [ball(x, -1.02, z, .055, C(k), sub=2) for x, z, k in ((-.5, .52, '#ff8ab0'), (.45, .55, '#ffd84a'), (0, .92, '#ff8ab0'))]
def arbol_m(): cyl((0, 0, 0), (0, 0, .8), .13, C(MO), .09, 12); random.seed(8); [ball(.30 * co(a), .30 * se(a), 1.05 + .12 * (i % 2), .36, C(('#4fa83e', '#5fb84a', '#3f9a44')[i % 3]), sub=3) for i, a in enumerate([k * 1.047 for k in range(6)])]; ball(0, 0, 1.42, .40, C('#6cc850'), sub=3)
def mata_m(): [cyl((0, 0, 0), (.12 * co(a), .12 * se(a), .26 + .05 * (i % 2)), .03, C('#5fb03c'), .004, 5) for i, a in enumerate([k * 1.047 for k in range(6)])]
def flor_m(): cyl((0, 0, 0), (0, 0, .22), .016, C('#4a9a45'), n=6); [ball(.07 * co(a), .07 * se(a), .24, .05, C(W), (1, 1, .6), 2) for a in [k * 1.257 for k in range(5)]]; ball(0, 0, .26, .04, C('#ffd84a'), sub=2)
def ala(): [ball(x, y, 0, r, C(W), (1, 1.2, .12), 2) for x, y, r in ((.16, .08, .15), (.13, -.12, .11))]
def charca_m(): cyl((0, 0, -.01), (0, 0, .015), .62, C('#8a6238'), .58, 30); cyl((.03, .02, .01), (.03, .02, .022), .47, C('#6e4a2a'), n=30)
# ---- el espectáculo
def estrella(): P = [((.30 if i % 2 == 0 else .135) * se(i * math.pi / 5), (.30 if i % 2 == 0 else .135) * co(i * math.pi / 5)) for i in range(10)]; mesh([(x, .05, z) for x, z in P] + [(0, -.11, 0), (0, .11, 0)], [(i, (i + 1) % 10, 10) for i in range(10)] + [((i + 1) % 10, i, 11) for i in range(10)], C(W))
def cohete(): cyl((0, 0, -.28), (0, 0, .20), .13, C('#e2283a'), n=20); cyl((0, 0, .20), (0, 0, .46), .17, C('#fff4e2'), .01, 20); [toro((0, 0, z), .132, .02, C('#ffd23f'), n=20) for z in (-.2, .1)]; cyl((0, .1, -.6), (0, .1, .1), .02, C(MO), n=8); dos(lambda s: ball(s * .055, -.12, -.02, .026, C(NE), (1, .6, 1.4), 2)); cyl((0, 0, -.28), (0, 0, -.42), .10, C('#ffb42a'), .02, 12)
# ---- la fuga del zoo: todo mide casillas de 1 × 1 y va a lo largo de X
def losa_z(): box(0, 0, -.05, .97, .97, .10, C(W), bev=.05)
def ruedas(P, r=.13, y=.36): [(cyl((x, s * y, r), (x, s * (y + .08), r), r, C('#23202e'), n=18), cyl((x, s * (y + .08), r), (x, s * (y + .09), r), r * .5, C('#c8d0e0'), n=12)) for x in P for s in (-1, 1)]
def carro2():   # puesto de palomitas
    r, w = C('#e2404a'), C('#fff4e2'); ruedas((-.55, .55)); box(0, 0, .34, 1.72, .70, .40, r, bev=.05); [box(-.70 + i * .28, -.355, .34, .13, .02, .36, w, bev=0) for i in range(6)]; [cyl((x, y, .5), (x, y, 1.08), .03, C(ORO), n=8) for x in (-.76, .76) for y in (-.28, .28)]; [box(-.77 + i * .22, 0, 1.12, .22, .80, .10, r if i % 2 else w, bev=.02) for i in range(8)]; random.seed(1); [ball(r_(-.62, .62), r_(-.24, .24), .60, .11, C(random.choice(('#fff0b0', '#fffaf0', '#ffe08a'))), sub=2) for _ in range(26)]
def jaula2():   # jaula vacía con ruedas
    m, k = C('#6a7ab0'), C(MA); ruedas((-.6, .6)); box(0, 0, .28, 1.80, .80, .16, k, bev=.03); box(0, 0, 1.02, 1.80, .80, .12, C('#3a8ad8'), bev=.04); [cyl((x, y, .3), (x, y, 1.0), .03, m, n=8) for x in [-.82 + i * .205 for i in range(9)] for y in (-.34, .34)]; [cyl((s * .82, y, .3), (s * .82, y, 1.0), .03, m, n=8) for s in (-1, 1) for y in (-.12, .12)]; ball(.2, 0, .42, .11, C('#ffd23f'), (1.8, .8, .7), 2)
def cajas2(): k, b = C('#c89250'), C(MO); [(box(x, 0, h_ / 2 + .02, .82, .82, h_, k, bev=.03), [box(x, y, h_ / 2 + .02, .84, .03, .10, b, (0, s * 40, 0), 0) for y in (-.415,) for s in (-1, 1)], box(x, 0, .06, .86, .86, .08, b, bev=.02), box(x, 0, h_, .86, .86, .08, b, bev=.02), box(x, 0, h_ + .03, .66, .66, .06, k, bev=.01), [box(x, 0, h_ + .06, .86, .11, .05, b, (0, 0, a), .01) for a in (45, -45)]) for x, h_ in ((-.46, .78), (.46, .62))]
def tren3():   # trenecito de los niños
    a, b, o = C('#3a8ad8'), C('#2a5fae'), C(ORO); ruedas((-1.1, -.5, .5, 1.1)); box(0, 0, .26, 2.72, .72, .14, b, bev=.04); cyl((-1.25, 0, .60), (-.35, 0, .60), .27, a, n=26); [toro((x, 0, .60), .275, .025, o, (0, 90, 0), n=24) for x in (-1.2, -.8, -.4)]; cyl((-1.05, 0, .8), (-1.05, 0, 1.12), .07, b, .11, 14); box(-.08, 0, .66, .48, .66, .70, C('#e2404a'), bev=.05); box(-.08, 0, 1.05, .60, .78, .08, b, bev=.03); box(.82, 0, .50, 1.0, .68, .40, a, bev=.05); [box(.55 + i * .5, 0, .72, .10, .56, .22, o, bev=.03) for i in range(2)]; ball(-1.28, 0, .60, .10, C('#fff0b0'), sub=2)
def banco3(): m, k = C(MA), C('#4a5a78'); [box(0, y, .40, 2.7, .16, .07, m, bev=.02) for y in (-.26, -.06, .14)]; [box(0, .32, z, 2.7, .06, .15, m, bev=.02) for z in (.60, .80)]; [box(x, 0, .20, .10, .64, .40, k, bev=.02) for x in (-1.15, 0, 1.15)]; ball(.8, -.05, .50, .10, C('#e2404a'), sub=2)
def seto2(): random.seed(2); box(0, 0, .30, 1.76, .72, .60, C('#2f8a4a'), bev=.16); [ball(r_(-.78, .78), r_(-.30, .30), r_(.45, .62), .15, C(random.choice(('#3fa054', '#4fb060', '#2f8a4a'))), sub=2) for _ in range(26)]; [ball(x, y, .72, .06, C(k), sub=2) for x, y, k in ((-.5, -.2, '#ff8ab0'), (.1, .1, '#ffffff'), (.6, -.1, '#ffd84a'))]
def puerta_z(): m = C('#8a7ac0'); dos(lambda s: (box(s * .62, 0, .75, .26, .34, 1.5, m, bev=.05), ball(s * .62, 0, 1.6, .19, C('#ffe08a'), sub=3))); cyl((-.62, 0, 1.42), (.62, 0, 1.42), .07, C(ORO), n=12)
def muro_z(): box(0, 0, .30, 1.0, .26, .60, C('#6a62a8'), bev=.04); box(0, 0, .63, 1.02, .34, .09, C('#8a80c8'), bev=.03)
def tiburin():   # el tiburón de cuerda (la llave va aparte)
    a, w = C('#5ab8f0'), C('#ffffff'); ball(0, 0, .26, .22, a, (.85, 1.6, .85), 3); ball(0, -.06, .20, .18, w, (.86, 1.55, .72), 3); mesh([(0, .06, .40), (0, -.14, .40), (0, .10, .64), (.03, 0, .40), (-.03, 0, .40)], [(3, 2, 1), (0, 2, 3), (4, 1, 2), (0, 4, 2)], a); [mesh([(0, .32, .27), (0, .54, .27 + s * .20), (0, .42, .27), (.025, .36, .27), (-.025, .36, .27)], [(0, 1, 3), (3, 1, 2), (0, 4, 1), (4, 2, 1)], a) for s in (-1, 1)]; dos(lambda s: (ball(s * .13, -.24, .33, .055, w, sub=2), ball(s * .15, -.275, .335, .028, C(NE), sub=2), cyl((s * .13, -.12, .06), (s * .19, -.12, .06), .07, C('#ffb42a'), n=14), cyl((s * .13, .14, .06), (s * .19, .14, .06), .07, C('#ffb42a'), n=14))); line([(-.10, -.32, .20), (0, -.36, .18), (.10, -.32, .20)], .016, C('#c83a4a'))
def llave(): m = C(ORO); cyl((0, 0, 0), (0, 0, .14), .02, m, n=8); dos(lambda s: toro((s * .07, 0, .20), .06, .018, m, (90, 0, 0), n=16))
L = 'maniqui diana_m aro_m s_copo s_hueso s_aleta roca_n pino_n bola_n valla_n poste alfombra fachada farola pilar gema_m estalac salida_c piedra tronco rama hoja c_base c_pared c_vigas c_techo arbol_m mata_m flor_m ala charca_m estrella cohete losa_z carro2 jaula2 cajas2 tren3 banco3 seto2 puerta_z muro_z tiburin llave'.split()
if __name__ == '__main__':
    nuevo(); [pieza(n, globals()[n]) for n in L]
    sale('hist_manada'); print(os.path.getsize(A + 'models/hist_manada.glb') // 1024, 'KB')
