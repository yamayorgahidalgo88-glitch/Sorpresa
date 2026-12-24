# Personajes y armas de la historia «Soldados de las Nieves», modelados enteros en Blender (piezas rígidas por hueso: nada se estira).
#   python3 nieves_modelos.py nombre [foto|glb|todo]   nombre: una función de PJ (o «lista») → assets/models/nv_<nombre>.glb y assets/historia/<nombre>.webp
import bpy, sys, os, math, random
from mathutils import Vector, Quaternion, Matrix
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import historia_fondos as h
from historia_fondos import M, box, cyl, ball, rock, crystal, line, mesh, R
A = h.HERE + '/../../bestiario/assets/'; TMP = os.environ.get('TMPN', '/tmp')
PARTES = []; hueso = ['root']; J = {}     # objeto → hueso; articulaciones {hueso: (x, y, z)}
class H:   # «with H('head'):» todo lo que se cree dentro va pegado a ese hueso
    def __init__(s, n): s.n = n
    def __enter__(s): s.a = set(bpy.data.objects); s.o = hueso[0]; hueso[0] = s.n
    def __exit__(s, *_):
        for o in set(bpy.data.objects) - s.a:
            if o not in [p[0] for p in PARTES]: PARTES.append((o, s.n))
        hueso[0] = s.o
def cap(p, q, r, m, r2=None): r2 = r if r2 is None else r2; cyl(p, q, r, m, r2, 24); ball(*p, r, m); ball(*q, r2, m)
def toro(c, r, g, m, rot=(0, 0, 0), s=(1, 1, 1), n=28, k=12, bul=0):   # rosca (cuellos de pelo, cinturones); bul = bultitos
    V = []
    for i in range(n):
        a = 6.2832 * i / n; gg = g * (1 + bul * math.sin(i * 2.4) * .5 + bul * (i % 2) * .5)
        for j in range(k): b = 6.2832 * j / k; V.append(((r + gg * math.cos(b)) * math.cos(a) * s[0], (r + gg * math.cos(b)) * math.sin(a) * s[1], gg * math.sin(b) * s[2]))
    return mesh(V, [(i * k + j, ((i + 1) % n) * k + j, ((i + 1) % n) * k + (j + 1) % k, i * k + (j + 1) % k) for i in range(n) for j in range(k)], m, True, loc=c, rot=rot)
def placa(P, e, m, loc=(0, 0, 0), rot=(0, 0, 0), bev=.015):   # silueta (x, z) con grosor e en y
    n = len(P); V = [(x, -e / 2, z) for x, z in P] + [(x, e / 2, z) for x, z in P]; return mesh(V, [tuple(range(n)), tuple(range(n, 2 * n))[::-1]] + [(i, i + n, (i + 1) % n + n, (i + 1) % n) for i in range(n)], m, loc=loc, rot=rot, bev=bev)
def mate(c, **k): return M(c, **{'rough': .7, 'var': .07, 'sc_': 3, **k})
def hielo(c='#7fe0ff', e=.35): return M(c, .25, e, .22, 3)
def dos(f): f(1); f(-1)
def ojo(x, y, z, r, iris='#1a1a2a', bl='#ffffff', ceja=None, ang=0, mir=0, m_ceja='#101526'):
    ball(x, y, z, r, mate(bl, var=0), (1, .55, 1.15)); ball(x + mir, y - r * .42, z, r * .55, mate(iris, var=0, rough=.3), (1, .5, 1.15)); ball(x + mir + r * .2, y - r * .72, z + r * .25, r * .17, M('#ffffff', .4, 1, 0))
    if ceja: box(x, y - r * .5, z + r * .95, r * 2.4, r * .8, r * .6, mate(m_ceja), (0, ang * (-1 if x > 0 else 1), 0), r * .2)

# ---------------------------------------------------------------- pingüinos
def pinguino(cuerpo='#1c2446', panza='#f6f8ff', pico='#ff9a2a', jefe=0, cria=0):
    c, w, o = mate(cuerpo), mate(panza), mate(pico, rough=.5); am = mate('#ffc23a')
    J.update({'chest': (0, 0, .18), 'head': (0, 0, 1.12), 'arm.L': (.50, 0, .98), 'arm.R': (-.50, 0, .98), 'leg.L': (.24, 0, .22), 'leg.R': (-.24, 0, .22)})
    with H('chest'):
        ball(0, 0, .72, .60, c, (1, .88, 1.06), 4); ball(0, -.12, .66, .52, w, (.92, .88, 1.05), 4)
        cyl((0, .45, .3), (0, .72, .12), .16, c, .05)
        if not cria: dos(lambda s: ball(s * .31, -.25, 1.10, .17, am, (.8, .62, 1.05)))
    with H('head'):
        ball(0, 0, 1.40, .43, c, (1, .95, .93), 4)
        if cria: dos(lambda s: ball(s * .17, -.12, 1.38, .30, w, (.85, 1, 1), 4))
        else: ball(0, -.13, 1.34, .33, w, (1, .93, .8), 4)
        cyl((0, -.34, 1.34), (0, -.62, 1.29), .13, o, .02, 18); ball(0, -.34, 1.34, .13, o); cyl((0, -.36, 1.28), (0, -.54, 1.24), .09, mate('#d8701a'), .02, 14)
        if cria: dos(lambda s: ojo(s * .16, -.37, 1.47, .095))
        else: dos(lambda s: ojo(s * .17, -.35, 1.48, .085, '#b03030' if jefe else '#20243a', ceja=1, ang=24, m_ceja='#f4f6ff' if jefe else '#0f1428'))
    def ala(s):
        with H('arm.L' if s > 0 else 'arm.R'): ball(s * .60, 0, .74, .15, c, (.75, 1.25, 2.3), 4); ball(s * .68, 0, .50, .13, c, (.7, 1.2, 1.5))
        with H('leg.L' if s > 0 else 'leg.R'):
            cyl((s * .24, 0, .25), (s * .24, 0, .08), .13, o)
            for k in (-1, 0, 1): cap((s * .24 + k * .04, .02, .06), (s * .24 + k * .13, -.28, .055), .07, o, .05)
    dos(ala)
