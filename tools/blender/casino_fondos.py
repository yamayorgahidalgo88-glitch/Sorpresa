# Fondos de la historia «Los Reyes del Casino» (conversaciones y minijuegos), hechos enteros en Blender con las piezas de historia_fondos.py.
#   python3 casino_fondos.py escena carpeta_salida [escala%] [muestras]      escena: una de ESC (o «lista»)
import bpy, sys, os, math, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import historia_fondos as h
from historia_fondos import *
from nieves_modelos import toro, placa
co, se = math.cos, math.sin
OR = lambda e=.05: M('#ffc23a', .28, e, .06, metal=.55)
ME = lambda c, **k: M(c, **{'rough': .6, 'var': .07, 'sc_': 1.5, **k})
LUZ = lambda c, e=5: M(c, .4, e, 0, fog=0)
def neon(P, c, e=6, r=.05): line(P, r, LUZ(c, e))
def arco(cx, y, cz, r, a0=0, a1=360, n=40): return [(cx + r * co(R(a0 + (a1 - a0) * i / n)), y, cz + r * se(R(a0 + (a1 - a0) * i / n))) for i in range(n + 1)]
def sala_(pared, zocalo, suelo, alfombra, techo, amb, k=.5, fondo=12, ancho=6.2, alto=9.6, tz=3.3):   # habitación: suelo a cuadros, alfombra, zócalos y molduras de oro
    world([(0, pared), (1, pared)], amb, k); cam((0, -9.6, 2.7), (0, 4, tz), 27); a, b = [M(c, .18, var=.06, sc_=.8) for c in suelo]
    [box(-ancho + .8 + i * 1.6, -10 + j * 1.6 + .8, -.05, 1.6, 1.6, .1, a if (i + j) % 2 else b, bev=0) for i in range(int(ancho * 2 / 1.6) + 1) for j in range(int((fondo + 10) / 1.6) + 1)]
    p, z = ME(pared, rough=.85), ME(zocalo, rough=.5); box(0, fondo, alto / 2, ancho * 2, .3, alto, p); box(0, fondo - .2, .9, ancho * 2, .2, 1.8, z)
    for s in (-1, 1): box(s * ancho, 1, alto / 2, .3, 24, alto, p); box(s * (ancho - .2), 1, .9, .2, 24, 1.8, z); [box(s * (ancho - .32), 1, zz, .06, 24, .09, OR()) for zz in (1.82, .12)]
    [box(0, fondo - .32, zz, ancho * 2, .06, .09, OR()) for zz in (1.82, .12)]; box(0, 1, alto, ancho * 2, 24, .2, ME(techo, rough=.9)); box(0, fondo - .3, alto - .25, ancho * 2, .4, .3, OR()); [box(s * (ancho - .3), 1, alto - .25, .4, 24, .3, OR()) for s in (-1, 1)]
    if alfombra: box(0, 0, .015, 3.0, 24, .03, ME(alfombra, rough=.95), bev=0); [box(s * 1.42, 0, .035, .09, 24, .012, OR(), bev=0) for s in (-1, 1)]
def lampara(x, y, z, r=1.0, e=300):   # araña de cristal
    o = OR(); cyl((x, y, z), (x, y, z + 2.4), .035, o); ball(x, y, z, .16 * r, o)
    for k, (rr, dz, n) in enumerate(((1.0, 0, 10), (.6, .45, 6))):
        toro((x, y, z + dz), rr * r, .04, o, n=32); [(cyl((x + rr * r * co(a), y + rr * r * se(a), z + dz), (x + rr * r * co(a), y + rr * r * se(a), z + dz + .2 * r), .035, M('#fff6e0')), ball(x + rr * r * co(a), y + rr * r * se(a), z + dz + .27 * r, .075 * r, LUZ('#ffe2a0', 9), (.8, .8, 1.3), 2), crystal(x + rr * r * co(a), y + rr * r * se(a), z + dz - .06, -.26 * r, .05, LUZ('#e0f0ff', 1.5))) for a in [6.2832 * i / n for i in range(n)]]
        [line([(x, y, z + dz + .5), (x + rr * r * co(a), y + rr * r * se(a), z + dz)], .014, o) for a in [6.2832 * i / 6 for i in range(6)]]
    point(x, y - .6, z + .1, e, '#ffd890', .4)
