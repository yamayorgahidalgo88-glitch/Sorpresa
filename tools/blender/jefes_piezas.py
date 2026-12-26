# Piezas que protegen a los jefes de la historia (puntos débiles) y fichas de ajedrez que andan. Mismo sistema que nieves_modelos.py.
#   python3 jefes_piezas.py nombre [foto|glb|todo]   («lista» = nombres) → assets/models/nv_<nombre>.glb y assets/historia/<nombre>.webp
import sys, os, math, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy, nieves_modelos as n
from nieves_modelos import *
S, C = math.sin, math.cos
def oro(e=.12): return M('#ffc23a', .3, e, .1, 3, .35)
def base(m1, m2, r=.50): cyl((0, 0, 0), (0, 0, .14), r, m1, r * .92, 32); toro((0, 0, .15), r * .86, .035, m2)
def lanzabalones():   # Ayew: máquina de saques con un balón de voleibol dentro
    me, na, az, bl = M('#4a5270', .4, 0, .12, 3, .3), mate('#ff8a2a'), mate('#2f6fe0'), mate('#fbfbff'); J.update({'chest': (0, 0, .55)})
    with H('root'):
        base(me, na); [cyl((S(a) * .42, C(a) * .42, .1), (0, 0, .6), .05, me) for a in (.5, 2.6, 4.7)]
    with H('chest'):
        cyl((0, .28, .72), (0, -.34, .96), .30, na, .36, 28); toro((0, -.33, .955), .345, .05, bl, rot=(69, 0, 0)); ball(0, .30, .71, .30, me, (1, .7, 1))
        ball(0, -.30, .95, .27, bl); toro((0, -.30, .95), .245, .05, az, rot=(20, 40, 0)); toro((0, -.30, .95), .245, .05, mate('#ffd23a'), rot=(80, -30, 0)); dos(lambda s: (cyl((s * .30, 0, .84), (s * .46, 0, .84), .15, me), toro((s * .47, 0, .84), .12, .04, na, rot=(0, 90, 0))))
def trofeo():   # Paira: trofeo del bate de oro
    o, r, w = oro(), mate('#d8303a'), mate('#5a3420'); J.update({'chest': (0, 0, .4)})
    with H('root'): box(0, 0, .11, .84, .70, .22, w, bev=.05); box(0, 0, .30, .62, .50, .18, r, bev=.05); box(0, -.255, .30, .34, .03, .11, o, bev=.01)
    with H('chest'):
        cyl((0, 0, .39), (0, 0, .58), .09, o, .07); cyl((0, 0, .58), (0, 0, .98), .12, o, .33, 30); toro((0, 0, .98), .32, .045, o); dos(lambda s: line([(s * .29, 0, .92), (s * .52, 0, .90), (s * .50, 0, .70), (s * .20, 0, .66)], .04, o))
        ball(0, 0, 1.12, .24, mate('#fbf7f0')); dos(lambda s: toro((s * .13, 0, 1.12), .19, .018, r, rot=(0, 90 - s * 20, 0))); dos(lambda s: cyl((s * .34, .12, 1.42), (-s * .12, .12, .90), .075, mate('#c98a4a'), .035))
def aro():   # Istian: canasta con aro de fuego
    me, na, bl = M('#3a4260', .4, 0, .12, 3, .3), M('#ff6a1f', .4, .5, .1), mate('#f7f9ff'); J.update({'chest': (0, .1, 1.0)})
    with H('root'): base(me, na, .46); cyl((0, .16, .12), (0, .16, 1.12), .075, me)
    with H('chest'):
        box(0, .10, 1.36, .94, .07, .64, bl, bev=.03); [box(x, .055, z, a, .03, b, na, bev=.008) for x, z, a, b in ((0, 1.66, .94, .05), (0, 1.06, .94, .05), (-.45, 1.36, .05, .62), (.45, 1.36, .05, .62), (0, 1.46, .34, .035), (0, 1.22, .34, .035), (-.16, 1.34, .035, .26), (.16, 1.34, .035, .26))]
        toro((0, -.17, 1.15), .22, .032, na); red = mate('#eef2ff')
        for i in range(10): a = i * .628; [cyl((C(a) * .21, -.17 + S(a) * .21, 1.14), (C(a + d) * .13, -.17 + S(a + d) * .13, .86), .012, red) for d in (.5, -.5)]
        ball(0, -.17, 1.33, .165, mate('#f07a28')); toro((0, -.17, 1.33), .16, .012, mate('#2a1a14')); toro((0, -.17, 1.33), .16, .012, mate('#2a1a14'), rot=(90, 0, 0))
