# Quién es quién: figura del lote del usuario → personaje de la historia (y lo que se le añade). Modos: foto (webp del diálogo), glb (enemigo animado nv_*.glb), pieza (malla con color por vértice para los minijuegos)
import bpy, os, math, sys
import numpy as np
import __main__ as U
import nieves_modelos as nm
from nieves_modelos import *
h = nm.h; P = nm.P
def rayo(ob, x, z):   # y de la superficie de delante en (x, z)
    ok, p, *_ = ob.ray_cast(Vector((x, -5, z)), Vector((0, 1, 0))); return p.y if ok else 0
def corte(ob, z, e=.03, ancho=None):   # centro y radios a una altura
    V = np.zeros(len(ob.data.vertices) * 3); ob.data.vertices.foreach_get('co', V); V = V.reshape(-1, 3); V = V[abs(V[:, 2] - z) < e]; a, b = V.min(0), V.max(0); return (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (b[0] - a[0]) / 2, (b[1] - a[1]) / 2
def oro(): return M('#ffc93c', .3, .06, .08, metal=.35)
def casco(ob, z, k=1.06, luz=0, c='#ffc21f', dx=0):
    x, y, rx, ry = corte(ob, z); x += dx; m = mate(c, var=.03); rx *= k; ry *= k
    with H('head'):
        V = [(x + rx * math.cos(a) * math.cos(b), y + ry * math.sin(a) * math.cos(b), z + .36 * math.sin(b)) for b in np.linspace(0, 1.5708, 12) for a in np.linspace(0, 6.2832, 40, endpoint=False)]; mesh(V, [(i * 40 + j, i * 40 + (j + 1) % 40, i * 40 + 40 + (j + 1) % 40, i * 40 + 40 + j) for i in range(11) for j in range(40)], m, True); cyl((0, 0, 0), (0, 0, .035), 1, m, .96, 40); b = bpy.context.scene.collection.objects[-1]; b.location = (x, y - .03, z - .01); b.scale = (rx * 1.16, ry * 1.2, 1); [box(x + i, y, z + .34 - abs(i) * .4, .045, ry * 1.5, .10, m, bev=.02) for i in (-.11, 0, .11)]
        if luz: cyl((x, y - ry * .92, z + .14), (x, y - ry - .10, z + .12), .10, mate('#5a6070'), .11, 24); ball(x, y - ry - .10, z + .12, .085, M('#fff6c8', .3, 1.4, 0), (1, .4, 1))
def bigote_(ob, x, z, g=0, c='#3a2214', k=1.0):
    m = mate(c); y = rayo(ob, x, z) - .012
    with H('head'): dos(lambda s: [ball(x + s * (.035 + i * .042) * k, y + i * .012, z - (.006 * i * i - .004 * i ** 3 / 2) * k + s * g * i, (.050 - i * .008) * k, m, (1.2, .7, .8)) for i in range(5)])
def capataz(): o = U.figura('portero'); casco(o, 1.70, 1.10)
def encap(): o = U.figura('encapuchado'); casco(o, 1.68, 1.10, luz=1, c='#ff9a1f')
def colado():
    o = U.figura('mochila'); bigote_(o, .03, 1.225, .006, k=1.35); x, y, rx, ry = corte(o, 1.62); m, n = mate('#8a6238'), mate('#4a3018')
    with H('head'): cyl((0, 0, 0), (0, 0, .035), 1, m, .97, 40); b = bpy.context.scene.collection.objects[-1]; b.location = (x, y, 1.62); b.scale = (rx * 1.28, ry * 1.25, 1); b.rotation_euler = (R(-7), R(-5), 0); cyl((x, y, 1.62), (x - .02, y + .03, 1.96), rx * .86, m, rx * .70, 36); cyl((x, y, 1.645), (x - .004, y + .006, 1.71), rx * .885, n, rx * .87, 36)
def don():
    o = U.figura('capo'); x, y, rx, ry = corte(o, 1.80); or_ = oro(); z = 1.86; r = .52; J['ruleta'] = (x, y, z)
    with H('ruleta'):
        cyl((x, y, z), (x, y, z + .09), r * .92, mate('#5a3018'), r, 36); toro((x, y, z + .09), r * .98, .03, or_)
        for i in range(12): a, b = i * .5236, (i + 1) * .5236; q = lambda t, k: (x + math.cos(t) * r * k, y + math.sin(t) * r * k, z + .115 + .03 * (1 - k)); mesh([q(a, .42), q(a, .94), q((a + b) / 2, .95), q(b, .94), q(b, .42)], [(0, 1, 2, 3, 4)], mate(('#d8323e', '#1a1420')[i % 2] if i else '#2aa85a', var=0))
        cyl((x, y, z + .09), (x, y, z + .16), r * .42, or_, r * .36, 24); cyl((x, y, z + .15), (x, y, z + .32), .045, or_, .03); ball(x, y, z + .34, .06, or_); [cyl((x, y, z + .2), (x + math.cos(i * 1.5708) * r * .36, y + math.sin(i * 1.5708) * r * .36, z + .2), .02, or_) for i in range(4)]; ball(x + r * .66, y - r * .2, z + .17, .05, mate('#f6f2ea', var=0))
    bpy.context.view_layer.update(); G = Matrix.Translation((x, y, z)) @ Matrix.Rotation(R(17), 4, 'X') @ Matrix.Translation((-x, -y, -z))   # inclinada hacia quien mira
    for ob_, b in PARTES:
        if b == 'ruleta': ob_.matrix_world = G @ ob_.matrix_world
def pingu():
    o = U.figura('criap', tinte=U.matiz(.55, .985, .07, 1.35, .95, .2, (.3, 1.06))); x, y, rx, ry = corte(o, 1.78)
    with H('head'): crystal(x, y, 1.86, .34, .09, hielo()); [crystal(x + s * .16, y, 1.82, .2, .06, hielo(), (0, s * 22)) for s in (-1, 1)]
    with H('chest'): m = mate('#7a4a28'); a = -.80; cyl((a, -.34, .02), (a, -.34, 1.62), .035, m); toro((a, -.34, 1.60), .045, .025, oro()); crystal(a, -.34, 1.58, .42, .11, hielo()); ball(a + .05, -.30, .78, .12, mate('#1c2036'), (1.3, 1, .8))
def ganzua():   # la palanca, en el puño derecho
    o = U.figura('forzudo'); m = mate('#c8323e', rough=.4); y = rayo(o, -.33, .60) - .05
    with H('chest'): line([(-.40, y, .10), (-.36, y, .62), (-.32, y, 1.12), (-.36, y, 1.22), (-.46, y, 1.24)], .035, m); ball(-.36, y - .01, .60, .10, mate('#1a1a24'), (1.1, .9, .8))
def gorro(o, z, k=1.0, dy=0, a=8):   # gorro de cocinero
    x, y, rx, ry = corte(o, z); y += dy; r = max(rx, ry) * .92 * k; m = mate('#ffffff', var=.02); G = Matrix.Translation((x, y, z)) @ Matrix.Rotation(R(a), 4, 'Y'); q = lambda *v: tuple(G @ Vector(v))
    with H('head'): cyl(q(0, 0, -.02), q(0, 0, .20), r * .86, m, r * .90, 36); [ball(*q(math.cos(i * .8976) * r * .62, math.sin(i * .8976) * r * .62, .30 + .03 * (i % 2)), r * .52, m) for i in range(7)]; ball(*q(0, 0, .36), r * .72, m, (1, 1, .75))
def panuelo(o, z, c): x, y, rx, ry = corte(o, z); m = mate(c); y1 = rayo(o, x, z - .06) - .03; toro((x, y, z), rx * .80, .05, m); ball(x, y1, z - .05, .06, m); dos(lambda s: [cone((x + s * .02, y1 - .01, z - .06), (x + s * .11, y1 - .01, z - .22), .02, m, .06)])
def pinche():   # cocinero de la competencia, con su tenedor
    o = U.figura('crema'); gorro(o, 1.70, .92); m = mate('#c9d0da', rough=.35); y = rayo(o, -.30, .66) - .07; X = -.40
    with H('chest'): line([(X, y, .34), (X, y, 1.24)], .028, m); line([(X - .10, y, 1.24), (X + .10, y, 1.24)], .028, m); [line([(X + i * .10, y, 1.24), (X + i * .10, y, 1.48)], .024, m) for i in (-1, 0, 1)]; ball(X, y, .66, .10, mate('#f2c4a0'), (1.1, .9, .8))
def pincheG():   # el cocinero grande, con un cucharón
    o = U.figura('forzudo'); gorro(o, 1.66, 1.0, a=-6); m = mate('#c9d0da', rough=.35); y = rayo(o, -.33, .60) - .06
    with H('chest'): line([(-.46, y, .16), (-.42, y, 1.46)], .034, mate('#8a5a30')); line([(-.42, y, 1.40), (-.41, y, 1.62)], .03, m); ball(-.41, y - .06, 1.66, .15, m, (1, 1, .8)); ball(-.41, y - .15, 1.68, .11, mate('#ff8a2a'), (1, .5, .8)); ball(-.44, y - .01, .60, .10, mate('#1a1a24'), (1.1, .9, .8))
def gorron():   # viene a cenar sin pagar: muslo de pollo en la mano
    o = U.figura('cascos'); y = rayo(o, -.34, .62) - .06; X = -.42
    with H('chest'): line([(X, y, .52), (X, y, .90)], .03, mate('#fff2dc')); ball(X, y, 1.02, .15, mate('#b8641f'), (1, .9, 1.25)); dos(lambda s: [ball(X + s * .035, y, .50, .04, mate('#fff2dc'))])
def arturo():   # Artur vivo: caballero y príncipe (piernas, capa y corona añadidas)
    o = U.figura('arturo'); k = 1.9 / (o.dimensions.z or 1.9); ac, az, no = M('#c2ccd8', .34, .05, .06, metal=.3), mate('#39425a'), oro(); o.location.z = 0
    def pierna(s): cyl((s * .13, .02, .46), (s * .155, .02, .24), .115, az, .10); ball(s * .155, -.05, .27, .10, ac, (1, 1, .85)); cyl((s * .155, .02, .25), (s * .165, .02, .07), .11, ac, .125); toro((s * .165, .02, .11), .12, .018, no); ball(s * .175, -.06, .07, .12, ac, (.95, 1.45, .6)); box(s * .175, -.04, .012, .12, .20, .014, az, bev=.01)
    dos(pierna); ball(0, .02, .45, .20, az, (1.1, .8, .5))
    with H('chest'):   # capa roja
        n, m = 11, 14; V = []; mc = mate('#b81e30', var=.05)
        for i in range(m):
            t = i / (m - 1); z = 1.02 - .90 * t; w = .22 + .24 * t
            for j in range(n): u = j / (n - 1) * 2 - 1; V.append((u * w, .24 + .16 * t + .035 * math.cos(u * 9) * t - .07 * u * u, z + .03 * u * u * t))
        mesh(V, [(i * n + j, i * n + j + 1, i * n + n + j + 1, i * n + n + j) for i in range(m - 1) for j in range(n - 1)], mc, True)
    V = np.array([v.co for v in o.data.vertices]); q = V[(V[:, 2] > 1.25) & (V[:, 2] < 1.32) & (abs(V[:, 0]) < .27)]; x, y = (q[:, :2].max(0) + q[:, :2].min(0)) / 2; rx, ry = (q[:, :2].max(0) - q[:, :2].min(0)) / 2
    with H('head'):
        cyl((0, 0, 0), (0, 0, .06), 1, no, 1.0, 40); b = bpy.context.scene.collection.objects[-1]; b.location = (x, y, 1.27); b.scale = (rx * 1.05, ry * 1.05, 1)
        for a in np.arange(9) * math.tau / 9 - math.pi / 2: p = lambda k, z: (x + math.cos(a) * rx * k, y + math.sin(a) * ry * k, z); cyl(p(1.0, 1.32), p(1.06, 1.45), .05, no, .012); ball(*p(1.07, 1.46), .022, no)
        ball(x, y - ry * 1.07, 1.30, .03, mate('#d8283a', rough=.3))
def mago():   # el mago del bosque: sombrero de estrellas y bastón
    o = U.figura('maestro', tinte=U.matiz(.97, .72, .05, .85, .9, .45)); x, y, rx, ry = corte(o, 1.42); m = mate('#3a2a8a', var=.06); no = oro(); r = max(rx, ry) * 1.02
    with H('head'):
        cyl((x, y, 1.42), (x, y, 1.47), r * 1.45, m, r * 1.40, 40); toro((x, y, 1.50), r * 1.09, .035, no); P0 = [(x, y, 1.47), (x, y, 1.74), (x + .05, y, 1.96), (x + .17, y, 2.10), (x + .31, y, 2.10)]; W = [r * 1.10, r * .72, r * .36, r * .16, .02]
        for i in range(4): cyl(P0[i], P0[i + 1], W[i], m, W[i + 1], 30); ball(*P0[i + 1], W[i + 1] * .99, m)
        for a, z, q in ((-.5, 1.62, .045), (.15, 1.78, .04), (.6, 1.60, .04)): k = r * (1.11 - (z - 1.47) * 1.35); ball(x + math.sin(a) * k, y - math.cos(a) * k, z, q, no, (1, .5, 1))
    y1 = rayo(o, -.33, .66) - .08; X = -.44; w = mate('#6a4226', var=.1)
    with H('chest'): line([(X, y1, .02), (X + .02, y1, .7), (X - .01, y1, 1.30)], .032, w); [line([(X - .01, y1, 1.28), (X - .01 + .11 * math.cos(a), y1 + .11 * math.sin(a), 1.40), (X - .01 + .07 * math.cos(a), y1 + .07 * math.sin(a), 1.54)], .02, w) for a in (0, 2.1, 4.2)]; ball(X - .01, y1, 1.44, .085, mate('#7af0c0', rough=.1, emi=1.6)); ball(X + .02, y1 - .01, .66, .10, mate('#f2c4a0'), (1.1, .9, .8))
def arcoflecha(o, z=.70, X=-.42):
    y = rayo(o, -.32, z) - .07; w = mate('#7a4a22')
    with H('chest'): line([(X + .10 * math.cos(a) - .10, y, z + .46 * math.sin(a)) for a in np.linspace(-1.5, 1.5, 13)], .028, w); line([(X - .10 + .007, y, z - .46), (X - .10 + .007, y, z + .46)], .008, mate('#f4ecd8')); ball(X, y - .01, z, .095, mate('#5a3a24'), (1, .9, .8))
def furtivo(): o = U.figura('encapuchado', tinte=U.matiz(.80, .30, .17, .9, .9, .15)); arcoflecha(o)
def furtivoG():   # el jefe de los furtivos: sombrero con pluma y red al hombro
    o = U.figura('forzudo'); x, y, rx, ry = corte(o, 1.62); r = max(rx, ry); m = mate('#4a6a2e', var=.08)
    with H('head'): cyl((x, y, 1.60), (x, y, 1.65), r * 1.5, m, r * 1.45, 36); cyl((x, y, 1.64), (x, y, 1.88), r * 1.12, m, r * .70, 30); toro((x, y, 1.67), r * 1.12, .03, mate('#5a3420')); line([(x + r * .95, y - .06, 1.68), (x + r * 1.15, y, 1.86), (x + r * 1.18, y + .03, 2.02)], .035, mate('#e0483a'))
    arcoflecha(o, .62, -.46)
def sable(o, X=-.42, z=.62): 
    y = rayo(o, X + .10, z) - .07; a, no = mate('#d4dce8', rough=.25), oro()
    with H('chest'): ball(X, y, z, .095, mate('#f2c4a0'), (1.1, .9, .85)); toro((X, y, z + .10), .085, .022, no); P0 = [(X - .02 * i - .012 * i * i * .5, y, z + .12 + .125 * i) for i in range(6)]; [cyl(P0[i], P0[i + 1], .05 - .004 * i, a, .046 - .004 * i, 10) for i in range(4)]; cyl(P0[4], P0[5], .034, a, .004, 10)
def filib(): sable(U.figura('pirata'))
def filibG():   # contramaestre: pañuelo, parche y ancla
    o = U.figura('forzudo'); panuelo_cabeza(o, 1.60, '#c8283a'); y = rayo(o, -.33, .60) - .07; a = mate('#6a7488', rough=.4); X = -.46
    with H('chest'): line([(X, y, .30), (X, y, 1.28)], .04, a); toro((X, y, 1.36), .07, .025, a); line([(X - .13, y, 1.12), (X + .13, y, 1.12)], .03, a); line([(X + .26 * math.sin(t), y, .56 - .26 * math.cos(t)) for t in np.linspace(-1.3, 1.3, 11)], .045, a); ball(X, y - .01, .74, .10, mate('#1a1a24'), (1.1, .9, .8))
def cupula(x, y, z, rx, ry, a, m, n=36, k=10): V = [(x + rx * math.cos(i / k * math.pi / 2) * math.cos(j * math.tau / n), y + ry * math.cos(i / k * math.pi / 2) * math.sin(j * math.tau / n), z + a * math.sin(i / k * math.pi / 2)) for i in range(k) for j in range(n)] + [(x, y, z + a)]; return mesh(V, [(i * n + j, i * n + (j + 1) % n, (i + 1) * n + (j + 1) % n, (i + 1) * n + j) for i in range(k - 1) for j in range(n)] + [((k - 1) * n + j, (k - 1) * n + (j + 1) % n, k * n) for j in range(n)], m, True)
def panuelo_cabeza(o, z, c):
    x, y, rx, ry = corte(o, z); m = mate(c, var=.03)
    with H('head'): cupula(x, y, z, rx * 1.10, ry * 1.10, .40, m); toro((x, y, z - .02), max(rx, ry) * 1.03, .035, m); dos(lambda s: [cyl((x + rx * 1.0, y, z - .02), (x + rx * 1.0 + .16, y, z - .10 + s * .06), .05, m, .02)]); [ball(x + rx * 1.03 * math.sin(a), y - ry * 1.10 * math.cos(a), z + .08, .028, mate('#ffffff'), (1, .6, 1)) for a in (-.9, -.3, .3, .9)]
def guardia():   # guardia del castillo: casco y lanza
    o = U.figura('crema'); ac = mate('#aab4c4', rough=.35); no = oro(); x, y, rx, ry = corte(o, 1.60)
    with H('head'): q = max(rx, ry); cupula(x, y, 1.58, q * 1.10, q * 1.10, .42, ac); toro((x, y, 1.59), q * 1.09, .035, no); box(x, y - q * 1.10, 1.50, .07, .04, .20, ac, bev=.02); line([(x, y - .24, 1.96), (x, y, 2.03), (x, y + .26, 1.94)], .06, mate('#c8283a'))
    y1 = rayo(o, -.30, .66) - .07; X = -.42
    with H('chest'): line([(X, y1, .04), (X, y1, 1.66)], .026, mate('#7a4a22')); cyl((X, y1, 1.64), (X, y1, 1.90), .075, ac, .004, 12); ball(X, y1, 1.64, .06, no); ball(X, y1 - .01, .66, .10, mate('#8a94a8'), (1.1, .9, .8)); y2 = rayo(o, .02, .78) - .03; ball(0, y2 + .03, .76, 1, mate('#b82a3a'), (.24, .10, .25)); ball(0, y2 - .06, .78, .08, no, (1, .5, 1))
PALIDO = U.matiz(.5, .47, .51, .55, 1.0, -1)
def fugado(): U.figura('gorrolana', tinte=PALIDO)
def fugadoG(): U.figura('capo', tinte=PALIDO)
F = lambda n, **k: (lambda: U.figura(n, **k))
# nombre: (cómo se monta, tipo de cuerpo: h=dos piernas, f=falda o pingüino, m=muñeco, t=arma)
QUIEN = {'mago': (mago, 'f'), 'furtivo': (furtivo, 'h'), 'furtivoG': (furtivoG, 'h'), 'filib': (filib, 'h'), 'filibG': (filibG, 'h'), 'guardia': (guardia, 'h'), 'fugado': (fugado, 'h'), 'fugadoG': (fugadoG, 'h'), 'jessviva': (F('jessviva'), 'm'), 'ciervo': (F('ciervo'), 'f'), 'arturo': (arturo, 'h'), 'pinche': (pinche, 'h'), 'pincheG': (pincheG, 'h'), 'gorron': (gorron, 'h'), 'agente': (F('agente'), 'h'), 'enroque': (F('ajedrez'), 'h'), 'clienta': (F('damaroja'), 'f'), 'cliente': (F('hawaiano'), 'h'), 'capataz': (capataz, 'h'), 'amigo': (F('crema'), 'h'), 'crupier': (F('croupier'), 'h'), 'colado': (colado, 'h'), 'ladron': (F('caco'), 'h'), 'ganzua': (ganzua, 'h'), 'donRuleta': (don, 'h'), 'critica': (F('damanegra'), 'f'), 'cobrador': (F('galan'), 'h'),
 'pinguJefe': (F('reyp'), 'f'), 'pingu': (pingu, 'f'), 'cria': (F('criap'), 'f'), 'ninjaJefe': (F('maestro'), 'f'), 'ninjaV': (F('ninjaverde'), 'h'), 'ninja': (F('villano'), 'h'), 'ninjaK': (F('ninjaverde', tinte=U.matiz(.36, .015, .13, 1.15, 1.25, .2)), 'h'), 'merc': (F('calavera', tinte=U.matiz(.75, .24, .12, .75, .95, .25)), 'h'), 'mercJefe': (F('sheriff'), 'h'),
 'profe': (F('cientifico'), 'h'), 'guia': (F('viajera'), 'h'), 'vecina': (F('verde'), 'h'), 'entrenador': (F('portero'), 'h'), 'nina': (F('kimono'), 'f'), 'maton': (F('gorra'), 'h'), 'matonA': (F('rojo'), 'h'), 'buscador': (encap, 'h'),
 'muneco': (F('muneco'), 'm'), 'ballesta': (F('ballesta'), 't'), 'cristal': (F('cristales'), 't'), 'lanzabolas': (F('canon'), 't')}
for n in 'mochila cascos ciber futbol monos coleta bruja reina animadora tenis pirata gorrolana agente voley rojo'.split(): QUIEN['g_' + n] = (F(n), 'h')
def pesos(co, tipo, B):   # suaves y con ángulos pequeños: nada se estira
    x, y, z = co.T; W = np.zeros((len(co), len(B))); I = B.index; s = lambda a, b, v: (lambda t: t * t * (3 - 2 * t))(np.clip((v - a) / (b - a), 0, 1))
    if tipo == 't': W[:, I('chest')] = 1; return W
    c = s(.20, .42, z); W[:, 0] = 1 - c; W[:, I('chest')] = c
    if tipo == 'm': return W
    if tipo == 'h':
        for sg, b in ((-1, 'leg.R'), (1, 'leg.L')): k = (1 - s(.10, .23, z)) * s(-.012, .012, x * sg); W *= (1 - k)[:, None]; W[:, I(b)] += k
    if 'head' in B: k = s(.53, .62, z); W *= (1 - k)[:, None]; W[:, I('head')] += k
    return W
def clips(n, tipo):
    X, Y, Z = nm.X, nm.Y, nm.Z
    if tipo == 't':
        q = [(0, P()), (.9, P(chest=[(Y, 4)])), (1.8, P(chest=[(Y, -4)])), (2.4, P())]; return {'idle': q, 'walk': q, 'cheer': q, 'attack': [(0, P()), (.08, P(0, -.05, chest=[(X, -12)])), (.2, P(0, -.03, chest=[(X, -5)])), (.45, P())]}
    if tipo == 'm': c = nm.tor('muneco'); c['attack'] = [(0, P()), (.15, P(0, -.03, chest=[(Y, -14), (X, -6)])), (.27, P(0, .06, root=[(X, 10)], chest=[(Y, 14), (X, 8)])), (.4, P(0, .05, root=[(X, 7)], chest=[(Y, 8)])), (.6, P())]; return c
    d = tipo == 'f'; lg = lambda a: {} if d else dict(leg_R=[(X, -a)], leg_L=[(X, a)]); t = 7 if d else 4
    c = {'idle': [(0, P()), (.8, P(-.004, chest=[(X, 1.5)], head=[(X, 2.5)])), (1.6, P())], 'walk': [(0, P(root=[(Z, t)], **lg(24))), (.15, P(.035)), (.3, P(root=[(Z, -t)], **lg(-24))), (.45, P(.035)), (.6, P(root=[(Z, t)], **lg(24)))],
         'attack': [(0, P()), (.13, P(0, -.03, chest=[(Y, -18), (X, -5)], head=[(Y, 10)])), (.23, P(0, .07, root=[(X, 10)], chest=[(Y, 18), (X, 6)], head=[(Y, -10)])), (.35, P(0, .05, root=[(X, 7)], chest=[(Y, 10)])), (.55, P())],
         'cheer': [(0, P()), (.2, P(.11, chest=[(X, -5)], head=[(X, -6)])), (.42, P()), (.62, P(.09, root=[(Z, 5)], head=[(X, -6)])), (.86, P())]}
    if n == 'donRuleta':
        for q, v in c.items(): T_ = v[-1][0]; c[q] = [(a, {**p, 'ruleta': [(Y, 360 * a / T_)]}) for a, p in v]
        c['idle'] = [(i * .4, {**P(-.004 * (i % 2)), 'ruleta': [(Y, i * 90)]}) for i in range(5)]
    return c
def baja(n, caras, TEX):   # malla ligera + textura horneada de la figura (y de lo añadido); devuelve el objeto y qué trozos son de cada hueso
    dg = bpy.context.evaluated_depsgraph_get(); lo, hi = limites(); al = hi[2] - lo[2]; esc = Matrix.Scale(1 / al, 4) @ Matrix.Translation((0, 0, -lo[2])); alta = []; b_ = []
    for o, b in PARTES: me = bpy.data.meshes.new_from_object(o.evaluated_get(dg)); me.transform(esc @ o.matrix_world); (o.matrix_world.determinant() < 0) and me.flip_normals(); q = bpy.data.objects.new('p', me); h.sc.collection.objects.link(q); q['hueso'] = b; q['lote'] = o.get('lote', 0); alta.append(q)
    for o, _ in PARTES: bpy.data.objects.remove(o)
    def sel(L): bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in L]; bpy.context.view_layer.objects.active = L[0]
    im = bpy.data.images.new('tex', TEX, TEX); obs = []; ex = sum(sum(len(p.vertices) - 2 for p in q.data.polygons) for q in alta if not q['lote'])
    for q in alta:
        l = q.copy(); l.data = q.data.copy(); h.sc.collection.objects.link(l); t = len(l.data.polygons); meta = caras if q['lote'] else t * min(1, 3500 / max(ex, 1))
        if t > meta: d = l.modifiers.new('d', 'DECIMATE'); d.ratio = meta / t; sel([l]); bpy.ops.object.modifier_apply(modifier='d')
        while l.data.uv_layers: l.data.uv_layers.remove(l.data.uv_layers[0])
        l.data.uv_layers.new(name='uv'); vg = l.vertex_groups; g = vg.new(name=q['hueso']); g.add(list(range(len(l.data.vertices))), 1, 'REPLACE'); obs.append(l)
    for q in obs:
        m = bpy.data.materials.new('h'); m.use_nodes = True; t = m.node_tree.nodes.new('ShaderNodeTexImage'); t.image = im; m.node_tree.nodes.active = t; q.data.materials.clear(); q.data.materials.append(m); [setattr(p, 'material_index', 0) for p in q.data.polygons]
    sel(obs); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=R(60), island_margin=.003, area_weight=0); bpy.ops.object.mode_set(mode='OBJECT'); cic(10); s = h.sc; s.render.bake.use_clear = False; s.render.bake.margin = 5; s.cycles.use_denoising = False
    for a, l in zip(alta, obs):   # del lote solo el color (la luz ya viene pintada); de lo añadido, color y luz
        for o in alta + obs: o.hide_render = o not in (a, l)
        sel([l]); a.select_set(True)
        if a['lote']: bpy.ops.object.bake(type='DIFFUSE', pass_filter={'COLOR'}, use_selected_to_active=True, cage_extrusion=.02, max_ray_distance=.05, margin=5, use_clear=False)
        else: s.cycles.samples = 40; bpy.ops.object.bake(type='COMBINED', use_selected_to_active=True, cage_extrusion=.01, max_ray_distance=.03, margin=5, use_clear=False); s.cycles.samples = 10
    for o in alta: bpy.data.objects.remove(o)
    from PIL import Image; T_ = f'{U.OUT}/{n}_t'; im.filepath_raw = T_ + '.png'; im.file_format = 'PNG'; im.save(); Image.open(T_ + '.png').convert('RGB').save(T_ + '.jpg', quality=90); j = bpy.data.images.load(T_ + '.jpg'); fm = bpy.data.materials.new('Material_0'); fm.use_nodes = True; t = fm.node_tree.nodes.new('ShaderNodeTexImage'); t.image = j; fm.node_tree.links.new(t.outputs[0], fm.node_tree.nodes['Principled BSDF'].inputs['Base Color'])
    for q in obs: q.hide_render = False; q.data.materials.clear(); q.data.materials.append(fm); q.data.polygons.foreach_set('use_smooth', [True] * len(q.data.polygons))
    sel(obs); (len(obs) > 1 and bpy.ops.object.join()); ob = bpy.context.view_layer.objects.active; ob.name = 'geometry_0'; return ob, esc, sel