def tragaperras(x, y, g, c, tx='777'):   # máquina con rodillos, luces y palanca
    e = bpy.data.objects.new('e', None); h.sc.collection.objects.link(e); a = set(bpy.data.objects); m, o = ME(c, rough=.35), OR()
    box(0, 0, .75, 1.3, 1.0, 1.5, m, bev=.08); box(0, .1, 2.05, 1.3, .8, 1.3, m, bev=.08); box(0, -.34, 2.1, 1.1, .1, .75, M('#1a1626', .4, var=0), bev=.03); [(box(-.35 + i * .35, -.40, 2.1, .31, .06, .6, M('#fff8ea', .4, .7, 0), bev=.02), text(t, -.35 + i * .35, -.45, 1.94, .42, M('#e0283a', .4, .5, 0), ext=.01)) for i, t in enumerate(tx)]
    box(0, -.45, 1.42, 1.15, .45, .12, o, (-14, 0, 0), .04); [ball(-.36 + i * .24, -.62, 1.52, .07, LUZ(k, 3), (1, 1, .6), 2) for i, k in enumerate(('#ff4a5a', '#ffd84a', '#5ad8ff', '#7aff8a'))]; cyl((0, -.2, 2.72), (0, .3, 2.72), .5, m, n=28); cyl((0, -.22, 2.72), (0, -.28, 2.72), .4, LUZ('#ffd35a', 2.2), n=28); text('$', 0, -.31, 2.56, .46, M('#c8283a', .5, .4, 0), ext=.01)
    [ball(q[0], -.24, q[2], .045, LUZ('#fff0b0', 7), sub=2) for q in arco(0, 0, 2.72, .46, 0, 180, 9)]; cyl((.72, -.1, 1.7), (.82, -.1, 2.35), .04, M('#d8dce8', .3, metal=.6)); ball(.82, -.1, 2.42, .12, M('#ff3a4a', .3)); box(0, -.52, .55, .8, .1, .22, M('#1a1626'), bev=.03)
    for q in set(bpy.data.objects) - a:
        if not q.parent: q.parent = e
    e.location = (x, y, 0); e.rotation_euler = (0, 0, R(g))
def cortina(x, y, w, H_, c, n=9): m = M(c, .8, .03, .08); [cyl((x - w / 2 + (i + .5) * w / n, y, 0), (x - w / 2 + (i + .5) * w / n, y + .02, H_), w / n * .62, m, n=14) for i in range(n)]
def mesaj(x, y, r, c='#1f8a5a', s=(1, .62)):   # mesa de juego redonda con tapete
    w = M('#6a3420', .35, var=.12); cyl((x, y, 0), (x, y, .12), .75 * r * .6, w, n=28); cyl((x, y, .1), (x, y, .95), .26, w, .34, 20); o = cyl((0, 0, -.09), (0, 0, .09), r, w, n=48); o.location = (x, y, 1.05); o.scale = (s[0], s[1], 1)
    o = cyl((0, 0, 0), (0, 0, .03), r * .9, M(c, .95, var=.06), n=48); o.location = (x, y, 1.14); o.scale = (s[0], s[1], 1); t = toro((0, 0, 0), r * .95, .06, M('#8a4a2a', .35), n=48); t.location = (x, y, 1.16); t.scale = (s[0], s[1], 1)
def fichas(x, y, z, n, c): m, w = M(c, .4, var=.04), M('#fff6e0', .5, var=0); [(cyl((x, y, z + i * .06), (x, y, z + .055 + i * .06), .13, m, n=20), cyl((x, y, z + .02 + i * .06), (x, y, z + .04 + i * .06), .134, w if i % 2 else m, n=20)) for i in range(n)]
def carta_(x, y, z, g, c='#e0283a', t='A', tilt=0, s=1): e = bpy.data.objects.new('e', None); h.sc.collection.objects.link(e); L = [box(0, 0, 0, .42, .02, .60, M('#fffaf0', .5, var=0), bev=.02), text(t, 0, -.02, -.12, .34, M(c, .5, var=0), ext=.004)]; [setattr(o, 'parent', e) for o in L]; e.location = (x, y, z); e.rotation_euler = (R(tilt), 0, R(g)); e.scale = (s,) * 3
def dado_(x, y, z, a, g, c='#fffaf0', p='#e0283a', rot=0): box(x, y, z, a, a, a, M(c, .35, var=0), (rot, 0, g), a * .14)
def cuerda(P, c='#c8283a'):   # postes dorados con cordón
    o = OR(); [(cyl((x, y, 0), (x, y, .07), .24, o, n=24), cyl((x, y, .05), (x, y, 1.05), .05, o), ball(x, y, 1.12, .10, o)) for x, y in P]; [line([(P[i][0] + (P[i + 1][0] - P[i][0]) * t / 12, P[i][1] + (P[i + 1][1] - P[i][1]) * t / 12, .98 - .32 * se(math.pi * t / 12)) for t in range(13)], .05, M(c, .8)) for i in range(len(P) - 1)]