def valvula():   # Batisko: tubería con llave de paso y chorro
    co, ro, ag, me = M('#c9743a', .35, 0, .15, 3, .35), mate('#e03a3a', rough=.4), M('#4fd0ff', .15, .5, .15), M('#5a6888', .4, 0, .12, 3, .3); J.update({'chest': (0, -.3, .72)})
    with H('root'):
        base(me, co, .48); cyl((0, 0, .1), (0, 0, 1.02), .21, co); [toro((0, 0, z), .22, .05, co) for z in (.22, .50, .94)]; cyl((0, 0, .72), (0, -.30, .72), .13, co)
        ball(0, 0, 1.10, .25, ag, (1, 1, .55)); [cyl((C(a) * .14, S(a) * .14, 1.12), (C(a) * .34, S(a) * .34, 1.30), .05, ag, .03) for a in [k * 1.047 for k in range(6)]]; [ball(C(a) * .36, S(a) * .36, 1.30, .06, ag) for a in [k * 1.047 for k in range(6)]]
        dos(lambda s: (cyl((0, 0, .34), (s * .42, 0, .34), .12, co), toro((s * .42, 0, .34), .13, .04, co, rot=(0, 90, 0))))
    with H('chest'): toro((0, -.36, .72), .27, .05, ro, rot=(90, 0, 0)); [cyl((-C(a) * .25, -.36, .72 - S(a) * .25), (C(a) * .25, -.36, .72 + S(a) * .25), .035, ro) for a in (0, 1.047, 2.094)]; ball(0, -.38, .72, .075, oro())
def geoda():   # Jaspe: geoda de amatista que le cura
    pi, am, a2 = mate('#5a4a72'), M('#b060ff', .2, .9, .2, 3), M('#e0a8ff', .2, .8, .2, 3); J.update({'chest': (0, 0, .5)})
    with H('root'): ball(0, .02, .22, .50, pi, (1.05, .95, .55), 2); [ball(C(a) * .44, S(a) * .40, .12, .17, pi, (1, 1, .8), 1) for a in [k * .9 for k in range(7)]]
    with H('chest'): crystal(0, 0, .30, 1.10, .20, am, (0, 0)); [crystal(C(a) * .20, S(a) * .18, .30, l, .12, m, (-S(a) * i, C(a) * i)) for a, l, i, m in ((.2, .75, 26, a2), (1.4, .62, 34, am), (2.6, .82, 24, a2), (3.7, .60, 36, am), (4.7, .72, 30, a2), (5.5, .52, 42, am))]
