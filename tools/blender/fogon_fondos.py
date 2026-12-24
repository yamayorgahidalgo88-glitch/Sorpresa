# Fondos de la historia «La Brigada del Fogón», hechos enteros en Blender con las piezas de historia_fondos.py y casino_fondos.py.
#   python3 fogon_fondos.py escena carpeta_salida [escala%] [muestras]      escena: una de ESC (o «lista»)
import bpy, sys, os, math, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import casino_fondos as c
from casino_fondos import *
from casino_fondos import sala_
MAD = lambda k='#9a6236', r=.55: M(k, r, var=.14, sc_=2.4)
ACE = lambda k='#c8ced8': M(k, .28, .02, .05, metal=.55)
def mesita(x, y, r=.95, mantel='#e8404a', silla='#7a4326', puesta=1):
    w = MAD('#6a3a22'); cyl((x, y, 0), (x, y, .08), r * .55, w, r * .5, 24); cyl((x, y, .06), (x, y, .95), .10, w); cyl((x, y, .95), (x, y, 1.03), r, M('#fff8ec', .9, var=.03), n=40); cyl((x, y, .70), (x, y, 1.02), r * 1.06, M(mantel, .9, var=.05), r * 1.0, 40); cyl((x, y, 1.025), (x, y, 1.05), r * .82, M('#fff8ec', .9, var=.03), n=40)
    for s in (-1, 1):
        q = MAD(silla); X = x + s * (r + .42); box(X, y, .58, .52, .56, .09, q, bev=.03); box(X + s * .24, y, 1.02, .07, .54, .85, q, bev=.03); [cyl((X + a * .2, y + b * .22, 0), (X + a * .2, y + b * .22, .56), .035, q) for a in (-1, 1) for b in (-1, 1)]
    if puesta: cyl((x, y, 1.05), (x, y, 1.07), .30, M('#ffffff', .3), .34, 28); cyl((x + .02, y + .35, 1.05), (x + .02, y + .35, 1.35), .07, M('#5a9a4a', .3)); ball(x + .02, y + .35, 1.42, .11, M('#ff6a8a', .6)); cyl((x - .42, y, 1.05), (x - .42, y, 1.28), .06, M('#c8e8ff', .15), .08)
def pizarra(x, y, z, w, hh, L, col='#fff6e0'): box(x, y, z, w + .2, .1, hh + .2, MAD('#7a4326'), bev=.03); box(x, y - .05, z, w, .06, hh, M('#24403a', .9, var=.06), bev=0); [text(t, x, y - .10, z + hh / 2 - .42 - i * s * 1.25, s, M(cc, .8, .5, 0), ext=.004) for i, (t, s, cc) in enumerate(L)]
def lamp(x, y, z, k='#e8404a', e=140): cyl((x, y, z), (x, y, 9.4), .025, M('#2a2230')); cyl((x, y, z), (x, y, z + .42), .55, M(k, .4), .14, 32); ball(x, y, z + .02, .16, LUZ('#ffe0a0', 10)); point(x, y - .1, z - .25, e, '#ffce80', .4)
def estante(x, y, z, w, L):
    box(x, y, z, w, .5, .08, MAD('#7a4326'), bev=.02); random.seed(int(w * 10 + z * 7)); n = len(L)
    for i, k in enumerate(L):
        X = x - w / 2 + (i + .5) * w / n; hh = random.uniform(.35, .7); cyl((X, y, z + .05), (X, y, z + .05 + hh), .13, M(k, .25, .03), .13, 18); cyl((X, y, z + .05 + hh), (X, y, z + .13 + hh), .10, MAD('#d8b070'), n=16)