def pieza_aj(k, x, y, s, c, g=0):   # ficha de ajedrez del juego
    e = glb('fx/fx_syle_' + k, x, y, 0, s, (0, 0, g)); return e

# ---------- escenas ----------
def torneo():   # el mundial de ajedrez: escenario con pantalla, estandartes y dos fichas gigantes
    sala_('#4a3a9a', '#2e2268', ('#efe6ff', '#8a70d8'), None, '#33277a', '#b0a4ff', .55); [cortina(s * 4.9, 11.2, 2.4, 9.4, '#7a2a9a', 7) for s in (-1, 1)]; box(0, 9.4, .25, 9.4, 4.4, .5, M('#6a3a26', .4), bev=.05); box(0, 7.18, .5, 9.4, .06, .08, OR())
    box(0, 11.4, 5.3, 5.6, .2, 3.3, OR(), bev=.05); box(0, 11.28, 5.3, 5.3, .1, 3.0, M('#2a1f66', .6, .15, 0)); [box(-1.05 + c * .3, 11.2, 4.25 + f * .3, .3, .05, .3, M('#cdb8ff' if (c + f) % 2 else '#5a45b0', .5, .6, 0), bev=0) for c in range(8) for f in range(8)]
    text('MUNDIAL', 0, 11.15, 6.95, .62, LUZ('#ffd35a', 1.6)); 
    mesaj(0, 4.4, 1.5, '#4a2a7a', (1, .75)); [box(-.7 + c * .2, 3.75 + f * .19, 1.19, .2, .19, .03, M('#f4ecff' if (c + f) % 2 else '#6a4ac8', .3, var=0), bev=0) for c in range(8) for f in range(8)]
    for i in range(8): pieza_aj('peon', -.7 + i * .2, 3.94, .24, 0).location.z = 1.2; pieza_aj(['torre', 'caballo', 'alfil', 'rey', 'alfil', 'caballo', 'torre', 'alfil'][i], -.7 + i * .2, 3.75, .28, 0).location.z = 1.2
    pieza_aj('caballo', -3.9, 6.0, 3.1, 0, 35); pieza_aj('rey', 3.9, 6.0, 3.3, 0, 0); lampara(0, 4.6, 7.0, 1.15, 420); [area((s * 5, -2, 8), (0, 6, 1), 420, '#ffd8a0', 2.5) for s in (-1, 1)]; area((0, -10, 7), (0, 3, 2), 330, '#c8b8ff', 5)
def casino():   # la sala grande: tragaperras, ruleta, escalera y letrero
    sala_('#7a1f3a', '#4a1226', ('#3a1a34', '#8a2a48'), '#c8283a', '#4a1430', '#ffb0a0', .5); 
    for s in (-1, 1): [tragaperras(s * 4.7, .6 + i * 2.6, s * -58, ('#e0283a', '#2f6fe0', '#8a3ad8', '#1fa86a')[(i + (s > 0) * 2) % 4], ('777', '7$7', '$$$')[i % 3]) for i in range(4)]; [cyl((s * 3.5, 10.6 - k * 7.4, 0), (s * 3.5, 10.6 - k * 7.4, 9.5), .3, M('#f4e4d0', .4, var=.05), n=24) for k in (0,)]
    [box(0, 9.6 + i * .55, .15 + i * .3, 5.0 - i * .3, .6, .3, M('#f2dcc8', .4, var=.05), bev=.03) for i in range(5)]; cortina(0, 11.75, 4.6, 5.0, '#a81c30', 12); box(0, 11.5, 5.1, 5.2, .4, .4, OR(), bev=.06)
    text('CASINO', 0, 11.35, 6.15, 1.35, LUZ('#ffd040', 2.4), ext=.06); [ball(q[0], 11.3, q[2], .09, LUZ('#fff0b0', 9), sub=2) for q in [(-2.75 + i * .5, 0, z) for i in range(12) for z in (5.75, 7.45)]]; neon([(-3.0, 11.35, 5.55), (3.0, 11.35, 5.55), (3.0, 11.35, 7.65), (-3.0, 11.35, 7.65), (-3.0, 11.35, 5.55)], '#ff4a7a', 5)
    mesaj(0, 6.2, 1.7, '#1f8a5a', (1.1, .7)); r = M('#6a2f1a', .3); cyl((0, 6.3, 1.18), (0, 6.3, 1.34), .75, r, .82, 40); toro((0, 6.3, 1.34), .80, .04, OR(), n=40); [cyl((.0, 6.3, 1.35 + i * .001), (.0, 6.3, 1.37), .66, M('#c8283a', .4), n=40) for i in range(1)]; cyl((0, 6.3, 1.35), (0, 6.3, 1.62), .10, OR(), .05); ball(0, 6.3, 1.66, .09, OR()); [fichas(x, 5.6 + abs(x) * .1, 1.18, n, c) for x, n, c in ((-1.4, 6, '#e0283a'), (-1.1, 3, '#2f6fe0'), (1.2, 5, '#f0b030'), (1.5, 7, '#8a3ad8'))]
    lampara(0, 3.0, 7.0, 1.25, 460); area((0, -10, 7), (0, 3, 1.5), 360, '#ffd0b0', 5); [area((s * 2, 5, 8.6), (s * 4.6, 4, 1), 160, '#ffc070', 1.5) for s in (-1, 1)]