def nido():   # Barny: columna de cueva con un agujero lleno de ojos
    pi, os_, ro = mate('#6a5a80'), mate('#1c1428'), M('#ff4a5a', .3, 1.6, 0); J.update({'chest': (0, 0, .7)})
    with H('root'): ball(0, 0, .16, .50, pi, (1.05, 1, .5), 2); [cyl((C(a) * .40, S(a) * .36, .05), (C(a) * .44, S(a) * .40, .05 + l), .11, pi, .02, 9) for a, l in ((.3, .40), (2.7, .34), (4.0, .30), (5.4, .44), (1.6, .5))]
    with H('chest'):
        ball(0, 0, .72, .44, pi, (1, .92, 1.25), 3); cyl((0, .02, 1.1), (.03, .02, 1.62), .24, pi, .03, 12); ball(0, -.26, .72, .27, os_, (1, .72, 1.15), 4)
        for x, z, r in ((-.10, .84, .038), (.02, .84, .038), (.06, .66, .045), (.19, .66, .045), (-.16, .60, .032), (-.06, .60, .032)): ball(x, -.455 + abs(x) * .25, z, r, ro)
        def ala(s): placa([(0, 0), (s * .16, .16), (s * .36, .12), (s * .30, .02), (s * .22, .04), (s * .15, -.05), (s * .08, -.02)], .03, mate('#3a2450'), (s * .26, -.28, 1.12), (0, s * -14, 0), .008)
        dos(ala)
def obelisco():   # Glacius: obelisco real que congela
    ic, i2, me, o = hielo('#66ccff', .5), hielo('#d8f6ff', .5), M('#3a5090', .4, 0, .12, 3, .3), oro(); J.update({'chest': (0, 0, .5)})
    with H('root'): box(0, 0, .10, .86, .78, .20, me, bev=.05); box(0, 0, .25, .66, .60, .14, i2, bev=.04)
    with H('chest'):
        V = [(-.23, -.21, .32), (.23, -.21, .32), (.23, .21, .32), (-.23, .21, .32), (-.15, -.14, 1.16), (.15, -.14, 1.16), (.15, .14, 1.16), (-.15, .14, 1.16), (0, 0, 1.44)]
        mesh(V, [(0, 3, 2, 1), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7), (4, 5, 8), (5, 6, 8), (6, 7, 8), (7, 4, 8)], ic, bev=.015)
        toro((0, 0, 1.12), .20, .045, o); [cyl((C(a) * .20, S(a) * .20, 1.13), (C(a) * .24, S(a) * .24, 1.32), .05, o, .008, 8) for a in [k * 1.047 for k in range(6)]]
        [box(0, -.205 + (z - .4) * .085, z, .05, .03, .16, M('#eaffff', .3, 1.4, 0), (0, g, 0), .01) for z, g in ((.66, 0), (.66, 60), (.66, -60))]
def tronco():   # Yuki: muñeco de entrenamiento ninja
    w, w2, c, r = mate('#8a5a34'), mate('#d8a868'), mate('#e8ddc0'), mate('#2f7fd8'); J.update({'chest': (0, 0, .3)})
    with H('root'): box(0, 0, .07, .80, .20, .14, w, bev=.03); box(0, 0, .07, .20, .80, .14, w, bev=.03)
    with H('chest'):
        cyl((0, 0, .1), (0, 0, 1.30), .19, w, .18, 24); cyl((0, 0, 1.30), (0, 0, 1.32), .165, w2, .165, 24); [toro((0, 0, z), .195, .03, c) for z in (.52, .58, .64, 1.0, 1.06)]
        for z, a in ((.82, .5), (.88, 2.6), (.40, 1.57)): cyl((0, 0, z), (C(a) * .50, -S(a) * .50, z + .03), .055, w2, .045)
        toro((0, 0, 1.18), .20, .045, r); [placa([(0, 0), (.30, .06), (.28, -.05), (0, -.07)], .02, r, (.16, .10, 1.18 - k * .05), (0, 14 + k * 18, 30), .005) for k in (0, 1)]; dos(lambda s: box(s * .075, -.185, 1.18, .085, .04, .035, mate('#101828'), (0, s * 16, 0), .01))