def cacerola(x, y, z, r, k='#c87a3a', m=1): q = M(k, .3, .02, .06, metal=.45); cyl((x, y, z), (x, y, z + r * .9), r, q, r * 1.04, 32); toro((x, y, z + r * .9), r * 1.03, .03, q); (m and cyl((x + r, y, z + r * .75), (x + r * 2.2, y - .1, z + r * .8), .045, M('#2a2230')))
def cocina_(pared, azu, mueble, suelo, amb, k, sucio=0):
    sala_(pared, azu, suelo, None, '#f0dcc0' if not sucio else '#4a3a5a', amb, k, fondo=9, ancho=5.4, alto=9.4, tz=3.0); az, bl = M(azu, .25, var=.05), M('#fff6ea' if not sucio else '#b8a8c0', .25, var=.05)
    [box(-5.0 + i * .72, 8.72, 2.2 + j * .72, .68, .06, .68, az if (i + j) % 2 else bl, bev=.02) for i in range(15) for j in range(4)]
    mu, en = MAD(mueble), M('#f4ead8' if not sucio else '#8a7a90', .3, var=.08)
    for x, w in ((-3.6, 3.2), (3.6, 3.2)): box(x, 7.7, .75, w, 1.7, 1.5, mu, bev=.04); box(x, 7.65, 1.55, w + .1, 1.85, .12, en, bev=.03); [(box(x + s * .75, 6.82, .75, 1.3, .06, 1.15, MAD(mueble, .4), bev=.04), ball(x + s * .25, 6.74, .85, .07, OR())) for s in (-1, 1)]
    a = ACE('#d8dce6' if not sucio else '#7a7488'); box(0, 7.6, .85, 3.4, 2.0, 1.7, a, bev=.06); box(0, 6.56, .85, 2.5, .08, .95, M('#241c2c', .2), bev=.05); box(0, 6.50, .85, 2.0, .05, .6, LUZ('#ff8a2a', 1.6 if not sucio else .7), bev=.03); cyl((-1.2, 6.42, 1.40), (1.2, 6.42, 1.40), .05, OR()); [cyl((-1.2 + i * .6, 6.58, 1.56), (-1.2 + i * .6, 6.48, 1.56), .09, M('#e8404a', .4)) for i in range(5)]; box(0, 7.6, 1.73, 3.4, 2.0, .06, M('#241c2c', .4), bev=.02)
    for x, y in ((-.85, 7.2), (.85, 7.2), (-.85, 8.1), (.85, 8.1)): toro((x, y, 1.78), .32, .05, M('#15121c')); [ball(x + .26 * co(a_), y + .26 * se(a_), 1.80, .06, LUZ('#4ab8ff' if not sucio else '#7aff5a', 6), (1, 1, 1.6), 2) for a_ in [i * .785 for i in range(8)]]
    h_ = ACE('#c8863a' if not sucio else '#5a5068'); V = [(-1.9, 6.7, 4.5), (1.9, 6.7, 4.5), (1.9, 8.7, 4.5), (-1.9, 8.7, 4.5), (-.7, 7.6, 6.2), (.7, 7.6, 6.2), (.7, 8.7, 6.2), (-.7, 8.7, 6.2)]; mesh(V, [(0, 1, 5, 4), (1, 2, 6, 5), (3, 0, 4, 7), (4, 5, 6, 7), (3, 2, 1, 0)], h_); box(0, 8.1, 7.9, 1.4, 1.2, 3.4, h_, bev=.04); box(0, 7.68, 4.45, 3.95, 2.1, .16, OR(), bev=.04); point(0, 7.2, 4.2, 120, '#ffd8a0', .5)
    cyl((-4.6, 6.9, 5.0), (4.6, 6.9, 5.0), .001, a)
def ventana(x, y, z, w, hh, cielo='#9ad8ff', e=1.0, noche=0):
    m = MAD('#f4e4c8', .6); box(x, y, z, w + .3, .16, hh + .3, m, bev=.04); box(x, y - .06, z, w, .1, hh, M(cielo, .5, e, 0, fog=0), bev=0); [box(x, y - .13, z, .09, .06, hh, m, bev=.01), box(x, y - .13, z, w, .06, .09, m, bev=.01)]; box(x, y - .2, z - hh / 2 - .2, w + .5, .4, .12, m, bev=.03)

