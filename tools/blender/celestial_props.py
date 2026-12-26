# Piezas 3D de los minijuegos de «Los Celestiales» (js/historia3d_celestiales.js). Colores en los vértices; lo blanco se tiñe en el juego.
#   python3.11 celestial_props.py   → assets/models/hist_celeste.glb
import sys, os, math, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from casino_props import *
from circo_props import estrella
from historia_fondos import nz
MARM, ROSA, LILA, VIOL, NUBE, HIERBA, PAJA, MADERA, ROJO = '#fff0e0', '#ecd4cc', '#c8b8f0', '#8a78cc', '#efe8ff', '#7ccf4a', '#e8c070', '#a8703a', '#e0384a'
def nube_(L, k=NUBE): m = C(k); [ball(x, y, z, r, m, (1.1, .9, .85), 3) for x, y, z, r in L]
def nube_c(): nube_([(0, 0, .30, .42), (-.42, .03, .22, .32), (.42, .02, .22, .34), (-.74, 0, .13, .20), (.76, 0, .14, .21), (.12, -.12, .16, .30), (-.2, -.1, .16, .28)])   # nube baja, 1,8 de ancho
def nube_a(): nube_([(0, 0, 1.05, .52), (-.40, .02, .82, .44), (.42, .02, .84, .45), (-.58, 0, .40, .44), (.60, 0, .40, .45), (0, -.12, .42, .52), (-.05, .1, .75, .5), (.88, 0, .20, .26), (-.86, 0, .20, .26)])   # nube alta para esconderse: 1,6 de alto
def colu(h_, r): m = C(MARM); box(0, 0, .11, r * 3, r * 3, .22, m, bev=.04); toro((0, 0, .27), r * 1.12, r * .2, C(ORO), n=28); cyl((0, 0, .2), (0, 0, h_ - .3), r, m, r * .88, 26); [cyl((r * .97 * co(a), r * .97 * se(a), .36), (r * .86 * co(a), r * .86 * se(a), h_ - .42), r * .10, C(ROSA), n=8) for a in [i * .5236 for i in range(12)]]; toro((0, 0, h_ - .34), r * .98, r * .18, C(ORO), n=28); box(0, 0, h_ - .15, r * 3, r * 3, .28, m, bev=.05)
def columna_c(): colu(2.3, .34)
def columna_r():   # columna rota: solo tapa si te agachas detrás
    m = C(MARM); box(0, 0, .11, 1.2, 1.2, .22, m, bev=.04); toro((0, 0, .27), .45, .08, C(ORO), n=28); cyl((0, 0, .2), (0, 0, 1.25), .42, m, .40, 26); mesh([(0, 0, 1.55)] + [(.40 * co(a), .40 * se(a), 1.25 + .16 * se(a * 2 + 1)) for a in [i * math.tau / 18 for i in range(18)]], [(0, i + 1, (i + 1) % 18 + 1) for i in range(18)], C(ROSA)); ball(.62, -.3, .13, .15, m, sub=2); ball(-.58, -.35, .10, .12, m, sub=2)
def torre_c():   # torre para esquivar volando: mide 1 de alto hasta la cúpula (se estira) 
    m = C(MARM); cyl((0, 0, 0), (0, 0, 1), .5, m, n=32)