def deposito():   # Cryo: depósito de combustible helado que explota
    az, am, ne, ic, me = mate('#3a6fc0', rough=.45), mate('#ffc62a'), mate('#20242e'), M('#7fe8ff', .2, 1.1, .2), M('#8a94aa', .35, 0, .1, 3, .4); J.update({'chest': (0, 0, .1)})
    with H('chest'):
        cyl((0, 0, .05), (0, 0, 1.02), .40, az, .40, 32); [toro((0, 0, z), .405, .04, me) for z in (.06, .38, .70, 1.02)]; cyl((0, 0, 1.0), (0, 0, 1.06), .36, me); cyl((.12, 0, 1.06), (.12, 0, 1.18), .07, me); toro((.12, 0, 1.20), .09, .025, mate('#e03a3a'))
        placa([(-.21, -.15), (.21, -.15), (0, .22)], .05, am, (0, -.405, .54), bev=.02); box(0, -.435, .56, .045, .03, .13, ne, bev=.01); ball(0, -.435, .455, .026, ne); dos(lambda s: box(s * .385, -.12, .54, .05, .10, .22, ic, bev=.02)); line([(-.10, .05, 1.06), (-.16, .05, 1.28), (-.40, .06, 1.16), (-.44, .06, .5)], .035, ne)
def dadog(): # Carl: dado gigante
    ro, bl = mate('#e0343f', rough=.35), mate('#ffffff', var=0); J.update({'chest': (0, 0, .62)}); r = .38; d = .19
    with H('root'): base(M('#2a7a4a', .5, 0, .1), oro(), .48)
    with H('chest'):
        box(0, 0, .62, r * 2, r * 2, r * 2, ro, bev=.09); P = {1: [(0, 0)], 2: [(-1, -1), (1, 1)], 3: [(-1, -1), (0, 0), (1, 1)], 4: [(-1, -1), (1, 1), (-1, 1), (1, -1)], 5: [(-1, -1), (1, 1), (-1, 1), (1, -1), (0, 0)], 6: [(-1, -1), (1, 1), (-1, 1), (1, -1), (-1, 0), (1, 0)]}
        for k, f, e in ((5, lambda a, b: (a, -r, b), (1, .3, 1)), (2, lambda a, b: (a, r, b), (1, .3, 1)), (3, lambda a, b: (r, a, b), (.3, 1, 1)), (4, lambda a, b: (-r, a, b), (.3, 1, 1)), (6, lambda a, b: (a, b, r), (1, 1, .3)), (1, lambda a, b: (a, b, -r), (1, 1, .3))):
            for a, b in P[k]: q = f(a * d, b * d); ball(q[0], q[1], q[2] + .62, .072 if k > 1 else .11, bl, e)
# ---- fichas de ajedrez con cara: soldados del nivel 1 y piezas del jefe Syle
def ficha(t, claro=0):
    c = mate('#f2ead8' if claro else '#3a2f5c', rough=.35); o = oro() if claro else M('#a78bfa', .3, .5, .1); J.update({'chest': (0, 0, .24)})
    with H('root'): cyl((0, 0, 0), (0, 0, .13), .40, c, .38, 32); toro((0, 0, .14), .36, .05, o); cyl((0, 0, .15), (0, 0, .26), .34, c, .24, 32)
    with H('chest'):
        cyl((0, 0, .22), (0, 0, .80), .25, c, .155, 32); toro((0, 0, .80), .19, .05, o); y, z = -.27, 1.06
        if t == 'peon': ball(0, 0, 1.04, .29, c, (1, 1, 1), 4)
        if t == 'torre': cyl((0, 0, .82), (0, 0, 1.22), .25, c, .30, 32); [box(C(a) * .235, S(a) * .235, 1.29, .15, .15, .16, c, (0, 0, math.degrees(a)), .02) for a in [k * 1.047 for k in range(6)]]; toro((0, 0, 1.20), .295, .03, o)
        if t == 'alfil': ball(0, 0, 1.08, .27, c, (1, 1, 1.35), 4); ball(0, 0, 1.49, .075, o); box(.13, -.13, 1.34, .24, .34, .035, o, (0, -38, 0), .005); z = 1.04
        if t == 'caballo':
            placa([(-.22, .82), (.24, .82), (.20, 1.08), (.12, 1.40), (.02, 1.52), (-.04, 1.40), (-.20, 1.30), (-.40, 1.14), (-.36, 1.02), (-.20, 1.05), (-.10, 1.08)], .30, c, rot=(0, 0, 90), bev=.07); [box(0, .20 - k * .035, 1.02 + k * .11, .09, .12, .10, o, (30, 0, 0), .02) for k in range(5)]; dos(lambda s: cyl((s * .09, .02, 1.42), (s * .12, .03, 1.60), .06, c, .012, 10)); dos(lambda s: ojo(s * .145, -.10, 1.26, .062, '#d83a4a')); return
        dos(lambda s: ojo(s * .115, y, z, .075, '#d83a4a' if not claro else '#3a2f5c', ceja=1, ang=24, m_ceja='#e8dcff' if not claro else '#5a4a2a'))