# ---------- escenas ----------
def local():   # el local vacío: polvo, andamio, cajas y el plano del sueño
    sala_('#c8a88a', '#8a6a4e', ('#b89a78', '#a88868'), None, '#9a8068', '#ffe8c8', .62); random.seed(2)
    ventana(-3.3, 11.8, 4.6, 2.4, 2.8, '#ffe8b0', 1.6); ventana(3.3, 11.8, 4.6, 2.4, 2.8, '#ffe8b0', 1.6); [box(x, 11.55, 4.6 + d, 2.9, .06, .28, MAD('#a8794a'), (0, g, 0), .02) for x, d, g in ((3.3, .4, 12), (3.3, -.5, -9))]
    pizarra(0, 11.7, 4.9, 2.6, 3.2, [('SE', .62, '#ffd35a'), ('ALQUILA', .52, '#fff6e0'), ('BARATO', .40, '#8af0b0')]); m = MAD('#c89a5a'); 
    for x, y, a, g in ((-4.4, 6.5, 1.3, 12), (-4.2, 6.4, .9, 30), (4.5, 7.5, 1.5, -10), (3.3, 8.6, 1.0, 22), (-4.8, 2.6, 1.1, 18)): z = a / 2 if (x, y) != (-4.2, 6.4) else 1.75; box(x, y, z, a, a, a, m, (0, 0, g), .04); box(x, y, z, a * 1.02, a * .16, a * 1.02, MAD('#8a5a30'), (0, 0, g), .02)
    [cyl((s * 1.1, 9.6, 0), (s * .35, 9.6, 3.4), .07, MAD('#e8c078')) for s in (-1, 1)]; [cyl((-1.1 + i * .22, 9.6, .15 + i * .98), (1.1 - i * .22, 9.6, .15 + i * .98), .055, MAD('#e8c078')) for i in range(1, 4)]
    cyl((2.6, 5.6, 0), (2.6, 5.6, .7), .36, M('#e8404a', .4), .42, 28); cyl((2.6, 5.6, .68), (2.6, 5.6, .71), .40, M('#fff2d0', .4), n=28); [ball(x, 0 + y, .02, r, M('#fff2d0', .5), (1, 1, .04)) for x, y, r in ((1.9, 5.0, .22), (3.2, 4.8, .15), (2.3, 4.5, .1))]; [line([(s * 5.9, 9 + i * .1, 9.2 - i * .5), (s * (5.0 - i * .4), 10.6, 9.4)], .012, M('#f8f4ff', .9)) for s in (-1, 1) for i in range(5)]
    [area((s * 3.4, 11, 5), (0, 2, 0), 480, '#ffe0a0', 2.2) for s in (-1, 1)]; area((0, -9, 8), (0, 5, 2), 520, '#ffe8d0', 5)
def restaurante():   # el sueño cumplido: mesas, toldo, barra y luces cálidas
    sala_('#e8a86a', '#a8482e', ('#fff0d8', '#d87a4a'), '#c8323e', '#c87a4a', '#ffe0b8', .62); ventana(-3.6, 11.8, 4.9, 2.2, 2.6, '#8ad8ff', 1.1); ventana(3.6, 11.8, 4.9, 2.2, 2.6, '#8ad8ff', 1.1)
    w = MAD('#7a3f22'); box(0, 10.2, .85, 5.2, 1.2, 1.7, w, bev=.06); box(0, 10.1, 1.75, 5.6, 1.5, .14, M('#fff2dc', .25, var=.1), bev=.04); [box(-2.0 + i, 9.56, .85, .82, .06, 1.2, MAD('#a85a30'), bev=.04) for i in range(5)]
    [box(-2.75 + i * .5, 9.6, 6.6 - .0, .5, 1.6, .08, M('#e8404a' if i % 2 else '#fff6ea', .8, var=.03), (24, 0, 0), 0) for i in range(12)]; [ball(-2.75 + i * .5, 8.85, 6.24, .25, M('#e8404a' if i % 2 else '#fff6ea', .8, var=.03), (1, .15, .8), 2) for i in range(12)]
    text('EL FOGÓN', 0, 11.6, 7.35, .95, LUZ('#ffd040', 2.2), ext=.05); pizarra(0, 11.7, 4.6, 2.8, 2.4, [('MENÚ', .46, '#ffd35a'), ('SOPA', .34, '#fff6e0'), ('GUISO', .34, '#fff6e0'), ('FLAN', .34, '#ff9ac8')])
    [cacerola(x, 10.1, 1.82, r, k, m) for x, r, k, m in ((-1.9, .34, '#c87a3a', 0), (1.7, .42, '#5a4a7a', 0))]; mesita(-3.5, 5.4); mesita(3.5, 5.4); mesita(-3.7, 1.6, mantel='#f0a030'); mesita(3.7, 1.6, mantel='#f0a030'); [lamp(x, 5.4, 5.6) for x in (-3.4, 3.4)]; lamp(0, 8.6, 6.0, '#f0a030')
    [(cyl((s * 5.3, 9.4, 0), (s * 5.3, 9.4, .8), .4, M('#c86a3a', .7), .5, 24), [ball(s * 5.3 + .4 * co(a), 9.4 + .4 * se(a), 1.2 + .3 * se(a * 3), .38, M('#4a9a4a', .7), sub=2) for a in [i * 1.0472 for i in range(6)]]) for s in (-1, 1)]; [area((s * 5, -3, 8), (0, 6, 1), 330, '#ffd8a0', 3) for s in (-1, 1)]; area((0, -10, 7), (0, 3, 2), 360, '#ffe8d0', 5)