def cupula_c(): cyl((0, 0, -.02), (0, 0, .16), .60, C(ORO), n=32); ball(0, 0, .16, .54, C('#f0ae2e'), (1, 1, 1.15), 4); cyl((0, 0, .7), (0, 0, 1.25), .05, C(ORO), .01, 12); ball(0, 0, .95, .09, C(ORO), sub=2); dos(lambda s: box(s * .2, -.5, -.42, .20, .10, .46, C('#ffe48a'), bev=.05)); box(0, -.50, -.74, 1.0, .12, .10, C(ORO), bev=.03)
def base_c(): cyl((0, 0, -.16), (0, 0, .02), .60, C(ORO), n=32); nube_([(-.5, -.1, -.3, .4), (.5, -.1, -.3, .4), (0, -.3, -.32, .42), (0, .3, -.3, .4)])
def muneco_c():   # maniquí de entrenar: poste de madera, saco de paja y diana de estrella (no es una persona)
    m = C(MADERA); cyl((0, 0, 0), (0, 0, .5), .09, m, n=14); box(0, 0, .06, .8, .16, .12, m, bev=.03); box(0, 0, .06, .16, .8, .12, m, bev=.03); torno([(0, .40), (.30, .44), (.38, .70), (.36, 1.05), (.22, 1.30), (0, 1.34)], C(PAJA), 26); [toro((0, 0, z), r, .035, C('#b87a3a'), n=30) for z, r in ((.52, .345), (1.16, .32))]; cyl((-.62, 0, 1.0), (.62, 0, 1.0), .06, m, n=12); dos(lambda s: torno([(0, .92), (.10, .94), (.13, 1.02), (.09, 1.09), (0, 1.1)], C(PAJA), 14) and None)
    cyl((0, -.36, .84), (0, -.41, .84), .25, C(ROJO), n=30); cyl((0, -.40, .84), (0, -.43, .84), .18, C('#fff6e8'), n=30); cyl((0, -.42, .84), (0, -.45, .84), .10, C(ORO), n=26); ball(0, 0, 1.50, .22, C(PAJA), sub=3); toro((0, 0, 1.36), .13, .04, C('#b87a3a'), n=22)
def jarron_c(): torno([(0, 0), (.20, 0), (.24, .05), (.17, .12), (.34, .42), (.36, .60), (.22, .82), (.17, .92), (.25, 1.02), (.17, 1.03), (.12, .95), (0, .94)], C('#6a9af0'), 32); torno([(.348, .44), (.372, .50), (.372, .58), (.348, .63)], C(ORO), 32); [ball(.18 * co(a), .18 * se(a), 1.16 + .06 * se(a * 3), .13, C(('#ff9ac8', '#fff6fa', '#ffd25a')[i % 3]), sub=2) for i, a in enumerate([j * .9 for j in range(7)])]; [ball(.24 * co(a), .24 * se(a), 1.02, .08, C('#5ab84a'), (1.4, 1.4, .6), 2) for a in (.4, 1.9, 3.4, 5)]
def roca_c(): o = h.rock(0, 0, .42, .52, C(VIOL), 4.2, .30, 3); h.rock(.42, -.12, .18, .24, C('#9a88d8'), 7.1, .3, 2); ball(-.1, 0, .84, .30, C(HIERBA), (1.2, 1.1, .45), 3)
def estrella_c(): estrella(.40, .16, C(W))
def barra_c():   # bloque de mármol que baja del techo: hay que romperlo
    box(0, 0, .55, 1.25, .5, 1.1, C(MARM), bev=.08); [box(0, 0, z, 1.32, .56, .10, C(ORO), bev=.03) for z in (.08, 1.02)]; mesh([(0, -.29, .55)] + [((.34 if i % 2 == 0 else .15) * se(i * .6283), -.262, .55 + (.34 if i % 2 == 0 else .15) * co(i * .6283)) for i in range(10)], [(0, i + 1, (i + 1) % 10 + 1) for i in range(10)], C(ORO))
def losa_c():   # tramo de camino: 4,4 de ancho y 2 de largo
    box(0, 0, -.16, 4.6, 2.0, .20, C(VIOL), bev=.0); [box(x, y, -.05, 1.42, .95, .10, C(k), bev=.03) for x, y, k in ((-1.47, -.5, LILA), (0, -.5, '#b8a6e8'), (1.47, -.5, LILA), (-1.47, .5, '#b8a6e8'), (0, .5, LILA), (1.47, .5, '#b8a6e8'))]; dos(lambda s: (box(s * 2.36, 0, .03, .24, 2.0, .24, C(MARM), bev=.0), box(s * 2.36, 0, .17, .28, 2.0, .06, C(ORO), bev=.0)))