def acero(): return M('#5a6888', .4, 0, .12, 3, .3)
def pingu():
    pinguino(); ac, cu, or_ = acero(), mate('#7a4a2a'), M('#e8b040', .4, 0, .1, metal=.2)
    with H('head'):   # casco de hierro con pincho de hielo
        ball(0, .01, 1.55, .46, ac, (1, .98, .72), 4); toro((0, .01, 1.56), .44, .05, or_, s=(1, .98, 1)); crystal(0, .01, 1.84, .34, .09, hielo('#8fe8ff')); ball(0, .01, 1.87, .10, or_, (1, 1, .6)); dos(lambda s: box(s * .42, -.04, 1.38, .06, .20, .34, ac, (0, s * -8, 0), .02))
    with H('chest'):
        line([(-.42, -.32, 1.02), (-.2, -.56, .86), (.1, -.65, .64), (.36, -.52, .42), (.5, -.2, .3)], .055, cu); toro((0, -.02, .42), .545, .06, cu, s=(1, .92, 1.1)); box(0, -.58, .42, .20, .07, .17, or_, bev=.03); dos(lambda s: ball(s * .50, 0, 1.06, .17, ac, (1, 1.1, .75)))
    with H('arm.R'):   # pescado congelado a modo de espada
        f, f2 = M('#7fc4e8', .35, .08, .15), M('#4a90c0', .35, .05, .15); x, y = -.72, -.16; cap((x, y - .02, .42), (x, y - .16, .56), .05, f2)
        ball(x, y - .42, .92, .17, f, (.6, .95, 2.3), 4); ball(x, y - .36, .92, .15, f2, (.5, .95, 2.35), 4); placa([(-.02, 0), (-.20, -.2), (0, -.1), (.20, -.2), (.02, 0)], .05, f2, (x, y - .2, .56), (18, 0, 90)); ball(x - .08, y - .52, 1.14, .035, mate('#ffffff', var=0)); ball(x - .10, y - .53, 1.14, .02, mate('#101020', var=0)); crystal(x, y - .47, 1.22, .32, .07, hielo(), (12, 0)); ball(x, y - .05, .47, .10, mate('#1c2446'))