def cocina():   # la cocina de Feirón: azulejos, fogones y cobre
    cocina_('#f0c890', '#e87a3a', '#8a4a2a', ('#fff2dc', '#e0a878'), '#ffe8cc', .62); [cacerola(x, y, 1.82, r, k) for x, y, r, k in ((-.85, 7.5, .42, '#c87a3a'), (.85, 7.6, .36, '#5a4a7a'))]; estante(-3.7, 8.5, 5.5, 2.8, ('#e8404a', '#f0b030', '#5a9a4a', '#8a5ad8', '#e87a3a')); estante(3.7, 8.5, 5.5, 2.8, ('#4a90e8', '#e8404a', '#f0d060', '#5aba6a', '#d85a9a'))
    cyl((-4.9, 8.3, 7.0), (-2.4, 8.3, 7.0), .04, OR()); [(cyl((-4.6 + i * .65, 8.3, 7.0), (-4.6 + i * .65, 8.3, 6.6), .02, OR()), cyl((-4.6 + i * .65, 8.24, 6.38 - i * .03), (-4.6 + i * .65, 8.32, 6.38 - i * .03), .25 - i * .02, M('#c87a3a', .3, metal=.5), n=28)) for i in range(4)]
    box(-3.7, 7.5, 1.68, 1.3, .8, .1, MAD('#d8a868'), (0, 0, 8), .03); [ball(x, 7.4, 1.88, .17, M('#e8372c', .3)) for x in (-4.0, -3.65)]; [cyl((-3.3, 7.2 + i * .14, 1.80), (-2.9, 7.3 + i * .14, 1.78), .07, M('#ff8a1f', .5), .02) for i in range(3)]; ventana(3.7, 8.7, 7.4, 1.8, 1.6, '#9ad8ff', 1.1); cyl((4.3, 7.4, 1.6), (4.3, 7.4, 2.1), .18, M('#fff6e0', .4), .22); [cyl((4.3, 7.4, 2.0), (4.3 + d, 7.35, 2.75), .03, MAD('#d8a868')) for d in (-.15, .0, .16)]; [cyl((3.0, 7.4, 1.62 + i * .06), (3.0, 7.4, 1.66 + i * .06), .3, M('#ffffff', .3), .34, 28) for i in range(6)]
    area((0, -9, 8), (0, 6, 2), 620, '#ffe8d0', 5); [area((s * 4.6, 0, 8), (0, 7, 2), 300, '#ffd8a0', 3) for s in (-1, 1)]
def cocinapeipo():   # la cocina bajo Peipo: sucia, oscura y con ollas que echan humo verde
    cocina_('#5a4a78', '#4a3a6a', '#3a2a4a', ('#6a5a80', '#4a3e60'), '#a898e0', .42, 1); random.seed(6); v = M('#7ad84a', .3, .5, .1); cacerola(-.85, 7.5, 1.82, .48, '#3a3048'); cacerola(.85, 7.6, 1.82, .40, '#4a2a3a'); [ball(-.85 + random.uniform(-.4, .4), 7.5, 2.28 + random.uniform(0, .12), random.uniform(.08, .2), v, sub=2) for _ in range(9)]; [line([(-.85 + .1 * i, 7.3, 2.25), (-.9 + .12 * i, 7.02, 2.1), (-.9 + .12 * i, 7.0, 1.8 - i * .1)], .05, v) for i in range(3)]
    [cloud(x, 7.6, z, s, M('#8ae05a', .9, .25, 0)) for x, z, s in ((-.8, 3.0, .35), (-.5, 3.7, .45))]; estante(-3.7, 8.5, 5.5, 2.8, ('#5a4a3a', '#7ad84a', '#3a3048', '#8a3a4a')); estante(3.7, 8.5, 5.5, 2.8, ('#3a3048', '#c84a3a', '#5a4a3a', '#7ad84a'))
    for i in range(7): cyl((3.2 + .05 * se(i * 2), 7.4, 1.62 + i * .11), (3.2 + .05 * se(i * 2), 7.4, 1.68 + i * .11), .34, M('#c8bcd0', .4), .40, 26); (i % 2 and ball(3.4, 7.1, 1.7 + i * .11, .09, v, sub=2))
    [ball(-4.2 + i * .5, 7.3, 1.75, .16, M('#3a2a2a', .8), sub=2) for i in range(4)]; box(0, 8.4, 6.5, .1, .1, .1, ACE()); [(box(x, y, .012, .9 * a, .6 * a, .02, M('#7ad84a', .15, .1), (0, 0, g), .01)) for x, y, a, g in ()]; [ball(x, y, 0, r, v, (1, .7, .05)) for x, y, r in ((1.6, 5.4, .55), (-2.3, 4.6, .4), (2.6, 3.6, .3))]
    for x, y, r in ((-4.5, 5.2, .75), (-3.7, 4.7, .55), (4.5, 5.0, .8)): ball(x, y, r * .75, r, M('#2a2434', .35, var=.08), (1, 1, .9)); cyl((x, y, r * 1.5), (x + .05, y, r * 1.9), .08, M('#2a2434'), .18)
    pizarra(0, 8.55, 7.2, 3.2, 1.3, [('NO SE DESCANSA', .30, '#ff6a6a'), ('Firmado: Peipo', .22, '#fff6e0')]); point(0, 5.8, 2.6, 160, '#8aff5a', .8); area((0, -9, 8), (0, 6, 2), 420, '#c8b8ff', 5); area((4.6, 0, 8), (0, 7, 2), 260, '#ff9a6a', 3)