def peon(): ficha('peon')
def alfil(): ficha('alfil')
def torre(): ficha('torre')
def caballo(): ficha('caballo')
def arofuego():   # Barwinn: aro de fuego de circo
    ro, bl, o, f1, f2 = mate('#d8283a'), mate('#fbf7f0'), oro(), M('#ff7a1a', .3, 1.8, 0), M('#ffd23a', .3, 2.2, 0); J.update({'chest': (0, 0, .5)})
    with H('root'): cyl((0, 0, 0), (0, 0, .20), .48, ro, .44, 32); toro((0, 0, .20), .44, .035, o); [ball(C(a) * .46, S(a) * .46, .10, .045, bl) for a in [k * .5236 for k in range(12)]]; cyl((0, 0, .2), (0, 0, .42), .07, o)
    with H('chest'):
        toro((0, 0, .92), .46, .055, ro, rot=(90, 0, 0)); [cyl((C(a) * .46, -.005, .92 + S(a) * .46), (C(a + .26) * .46, -.005, .92 + S(a + .26) * .46), .062, bl) for a in [k * 1.0472 for k in range(6)]]
        for k in range(18):
            a = k * .349; l = .17 + .06 * ((k * 7) % 3); x, z = C(a) * .50, .92 + S(a) * .50; cyl((x, 0, z), (x + C(a) * l * .5, 0, z + S(a) * l * .5 + l * .5), .075, f1, .004, 10); cyl((x, -.03, z), (x + C(a) * l * .25, -.03, z + S(a) * l * .25 + l * .3), .045, f2, .004, 8)
def horno():   # Willson: horno de leña del que salen galletas que le curan
    la, l2, ne, fu, f2, ga, ch, pi = mate('#c8643a'), mate('#a84a2a'), mate('#2a1a18'), M('#ff7a1a', .3, 1.8, 0), M('#ffd23a', .3, 2.2, 0), mate('#c98a4a'), mate('#5a2f1a'), mate('#8a7a74'); J.update({'chest': (0, 0, .7)})
    with H('root'): box(0, 0, .15, .98, .84, .30, pi, bev=.06); ball(0, .02, .44, .47, la, (1, .88, 1.0), 4)
    with H('chest'):
        cyl((0, -.30, .46), (0, -.445, .46), .285, l2, .285, 28); cyl((0, -.36, .46), (0, -.455, .46), .215, ne, .215, 28)
        [cyl((x, -.46, .30), (x * .8, -.465, .30 + l), .06, fu, .005, 10) for x, l in ((-.11, .19), (0, .28), (.11, .20))]; [cyl((x, -.475, .30), (x, -.48, .30 + l), .035, f2, .004, 8) for x, l in ((-.06, .11), (.05, .14))]
        cyl((.16, .14, .80), (.16, .14, 1.24), .10, l2, .10, 20); toro((.16, .14, 1.24), .10, .035, la); [ball(C(a) * .40, -S(a) * .30 - .06, .80 - .22 * abs(C(a)), .052, l2) for a in (.5, 1.1, 2.0, 2.6)]
        cyl((-.14, -.10, .93), (-.14, -.13, 1.0), .19, ga, .19, 24); [ball(-.14 + x, -.13 + y, 1.0, .03, ch) for x, y in ((-.08, .02), (.05, .07), (.07, -.05), (-.03, -.08))]