def puerta_c():   # la puerta principal, entreabierta: mide unos 5 de ancho
    m = C(MARM); w = 1.25
    for s in (-1, 1): box(s * 1.75, 0, 1.45, .9, .8, 2.9, m, bev=.08); [box(s * 1.75, 0, z, 1.06, .96, .14, C(ORO), bev=.04) for z in (.10, 2.92)]; box(s * 3.4, .1, 1.05, 2.4, .6, 2.1, C(ROSA), bev=.06); box(s * 3.4, .1, 2.15, 2.5, .7, .12, C(ORO), bev=.03)
    [box(w * 1.16 * co(a), 0, 1.9 + w * 1.16 * se(a), .52, .86, .5, m if i % 2 else C('#ffd8c0'), (0, -math.degrees(a) + 90, 0), .05) for i, a in enumerate([i * math.pi / 11 for i in range(12)])]; toro((0, -.46, 1.9), w * .98, .06, C(ORO), (90, 0, 0), n=48); box(0, 0, 3.55, 3.1, .8, .28, m, bev=.06); box(0, 0, 3.73, 3.3, .9, .10, C(ORO), bev=.03); mesh([(-1.45, -.35, 3.78), (1.45, -.35, 3.78), (0, -.35, 4.6), (-1.45, .35, 3.78), (1.45, .35, 3.78), (0, .35, 4.6)], [(0, 1, 2), (3, 5, 4), (0, 2, 5, 3), (1, 4, 5, 2)], m)
    mesh([(0, -.66, 4.02)] + [((.52 if i % 2 == 0 else .24) * se(i * .6283), -.44, 4.02 + (.52 if i % 2 == 0 else .24) * co(i * .6283)) for i in range(10)], [(0, i + 1, (i + 1) % 10 + 1) for i in range(10)], C('#ffd23a'))
def hoja_c():   # una hoja de la puerta: gira por su borde (x = 0)
    n = 16; w = 1.2; P = [(0, 0), (w, 0)] + [(w - w * se(a), 1.9 + w * co(a)) for a in [i * math.pi / 2 / n for i in range(n + 1)]]; k = len(P); P = [(w - x if 0 else x, z) for x, z in P]; mesh([(x, -.07, z) for x, z in P] + [(x, .07, z) for x, z in P], [tuple(range(k)), tuple(range(k, 2 * k))[::-1]] + [(i, k + i, k + (i + 1) % k, (i + 1) % k) for i in range(k)], C('#f4c850'))
    [box(.62, -.09, z, .82, .06, .8, C(MARM), bev=.05) for z in (.62, 1.62)]; [mesh([(.62, -.17, z)] + [(.62 + (.26 if i % 2 == 0 else .12) * se(i * .6283), -.125, z + (.26 if i % 2 == 0 else .12) * co(i * .6283)) for i in range(10)], [(0, i + 1, (i + 1) % 10 + 1) for i in range(10)], C(ORO)) for z in (.62, 1.62)]
def huevo_c():   # huevo de Nimbo: naranja con manchas crema y collar de nube; centro en la base
    m = C('#ffb02a'); torno([(0, 0), (.20, .01), (.36, .10), (.455, .28), (.47, .46), (.42, .68), (.31, .88), (.17, 1.01), (0, 1.05)], m, 40)
    R_ = lambda z: float(__import__('numpy').interp(z, (0, .10, .28, .46, .68, .88, 1.01), (.2, .36, .455, .47, .42, .31, .17)))
    [ball(R_(z) * se(a) * .96, -R_(z) * co(a) * .96, z, q, C('#fff0d6'), (1, 1, 1.1), 2) for a, z, q in ((.25, .74, .10), (-.7, .52, .12), (.85, .42, .09), (.1, .30, .08), (2.2, .6, .12), (-2.2, .4, .10), (3.1, .75, .09), (-1.5, .8, .08), (1.6, .72, .08))]
def cascara_c():   # media cáscara (la de abajo)
    n = 24; Q = [(.20, .01), (.36, .10), (.455, .28), (.47, .46)]; V = [(0, 0, 0)] + [(r * co(i * math.tau / n), r * se(i * math.tau / n), z + (.10 * (i % 2) if j == 3 else 0)) for j, (r, z) in enumerate(Q) for i in range(n)]; F = [(0, 1 + (i + 1) % n, 1 + i) for i in range(n)] + [(1 + j * n + i, 1 + j * n + (i + 1) % n, 1 + (j + 1) * n + (i + 1) % n, 1 + (j + 1) * n + i) for j in range(3) for i in range(n)]; mesh(V, F, C('#ffb02a')); mesh([(x * .93, y * .93, z + .015) for x, y, z in V], [f[::-1] for f in F], C('#fff0d6'))
