# Biblioteca del modo historia: estantes con un libro por trío (color y nombre del trío), hechos en Blender.
#   python3 biblioteca.py <fila 0-5 | remate | base> <es|en> carpeta_salida [ancho px] [muestras]
# Saca <fila>_<idioma>.webp y <fila>.json (por libro: centro de la foto y contorno, en % de la imagen, para el candado y para tocarlo). Trío nuevo: añadirlo a T y a FILAS.
import bpy, sys, os, math, json, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import historia_fondos as h
from historia_fondos import M, box, cyl, ball, cam, area, point, mesh, R, hx
from nieves_modelos import toro
from mathutils import Matrix, Vector
from bpy_extras.object_utils import world_to_camera_view as wcv
HERE = os.path.dirname(os.path.abspath(__file__)); AVA = HERE + '/../../bestiario/assets/ava/trio_'
W, P, TI = 7.2, 4.8, 9   # ancho visto, alto de cada estante, inclinación de la cámara
T = {0: ('manada', '#d07a2a', 'La Manada|Salvaje', 'The Wild|Pack'), 1: ('sindescanso', '#4fae9b', 'Los Sin|Descanso', 'The|Restless'), 2: ('loto', '#e0507a', 'Clan|del Loto', 'Lotus|Clan'),
  3: ('minuto', '#2f7de1', 'Los del|Último Minuto', 'The Last|Minute Crew'), 4: ('piedra', '#8a8f99', 'Guardianes|de Piedra', 'Stone|Guardians'), 5: ('visitantes', '#7fd13b', 'Los|Visitantes', 'The|Visitors'),
  6: ('selva', '#2e8b3e', 'Hijos de|la Selva', 'Children of|the Jungle'), 7: ('circo', '#e8402e', 'El Gran|Circo', 'The Grand|Circus'), 8: ('profundidades', '#8e5cd9', 'Los de las|Profundidades', 'The Deep|Ones'),
  9: ('ecos', '#3b3f6e', 'Los|Ecos', 'The|Echoes'), 10: ('fogon', '#f0a020', 'La Brigada|del Fogón', 'The Stove|Brigade'), 11: ('engranajes', '#b5651d', 'Los|Engranajes', 'The|Gears'),
  12: ('circuito', '#22b8d8', 'Circuito|Prime', 'Circuit|Prime'), 13: ('condenados', '#b8323a', 'Los|Condenados', 'The|Damned'), 14: ('nieves', '#7fd8ff', 'Soldados de|las Nieves', 'Snow|Soldiers'), 15: ('celestiales', '#e8b83a', 'Los|Celestiales', 'The|Celestials'), 17: ('juguetes', '#c23a3a', 'Juguetes|Rotos', 'Broken|Toys'), 16: ('juegos', '#a78bfa', 'Los Reyes|del Casino', 'The Casino|Kings'), 19: ('elementales', '#5f9e34', 'Los|Elementales', 'The|Elementals')}
def tono(c, k): return '#' + ''.join('%02x' % min(255, int(int(c[i:i + 2], 16) * k)) for i in (1, 3, 5))
_w = {}
def madera(c, eje):   # vetas a lo largo del eje
    if (c, eje) in _w: return _w[c, eje]
    m = bpy.data.materials.new('w'); m.use_nodes = True; n, l = m.node_tree.nodes, m.node_tree.links; b = n['Principled BSDF']; b.inputs['Roughness'].default_value = .55
    g = n.new('ShaderNodeNewGeometry'); mp = n.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = [.35 if i == eje else 3.2 for i in range(3)]; no = n.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value = 1.6; no.inputs['Detail'].default_value = 6; no.inputs['Distortion'].default_value = .6
    rp = n.new('ShaderNodeValToRGB'); q = hx(c); rp.color_ramp.elements[0].position = .34; rp.color_ramp.elements[1].position = .66; rp.color_ramp.elements[0].color = [v * .55 for v in q[:3]] + [1]; rp.color_ramp.elements[1].color = [min(1, v * 1.25) for v in q[:3]] + [1]
    l.new(g.outputs['Position'], mp.inputs[0]); l.new(mp.outputs[0], no.inputs['Vector']); l.new(no.outputs['Fac'], rp.inputs[0]); l.new(rp.outputs[0], b.inputs['Base Color']); _w[c, eje] = m; return m