def salapeipo():   # el restaurante ya es de Peipo: morado, retratos suyos y muchas normas
    sala_('#5a2a6a', '#3a1a4a', ('#e8d8f0', '#7a4a9a'), '#e0a020', '#3a1a4a', '#d8b0ff', .5); w = MAD('#3a1f3a', .4); box(0, 10.2, .85, 5.2, 1.2, 1.7, w, bev=.06); box(0, 10.1, 1.75, 5.6, 1.5, .14, OR(), bev=.04); [box(-2.0 + i, 9.56, .85, .82, .06, 1.2, MAD('#5a2a5a'), bev=.04) for i in range(5)]
    text('CHEZ PEIPO', 0, 11.6, 7.4, .95, LUZ('#ff6ad8', 2.4), ext=.05); neon([(-3.2, 11.5, 7.15), (3.2, 11.5, 7.15)], '#ffd040', 5)
    im = bpy.data.images.load(os.path.abspath(HERE + '/../../bestiario/assets/peipo_pose.webp')); m = bpy.data.materials.new('peipo'); m.use_nodes = True; nt = m.node_tree; t = nt.nodes.new('ShaderNodeTexImage'); t.image = im; b = nt.nodes['Principled BSDF']; mx = nt.nodes.new('ShaderNodeMixRGB'); mx.inputs[1].default_value = hx('#f0c050'); nt.links.new(t.outputs[0], mx.inputs[2]); nt.links.new(t.outputs[1], mx.inputs[0]); nt.links.new(mx.outputs[0], b.inputs['Base Color']); b.inputs['Roughness'].default_value = .8
    for x, z, a in ((0, 4.6, 2.9), (-4.1, 5.4, 1.7), (4.1, 5.4, 1.7)): box(x, 11.7, z, a + .35, .16, a + .35, OR(), bev=.05); o = mesh([(-a / 2, 0, -a / 2), (a / 2, 0, -a / 2), (a / 2, 0, a / 2), (-a / 2, 0, a / 2)], [(0, 1, 2, 3)], m, loc=(x, 11.58, z)); uv = o.data.uv_layers.new(name='u'); [setattr(uv.data[i], 'uv', q) for i, q in enumerate(((0, 0), (1, 0), (1, 1), (0, 1)))]
    mesita(-3.5, 5.4, mantel='#8a3ad8', silla='#3a1f3a'); mesita(3.5, 5.4, mantel='#8a3ad8', silla='#3a1f3a'); mesita(-3.7, 1.6, mantel='#e0a020', silla='#3a1f3a'); mesita(3.7, 1.6, mantel='#e0a020', silla='#3a1f3a'); [lamp(x, 5.4, 5.6, '#8a3ad8') for x in (-3.4, 3.4)]; lamp(0, 8.6, 6.0, '#e0a020', 200); [area((s * 5, -3, 8), (0, 6, 1), 330, '#ffb0e8', 3) for s in (-1, 1)]; area((0, -10, 7), (0, 3, 2), 330, '#d8c8ff', 5)