def glb(n, tipo, caras=6500, TEX=768):
    ob, esc, sel = baja(n, caras, TEX); B = ['root', 'chest'] + ([] if tipo in 'tm' else ['head']) + (['leg.L', 'leg.R'] if tipo == 'h' else []); JO = {'chest': (0, 0, .24), 'head': (0, 0, .56), 'leg.L': (.09, 0, .2), 'leg.R': (-.09, 0, .2)}
    co = np.zeros(len(ob.data.vertices) * 3); ob.data.vertices.foreach_get('co', co); co = co.reshape(-1, 3); W = pesos(co, tipo, B); rig_ = {}
    gi = {g.index: g.name for g in ob.vertex_groups}; de = [gi[v.groups[0].group] for v in ob.data.vertices]; ob.vertex_groups.clear(); extra = [b for b in J if b in de]
    for i, b in enumerate(de):
        if b != 'fig': W[i] = 0; b in B and W[i].__setitem__(B.index(b), 1)
    for k, b in enumerate(B):
        g = ob.vertex_groups.new(name=b); [g.add([int(i)], float(W[i, k]), 'REPLACE') for i in np.nonzero(W[:, k] > .001)[0]]
    for b in extra: g = ob.vertex_groups.new(name=b); g.add([i for i, q in enumerate(de) if q == b], 1, 'REPLACE'); JO[b] = tuple(esc @ Vector(J[b])); B.append(b)
    ad = bpy.data.armatures.new('rig'); arm = bpy.data.objects.new('rig', ad); h.sc.collection.objects.link(arm); sel([arm]); bpy.ops.object.mode_set(mode='EDIT')
    for b in B: e = ad.edit_bones.new(b); e.head = JO.get(b, (0, 0, 0)); e.tail = e.head + Vector((0, 0, .08))
    for b in B[1:]: ad.edit_bones[b].parent = ad.edit_bones['head' if b in extra else 'chest' if b == 'head' else 'root']
    bpy.ops.object.mode_set(mode='OBJECT'); ob.parent = arm; md = ob.modifiers.new('a', 'ARMATURE'); md.object = arm; arm.animation_data_create(); CL = clips(n, tipo); CL['super'] = CL['attack']; fps = h.sc.render.fps = 60; V = lambda g: Vector((g[0], -g[2], g[1]))
    for c, ks in CL.items():
        ac = bpy.data.actions.new(c); arm.animation_data.action = ac
        for t, k in ks:
            for pb in arm.pose.bones:
                pb.rotation_mode = 'QUATERNION'; q = Quaternion()
                for eje, g in k.get(pb.name, []): q = q @ Quaternion(V(eje), R(g))
                m = pb.bone.matrix_local.to_quaternion(); pb.rotation_quaternion = m.inverted() @ q @ m; pb.keyframe_insert('rotation_quaternion', frame=t * fps)
                if pb.name == 'root': pb.location = m.inverted() @ V(k.get('loc', (0, 0, 0))); pb.keyframe_insert('location', frame=t * fps)
        tr = arm.animation_data.nla_tracks.new(); tr.name = c; tr.strips.new(c, 0, ac); arm.animation_data.action = None; tr.mute = True
    sel([ob, arm]); f = nm.A + f'models/nv_{n}.glb'; bpy.ops.export_scene.gltf(filepath=f, export_format='GLB', use_selection=True, export_animations=True, export_animation_mode='NLA_TRACKS', export_image_format='JPEG', export_jpeg_quality=88, export_force_sampling=True, export_frame_step=2); print(n, os.path.getsize(f) // 1024, 'KB', len(ob.data.polygons), 'caras')
GIRO = {}
def haz(modo, L):   # una figura por proceso (los materiales se guardan en caché)
    for n in L[:1]:
        bpy.ops.wm.read_factory_settings(use_empty=True); h.sc = bpy.context.scene; h.FOG = None; PARTES.clear(); J.clear(); random.seed(3); f, t = QUIEN[n]; f(); U.luz()
        if modo == 'foto': U.retrato(n, os.environ.get('SALE', nm.A + 'historia/') + f'{n}.webp', 640, 40, float(os.environ.get('GIRO', GIRO.get(n, 0 if n.startswith('g_') else -12))))
        else: glb(n, t)
# ---------------------------------------------------------------- piezas de nieve de los minijuegos: hist_nevado.glb (geometrías con UV) + hist_nevado.webp (una sola textura para todas)
PIEZAS = {'bola': (1.0, 900), 'diana': (1.45, 1800), 'criap': (1.3, 2200), 'reyp': (1.6, 2600), 'fuerte': (1.1, 2400), 'rocas': (.95, 1400), 'tocon': (.95, 1200), 'cajan': (1.1, 1500), 'barril': (1.1, 1600), 'pino': (2.0, 1700), 'farol': (1.8, 1800), 'cartel': (1.4, 1400), 'estandarte': (1.7, 1700), 'pedestal': (1.2, 1500), 'cristales': (1.5, 1200), 'canon': (1.3, 2600), 'ballesta': (1.0, 2200)}
def nevado(TEX=2048):
    import bmesh
    from PIL import Image
    bpy.ops.wm.read_factory_settings(use_empty=True); h.sc = bpy.context.scene; h.FOG = None; alta = []; obs = []
    def sel(L): bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in L]; bpy.context.view_layer.objects.active = L[0]
    for i, (n, (al, c)) in enumerate(PIEZAS.items()):
        o = U.figura(n, al)
        if n == 'bola':   # la bola que se lanza va sin el montoncito del suelo
            V = np.array([v.co for v in o.data.vertices]); q = V[V[:, 2] > al * .45]; ce = np.linalg.lstsq(np.c_[2 * q, np.ones(len(q))], (q ** 2).sum(1), rcond=None)[0]; r = math.sqrt(ce[3] + (ce[:3] ** 2).sum()); b = bmesh.new(); b.from_mesh(o.data); bmesh.ops.delete(b, geom=[v for v in b.verts if (v.co - Vector(ce[:3])).length > r * 1.05], context='VERTS'); bmesh.ops.translate(b, verts=b.verts, vec=-Vector(ce[:3])); bmesh.ops.scale(b, verts=b.verts, vec=(.5 / r,) * 3); b.to_mesh(o.data); b.free()
        l = o.copy(); l.data = o.data.copy(); h.sc.collection.objects.link(l); d = l.modifiers.new('d', 'DECIMATE'); d.ratio = c / len(l.data.polygons); sel([l]); bpy.ops.object.modifier_apply(modifier='d'); l.data.uv_layers.remove(l.data.uv_layers[0]); l.data.uv_layers.new(name='uv'); l.name = l.data.name = 'n_' + n; o.location.x = l.location.x = i * 5; alta.append(o); obs.append(l)
    im = bpy.data.images.new('tex', TEX, TEX)
    for q in obs: m = bpy.data.materials.new('h'); m.use_nodes = True; t = m.node_tree.nodes.new('ShaderNodeTexImage'); t.image = im; m.node_tree.nodes.active = t; q.data.materials.clear(); q.data.materials.append(m)
    sel(obs); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=R(60), island_margin=.0015, area_weight=0); bpy.ops.object.mode_set(mode='OBJECT'); cic(6); h.sc.cycles.use_denoising = False
    for a, l in zip(alta, obs): sel([l]); a.select_set(True); bpy.ops.object.bake(type='DIFFUSE', pass_filter={'COLOR'}, use_selected_to_active=True, cage_extrusion=.03, max_ray_distance=.08, margin=4, use_clear=False); a.hide_render = True
    f = f'{U.OUT}/nevado.png'; im.filepath_raw = f; im.file_format = 'PNG'; im.save(); Image.open(f).convert('RGB').resize((1024, 1024), Image.LANCZOS).save(nm.A + 'models/hist_nevado.webp', quality=88, method=6)
    for q in obs: q.location.x = 0; q.data.materials.clear(); q.data.polygons.foreach_set('use_smooth', [True] * len(q.data.polygons)); q.name = q.name.split('.')[0]
    sel(obs); bpy.ops.export_scene.gltf(filepath=nm.A + 'models/hist_nevado.glb', export_format='GLB', use_selection=True, export_animations=False); print('nevado', os.path.getsize(nm.A + 'models/hist_nevado.glb') // 1024, 'KB')