def pinguJefe():
    pinguino('#141a36', jefe=1); ro, or_, ne = mate('#b8283a'), M('#f0b63a', .35, 0, .1, metal=.3), mate('#20263e')
    with H('head'):   # gorra de mando, bigote y cicatriz
        cyl((0, 0, 1.66), (0, 0, 1.78), .40, ne, .44, 28); cyl((0, .02, 1.78), (0, -.03, 1.95), .46, ro, .58, 28); cyl((0, -.03, 1.95), (0, -.03, 1.99), .58, ro, .50, 28); toro((0, 0, 1.70), .41, .035, or_); placa([(-.34, 0), (.34, 0), (.24, .20), (-.24, .20)], .05, ne, (0, -.40, 1.66), (112, 0, 0), .02); crystal(0, -.50, 1.76, .19, .07, hielo('#ff6a7a', .5)); toro((0, -.02, 1.97), .55, .03, or_)
        dos(lambda s: [ball(s * (.10 + i * .085), -.50 + i * .035, 1.24 - .03 * i + .02 * i * i, .085 - i * .013, mate('#f4f6ff'), (1.2, .7, .9)) for i in range(4)]); box(.19, -.415, 1.36, .025, .03, .2, mate('#d86a7a'), (0, 24, 0), .008)
    with H('chest'):   # casaca, charreteras, medallas de lata y capa
        toro((0, 0, 1.13), .43, .11, mate('#f2f5ff'), s=(1, .95, .9), bul=.18); toro((0, -.02, .42), .56, .07, ne, s=(1, .92, 1.1)); box(0, -.60, .42, .26, .08, .22, or_, bev=.04)
        dos(lambda s: (ball(s * .52, 0, 1.08, .19, or_, (1, 1.05, .6)), [cyl((s * .60, -.14 + k * .07, 1.05), (s * .63, -.14 + k * .07, .93), .028, or_, n=8) for k in range(5)]))
        [(box(.18 + (i % 2) * .16, -.60 + (i % 2) * .07, .88 - (i // 2) * .17, .06, .03, .1, mate(('#3a7ad8', '#d83a4a', '#3aa85a', '#d8a83a')[i]), bev=.005), cyl((.18 + (i % 2) * .16, -.60 + (i % 2) * .07, .80 - (i // 2) * .17), (.18 + (i % 2) * .16, -.64 + (i % 2) * .07, .80 - (i // 2) * .17), .05, or_, n=14)) for i in range(4)]
        V = [(math.sin(a * .17) * (.52 + .26 * t), .10 + math.cos(a * .17) * (.42 + .30 * t) + .03 * math.sin(a * 2.2) * t, 1.1 - 1.02 * t) for t in (0, .25, .5, .75, 1) for a in range(-9, 10)]; o = mesh(V, [(r_ * 19 + i, r_ * 19 + i + 1, (r_ + 1) * 19 + i + 1, (r_ + 1) * 19 + i) for r_ in range(4) for i in range(18)], ro, True); s = o.modifiers.new('s', 'SOLIDIFY'); s.thickness = .05
    with H('arm.R'):   # bastón de mando con bola de hielo
        x, y = -.74, -.18; cyl((x, y, .06), (x, y, 1.22), .045, mate('#5a3a24')); [toro((x, y, z), .05, .025, or_) for z in (.3, .95, 1.2)]; rock(x, y, 1.40, .20, hielo('#8fe8ff', .5), 3, .25, 2); [crystal(x, y, 1.40, .32, .06, hielo('#c8f6ff', .5), (a, b)) for a, b in ((0, 0), (60, 0), (-60, 0), (0, 60), (0, -60))]; ball(x + .02, y, .5, .11, mate('#141a36'))
def cria():
    pinguino('#8a96b4', '#ffffff', '#ff9a2a', cria=1)
    with H('head'): [ball(.03 * k, .02, 1.83 + .03 * (1 - abs(k)), .05, mate('#8a96b4'), (.5, .5, 1.6)) for k in (-1, 0, 1)]
    with H('chest'): toro((0, 0, 1.10), .39, .10, mate('#ff6a5a'), s=(1, .97, .9), bul=.1); cap((.2, -.42, 1.04), (.26, -.56, .74), .075, mate('#ff6a5a'), .085)

# ---------------------------------------------------------------- humanos (ninjas y mercenarios)
def humano(ropa, piel, ojos='#ffffff', ancho=1, pant=None, bota='#1a1c28', guante='#1a1c28', cab=None):
    r, p, b, g = mate(ropa), mate(pant or ropa), mate(bota), mate(guante); k = ancho
    J.update({'chest': (0, 0, .52), 'head': (0, 0, 1.13), 'arm.L': (.36 * k, 0, 1.02), 'arm.R': (-.36 * k, 0, 1.02), 'leg.L': (.17 * k, 0, .52), 'leg.R': (-.17 * k, 0, .52)})
    with H('chest'): ball(0, 0, .84, .34, r, (1.02 * k, .78, 1.05), 4); ball(0, 0, .60, .29, p, (1.02 * k, .82, .8), 4); cyl((0, 0, 1.0), (0, 0, 1.2), .14, r)
    with H('head'): ball(0, 0, 1.52, .42, mate(cab or ropa), (1.04, .98, .98), 4)
    def lado(s):
        with H('arm.L' if s > 0 else 'arm.R'): cap((s * .37 * k, 0, 1.0), (s * .54 * k, -.03, .74), .135, r, .12); cap((s * .54 * k, -.03, .74), (s * .60 * k, -.12, .56), .115, r, .105); ball(s * .61 * k, -.16, .48, .135, g)
        with H('leg.L' if s > 0 else 'leg.R'): cap((s * .17 * k, 0, .50), (s * .20 * k, 0, .22), .155, p, .13); cyl((s * .20 * k, 0, .24), (s * .20 * k, 0, .06), .145, b, .155); ball(s * .20 * k, -.09, .09, .15, b, (.95, 1.45, .62)); box(s * .20 * k, -.075, .025, .29, .42, .05, mate('#0c0e16'), bev=.02)
    dos(lado)
def ninja_(ropa, tela, piel='#f0c09a', ojo_='#ffffff', jefe=0):
    humano(ropa, piel, bota=ropa, guante='#23252f'); t, pl = mate(tela), mate(piel); o2 = mate('#2a2c38')
    with H('head'):   # rendija de los ojos y cinta
        ball(0, -.06, 1.52, .385, pl, (.93, .97, .34), 4); dos(lambda s: ojo(s * .155, -.40, 1.53, .082, '#1a1420' if not jefe else '#5a3a20', ojo_, ceja=1, ang=22, m_ceja='#1a1420' if not jefe else '#f4f4f8'))
        toro((0, 0, 1.70), .378, .042, t, s=(1.04, .98, 1.9)); placa([(-.13, -.07), (.13, -.07), (.15, .07), (-.15, .07)], .05, M('#b8c0d0', .35, 0, .08, metal=.3), (0, -.41, 1.725), (-10, 0, 0))
        dos(lambda s: cap((0, .42, 1.71), (s * .16 + .05, .66, 1.46), .05, t, .035)); ball(0, .43, 1.71, .075, t)
    with H('chest'):
        toro((0, 0, 1.13), .25, .095, t, s=(1.1, 1.05, 1), bul=.08); toro((0, 0, .60), .285, .055, t, s=(1.05, .86, 1.2)); cap((.1, -.25, .60), (.14, -.30, .38), .05, t, .04)
        dos(lambda s: line([(s * .26, -.12, 1.02), (s * .1, -.262, .86), (-s * .12, -.255, .68)], .03, o2))
    def tiras(s):
        with H('arm.L' if s > 0 else 'arm.R'): [toro((s * (.565 + .012 * i), -.055 - .022 * i, .69 - .042 * i), .108, .022, o2 if ropa != '#2a2c38' else mate('#4a4c5c'), (24, s * -18, 0)) for i in range(3)]
        with H('leg.L' if s > 0 else 'leg.R'): [toro((s * .20, 0, .30 - .05 * i), .138, .022, o2) for i in range(3)]
    dos(tiras)
def katana(x=-.61, y=-.16, z=.48):
    ac = M('#dfe8f6', .25, .12, .05); cyl((x, y + .12, z - .05), (x, y - .10, z + .03), .032, mate('#2a1a20')); cyl((x, y - .10, z + .03), (x, y - .13, z + .042), .075, M('#e8b040', .4, metal=.3)); placa([(-.03, 0), (.03, 0), (.045, .5), (.02, .86), (-.03, .74), (-.015, .4)], .022, ac, (x, y - .13, z + .04), (70, 0, 90), .006)
def ninja():
    ninja_('#3a2a5a', '#d8343f')
    with H('arm.R'): katana()
    with H('chest'): cyl((-.26, .30, .62), (.24, .32, 1.16), .042, mate('#1a1420'))
def ninjaK():   # el que lanza kunáis
    ninja_('#5a2434', '#f0a83a'); k = M('#c8d2e4', .3, .08, .05)
    with H('arm.R'): x, y, z = -.61, -.18, .48; cyl((x, y + .06, z - .02), (x, y - .08, z + .03), .03, mate('#2a1a20')); toro((x, y + .10, z - .035), .04, .014, k, (90, 0, 90)); placa([(0, 0), (.075, .08), (0, .36), (-.075, .08)], .03, k, (x, y - .08, z + .03), (72, 0, 0), .008)
    with H('chest'): [(cyl((-.2 + i * .13, -.225 - .03 * (1 - abs(i - 1.5) / 1.5), .98 - i * .1), (-.2 + i * .13, -.245 - .03 * (1 - abs(i - 1.5) / 1.5), .88 - i * .1), .018, k, .03, 8)) for i in range(4)]
def ninjaV():   # clan del bosque: persiguen a Yuki
    ninja_('#24483a', '#9ad04a')
    with H('arm.R'): katana()
def ninjaJefe():   # maestro del clan: sombrero de paja, barba y bastón
    ninja_('#2f5a48', '#e8e0c8', jefe=1); pa = M('#e0b668', .85, 0, .16, 6, bump=.2)
    with H('head'):
        cyl((0, 0, 1.76), (0, 0, 2.10), .66, pa, .03, 26, False); toro((0, 0, 1.765), .65, .03, mate('#a8752e')); toro((0, 0, 1.88), .43, .03, mate('#8a2a30'))
        b = mate('#f4f4f8'); [ball(x, -.36 + abs(x) * .4, z, r, b, (1, .7, 1.3)) for x, z, r in ((0, 1.28, .15), (.11, 1.32, .12), (-.11, 1.32, .12), (0, 1.12, .12), (0, .98, .08), (.2, 1.36, .09), (-.2, 1.36, .09))]
    with H('arm.R'): x, y = -.61, -.17; m = mate('#7a4a28'); cyl((x, y, .02), (x, y, 1.55), .045, m); toro((x, y, 1.66), .10, .035, m, (90, 0, 0), n=18); crystal(x, y, 1.58, .17, .05, M('#8ae05a', .3, .8, .1))
def merc_(ropa, chal, boina=0):
    humano(ropa, '#e0a880', ancho=1.16, pant='#3a4048', bota='#23201e', guante='#2a2622'); c, pelo, me = mate(chal), mate('#d8cfc0'), M('#7a8494', .4, 0, .1, metal=.3)
    with H('chest'):
        box(0, -.255, .86, .50, .12, .42, c, bev=.05); box(0, .25, .86, .52, .16, .46, c, bev=.05); toro((0, 0, 1.14), .30, .12, pelo, s=(1.12, 1.02, .9), bul=.22); toro((0, 0, .60), .33, .05, mate('#5a3a22'), s=(1.08, .84, 1.3)); box(0, -.30, .60, .14, .06, .12, me, bev=.02)
        [box(x, -.33, .76, .13, .09, .16, mate('#5a4a32'), bev=.025) for x in (-.16, 0, .16)]; [box(s * .30, -.18, .56, .13, .13, .17, mate('#5a4a32'), bev=.03) for s in (-1, 1)]
    dos(lambda s: exec("with H('arm.L' if s > 0 else 'arm.R'): ball(s * .46, 0, 1.05, .19, me, (1, 1, .75)); toro((s * .675, -.09, .60), .12, .05, pelo, (24, s * -18, 0), bul=.2)", {**globals(), 's': s, 'me': me, 'pelo': pelo}))
    dos(lambda s: exec("with H('leg.L' if s > 0 else 'leg.R'): toro((s * .232, 0, .25), .15, .05, pelo, bul=.2); box(s * .215, -.15, .34, .19, .07, .17, me, (8, 0, 0), .04)", {**globals(), 's': s, 'me': me, 'pelo': pelo}))
def piolet(x=-.71, y=-.16, z=.48, s=1.0):
    m, me = mate('#8a5a30'), M('#c4d0e0', .3, .08, .08); p, q = (x, y + .10, z - .12), (x, y - .42 * s, z + .62 * s); cyl(p, q, .04, m); d = Vector(q) - Vector(p); d.normalize(); rot = (math.degrees(math.atan2(d.z, -d.y)) - 90, 0, 90)
    placa([(-.34, -.10), (-.18, .03), (.16, .06), (.22, .10), (.22, -.06), (.10, -.03), (-.16, -.05)], .055, me, q, (0, -(90 - math.degrees(math.atan2(d.z, -d.y))), 90), .012); ball(*q, .07, me)
def merc():
    merc_('#5a6450', '#3c4636'); v, me = mate('#262a30'), M('#6a7484', .4, 0, .1, metal=.3)
    with H('head'):   # pasamontañas, gafas naranjas y casco
        ball(0, -.02, 1.50, .425, v, (1.02, .98, .96), 4); ball(0, -.07, 1.50, .37, mate('#e0a880'), (.95, .98, .30), 4); toro((0, 0, 1.55), .40, .05, mate('#1a1c22'), s=(1.05, 1.0, 1.3)); dos(lambda s: (ball(s * .17, -.385, 1.545, .15, me, (1, .5, .9)), ball(s * .17, -.425, 1.545, .118, M('#ff9a2a', .2, .7, .12), (1, .5, .9))))
        ball(0, .02, 1.66, .47, mate('#4e5a48'), (1.03, 1, .74), 4); toro((0, .02, 1.63), .46, .045, mate('#39433a'), s=(1.04, 1.01, 1)); [cyl((x, -.44, 1.38), (x, -.46, 1.38), .012, v) for x in (-.05, .05)]; box(0, -.44, 1.86, .15, .05, .12, mate('#d8b048'), (-38, 0, 0), .02)
    with H('arm.R'): piolet()
def mercJefe():
    merc_('#6a2a30', '#2c2f3a'); pi, me, ro = mate('#dfa27a'), M('#8a94a6', .35, 0, .1, metal=.35), mate('#a82a34')
    with H('head'):   # boina, parche, cicatriz y mandíbula
        ball(0, -.01, 1.50, .42, pi, (1.02, .98, .95), 4); ball(0, -.06, 1.26, .30, mate('#6a4a3a'), (1.16, 1.0, .62), 4); ball(0, -.12, 1.30, .275, pi, (.95, .95, .42)); box(0, -.40, 1.30, .17, .05, .03, mate('#4a2020'), (0, 0, 0), .01); box(.05, -.425, 1.305, .04, .03, .035, M('#ffd24a', .2, .4, 0), bev=.005); ball(0, -.44, 1.44, .075, pi, (1, 1.1, .9))
        ojo(-.165, -.375, 1.55, .085, '#2a4a6a', ceja=1, ang=20, m_ceja='#4a3428'); ball(.165, -.385, 1.55, .115, mate('#16161e'), (1, .45, 1)); toro((0, 0, 1.60), .405, .018, mate('#16161e'), (0, 18, 0), (1.02, .98, 1)); box(-.225, -.375, 1.40, .022, .03, .16, mate('#c05a50'), (0, 15, -30), .008)
        ball(.05, .02, 1.74, .47, ro, (1.05, 1.0, .46), 4); ball(.30, .05, 1.70, .27, ro, (1, 1, .5)); toro((0, 0, 1.68), .405, .04, mate('#3a1418'), s=(1.03, .99, 1)); placa([(0, -.1), (.09, 0), (0, .1), (-.09, 0)], .04, me, (-.18, -.41, 1.76), (-14, 0, -14))
    with H('chest'): toro((0, 0, 1.17), .32, .16, mate('#4a4048'), s=(1.14, 1.04, .9), bul=.22); cyl((.13, -.36, .98), (.13, -.40, .98), .05, M('#ffd24a', .3, .15, .05)); [cyl((.26 + .015 * i, -.28, .60 - .04 * i), (.26 + .015 * i, -.32, .60 - .04 * i), .035, M('#ffd24a', .3, .15, .05)) for i in range(4)]
    with H('arm.R'): piolet(s=1.25)
    with H('arm.L'): x, y = .71, -.18; cyl((x, y, .47), (x, y, .56), .06, mate('#a87a3a')); ball(x, y, .30, .16, mate('#c89a50'), (1, .9, 1.1)); toro((x, y, .46), .06, .025, mate('#7a4a22'))

# ---------------------------------------------------------------- armas de la fortaleza
def madera(): return M('#9a6236', .85, 0, .16, 4, bump=.15)
def lanzabolas():   # cañón de nieve sobre trineo: bolas que salpican
    w, me, ni, ic = madera(), M('#4a5878', .4, 0, .12, metal=.3), mate('#f6faff'), hielo(); J.update({'chest': (0, .05, .55)})
    with H('root'): dos(lambda s: (box(s * .42, 0, .10, .13, 1.35, .12, w, bev=.04), cap((s * .42, -.66, .11), (s * .42, -.84, .32), .06, w, .05), box(s * .42, .05, .38, .12, .30, .46, w, (0, 0, 0), .03))); [box(0, y, .19, .95, .14, .08, w, bev=.02) for y in (-.42, .0, .42)]; [ball(x, y, z, .17, ni) for x, y, z in ((-.17, .48, .36), (.17, .48, .36), (0, .62, .36), (0, .52, .60))]
    with H('chest'): cyl((0, .42, .52), (0, -.55, .92), .27, me, .31, 28); ball(0, .42, .52, .27, me); toro((0, -.55, .92), .30, .065, ic, (67.5, 0, 0)); toro((0, -.10, .735), .30, .045, M('#e8b040', .4, metal=.3), (67.5, 0, 0)); toro((0, .25, .59), .285, .045, M('#e8b040', .4, metal=.3), (67.5, 0, 0)); ball(0, -.55, .92, .245, ni); cyl((-.5, .05, .62), (.5, .05, .62), .07, me); [crystal(x, .3, .74, .3, .07, ic, (-20, x * 60)) for x in (-.12, .12)]
def ballesta():   # ballesta gigante de carámbanos: largo alcance
    w, me, ic = madera(), M('#4a5878', .4, 0, .12, metal=.3), hielo('#9af0ff', .45); J.update({'chest': (0, 0, .62)})
    with H('root'): [cap((0, 0, .60), (math.sin(a) * .55, math.cos(a) * .55, .06), .075, w, .065) for a in (0, 2.09, 4.19)]; cyl((0, 0, .42), (0, 0, .70), .13, me); [ball(math.sin(a) * .55, math.cos(a) * .55, .05, .11, mate('#f6faff'), (1.3, 1.3, .6)) for a in (0, 2.09, 4.19)]
    with H('chest'):
        box(0, .05, .78, .22, 1.25, .16, w, bev=.04); box(0, .05, .87, .08, 1.2, .04, me, bev=.01); box(0, .62, .78, .30, .2, .24, me, bev=.04)
        P = [(math.sin(a) * .78, -.40 + (1 - math.cos(a)) * .75, .82) for a in [i * .13 for i in range(-8, 9)]]; [cyl(P[i], P[i + 1], .06 - abs(i - 7.5) * .003, ic) for i in range(16)]; [crystal(P[i][0], P[i][1], .80, .24, .055, ic, (0, s * 30)) for i, s in ((0, -1), (16, 1))]; line([P[0], (0, .30, .88), P[16]], .012, mate('#f4f8ff'))
        cyl((0, .32, .92), (0, -.50, .92), .035, ic); mesh([(0, -.95, .92)] + [(math.cos(k * 1.047) * .11, -.48, .92 + math.sin(k * 1.047) * .11) for k in range(6)] + [(0, -.38, .92)], [(0, 1 + (k + 1) % 6, 1 + k) for k in range(6)] + [(7, 1 + k, 1 + (k + 1) % 6) for k in range(6)], ic)
def muneco():   # muñeco de nieve guardián: aguanta y reparte escobazos
    ni, w, cu = mate('#f4f9ff'), madera(), M('#6a7a94', .4, 0, .12, metal=.3); J.update({'chest': (0, 0, .30), 'head': (0, 0, 1.12), 'arm.L': (.38, 0, .98), 'arm.R': (-.38, 0, .98)})
    with H('root'): ball(0, 0, .36, .50, ni, (1.08, 1, .82), 4)
    with H('chest'): ball(0, 0, .88, .40, ni, (1.05, .96, .95), 4); toro((0, 0, 1.14), .27, .09, mate('#d83a48'), s=(1.05, 1, 1), bul=.1); cap((.14, -.30, 1.10), (.19, -.42, .82), .07, mate('#d83a48'), .08); [ball(0, -.38 - (.02 if i == 1 else 0), 1.0 - i * .15, .04, mate('#22242e')) for i in range(3)]
    with H('head'):
        ball(0, 0, 1.42, .34, ni, (1.05, 1, .98), 4); cyl((0, -.30, 1.41), (.02, -.66, 1.37), .075, mate('#ff8a2a'), .012, 14); dos(lambda s: (ball(s * .13, -.315, 1.50, .055, mate('#16181f')), box(s * .13, -.34, 1.60, .15, .05, .04, mate('#4a2c1a'), (0, s * -22, 0), .01))); [ball(math.sin(a) * .2, -.30 + abs(a) * .05, 1.27 + abs(a) * .045, .024, mate('#16181f')) for a in (-.9, -.45, 0, .45, .9)]
        cyl((0, .02, 1.60), (0, .04, 1.98), .35, cu, .27, 26); toro((0, .02, 1.61), .355, .035, M('#8a9ab4', .4, metal=.3)); line([(-.35, .02, 1.66), (-.42, .0, 1.45), (-.3, -.1, 1.2)], .015, w)
    with H('arm.L'): cap((.36, 0, .98), (.62, -.12, .80), .035, w, .03); ic = hielo(); placa([(-.26, .30), (.26, .30), (.26, -.05), (0, -.34), (-.26, -.05)], .08, ic, (.66, -.26, .78), (0, 0, 12), .03); placa([(-.17, .21), (.17, .21), (.17, -.03), (0, -.22), (-.17, -.03)], .06, mate('#eaf8ff'), (.67, -.31, .78), (0, 0, 12), .02)
    with H('arm.R'): cap((-.36, 0, .98), (-.64, -.16, .78), .035, w, .03); cyl((-.64, -.05, .30), (-.64, -.30, 1.45), .035, w); cyl((-.64, -.29, 1.40), (-.64, -.37, 1.80), .07, M('#e0b050', .9, 0, .2, 8), .17, 14); toro((-.64, -.30, 1.44), .07, .025, mate('#d83a48'), (12, 0, 0))
def cristal():   # cristal helador: onda de frío alrededor
    ic, i2, me = hielo('#5ac8ff', .8), hielo('#c0f4ff', .6), M('#4a5878', .4, 0, .12, metal=.3); J.update({'chest': (0, 0, .9)})
    with H('root'): cyl((0, 0, 0), (0, 0, .16), .52, me, .44, 8, False); cyl((0, 0, .16), (0, 0, .24), .36, M('#e8b040', .4, metal=.3), .34, 24); [(crystal(math.cos(a) * .40, math.sin(a) * .40, .10, .62, .10, i2, (-math.sin(a) * 26, math.cos(a) * 26))) for a in [k * 1.047 for k in range(6)]]
    with H('chest'):
        n = 6; V = [(0, 0, .42)] + [(math.cos(k * 1.047) * .27, math.sin(k * 1.047) * .27, .85) for k in range(n)] + [(math.cos(k * 1.047) * .27, math.sin(k * 1.047) * .27, 1.18) for k in range(n)] + [(0, 0, 1.75)]; mesh(V, [(0, 1 + (k + 1) % n, 1 + k) for k in range(n)] + [(1 + k, 1 + (k + 1) % n, 7 + (k + 1) % n, 7 + k) for k in range(n)] + [(13, 7 + k, 7 + (k + 1) % n) for k in range(n)], ic, bev=.02); toro((0, 0, 1.0), .43, .035, me, (14, 0, 0)); [crystal(math.cos(a) * .43, math.sin(a) * .43, .92, .2, .05, i2) for a in [k * 2.094 for k in range(3)]]
def totem():   # tótem pingüino: repara las otras armas
    ic, i2, w, or_ = hielo('#8adcff', .25), mate('#eefaff'), madera(), M('#ffc23a', .4, .2, .1); J.update({'chest': (0, 0, .7), 'head': (0, 0, 1.2)})
    with H('root'): box(0, 0, .16, .80, .72, .32, M('#6a86a8', .5, 0, .15), bev=.06); box(0, 0, .52, .62, .56, .42, ic, bev=.08); dos(lambda s: ball(s * .14, -.29, .56, .06, mate('#1a2a4a'))); mesh([(-.09, -.28, .47), (.09, -.28, .47), (0, -.48, .43), (0, -.28, .37)], [(0, 2, 1), (0, 3, 2), (1, 2, 3)], or_)
    with H('chest'): box(0, 0, .96, .56, .52, .42, i2, bev=.08); dos(lambda s: (ball(s * .13, -.27, 1.0, .06, mate('#1a2a4a')), placa([(0, .12), (.42, .20), (.36, .02), (.40, -.10), (0, -.12)] if s > 0 else [(0, -.12), (-.40, -.10), (-.36, .02), (-.42, .20), (0, .12)], .09, ic, (s * .26, 0, .98), bev=.02))); mesh([(-.09, -.26, .91), (.09, -.26, .91), (0, -.46, .87), (0, -.26, .81)], [(0, 2, 1), (0, 3, 2), (1, 2, 3)], or_)
    with H('head'): box(0, 0, 1.38, .60, .56, .40, ic, bev=.10); dos(lambda s: (ball(s * .14, -.29, 1.43, .065, M('#fff6a0', .3, 1.2, 0)), crystal(s * .22, 0, 1.55, .30, .08, i2, (0, s * 18)))); mesh([(-.1, -.28, 1.34), (.1, -.28, 1.34), (0, -.5, 1.29), (0, -.28, 1.23)], [(0, 2, 1), (0, 3, 2), (1, 2, 3)], or_); crystal(0, 0, 1.56, .45, .11, hielo('#7dffb0', .9))
PJ = {k: globals()[k] for k in 'pingu pinguJefe cria ninja ninjaK ninjaV ninjaJefe merc mercJefe lanzabolas ballesta muneco cristal totem'.split()}

# ---------------------------------------------------------------- animaciones: {hueso: [(eje glTF, grados)]}, 'y' = altura
X, Y, Z = (1, 0, 0), (0, 1, 0), (0, 0, 1)
def P(y=0, z=0, **b): d = {k.replace('_', '.'): v for k, v in b.items()}; d['loc'] = (0, y, z); return d
def ping():
    a = P(root=[(Z, 9)], leg_L=[(X, -24)], arm_L=[(Z, 24)], arm_R=[(Z, -10)]); b = P(root=[(Z, -9)], leg_R=[(X, -24)], arm_L=[(Z, 10)], arm_R=[(Z, -24)])
    return {'idle': [(0, P()), (.7, P(-.006, head=[(X, 3)], arm_L=[(Z, 7)], arm_R=[(Z, -5)])), (1.4, P())], 'walk': [(0, a), (.16, P(.03)), (.32, b), (.48, P(.03)), (.64, a)],
            'attack': [(0, P()), (.14, P(chest=[(Y, -16)], arm_R=[(X, -95)], head=[(X, -8)])), (.25, P(.02, .03, root=[(X, 14)], arm_R=[(X, 28)], arm_L=[(Z, 30)])), (.36, P(0, .03, root=[(X, 10)], arm_R=[(X, 20)])), (.55, P())],
            'cheer': [(0, P()), (.2, P(.11, arm_L=[(Z, 70)], arm_R=[(Z, -50)], head=[(X, -10)])), (.42, P(arm_L=[(Z, 20)], arm_R=[(Z, -16)])), (.62, P(.09, arm_L=[(Z, 70)], arm_R=[(Z, -50)], head=[(X, -10)])), (.86, P())]}
def hum(lanza=0):
    a = P(leg_R=[(X, -30)], leg_L=[(X, 30)], arm_R=[(X, 20)], arm_L=[(X, -24)], root=[(X, 5)]); b = P(leg_R=[(X, 30)], leg_L=[(X, -30)], arm_R=[(X, -14)], arm_L=[(X, 24)], root=[(X, 5)])
    at = [(0, P()), (.13, P(chest=[(Y, -20)], arm_R=[(X, -120)])), (.23, P(0, .02, root=[(X, 8)], chest=[(Y, 14)], arm_R=[(X, -40 if lanza else 14)], leg_L=[(X, -18)])), (.35, P(0, .02, root=[(X, 6)], chest=[(Y, 10)], arm_R=[(X, -34 if lanza else 10)], leg_L=[(X, -14)])), (.55, P())]
    return {'idle': [(0, P()), (.8, P(-.006, head=[(X, 3)], arm_L=[(Z, 5)], arm_R=[(Z, -5)])), (1.6, P())], 'walk': [(0, a), (.15, P(.03, root=[(X, 5)])), (.3, b), (.45, P(.03, root=[(X, 5)])), (.6, a)], 'attack': at,
            'cheer': [(0, P()), (.2, P(.1, arm_R=[(X, -150)], arm_L=[(X, -150)])), (.45, P(0, arm_R=[(X, -120)], arm_L=[(X, -120)])), (.65, P(.08, arm_R=[(X, -150)], arm_L=[(X, -150)])), (.9, P())]}
def tor(tipo):
    q = P(); idle = [(0, P()), (.9, P(chest=[(Y, 5)])), (1.8, P(chest=[(Y, -5)])), (2.4, P())]; at = [(0, P()), (.08, P(0, 0, chest=[(X, -14)])), (.2, P(0, 0, chest=[(X, -6)])), (.45, P())]
    if tipo == 'cristal': idle = [(i * .6, P(chest=[(Y, i * 60)])) for i in range(7)]; at = [(0, P()), (.15, P(chest=[(Y, 60)])), (.4, P(chest=[(Y, 180)])), (.7, P(chest=[(Y, 360)]))]
    if tipo == 'totem': idle = [(0, P()), (.8, P(chest=[(Y, 8)], head=[(Y, -10)])), (1.6, P(chest=[(Y, -8)], head=[(Y, 10)])), (2.4, P())]; at = [(0, P()), (.2, P(chest=[(Y, 90)], head=[(Y, -90)])), (.5, P(chest=[(Y, 180)], head=[(Y, -180)])), (.8, P(chest=[(Y, 360)], head=[(Y, -360)]))]
    if tipo == 'muneco':
        hop = lambda s: [(0, P()), (.18, P(.09, root=[(Z, s)])), (.36, P())]; return {'idle': [(0, P()), (.8, P(chest=[(Z, 2)], head=[(Z, -5)], arm_R=[(X, -5)])), (1.6, P())], 'walk': [(0, P()), (.18, P(.09, root=[(Z, 6)])), (.36, P()), (.54, P(.09, root=[(Z, -6)])), (.72, P())], 'cheer': hop(8) + [(.6, P(.08, root=[(Z, -8)])), (.8, P())],
            'attack': [(0, P()), (.15, P(chest=[(Y, -20)], arm_R=[(X, -70)])), (.27, P(0, .02, chest=[(Y, 18), (X, 10)], arm_R=[(X, 62)])), (.4, P(chest=[(Y, 12)], arm_R=[(X, 50)])), (.6, P())]}
    return {'idle': idle, 'walk': idle, 'cheer': idle, 'attack': at}
def clips(n): return ping() if n in ('pingu', 'pinguJefe', 'cria') else tor(n) if n in ('lanzabolas', 'ballesta', 'muneco', 'cristal', 'totem') else hum(n == 'ninjaK')

# ---------------------------------------------------------------- montar: foto, horneado de la textura, esqueleto y .glb
def luces(k=1):
    w = bpy.data.worlds.new('w'); w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.80, .86, 1, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .82 * k; h.sc.world = w
    h.sun((42, 0, -32), 1.7 * k, '#fff4e0', 25); h.sun((60, 0, 150), .5 * k, '#9ac4ff', 30)
def cic(mu):
    s = h.sc; s.render.engine = 'CYCLES'; s.cycles.samples = mu; s.cycles.use_adaptive_sampling = True; s.view_settings.view_transform = 'Standard'; s.cycles.max_bounces = 4; s.render.threads_mode = 'FIXED'; s.render.threads = int(os.environ.get('HILOS', '2'))
    try: s.cycles.use_denoising = True; s.cycles.denoiser = 'OPENIMAGEDENOISE'
    except Exception: pass
def limites():
    dg = bpy.context.evaluated_depsgraph_get(); q = [o.matrix_world @ v.co for o, _ in PARTES for v in o.evaluated_get(dg).to_mesh().vertices]; return [min(v[i] for v in q) for i in range(3)], [max(v[i] for v in q) for i in range(3)]
def foto(n, giro=-20):
    from PIL import Image
    bpy.context.view_layer.update(); lo, hi = limites(); al = hi[2] - lo[2]; e = bpy.data.objects.new('e', None); h.sc.collection.objects.link(e)
    for o, _ in PARTES: o.parent = e
    e.rotation_euler = (0, 0, R(giro)); c = bpy.data.cameras.new('c'); c.type = 'ORTHO'; an = max(hi[0] - lo[0], hi[1] - lo[1]) * 1.25; c.ortho_scale = max(al * 1.12, an); k = bpy.data.objects.new('c', c); z = (lo[2] + hi[2]) / 2; k.location = (0, -10, z + 1.4); k.rotation_euler = (Vector((0, 0, z)) - k.location).to_track_quat('-Z', 'Y').to_euler(); h.sc.collection.objects.link(k); h.sc.camera = k
    s = h.sc; cic(48); s.render.film_transparent = True; s.render.resolution_x = s.render.resolution_y = 640; s.render.filepath = f'{TMP}/{n}_f.png'; bpy.ops.render.render(write_still=True); im = Image.open(s.render.filepath); im = im.crop(im.getchannel('A').point(lambda v: 255 if v > 30 else 0).getbbox()); im.save(A + f'historia/{n}.webp', quality=90, method=6); print('foto', im.size)
    for o, _ in PARTES: o.parent = None
    bpy.context.view_layer.update()
def monta(n, TEX=768):
    import numpy as np
    dg = bpy.context.evaluated_depsgraph_get(); lo, hi = limites(); al = hi[2] - lo[2]; cx = 0; esc = Matrix.Scale(1 / al, 4) @ Matrix.Translation((-cx, 0, -lo[2])); por = {}
    for o, b in PARTES:
        me = bpy.data.meshes.new_from_object(o.evaluated_get(dg)); me.transform(esc @ o.matrix_world)
        if o.matrix_world.determinant() < 0: me.flip_normals()
        q = bpy.data.objects.new('p', me); h.sc.collection.objects.link(q); por.setdefault(b, []).append(q)
    for o, _ in PARTES: bpy.data.objects.remove(o)
    def sel(L): bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in L]; bpy.context.view_layer.objects.active = L[0]
    nt = {b: sum(len(p.vertices) - 2 for q in L for p in q.data.polygons) for b, L in por.items()}; tot = sum(nt.values()); obs = {}
    for b, L in por.items():
        for q in L:
            t = sum(len(p.vertices) - 2 for p in q.data.polygons)
            if tot > 9000 and t > 60: d = q.modifiers.new('d', 'DECIMATE'); d.ratio = max(.12, 9000 / tot); sel([q]); bpy.ops.object.modifier_apply(modifier='d')
        sel(L); (len(L) > 1 and bpy.ops.object.join()); q = bpy.context.view_layer.objects.active; q.name = b; obs[b] = q; vg = q.vertex_groups.new(name=b); vg.add(list(range(len(q.data.vertices))), 1, 'REPLACE')
    L = list(obs.values()); sel(L); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=R(66), island_margin=.004, area_weight=0); bpy.ops.object.mode_set(mode='OBJECT')
    im = bpy.data.images.new('tex', TEX, TEX); cic(40); h.sc.render.bake.margin = 6; h.sc.render.bake.use_clear = False
    for m in bpy.data.materials:
        if m.use_nodes: t = m.node_tree.nodes.new('ShaderNodeTexImage'); t.image = im; m.node_tree.nodes.active = t; t.select = True
    for q in L:   # cada pieza se hornea sola: así no quedan manchas negras donde se tocan dos piezas
        for o in L: o.hide_render = o is not q
        sel([q]); bpy.ops.object.bake(type='COMBINED', margin=6, use_clear=False)
    for o in L: o.hide_render = False
    px = np.array(im.pixels[:]); print('textura', round(float(px.reshape(-1, 4)[:, :3].mean()), 3)); im.filepath_raw = f'{TMP}/{n}_t.png'; im.file_format = 'PNG'; im.save(); from PIL import Image; Image.open(f'{TMP}/{n}_t.png').convert('RGB').save(f'{TMP}/{n}_t.jpg', quality=90); j = bpy.data.images.load(f'{TMP}/{n}_t.jpg')
    fm = bpy.data.materials.new('Material_0'); fm.use_nodes = True; t = fm.node_tree.nodes.new('ShaderNodeTexImage'); t.image = j; fm.node_tree.links.new(t.outputs[0], fm.node_tree.nodes['Principled BSDF'].inputs['Base Color'])
    for q in L: q.data.materials.clear(); q.data.materials.append(fm); [setattr(p, 'material_index', 0) for p in q.data.polygons]
    sel(L); (len(L) > 1 and bpy.ops.object.join()); ob = bpy.context.view_layer.objects.active; ob.name = 'geometry_0'
    ad = bpy.data.armatures.new('rig'); arm = bpy.data.objects.new('rig', ad); h.sc.collection.objects.link(arm); sel([arm]); bpy.ops.object.mode_set(mode='EDIT'); r = ad.edit_bones.new('root'); r.head = (0, 0, 0); r.tail = (0, 0, .08)
    for b, p in J.items(): e = ad.edit_bones.new(b); e.head = esc @ Vector(p); e.tail = e.head + Vector((0, 0, .1))
    for b in J: ad.edit_bones[b].parent = ad.edit_bones['chest' if b in ('head', 'arm.L', 'arm.R') and 'chest' in J else 'root']
    bpy.ops.object.mode_set(mode='OBJECT'); ob.parent = arm; md = ob.modifiers.new('a', 'ARMATURE'); md.object = arm; arm.animation_data_create(); arm.rotation_mode = 'XYZ'; CL = clips(n); CL['super'] = CL['attack']; fps = h.sc.render.fps = 60
    B = lambda g: Vector((g[0], -g[2], g[1]))
    for c, ks in CL.items():
        ac = bpy.data.actions.new(c); arm.animation_data.action = ac
        for pb in arm.pose.bones: pb.rotation_mode = 'QUATERNION'
        for t, k in ks:
            for pb in arm.pose.bones:
                q = Quaternion()
                for eje, g in k.get(pb.name, []): q = q @ Quaternion(B(eje), R(g))
                m = pb.bone.matrix_local.to_quaternion(); pb.rotation_quaternion = m.inverted() @ q @ m; pb.keyframe_insert('rotation_quaternion', frame=t * fps)
                if pb.name == 'root': l = k.get('loc', (0, 0, 0)); pb.location = m.inverted() @ B(l); pb.keyframe_insert('location', frame=t * fps)
        tr = arm.animation_data.nla_tracks.new(); tr.name = c; st = tr.strips.new(c, 0, ac); arm.animation_data.action = None; tr.mute = True
    sel([ob, arm]); f = A + f'models/nv_{n}.glb'; bpy.ops.export_scene.gltf(filepath=f, export_format='GLB', use_selection=True, export_animations=True, export_animation_mode='NLA_TRACKS', export_image_format='JPEG', export_jpeg_quality=88, export_force_sampling=True, export_frame_step=2); print(n, os.path.getsize(f) // 1024, 'KB', sum(len(p.vertices) - 2 for p in ob.data.polygons), 'caras')
if __name__ == '__main__':
    n = sys.argv[1]; q = sys.argv[2] if len(sys.argv) > 2 else 'todo'
    if n == 'lista': print(*PJ); sys.exit()
    bpy.ops.wm.read_factory_settings(use_empty=True); h.sc = bpy.context.scene; h.FOG = None; random.seed(3); PJ[n](); luces()
    if q != 'glb': foto(n)
    if q != 'foto': monta(n)