def nido_c():
    random.seed(9); w = [C(k) for k in ('#a8703a', '#c88a4a', '#8a5630')]
    for i in range(80): a = random.uniform(0, 6.28); q = 1.15 + random.uniform(-.16, .16); z = random.uniform(.06, .48); d = a + 1.57 + random.uniform(-.35, .35); X, Y = q * co(a), q * .8 * se(a); cyl((X - .36 * co(d), Y - .3 * se(d), z + random.uniform(-.06, .06)), (X + .36 * co(d), Y + .3 * se(d), z + random.uniform(-.06, .1)), random.uniform(.035, .055), random.choice(w), n=6)
    cyl((0, 0, 0), (0, 0, .12), 1.0, C('#b87f45'), n=30); [ball(.82 * co(a), .62 * se(a), .26, .27, C(NUBE), sub=2) for a in [i * .6 for i in range(11)]]
def nota_c(): m = C(W); ball(-.13, 0, -.26, .15, m, (1.2, .8, .9)); cyl((.02, 0, -.26), (.02, 0, .36), .038, m, n=10); mesh([(.0, -.04, .40), (.0, -.04, .20), (.26, -.03, .02), (.30, -.03, .16), (.0, .04, .40), (.0, .04, .20), (.26, .03, .02), (.30, .03, .16)], [(0, 1, 2, 3), (7, 6, 5, 4), (0, 3, 7, 4), (1, 5, 6, 2), (3, 2, 6, 7)], m)
def tomate_c(): ball(0, 0, 0, .22, C(ROJO), (1, 1, .86)); [mesh([(0, 0, .17), (.05 * co(a + .5), .05 * se(a + .5), .19), (.17 * co(a), .17 * se(a), .17), (.05 * co(a - .5), .05 * se(a - .5), .19)], [(0, 1, 2, 3), (3, 2, 1, 0)], C('#4aa83a')) for a in [i * 1.2566 for i in range(5)]]; cyl((0, 0, .17), (.02, 0, .27), .022, C('#4aa83a'), n=8)
def sandalia_c(): m = C('#b8743a'); torno([(0, 0), (.13, 0), (.15, .03), (.13, .06), (0, .06)], m, 20); box(0, .16, .03, .24, .34, .06, m, bev=.03); ball(0, .32, .03, .125, m, (1, 1, .28)); [cyl((-.12, y, .06), (0, y, .16), .025, C(ORO), n=8) and cyl((0, y, .16), (.12, y, .06), .025, C(ORO), n=8) for y in (0, .18)]
def libro_c(): box(0, 0, 0, .44, .56, .14, C('#fff6e4'), bev=.01); [box(0, 0, s * .085, .48, .60, .04, C('#5a7ae8'), bev=.02) for s in (-1, 1)]; box(-.235, 0, 0, .04, .60, .19, C('#5a7ae8'), bev=.02); mesh([(0, 0, .125)] + [((.13 if i % 2 == 0 else .06) * se(i * .6283), (.13 if i % 2 == 0 else .06) * co(i * .6283), .108) for i in range(10)], [(0, i + 1, (i + 1) % 10 + 1) for i in range(10)], C(ORO))
def escudo_c():   # trozo de muralla de luz: arco de 70° a radio 1 (se escala); mira a +X y se tiñe
    m = C(W); n = 14; A = [math.radians(-35 + 70 * i / n) for i in range(n + 1)]
    V = [(r * co(a), r * se(a), z) for a in A for r, z in ((.955, 0), (1.045, 0), (1.045, .52), (.955, .52))]; F = []
    for i in range(n): q = i * 4; F += [(q + 1, q + 5, q + 6, q + 2), (q, q + 3, q + 7, q + 4), (q + 3, q + 2, q + 6, q + 7), (q, q + 4, q + 5, q + 1)]
    mesh(V, F + [(0, 1, 2, 3), (n * 4 + 3, n * 4 + 2, n * 4 + 1, n * 4)], m)