def barrilb():   # Peipo: barril lleno de bombas de postre
    w, w2, me, ne, o, f, ro = mate('#a5673a'), mate('#8a5230'), M('#5a6888', .4, 0, .12, 3, .3), mate('#24222e'), oro(), M('#ffb02a', .3, 2.4, 0), mate('#ff7fb0'); J.update({'chest': (0, 0, .5)})
    with H('root'):
        for k in range(14): a = k * .4488; [cyl((C(a) * r0, S(a) * r0, z0), (C(a) * r1, S(a) * r1, z1), .105, w if k % 2 else w2, .105, 10) for r0, z0, r1, z1 in ((.33, .03, .41, .36), (.41, .36, .34, .70))]
        cyl((0, 0, .03), (0, 0, .60), .34, w2, .34, 28); toro((0, 0, .16), .465, .045, me); toro((0, 0, .56), .465, .045, me)
    with H('chest'):
        for x, y, z, r in ((-.15, -.10, .78, .19), (.17, -.08, .76, .17), (.02, .14, .84, .20)): ball(x, y, z, r, ne); cyl((x, y, z + r * .85), (x, y, z + r * 1.2), .055, o); cyl((x, y, z + r * 1.2), (x + .05, y, z + r * 1.6), .016, mate('#e8ddc0')); ball(x + .055, y, z + r * 1.68, .045, f)
        ball(-.15, -.235, .88, .055, ro); ball(.17, -.20, .85, .05, ro)
def canonj():   # Jess: cañón de barco pirata
    w, w2, ne, n2, o, f = mate('#8a5230'), mate('#6e3f24'), M('#343848', .35, 0, .15, 3, .35), mate('#15141c'), oro(), M('#ffb02a', .3, 2.4, 0); J.update({'chest': (0, .05, .45)})
    with H('root'):
        dos(lambda s: (box(s * .25, .05, .24, .10, .84, .24, w, bev=.03), box(s * .25, .24, .42, .10, .42, .18, w, bev=.03), [(cyl((s * .30, y, .13), (s * .40, y, .13), .13, w2, .13, 22), cyl((s * .40, y, .13), (s * .425, y, .13), .045, o)) for y in (-.24, .32)])); box(0, .05, .20, .46, .60, .10, w2, bev=.02)
    with H('chest'):
        cyl((0, .36, .50), (0, -.52, .66), .235, ne, .175, 30); ball(0, .38, .495, .235, ne); ball(0, .62, .455, .07, ne); toro((0, -.51, .658), .175, .05, ne, rot=(80, 0, 0)); cyl((0, -.50, .656), (0, -.565, .668), .125, n2, .125, 24)
        [toro((0, y, z), r, .028, o, rot=(80, 0, 0)) for y, z, r in ((.26, .518, .232), (-.02, .57, .215), (-.32, .624, .197))]; cyl((0, .33, .70), (.02, .35, .84), .018, mate('#e8ddc0')); ball(.02, .35, .86, .045, f); dos(lambda s: cyl((s * .2, .06, .53), (s * .33, .06, .53), .05, o))