def despacho():   # el ático de Syle: todo el lujo del mundo y nadie con quien compartirlo
    sala_('#232a5c', '#161a40', ('#1c2148', '#2c3468'), None, '#1a1f48', '#7a8ae8', .62); g = LUZ
    box(0, 11.7, 5.1, 8.6, .2, 6.6, M('#0c1238', .9, .25, 0)); random.seed(4)
    for i in range(26): x = -4.2 + i * .335; H_ = random.uniform(1.2, 4.3); box(x, 11.5, 1.8 + H_ / 2, .30, .1, H_, M(random.choice(('#1c2660', '#26307a', '#151d4c')), .9, .12, 0), bev=0); [ball(x + random.uniform(-.1, .1), 11.42, 1.9 + random.uniform(.1, H_ - .1), .028, g(random.choice(('#ffd870', '#ffb0d8', '#8ae0ff')), 7), sub=1) for _ in range(int(H_ * 4))]
    ball(2.7, 11.5, 7.2, .55, g('#fff4d8', 2.4)); [ball(random.uniform(-4.1, 4.1), 11.55, random.uniform(6, 8.2), .022, g('#ffffff', 7), sub=1) for _ in range(40)]; [box(x, 11.3, 5.1, .14, .14, 6.6, OR()) for x in (-4.3, -1.45, 1.45, 4.3)]; [box(0, 11.3, z, 8.7, .14, .14, OR()) for z in (1.85, 8.4)]; [cortina(s * 5.2, 11.0, 1.5, 9.2, '#3a2a7a', 5) for s in (-1, 1)]
    w = M('#5a2e20', .3, var=.12); box(0, 6.2, 1.15, 4.6, 1.5, .16, w, bev=.05); [box(s * 1.75, 6.2, .55, .9, 1.3, 1.1, w, bev=.05) for s in (-1, 1)]; box(0, 5.5, .62, 2.6, .08, .8, OR()); box(0, 7.7, 2.1, 1.7, .4, 2.8, M('#8a1f3a', .7), bev=.16); [ball(x, 7.45, z, .06, OR(), sub=2) for x in (-.45, 0, .45) for z in (2.1, 2.7, 3.2)]
    for x, s in ((-1.75, .75), (-1.25, .6), (1.3, .6), (1.8, .8)): o = OR(.1); cyl((x, 6.1, 1.23), (x, 6.1, 1.33), .16 * s, w, n=18); cyl((x, 6.1, 1.33), (x, 6.1, 1.55), .05 * s, o); cyl((x, 6.1, 1.5), (x, 6.1, 1.5 + .5 * s), .08 * s, o, .26 * s, 20); [toro((x + e * .27 * s, 6.1, 1.5 + .3 * s), .10 * s, .025 * s, o, (90, 0, 0)) for e in (-1, 1)]
    text('5', 0, 5.44, .36, .6, M('#4a1a10', .5)); pieza_aj('rey', -4.3, 5.0, 2.7, 0, 0); [(fichas(3.4 + (i % 3) * .42, 4.0 + (i // 3) * .42, 0, random.randint(6, 26), c)) for i, c in enumerate(('#e0283a', '#2f6fe0', '#f0b030', '#1fa86a', '#8a3ad8', '#f0b030', '#e0283a', '#2f6fe0'))]
    cyl((0, 6.0, 1.23), (0, 6.0, 1.28), .2, OR()); cyl((0, 6.0, 1.28), (0, 6.0, 1.75), .03, OR()); cyl((0, 6.0, 1.72), (0, 6.0, 2.0), .32, g('#ffd890', 3), .18, 24, False); point(0, 5.4, 1.9, 130, '#ffc870', .3); area((0, 10.5, 7), (0, 2, 0), 420, '#8a9cff', 5); area((0, -10, 7), (0, 3, 2), 230, '#9aa8ff', 5)
def fusion():   # la fábrica de fusiones: dos cápsulas, un núcleo de energía y tubos
    world([(0, '#1f3a4a'), (1, '#1f3a4a')], '#7ad0d8', .5); fog('#3a8a98', 11, 32, .45); cam((0, -9.6, 2.8), (0, 4, 3.5), 27); st, dk, ye = M('#7a8a9c', .45, var=.15, metal=.4), M('#33405a', .6, var=.15, metal=.3), M('#ffc23a', .5, var=.08); random.seed(6)
    grid(-9, 9, -11, 14, 2, 2, lambda x, y: 0, M('#4c5a70', .35, var=.15, sc_=1)); [box(0, -9 + i * 2, .01, 13, .05, .015, dk, bev=0) for i in range(12)]; box(0, 13, 5, 14, .3, 10.4, M('#3c5468', .9, var=.15)); [box(s * 6.3, 2, 5, .3, 26, 10.4, M('#40586c', .9, var=.15)) for s in (-1, 1)]; [box(-6 + i * 1.5, 12.8, 5, .12, .1, 10, dk) for i in range(9)]; box(0, 2, 10.1, 13, 24, .2, dk)
    [box(-5.6 + i * .8, 3.0, .02, .4, .5, .02, ye if i % 2 else dk, (0, 0, 30), 0) for i in range(15)]
    cy, ma = LUZ('#5af0ff', 6), LUZ('#ff6ad8', 6)
    for s, c, cc in ((-1, '#5af0ff', cy), (1, '#ff6ad8', ma)):   # cápsulas
        x = s * 3.4; cyl((x, 6, 0), (x, 6, .7), 1.3, dk, 1.15, 32); toro((x, 6, .7), 1.12, .09, ye, n=36); cyl((x, 6, .7), (x, 6, 4.4), .92, M(c, .15, 1.2, .05), n=32); [cyl((x + .98 * co(a), 6 + .98 * se(a), .7), (x + .98 * co(a), 6 + .98 * se(a), 4.4), .07, st) for a in [i * 1.047 for i in range(6)]]; [toro((x, 6, z), 1.0, .06, st, n=36) for z in (1.9, 3.2)]; cyl((x, 6, 4.4), (x, 6, 5.2), 1.15, dk, .5, 32); toro((x, 6, 4.4), 1.12, .09, ye, n=36); cyl((x, 6, 5.2), (x, 6, 10), .28, st)
        line([(x, 6, 5.6), (x * .8, 6.4, 6.3), (x * .4, 7, 6.4), (0, 7.6, 6.2)], .20, st); point(x, 4.4, 2.6, 260, c, .5)
    cyl((0, 8, 0), (0, 8, 1.0), 1.9, dk, 1.6, 36); toro((0, 8, 1.0), 1.55, .11, ye, n=40); ball(0, 8, 3.3, 1.15, LUZ('#ffe07a', 3.2), sub=4); [toro((0, 8, 3.3), 1.75, .10, st, r, n=48) for r in ((70, 0, 0), (70, 60, 0), (70, -60, 0))]; [neon([(co(a) * 1.0 + random.uniform(-.1, .1), 7.0, 3.3 + se(a) * 1.0), (co(a) * 1.5, 6.9, 3.3 + se(a) * 1.35 + .2), (co(a) * 1.8, 6.9, 3.3 + se(a) * 1.9)], '#fff6c0', 9, .03) for a in (.4, 1.3, 2.4, 3.6, 5.2)]
    cyl((0, 8, 5.4), (0, 8, 10), .8, dk, 1.2, 32); toro((0, 8, 5.4), .8, .1, ye); point(0, 5.8, 3.4, 520, '#ffd870', .8); [line([(s * 5.9, -8, z), (s * 5.9, 12, z)], .13, M(c, .4, metal=.4)) for s in (-1, 1) for z, c in ((7.2, '#d86a3a'), (7.7, '#3aa89a'))]
    box(-4.6, 1.6, .75, 1.3, .8, 1.5, st, bev=.06); box(-4.6, 1.2, 1.6, 1.3, .5, .1, ye, (-20, 0, 0)); [ball(-5.0 + i * .27, 1.02, 1.62, .07, LUZ(c, 4), sub=2) for i, c in enumerate(('#ff4a5a', '#ffd84a', '#7aff8a', '#5ad8ff'))]
    [cyl((x, y, 0), (x, y, 1.15), .4, M(c, .5, metal=.3)) for x, y, c in ((4.4, 1.8, '#d8453a'), (5.1, 2.6, '#3a7ac8'))]; area((0, -10, 8), (0, 3, 2), 380, '#a8e0ff', 5)
def fachada(z0=0):   # la entrada del casino de noche
    world([(.35, '#5a2a7a'), (.6, '#2a1a5c'), (1, '#0e0c34')], '#8a70e0', .45); random.seed(9); a, b = M('#4a3f78', .35, var=.1, sc_=1), M('#3c3268', .35, var=.1, sc_=1); [box(-7.2 + i * 1.2, -10 + j * 1.2, -.05, 1.17, 1.17, .1, a if (i + j) % 2 else b, bev=.01) for i in range(13) for j in range(16)]
    box(0, 9.6, 4.6, 14, 1.0, 9.2, ME('#8a2440', rough=.8)); [ball(random.uniform(-22, 22), 50, random.uniform(16, 44), random.uniform(.05, .11), LUZ('#ffffff', 6), sub=1) for _ in range(90)]; [cyl((x, 8.7, 0), (x, 8.7, 7.4), .42, M('#ffe8d0', .4, var=.05), n=24) for x in (-4.6, -2.5, 2.5, 4.6)]; [(cyl((x, 8.7, 0), (x, 8.7, .35), .6, OR()), cyl((x, 8.7, 7.1), (x, 8.7, 7.5), .5, OR(), .65)) for x in (-4.6, -2.5, 2.5, 4.6)]
    box(0, 8.6, 7.8, 11.4, 1.6, .6, OR(), bev=.08); box(0, 8.95, 2.2, 3.4, .2, 4.4, M('#ffcf7a', .5, 1.4, .1)); [box(s * .84, 8.8, 2.1, 1.6, .16, 4.2, M('#7a3018', .35, var=.1), bev=.04) for s in (-1, 1)]; [box(s * .84, 8.7, 2.5, 1.1, .08, 2.4, M('#ffd890', .3, 2.2, 0), bev=.04) for s in (-1, 1)]; [cyl((s * .2, 8.6, 1.6), (s * .2, 8.6, 2.5), .05, OR()) for s in (-1, 1)]; neon(arco(0, 8.7, 4.3, 1.75, 0, 180), '#ff5a9a', 6, .06)
    text('CASINO', 0, 7.7, 8.5, 1.7, LUZ('#ffd040', 2.6), ext=.08); [ball(-5.4 + i * .54, 7.75, 7.8, .11, LUZ('#fff0b0', 9), sub=2) for i in range(21)]; [(box(s * 3.55, 8.95, 3.6, 1.1, .1, 2.6, OR(), bev=.03), box(s * 3.55, 8.88, 3.6, .92, .08, 2.4, M('#ffb85a', .4, 1.8, .1))) for s in (-1, 1)]
    for s, t, c in ((-1, 'A', '#e0283a'), (1, 'K', '#231f30')): carta_(s * 3.55, 8.7, 3.6, 0, c, t, 0, 2.6)
    box(0, 0, .012, 2.6, 17, .03, ME('#c8283a', rough=.95), bev=0); [box(s * 1.22, 0, .03, .08, 17, .015, OR(), bev=0) for s in (-1, 1)]; [area((x, 5, 8.4), (x * .6, 3, 0), 300, '#ffcf80', 1.5) for x in (-3, 3)]; area((0, -10, 7), (0, 4, 2), 300, '#c0a0ff', 5); point(0, 7.2, 3.4, 260, '#ffc870', .5)
def entrada(): fachada(); cam((0, -9.8, 2.6), (0, 4, 3.9), 26); [cuerda([(s * 2.0, y) for y in (-1.5, 1.6, 4.7)] + [(s * 2.0, 7.4)]) for s in (-1, 1)]; [(cyl((s * 4.3, 5.4, 0), (s * 4.3, 5.4, .9), .5, M('#d86a3a', .7), .62), tree(s * 4.3, 5.4, .7, 3.0, M('#5a3c2e'), M('#2f8a5a', .9, var=.2))) for s in (-1, 1)]
def control():   # minijuego de Carl: la puerta vista desde su puesto (la gente y el carné los pone el juego)
    fachada(); cam((0, -3.6, 2.5), (0, 6, 2.55), 23); [cuerda([(s * 2.05, y) for y in (1.0, 4.0, 7.2)]) for s in (-1, 1)]; w = M('#5a2a1c', .35, var=.12); box(0, -1.35, .62, 7.0, .7, 1.24, w, bev=.05); box(0, -1.35, 1.28, 7.2, .95, .12, OR(), bev=.04); box(0, -1.35, 1.35, 7.0, .85, .05, M('#1f7a52', .95, var=.05), bev=.02)
    [box(-2.7 + i * 1.35, -1.72, .62, 1.05, .05, .8, M('#7a3a26', .4), bev=.03) for i in range(5)]; area((0, -3, 6), (0, 1.5, 1.2), 330, '#ffe0b0', 2.5)
def sala():   # la mesa privada de cartas
    sala_('#123f3c', '#3a1c14', ('#4a2418', '#5e3020'), None, '#0e2c2e', '#7ad0b8', .7); random.seed(3); cortina(0, 11.7, 6.4, 7.0, '#8a1a30', 15); box(0, 11.4, 7.1, 6.9, .4, .45, OR(), bev=.06); [cortina(s * 4.6, 11.6, 1.8, 9.2, '#5a1022', 6) for s in (-1, 1)]
    for s in (-1, 1):
        for y in (2.5, 7.5): box(s * 5.95, y, 4.6, .12, 2.0, 2.6, OR(), bev=.04); box(s * 5.86, y, 4.6, .08, 1.75, 2.35, M('#1c5a54', .7), bev=.02); ball(s * 5.8, y, 4.6, .55, M('#ffcf5a', .4, .2), (.1, 1, 1.2)); cyl((s * 5.9, y - 1.7, 4.2), (s * 5.6, y - 1.7, 4.4), .05, OR()); ball(s * 5.5, y - 1.7, 4.65, .2, LUZ('#ffd890', 6)); point(s * 5.0, y - 1.7, 4.6, 60, '#ffc870', .2)
    mesaj(0, 5.0, 2.7, '#1c7a50', (1, .62)); [fichas(x, y, 1.18, n, c) for x, y, n, c in ((-1.9, 4.6, 9, '#e0283a'), (-1.55, 4.3, 5, '#2f6fe0'), (-1.6, 4.9, 12, '#f0b030'), (1.8, 4.5, 11, '#8a3ad8'), (1.5, 4.2, 4, '#e0283a'), (1.55, 4.9, 7, '#f0b030'))]
    [carta_(x, 4.1 + abs(x) * .25, 1.22, x * -14, c, t, 82) for x, c, t in ((-.75, '#231f30', '10'), (-.25, '#e0283a', 'A'), (.25, '#231f30', 'J'), (.75, '#e0283a', '7'))]; box(0, 5.6, 1.3, .5, .7, .2, M('#c8283a', .5), bev=.03)
    [(cyl((x, y, 0), (x, y, .75), .10, OR()), cyl((x, y, .7), (x, y, .9), .55, M('#a81c30', .7), n=28), toro((x, y, .8), .55, .05, OR(), n=28)) for x, y in ((-3.3, 3.4), (3.3, 3.4), (-1.6, 2.2), (1.6, 2.2))]
    cyl((0, 4.8, 6.0), (0, 4.8, 9.6), .03, OR()); cyl((0, 4.8, 5.3), (0, 4.8, 6.0), 1.5, M('#1c8a5a', .4, .1), .35, 36, False); toro((0, 4.8, 5.3), 1.5, .06, OR(), n=40); cyl((0, 4.8, 5.31), (0, 4.8, 5.36), 1.3, LUZ('#ffe8b0', 5), n=36); area((0, 4.6, 5.2), (0, 4.6, 0), 700, '#ffdf9a', 1.6); area((0, -10, 7), (0, 3, 2), 260, '#ffc8a0', 5)
def bar():   # la partida de barrio donde Treason se hace famoso
    sala_('#5a3a2a', '#3a2016', ('#6a4430', '#7a5038'), None, '#3a241a', '#ffc890', .68, tz=3.1); random.seed(11); w, w2 = M('#7a4a2c', .6, var=.18), M('#4a2a1a', .6, var=.15)
    for z in (3.2, 4.6, 6.0):
        box(0, 11.4, z, 7.4, .7, .14, w2, bev=.03)
        for i in range(17): c = random.choice(('#3a9a6a', '#c8453a', '#e0a040', '#4a7ac8', '#8a4ab0', '#d8e0e8')); x = -3.4 + i * .425; k = random.uniform(.8, 1.2); cyl((x, 11.35, z + .07), (x, 11.35, z + .07 + .5 * k), .11, M(c, .2, .15, .05), n=14); cyl((x, 11.35, z + .07 + .5 * k), (x, 11.35, z + .07 + .75 * k), .045, M(c, .2, .15, .05), n=10)
    box(0, 9.6, .8, 8.6, .9, 1.6, w, bev=.05); box(0, 9.6, 1.66, 8.9, 1.2, .14, w2, bev=.04); [box(-3.6 + i * 1.2, 9.12, .8, .95, .06, 1.1, w2, bev=.03) for i in range(7)]; [(cyl((x, 8.1, 0), (x, 8.1, 1.0), .07, OR()), cyl((x, 8.1, 1.0), (x, 8.1, 1.14), .36, M('#a83a2a', .7), n=24)) for x in (-3, -1, 1, 3)]
    mesaj(0, 4.2, 1.6, '#2a6a4a', (1, .72)); [carta_(x, 3.7 + abs(x) * .2, 1.21, x * -20, c, t, 84) for x, c, t in ((-.6, '#e0283a', 'Q'), (0, '#231f30', 'K'), (.6, '#e0283a', '9'))]; [fichas(x, 4.4, 1.18, n, c) for x, n, c in ((-1.0, 5, '#e0a040'), (1.0, 3, '#4a7ac8'))]; [(cyl((x, 4.2, 0), (x, 4.2, .85), .32, w2, .26, 16), cyl((x, 4.2, .85), (x, 4.2, .97), .42, w, n=20)) for x in (-2.7, 2.7)]
    neon([(-5.9, 5.2, 5.2), (-5.9, 6.0, 6.2), (-5.9, 6.8, 5.2), (-5.9, 6.0, 4.2), (-5.9, 5.2, 5.2)], '#ff5a6a', 6); neon([(5.9, 6.0 + .8 * co(a * .262), 5.2 + .8 * se(a * .262)) for a in range(25)], '#5ad8ff', 6); [(cyl((x, y, 7.0), (x, y, 9.6), .02, w2), cyl((x, y, 6.5), (x, y, 7.0), .45, M('#c8803a', .5, .2), .1, 24, False), ball(x, y, 6.5, .17, LUZ('#ffe0a0', 9)), point(x, y, 6.2, 220, '#ffc070', .3)) for x, y in ((-2.2, 4), (2.2, 4), (0, 8.6))]
    box(-4.6, 11.7, 4.6, 1.1, .1, 1.5, OR(), bev=.03); carta_(-4.6, 11.6, 4.6, 0, '#e0283a', 'J', 0, 2.0); cyl((4.7, 11.8, 4.7), (4.7, 11.6, 4.7), .75, M('#e8dcc0'), n=32); [cyl((4.7, 11.59 - k * .01, 4.7), (4.7, 11.58 - k * .01, 4.7), .68 - k * .17, M(c, .7, var=0), n=32) for k, c in enumerate(('#231f30', '#c8283a', '#f4ecd8', '#c8283a'))]; area((0, -10, 7), (0, 3, 2), 300, '#ffcfa0', 5)
ESC = {k: globals()[k] for k in 'torneo casino despacho fusion entrada control sala bar'.split()}
import nieves_fondos as nf
if __name__ == '__main__': nf.ESC.clear(); nf.ESC.update(ESC); exec(open(nf.__file__).read().split("if __name__ == '__main__':")[1].replace('\n    ', '\n').strip(), {**nf.__dict__, 'ESC': ESC})