FU = None
def letra(t, m, w, hh, ext=.015):   # texto centrado que cabe en w × hh
    global FU
    FU = FU or bpy.data.fonts.load(HERE + '/lilita.ttf'); c = bpy.data.curves.new('t', 'FONT'); c.font = FU; c.body = t.replace('|', '\n'); c.align_x = 'CENTER'; c.align_y = 'CENTER'; c.space_line = .82; c.extrude = ext; c.materials.append(m)
    o = bpy.data.objects.new('t', c); h.sc.collection.objects.link(o); bpy.context.view_layer.update(); d = o.dimensions; k = min(w / d.x, hh / d.y); bb = [Vector(v) for v in o.bound_box]; cx = (bb[0].x + bb[6].x) / 2; cy = (bb[0].y + bb[6].y) / 2
    return o, Matrix.Scale(k, 4) @ Matrix.Translation((-cx, -cy, 0))
def foto(key, r):   # medallón con la foto del trío
    from PIL import Image
    f = f'{OUT}/_{key}_{FILA}_{ID}.png'; Image.open(AVA + key + '.webp').convert('RGB').save(f); m = bpy.data.materials.new('f'); m.use_nodes = True; n, l = m.node_tree.nodes, m.node_tree.links; t = n.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(f); t.image.pack(); os.remove(f)
    b = n['Principled BSDF']; b.inputs['Roughness'].default_value = .5; l.new(t.outputs[0], b.inputs['Base Color']); l.new(t.outputs[0], b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = .25
    N = 48; V = [(r * math.cos(6.2832 * i / N), r * math.sin(6.2832 * i / N), 0) for i in range(N)]; o = mesh(V, [tuple(range(N))], m); u = o.data.uv_layers.new()
    for q in o.data.loops: v = V[q.vertex_index]; u.data[q.index].uv = (.5 + v[0] / r * .47, .5 + v[1] / r * .47)
    return o
LIBROS = {}
def libro(i, mat, t=1.2, d=2.4, a=3.5):   # t grosor, d fondo, a alto. Sin girar: lomo mirando a la cámara, tapa a la derecha, apoyado en z = 0
    key, c, es, en = T[i]; nom = en if ID == 'en' else es; ant = set(bpy.data.objects); cu = M(c, .42, var=.07, sc_=1.5); os_ = M(tono(c, .42), .5, var=.05); au = M('#ffc84a', .28, .06, .05, metal=.6); pa = M('#fff0cf', .9, var=.08, sc_=9); cr = M('#fff6dc', .5, .25, 0)
    L = []; pon = lambda o, m=None: L.append((o, m))
    box(0, .06, a / 2, t - .2, d - .12, a - .16, pa, bev=.01); [box(s * (t / 2 - .05), 0, a / 2, .1, d, a, cu, bev=.04) for s in (-1, 1)]; box(0, -d / 2 + .06, a / 2, t, .16, a, cu, bev=.07)
    r = min(.36 * t, .42); zf = .36 + .14 + r
    if not FRENTE:   # los que se ven de frente no llevan lomo: asomaba por el lado como una sombra rara
        [box(0, -d / 2 - .02, z, t + .03, .1, .07, au, bev=.02) for z in (.24, .36, a - .24, a - .36)]
        z0, z1 = zf + r + .16, a - .5   # lomo: medallón abajo y nombre arriba
        box(0, -d / 2 - .02, (z0 + z1) / 2, t * .84, .05, z1 - z0, os_, bev=.02); o, k = letra(nom, cr, (z1 - z0) * .92, t * .66); pon(o, Matrix.Translation((0, -d / 2 - .06, (z0 + z1) / 2)) @ Matrix.Rotation(R(90), 4, 'Y') @ Matrix.Rotation(R(90), 4, 'X') @ k)
        pon(foto(key, r), Matrix.Translation((0, -d / 2 - .05, zf)) @ Matrix.Rotation(R(GIRO.get(i, 0)), 4, 'Y') @ Matrix.Rotation(R(90), 4, 'X')); pon(toro((0, 0, 0), r, .035, au, n=40), Matrix.Translation((0, -d / 2 - .05, zf)) @ Matrix.Rotation(R(90), 4, 'X'))
    X = t / 2; rr = min(d * .33, a * .27); zc = a - .3 - rr
    if FRENTE:   # la tapa solo se dibuja si se ve
        al = lambda y, z, s=0: Matrix.Translation((X + .01 + s, y, z)) @ Matrix.Rotation(R(90), 4, 'Z') @ Matrix.Rotation(R(90), 4, 'X')   # tapa: marco dorado, foto y nombre
        [box(X, y, a / 2, .05, .05, a - .3, au, bev=.015) for y in (-d / 2 + .3, d / 2 - .14)]; [box(X, .08, z, .05, d - .44, .05, au, bev=.015) for z in (.15, a - .15)]
        pon(foto(key, rr), al(.08, zc, .03)); pon(toro((0, 0, 0), rr, .055, au, n=56), al(.08, zc, .03)); zb, zt = .26, zc - rr - .12
        box(X, .08, (zb + zt) / 2, .05, d - .6, zt - zb, os_, bev=.02); o, k = letra(nom, cr, (d - .6) * .92, (zt - zb) * .8); pon(o, al(.08, (zb + zt) / 2, .03) @ k)
    bpy.context.view_layer.update(); dic = {o.name: m for o, m in L}; piezas = [o for o in set(bpy.data.objects) - ant]
    for o in piezas: o.matrix_world = mat @ (dic[o.name] if dic.get(o.name) is not None else o.matrix_world.copy())
    DE.update({o.name: i for o in piezas}); MED[i] = mat @ (Vector((X, .08, zc)) if FRENTE else Vector((0, -d / 2, zf)))   # centro de la foto que se ve: ahí va el candado
    LIBROS[i] = [mat @ Vector((sx * t / 2, sy * d / 2, sz * a)) for sx in (-1, 1) for sy in (-1, 1) for sz in (0, 1)]
GIRO, MED, FRENTE, DE = {}, {}, False, {}
def TR(x, y, z=0): return Matrix.Translation((x, y, z))
def RO(e, g): return Matrix.Rotation(R(g), 4, e)
def pie(i, x, y=0, incl=0, giro=0, **k):   # de pie enseñando el lomo; incl > 0 = se cae hacia la derecha
    t = k.get('t', 1.2); libro(i, TR(x, y, math.sin(R(abs(incl))) * t / 2) @ RO('Z', giro) @ RO('Y', incl), **k)
def frente(i, x, y=0, giro=0, atras=9, incl=0, **k):   # de frente, apoyado un poco hacia atrás
    global FRENTE
    FRENTE = True; t, d = k.get('t', .7), k.get('d', 2.4); k['t'] = t; libro(i, TR(x, y, math.sin(R(atras)) * t * .5 + math.sin(R(abs(incl))) * d / 2) @ RO('Z', giro) @ RO('Y', incl) @ RO('X', -atras) @ RO('Z', -90), **k); FRENTE = False
def tumbado(i, x, z, y=0, giro=0, **k): GIRO[i] = 90; libro(i, TR(x, y, z + k.get('t', 1.2) / 2) @ RO('Z', giro) @ RO('Y', -90) @ TR(0, 0, -k.get('a', 3.5) / 2), **k)
# adornos
def vela(x, y, a=1.1):
    o = M('#ffc84a', .28, .06, .05, metal=.6); cyl((x, y, 0), (x, y, .1), .42, o, n=28); toro((x, y, .12), .4, .045, o, n=32); cyl((x, y, .1), (x, y, a), .2, M('#fff2d8', .5, .12, .04)); cyl((x, y, a), (x, y, a + .1), .015, M('#3a2a20')); ball(x, y, a + .25, .11, M('#ffb63a', .5, 7, 0), (.8, .8, 1.6)); point(x, y - .35, a + .35, 26, '#ffb050', .15)
def tierra(s):   # mar y continentes PINTADOS (sin relieve), con costa clara
    m = bpy.data.materials.new('tierra'); m.use_nodes = True; n, l = m.node_tree.nodes, m.node_tree.links; b = n['Principled BSDF']; b.inputs['Roughness'].default_value = .35
    g = n.new('ShaderNodeNewGeometry'); no = n.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value = 1.15 / s; no.inputs['Detail'].default_value = 2.2; mp = n.new('ShaderNodeMapping'); mp.inputs['Location'].default_value = SEM
    rp = n.new('ShaderNodeValToRGB'); e = rp.color_ramp.elements; rp.color_ramp.interpolation = 'CONSTANT'; e[0].position = 0; e[0].color = hx('#3f9be0'); e[1].position = .49; e[1].color = hx('#8fd0f5'); q = e.new(.505); q.color = hx('#5fc25a')
    l.new(g.outputs['Position'], mp.inputs[0]); l.new(mp.outputs[0], no.inputs['Vector']); l.new(no.outputs['Fac'], rp.inputs[0]); l.new(rp.outputs[0], b.inputs['Base Color']); return m
SEM = (3.1, 0, .4)
def globo(x, y, s=1):
    o = M('#ffc84a', .28, .06, .05, metal=.6); w = M('#6a3a22', .4); cyl((x, y, 0), (x, y, .14 * s), .5 * s, w, .42 * s, 28); cyl((x, y, .1 * s), (x, y, .5 * s), .07 * s, o); ball(x, y, 1.22 * s, .66 * s, tierra(s), sub=5)
    t = toro((0, 0, 0), .76 * s, .045 * s, o, n=48); t.matrix_world = TR(x, y, 1.22 * s) @ RO('Y', 20) @ RO('X', 90)
def planta(x, y, s=1):
    cyl((x, y, 0), (x, y, .72 * s), .34 * s, M('#e0703a', .6), .48 * s, 24); cyl((x, y, .66 * s), (x, y, .82 * s), .54 * s, M('#f08a4a', .6), n=24); random.seed(9); v = [M(c, .5, .03, .1) for c in ('#3fae4a', '#5fcf5a', '#2f9444')]
    for k in range(20):
        a, e = k * 2.4, random.uniform(20, 72); q = ball(0, 0, .5, .5, v[k % 3], (.3, .1, 1), 2); q.matrix_world = TR(x, y, .78 * s) @ RO('Z', math.degrees(a)) @ RO('Y', 90 - e) @ Matrix.Diagonal((.3 * s, .12 * s, 1.0 * s, 1)) @ TR(0, 0, .5)
def reloj(x, y, s=1):
    o = M('#ffc84a', .28, .06, .05, metal=.6); v = M('#cfeaff', .1, .25, 0); a = M('#ffcf6a', .8, .2, 0); [cyl((x, y, z * s), (x, y, (z + .12) * s), .46 * s, o, n=28) for z in (0, 1.58)]; [cyl((x + .38 * s * math.cos(g), y + .38 * s * math.sin(g), .1 * s), (x + .38 * s * math.cos(g), y + .38 * s * math.sin(g), 1.6 * s), .035 * s, o) for g in (.5, 2.6, 4.7)]
    cyl((x, y, .12 * s), (x, y, .4 * s), .32 * s, a, .2 * s); cyl((x, y, .4 * s), (x, y, .85 * s), .3 * s, v, .05 * s); cyl((x, y, .85 * s), (x, y, 1.2 * s), .05 * s, a, .26 * s); cyl((x, y, 1.2 * s), (x, y, 1.58 * s), .27 * s, v, .32 * s)
# ningún libro pasa de 3,55 de alto (si no, la balda de arriba lo corta) y entre dos libros siempre queda aire
def f0(): frente(0, -2.05, .35, 4, a=3.45, d=2.45); pie(1, .35, 0, t=1.4, a=3.55); pie(2, 2.32, 0, 0, t=1.35, a=3.3)
def f1(): tumbado(3, -1.05, 0, 0, 0, t=1.18, a=4.3); tumbado(4, -.95, 1.19, 0, 0, t=1.14, a=4.0); tumbado(5, -1.15, 2.34, 0, 0, t=1.1, a=3.8); globo(2.3, -.1, 1.15)
def f2(): pie(6, -2.5, 0, t=1.4, a=3.35); pie(7, -.95, 0, t=1.4, a=3.55); frente(8, 1.75, .3, -4, a=3.5, d=2.6)
def f3(): vela(-2.95, -.95, .85); tumbado(9, -.95, 0, .1, 0, t=1.25, a=3.45, d=2.2); tumbado(10, -1.0, 1.26, .1, 0, t=1.25, a=3.5, d=2.2); frente(11, 2.05, .2, -4, a=3.45, d=2.15)
def f4(): pie(12, -2.35, 0, t=1.4, a=3.35); pie(13, -.72, 0, t=1.4, a=3.55); pie(14, .92, 0, t=1.45, a=3.45); planta(2.6, -.2, .85)
def f5(): pie(15, -2.45, 0, t=1.4, a=3.4); frente(16, -.2, .3, 0, a=3.55, d=2.5); pie(17, 1.85, 0, t=1.4, a=3.3); reloj(2.98, -.6, .62)
def f6(): planta(-2.55, -.2, .95); frente(19, .1, .3, 0, a=3.5, d=2.6); vela(2.45, -.5, 1.25)   # estante SOLO para cuentas de desarrollo (BIBLIO_DEV en game.js)
CL, OSC = '#9a5a30', '#5a3120'
def mueble(z0=0, n=1):   # fondo de tablas, baldas y laterales
    box(0, 1.75, P / 2, W + 2, .1, P * 4, M('#2a140c', .9, var=0), bev=0)
    for k in range(9): box(-W / 2 + (k + .5) * W / 9, 1.62, z0 + P / 2 - .4, W / 9 - .015, .1, P * 3, madera('#7a4428', 2), bev=.02)
    for z in range(-1, 3): box(0, .1, z * P - .2, W + 1, 3.3, .4, madera(CL, 0), bev=.05); box(0, -1.57, z * P - .2, W + 1, .08, .1, M('#ffc84a', .28, .05, .05, metal=.6), bev=.02)
    for s in (-1, 1): box(s * (W / 2 + .02), -.05, P / 2, .46, 3.42, P * 4, madera('#a8653a', 2), bev=.04)
def main():
    global OUT, ID, FILA
    FILA, ID, OUT = sys.argv[1:4]; PX = int(sys.argv[4]) if len(sys.argv) > 4 else 960; MU = int(sys.argv[5]) if len(sys.argv) > 5 else 64
    bpy.ops.wm.read_factory_settings(use_empty=True); h.sc = s = bpy.context.scene; h.FOG = None; w = bpy.data.worlds.new('w'); s.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = hx('#ffd9b0'); w.node_tree.nodes['Background'].inputs[1].default_value = .55
    c = bpy.data.cameras.new('c'); c.type = 'ORTHO'; c.ortho_scale = W; k = bpy.data.objects.new('c', c); s.collection.objects.link(k); s.camera = k
    # el borde de abajo de la imagen cae justo en el canto inferior de la balda (y = -1.55, z = -.4); el de arriba, un estante más arriba: así encajan unas con otras
    al = P * math.cos(R(TI)); up = Vector((0, math.sin(R(TI)), math.cos(R(TI)))); fw = Vector((0, math.cos(R(TI)), -math.sin(R(TI)))); ab = Vector((0, -1.55, -.4))
    if FILA == 'remate':
        al = 1.9; box(0, 0, .25, W + .1, 3.3, 1.5, madera('#a8653a', 0), bev=.06); box(0, -.1, 1.1, W + .1, 3.7, .3, madera(CL, 0), bev=.1); box(0, -.05, -.4, W + .1, 3.5, .2, madera(CL, 0), bev=.06); box(0, -1.7, .32, 5.0, .16, 1.02, M('#4a2618', .5, var=.1), bev=.06); o = M('#ffc84a', .28, .06, .05, metal=.6); [box(0, -1.76, z, 5.0, .1, .07, o, bev=.02) for z in (-.17, .81)]; [box(q * 2.48, -1.76, .32, .07, .1, 1.02, o, bev=.02) for q in (-1, 1)]; ab = Vector((0, -1.8, -.5))
        [ball(q * 3.05, -1.7, .32, .2, o) for q in (-1, 1)]
    elif FILA == 'base': al = 1.3; box(0, 0, 0, W + .1, 3.4, 1.0, madera('#a8653a', 0), bev=.05); box(0, -.1, -.6, W + .1, 3.7, .35, madera(CL, 0), bev=.08); ab = Vector((0, -1.95, -.775))
    else: mueble(); globals()['f' + FILA]()
    k.location = ab + up * (al / 2) - fw * 20; k.rotation_euler = (R(90 - TI), 0, 0)
    area((-2.5, -9, 8), (0, 0, 2), 620, '#fff0d8', 4); area((4, -8, 3), (0, 0, 2), 230, '#ffd0a0', 4)
    s.render.engine = 'CYCLES'; cy = s.cycles; cy.samples = MU; cy.use_adaptive_sampling = True; cy.adaptive_threshold = .03; cy.max_bounces = 4; cy.sample_clamp_indirect = 3; cy.use_denoising = True; cy.denoiser = 'OPENIMAGEDENOISE'; s.render.threads_mode = 'FIXED'; s.render.threads = int(os.environ.get('HILOS', 2))
    s.render.resolution_x = PX; s.render.resolution_y = round(PX * al / W); s.view_settings.view_transform = 'Standard'; f = f'{OUT}/b{FILA}_{ID}.png'; s.render.filepath = f; bpy.context.view_layer.update()
    if LIBROS:
        def casco(P_):
            P_ = sorted(set(P_)); cr = lambda o, a, b: (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]); r = []
            for Q in (P_, P_[::-1]):
                l = []
                for q in Q:
                    while len(l) > 1 and cr(l[-2], l[-1], q) <= 0: l.pop()
                    l.append(q)
                r += l[:-1]
            return r
        px = lambda q: (lambda v: [round(v.x * 100, 1), round(100 - v.y * 100, 1)])(wcv(s, k, q))
        json.dump({i: [px(MED[i])] + [[round(a, 1), round(b, 1)] for a, b in casco([(v.x * 100, 100 - v.y * 100) for v in (wcv(s, k, q) for q in Q)])] for i, Q in LIBROS.items()}, open(f'{OUT}/b{FILA}.json', 'w'))
    if os.environ.get('MASCARA'):   # MASCARA=1: silueta exacta de cada libro (bm<i>.webp, blanco con transparencia), lanzando un rayo por píxel; el juego oscurece o aclara con ella SOLO el libro
        import numpy as np; from PIL import Image
        dg = bpy.context.evaluated_depsgraph_get(); X2, Y2 = PX * 2, round(PX * al / W) * 2; rx = Vector((1, 0, 0)); V = np.zeros((Y2, X2), np.int16) - 1
        for y in range(Y2):
            for x in range(X2):
                o = k.location + rx * (((x + .5) / X2 - .5) * W) + up * ((.5 - (y + .5) / Y2) * al); g = s.ray_cast(dg, o, fw)
                if g[0]: V[y, x] = DE.get(g[4].name, -1)
        for i in LIBROS: Image.merge('LA', [Image.new('L', (X2, Y2), 255), Image.fromarray(((V == i) * 255).astype('uint8'))]).convert('RGBA').resize((PX, Y2 // 2), Image.LANCZOS).save(f'{OUT}/bm{i}.webp', quality=80, alpha_quality=80, method=6)
        return
    if os.environ.get('SOLO'): return   # SOLO=1: solo el contorno, sin dibujar
    bpy.ops.render.render(write_still=True)
    from PIL import Image
    Image.open(f).convert('RGB').save(f[:-4] + '.webp', quality=86, method=6); print('HECHO', FILA, ID)
if __name__ == '__main__': main()