def calle():   # la fachada, con toldo y cola de facturas en el buzón
    world([(0, '#ffd8a0'), (.45, '#8ac8ff'), (1, '#3a8ae8')], '#cfe4ff', .75); cam((0, -10.5, 2.6), (0, 4, 3.6), 27); box(0, 2, -.1, 30, 26, .2, M('#8a8a9a', .85, var=.12)); [box(-9 + i * 1.5, 5.6 + j * 1.2, .06, 1.42, 1.12, .14, M('#c8bcb0', .8, var=.12), bev=.03) for i in range(13) for j in range(2)]
    p = M('#c8603a', .85, var=.12); box(0, 9, 4.6, 8.6, 3, 9.2, p, bev=.05); [box(x, 9.5, hh / 2, 5, 3, hh, M(k, .85, var=.1), bev=.05) for x, hh, k in ((-6.9, 7.6, '#6a9ab8'), (6.9, 8.4, '#e0b060'))]; [box(-4.1 + (j % 2) * .3 + i * .62, 7.48, 5.6 + j * .26, .58, .04, .22, M('#b0502e', .85, var=.15), bev=.01) for j in range(13) for i in range(14) if random.random() < .5]
    box(0, 7.42, 1.9, 2.0, .16, 3.8, MAD('#5a2f1a'), bev=.05); box(0, 7.32, 2.4, 1.4, .08, 2.3, M('#ffe0a0', .3, 1.6, 0), bev=.04); [(box(x, 7.42, 2.3, 2.4, .16, 2.6, MAD('#5a2f1a'), bev=.05), box(x, 7.32, 2.3, 2.1, .08, 2.3, M('#ffd890', .3, 1.5, 0), bev=.03)) for x in (-2.65, 2.65)]
    [box(-4.05 + i * .54, 6.7, 4.35, .54, 1.7, .08, M('#e8404a' if i % 2 else '#fff6ea', .8, var=.03), (26, 0, 0), 0) for i in range(16)]; [ball(-4.05 + i * .54, 5.92, 3.95, .27, M('#e8404a' if i % 2 else '#fff6ea', .8, var=.03), (1, .15, .8), 2) for i in range(16)]
    box(0, 7.3, 5.75, 5.6, .3, 1.3, MAD('#5a2f1a'), bev=.08); text('EL FOGÓN', 0, 7.1, 5.42, .92, LUZ('#ffd040', 1.8), ext=.05); [ventana(x, 7.4, 7.8, 1.4, 1.5, '#8ad0ff', .8) for x in (-2.6, 0, 2.6)]
    cyl((-4.3, 4.6, 0), (-4.3, 4.6, 1.5), .08, M('#3a3f55')); box(-4.3, 4.6, 1.9, .9, .7, .9, M('#d8303a', .4), bev=.12); random.seed(3); [box(-4.3 + random.uniform(-.45, .45), 4.3 + random.uniform(-.3, .3), 2.4 + i * .05, .5, .03, .7, M('#fbf6e6', .8, .1), (random.uniform(-40, 10), random.uniform(-40, 40), 0), .01) for i in range(9)]; [box(-4.0 + random.uniform(-.9, 1.6), 3.9 + random.uniform(-1.0, .5), .03 + i * .004, .5, .7, .02, M('#fbf6e6', .8, .1), (0, 0, random.uniform(0, 90)), 0) for i in range(8)]
    lantern(4.4, 5.0, 0, 1.0, 0); [cloud(x, 24, z, s, M('#ffffff', 1, .5, 0)) for x, z, s in ((-7, 12.5, 1.4), (6, 14, 1.7))]; sun((48, 0, -30), 3.0, '#fff0d0'); area((0, -8, 8), (0, 6, 2), 300, '#ffe8d0', 5)
def tabla():   # vista desde arriba: la encimera de madera (minijuegos de cortar y de las facturas)
    world([(0, '#7a4a2a'), (1, '#7a4a2a')], '#ffe8d0', .7); cam((0, 0, 12), (0, .001, 0), 34); random.seed(4); [box(-6.0 + i * 1.3, 0, -.1, 1.27, 16, .2, M(random.choice(('#b87a48', '#a86c3e', '#c08650', '#b07242')), .6, var=.18, sc_=1.6), bev=.03) for i in range(10)]
    area((-4, 5, 9), (0, 0, 0), 520, '#ffe4c0', 4); area((5, -5, 8), (0, 0, 0), 160, '#c8d8ff', 4)
ESC = {k: globals()[k] for k in 'local restaurante cocina cocinapeipo salapeipo calle tabla'.split()}
if __name__ == '__main__':
    import nieves_fondos as nf
    nf.ESC.clear(); nf.ESC.update(ESC); exec(open(nf.__file__).read().split("if __name__ == '__main__':")[1].replace('\n    ', '\n').strip(), {**nf.__dict__, 'ESC': ESC})