def plaza_c():   # plaza redonda vista desde arriba: radio 3,4
    cyl((0, 0, -.5), (0, 0, -.06), 3.55, C(MARM), n=64); toro((0, 0, -.06), 3.5, .10, C(ORO), n=64)
    for r0, r1, n, ks in ((0, .9, 8, ('#ffe9a8', '#ffd870')), (.93, 2.1, 14, (LILA, '#b8a6e8')), (2.13, 3.38, 22, ('#b8a6e8', LILA))):
        for i in range(n): a, b = i * math.tau / n + .012 / max(r1, .1), (i + 1) * math.tau / n - .012 / max(r1, .1); K = [a + (b - a) * j / 4 for j in range(5)]; P = [(r1 * co(t), r1 * se(t)) for t in K] + ([(r0 * co(t), r0 * se(t)) for t in K[::-1]] if r0 else [(0, 0)]); q = len(P); mesh([(x, y, -.05) for x, y in P] + [(x, y, 0) for x, y in P], [tuple(range(q, 2 * q))] + [(j, (j + 1) % q, q + (j + 1) % q, q + j) for j in range(q)], C(ks[i % 2]))
def isla_c():   # isla flotante con torre
    n = 16; V = []
    for j, (q, zz) in enumerate(((.98, 0), (.92, -.3), (.62, -.85), (.32, -1.45), (.05, -1.9))): V += [(q * co(i * math.tau / n) * (1 + .16 * nz(co(i * math.tau / n) * 2, se(i * math.tau / n) * 2, j)), q * se(i * math.tau / n) * (1 + .16 * nz(i, 1, j)), zz) for i in range(n)]
    mesh(V, [(j * n + i, (j + 1) * n + i, (j + 1) * n + (i + 1) % n, j * n + (i + 1) % n) for j in range(4) for i in range(n)], C(VIOL)); ball(0, 0, .02, 1, C(HIERBA), (1.02, 1, .2)); cyl((.3, .1, 0), (.3, .1, 1.1), .3, C(MARM), .26, 20); cyl((.3, .1, 1.08), (.3, .1, 1.18), .35, C(ORO), n=20); ball(.3, .1, 1.2, .29, C('#f0ae2e'), (1, 1, 1.1)); cyl((-.4, 0, 0), (-.4, 0, .55), .06, C(MADERA), n=10); [ball(-.4 + .17 * co(a), 0, .68 + .13 * se(a), .22, C('#5fb84a'), sub=2) for a in (0, 1.6, 3.2, 4.8)]
def red_c():   # red lanzada: disco de cuerda con bolas de oro
    m = C('#e8c890'); [toro((0, 0, 0), r, .02, m, (90, 0, 0), n=28) for r in (.14, .28, .42)]; [cyl((-.42 * co(a), 0, -.42 * se(a)), (.42 * co(a), 0, .42 * se(a)), .017, m, n=6) for a in (0, .785, 1.57, 2.356)]; [ball(.43 * co(a), 0, .43 * se(a), .06, C(ORO), sub=2) for a in [i * .785 for i in range(8)]]
def farol_c(): cyl((0, 0, 0), (0, 0, .05), .12, C(ORO), n=14); cyl((0, 0, .05), (0, 0, .30), .10, C('#ffd870'), n=14); cyl((0, 0, .30), (0, 0, .40), .13, C(ORO), .03, 14)
L = 'nube_c nube_a columna_c columna_r torre_c cupula_c base_c muneco_c jarron_c roca_c estrella_c barra_c losa_c puerta_c hoja_c huevo_c cascara_c nido_c nota_c tomate_c sandalia_c libro_c escudo_c plaza_c isla_c red_c farol_c'.split()
if __name__ == '__main__':
    nuevo(); [pieza(n, globals()[n]) for n in L]; sale('hist_celeste'); print(os.path.getsize(A + 'models/hist_celeste.glb') // 1024, 'KB')