def estand():   # Artur: estandarte del reino, con la flor de lis de su escudo
    w, az, a2, o = mate('#7a4a2a'), mate('#2a5fd8'), mate('#1c449e'), oro(); J.update({'chest': (0, 0, .9)})
    with H('root'): cyl((0, .04, 0), (0, .04, .14), .36, mate('#8d8f9e'), .30, 28); toro((0, .04, .14), .29, .03, o); cyl((0, .04, .1), (0, .04, 1.62), .045, w); ball(0, .04, 1.68, .085, o); cyl((0, .04, 1.72), (0, .04, 1.90), .055, o, .005, 12)
    with H('chest'):
        cyl((-.42, -.02, 1.52), (.42, -.02, 1.52), .035, w); dos(lambda s: ball(s * .44, -.02, 1.52, .055, o))
        placa([(-.36, 0), (.36, 0), (.36, -.72), (0, -.98), (-.36, -.72)][::-1], .05, o, (0, -.03, 1.50), (0, 0, 0), .01); placa([(-.31, -.03), (.31, -.03), (.31, -.69), (0, -.92), (-.31, -.69)][::-1], .05, az, (0, -.055, 1.50), (0, 0, 0), .01)
        placa([(0, .24), (.075, .10), (.045, -.04), (.045, -.20), (0, -.26), (-.045, -.20), (-.045, -.04), (-.075, .10)][::-1], .05, o, (0, -.09, 1.09), (0, 0, 0), .012); dos(lambda s: placa([(s * .05, -.05), (s * .10, .06), (s * .19, .10), (s * .23, .02), (s * .18, -.05), (s * .17, .02), (s * .12, -.02), (s * .08, -.12)][::-s], .05, o, (0, -.09, 1.09), (0, 0, 0), .010)); box(0, -.105, 1.02, .24, .05, .05, o, bev=.01)
PJ = {k: globals()[k] for k in 'arofuego horno barrilb canonj estand lanzabalones trofeo aro valvula geoda nido obelisco tronco deposito dadog peon alfil torre caballo'.split()}
def tor2(a, sac=0):   # reposo: gira/late; ataque: sacudida
    idle = [(0, P()), (.9, P(chest=[(Y, a)])), (1.8, P(chest=[(Y, -a)])), (2.4, P())]; at = [(0, P()), (.1, P(.02, 0, chest=[(X, -10)])), (.2, P(chest=[(X, 8)])), (.45, P())]; return {'idle': idle, 'walk': idle, 'cheer': idle, 'attack': at}
def anda():
    hop = [(0, P()), (.18, P(.09, root=[(Z, 7)])), (.36, P()), (.54, P(.09, root=[(Z, -7)])), (.72, P())]
    return {'idle': [(0, P()), (.8, P(chest=[(Z, 2)])), (1.6, P())], 'walk': hop, 'attack': [(0, P()), (.13, P(.10, -.02, root=[(X, -16)])), (.24, P(0, .06, root=[(X, 24)])), (.36, P(0, .04, root=[(X, 14)])), (.55, P())], 'cheer': [(0, P()), (.2, P(.14)), (.4, P()), (.6, P(.14)), (.8, P())]}
def clips(k):
    if k in ('peon', 'alfil', 'torre', 'caballo'): return anda()
    if k == 'dadog': gi = [(i * .5, P(.02 * (i % 2), chest=[(Y, i * 45)])) for i in range(9)]; return {'idle': gi, 'walk': gi, 'cheer': gi, 'attack': [(0, P()), (.15, P(.28, chest=[(X, 90)])), (.3, P(.34, chest=[(X, 180)])), (.45, P(.2, chest=[(X, 270)])), (.6, P(chest=[(X, 360)]))]}
    if k == 'valvula': gi = [(i * .5, P(chest=[(Z, i * 45)])) for i in range(9)]; return {**tor2(4), 'idle': gi, 'walk': gi, 'cheer': gi, 'attack': [(0, P()), (.2, P(.03, chest=[(Z, 120)])), (.5, P(chest=[(Z, 360)]))]}
    return tor2(7)
n.clips = clips
if __name__ == '__main__':
    k = sys.argv[1]; q = sys.argv[2] if len(sys.argv) > 2 else 'todo'
    if k == 'lista': print(*PJ); sys.exit()
    bpy.ops.wm.read_factory_settings(use_empty=True); h.sc = bpy.context.scene; h.FOG = None; random.seed(3); PJ[k](); luces()
    if q != 'glb': foto(k)
    if q != 'foto': monta(k)
