# Piezas del pase de temporada (estilo GREVOS: morado, verde lima, cristales, contorno oscuro).
# Uso: blender -b -P tools/blender/pase_iconos.py -- <carpeta_salida> [solo1,solo2...]
import bpy, bmesh, math, sys, os
from mathutils import Vector

A = sys.argv[sys.argv.index('--') + 1:]
OUT = A[0]; ONLY = A[1].split(',') if len(A) > 1 else None
os.makedirs(OUT, exist_ok=True)

C = dict(
    morado=(0.24, 0.06, 0.50), morado2=(0.16, 0.05, 0.32), morado3=(0.42, 0.14, 0.78),
    lima=(0.45, 1.0, 0.10), verde=(0.10, 0.75, 0.25), oro=(1.0, 0.68, 0.12), oro2=(0.85, 0.45, 0.05),
    azul=(0.10, 0.45, 1.0), azul2=(0.03, 0.14, 0.45), cian=(0.55, 0.95, 1.0), rojo=(0.95, 0.12, 0.12), rojo2=(0.45, 0.03, 0.05),
    gris=(0.30, 0.28, 0.36), gris2=(0.16, 0.15, 0.20), blanco=(1, 1, 1), metal=(0.75, 0.75, 0.82))

def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    sc.render.engine = 'CYCLES'; sc.cycles.samples = 64; sc.cycles.use_denoising = True; sc.cycles.device = 'CPU'
    sc.render.film_transparent = True; sc.view_settings.view_transform = 'Standard'; sc.view_settings.look = 'None'
    sc.view_settings.exposure = -0.35
    sc.render.use_freestyle = True; sc.render.line_thickness_mode = 'ABSOLUTE'; sc.render.line_thickness = 2.4
    fs = bpy.context.view_layer.freestyle_settings; fs.crease_angle = math.radians(125)
    ls = fs.linesets[0] if fs.linesets else fs.linesets.new('L')
    ls.select_by_visibility = True; ls.select_silhouette = True; ls.select_border = True; ls.select_crease = True
    if not ls.linestyle: ls.linestyle = bpy.data.linestyles.new('LS')
    ls.linestyle.color = (0.07, 0.02, 0.10)
    w = bpy.data.worlds.new('W'); sc.world = w; w.use_nodes = True
    bg = w.node_tree.nodes['Background']; bg.inputs[0].default_value = (0.55, 0.5, 0.7, 1); bg.inputs[1].default_value = 0.3
    def area(loc, e, s=4):
        d = bpy.data.lights.new('a', 'AREA'); d.energy = e; d.size = s
        o = bpy.data.objects.new('a', d); sc.collection.objects.link(o); o.location = loc
        o.rotation_euler = (Vector((0, 0, 0)) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    area((-3, -5, 5), 650); area((4, -3, 2), 220, 3); area((0, 5, 4), 500, 3)

MATS = {}
def mat(col, rough=.35, metal=0., emit=0., trans=0., key=None):
    k = key or (tuple(col), rough, metal, emit, trans)
    if k in MATS: return MATS[k]
    m = bpy.data.materials.new('m'); m.use_nodes = True; p = m.node_tree.nodes['Principled BSDF']
    p.inputs['Base Color'].default_value = (*col, 1); p.inputs['Roughness'].default_value = rough; p.inputs['Metallic'].default_value = metal
    if emit: p.inputs['Emission Color'].default_value = (*col, 1); p.inputs['Emission Strength'].default_value = emit
    if trans: p.inputs['Transmission Weight'].default_value = trans; p.inputs['IOR'].default_value = 1.2
    p.inputs['Coat Weight'].default_value = .25
    MATS[k] = m; return m

def link(o, m=None, bevel=0, seg=3):
    bpy.context.scene.collection.objects.link(o)
    if m: o.data.materials.append(m)
    if bevel:
        b = o.modifiers.new('b', 'BEVEL'); b.width = bevel; b.segments = seg; b.limit_method = 'ANGLE'
    for p in o.data.polygons: p.use_smooth = True
    o.data.shade_smooth() if hasattr(o.data, 'shade_smooth') else None
    return o

def prism(pts, depth, loc=(0, 0, 0), m=None, bevel=.03, rot=(0, 0, 0), scale=(1, 1, 1)):
    """polígono en el plano XZ (x, z), extruido en Y (grosor depth, centrado)."""
    me = bpy.data.meshes.new('p'); bm = bmesh.new()
    f = [bm.verts.new((x, -depth / 2, z)) for x, z in pts]; b = [bm.verts.new((x, depth / 2, z)) for x, z in pts]
    bm.faces.new(f[::-1] if True else f); bm.faces.new(b)
    n = len(pts)
    for i in range(n):
        j = (i + 1) % n; bm.faces.new((f[i], f[j], b[j], b[i]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new('p', me); o.location = loc; o.rotation_euler = rot; o.scale = scale
    link(o, m, bevel)
    for p in me.polygons: p.use_smooth = False
    return o

def hexpts(r, pointy=True):
    a0 = 90 if pointy else 0
    return [(r * math.cos(math.radians(a0 + 60 * i)), r * math.sin(math.radians(a0 + 60 * i))) for i in range(6)]

def gem(loc, s=.25, rot=(0, 0, 0), col=None, elong=1.7):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1, radius=s, location=loc)
    o = bpy.context.object; o.scale = (1, .8, elong); o.rotation_euler = rot
    o.data.materials.append(mat(col or C['lima'], .15, 0, .6))
    return o

def cyl(loc, r, d, m, verts=32, rot=(0, 0, 0), r2=None, bevel=0):
    if r2 is None: bpy.ops.mesh.primitive_cylinder_add(vertices=verts, radius=r, depth=d, location=loc, rotation=rot)
    else: bpy.ops.mesh.primitive_cone_add(vertices=verts, radius1=r, radius2=r2, depth=d, location=loc, rotation=rot)
    o = bpy.context.object; o.data.materials.append(m)
    if bevel: b = o.modifiers.new('b', 'BEVEL'); b.width = bevel; b.segments = 3; b.limit_method = 'ANGLE'
    bpy.ops.object.shade_smooth_by_angle(angle=math.radians(40)); return o

def box(loc, size, m, bevel=.05, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=rot); o = bpy.context.object; o.scale = size
    o.data.materials.append(m)
    if bevel: b = o.modifiers.new('b', 'BEVEL'); b.width = bevel; b.segments = 3
    return o

def camera(ortho=None, loc=(0, -10, 0), look=(0, 0, 0), lens=60, res=(512, 512)):
    sc = bpy.context.scene; cd = bpy.data.cameras.new('c')
    if ortho: cd.type = 'ORTHO'; cd.ortho_scale = ortho
    else: cd.lens = lens
    o = bpy.data.objects.new('c', cd); sc.collection.objects.link(o); sc.camera = o; o.location = loc
    o.rotation_euler = (Vector(look) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    sc.render.resolution_x, sc.render.resolution_y = res; sc.render.resolution_percentage = 100

def render(name):
    bpy.context.scene.render.filepath = os.path.join(OUT, name + '.png')
    bpy.ops.render.render(write_still=True); print('OK', name)

# ---------------- piezas ----------------
def nodo(hito=False):
    rim = mat(C['oro'], .3, .6) if hito else mat(C['morado3'], .45)
    prism(hexpts(1.0), .35, (0, 0, 0), rim, .06)
    prism(hexpts(.80), .2, (0, -.12, 0), mat(C['morado2'], .6), .04)
    prism(hexpts(.70), .1, (0, -.2, 0), mat(C['morado'], .55), .03)
    if hito:
        for x in (-1, 1): gem((x * .98, -.1, 0), .2, (0, x * .5, 0))
        for i, a in enumerate((-35, 0, 35)):
            r = math.radians(a); gem((math.sin(r) * 1.0, -.05, .95 + math.cos(r) * .12), .13 if a else .18, (0, r, 0))
    else:
        for x in (-1, 1): gem((x * .9, -.1, -.45), .12, (0, x * .6, 0))
    camera(ortho=2.9 if hito else 2.4, res=(384, 384))

def candado():
    body = mat(C['morado3'], .4)
    box((0, 0, -.25), (1.1, .55, .9), body, .12)
    bpy.ops.mesh.primitive_torus_add(major_radius=.33, minor_radius=.085, location=(0, 0, .2), rotation=(math.pi / 2, 0, 0))
    t = bpy.context.object; t.data.materials.append(mat(C['metal'], .25, .9)); bpy.ops.object.shade_smooth()
    cyl((0, -.29, -.2), .1, .06, mat(C['lima'], .2, 0, 2.5), rot=(math.pi / 2, 0, 0))
    box((0, -.29, -.36), (.07, .06, .2), mat(C['lima'], .2, 0, 2.5), 0)
    for x in (-1, 1): gem((x * .5, -.25, -.62), .08, (0, x * .4, 0))
    camera(loc=(1.5, -6, 1.6), look=(0, 0, -.05), lens=70, res=(320, 320))

def check():
    prism(hexpts(1.0), .3, (0, 0, 0), mat(C['verde'], .35), .06)
    prism(hexpts(.8), .15, (0, -.12, 0), mat((0.05, .45, .12), .5), .04)
    tick = [(-.5, .05), (-.32, .23), (-.12, .02), (.38, .52), (.56, .34), (-.12, -.34)]
    prism(tick, .18, (0, -.25, -.02), mat(C['blanco'], .3, 0, .3), .03)
    camera(ortho=2.3, res=(256, 256))

def cofre(kind):
    cols = {'azar': (C['morado3'], C['oro'], C['lima']), 'azul': (C['azul'], C['oro'], C['cian']),
            'roja': (C['rojo'], C['oro'], C['lima']), 'dorada': (C['oro'], C['morado2'], C['lima'])}[kind]
    b, band, g = cols
    mb = mat(b, .35, .1 if kind != 'dorada' else .6); mband = mat(band, .3, .7 if band == C['oro'] else 0)
    box((0, 0, .4), (1.6, 1.05, .8), mb, .06)
    bpy.ops.mesh.primitive_cylinder_add(vertices=32, radius=.52, depth=1.5, location=(0, 0, .8), rotation=(0, math.pi / 2, 0))
    lid = bpy.context.object; lid.data.materials.append(mb); bpy.ops.object.shade_smooth_by_angle(angle=math.radians(40))
    for x in (-.55, .55):
        box((x, 0, .4), (.16, 1.09, .84), mband, .03)
        cyl((x, 0, .8), .56, .16, mband, rot=(0, math.pi / 2, 0))
    box((0, 0, .04), (1.66, 1.1, .1), mband, .03)
    box((0, -.53, .72), (.34, .1, .42), mband, .04)
    gem((0, -.62, .74), .12, (0, 0, 0), g, 1.3)
    for x in (-.86, .86): gem((x, -.3, .1), .09, (0, 0, 0), g)
    if kind == 'azar':
        for x, z, s in ((-.25, 1.45, .1), (.3, 1.5, .08), (0, 1.62, .13)): gem((x, 0, z), s, (0, 0, x), C['lima'], 1.3)
    camera(loc=(3.4, -5.6, 3.2), look=(0, 0, .55), lens=62, res=(384, 384))

def coinpiece(loc, rot):
    o1 = prism(hexpts(.6), .16, loc, mat(C['azul'], .3, .2), .04, rot)
    return o1

def monedas():
    blue, dark, clawm = mat(C['azul'], .3, .2), mat(C['azul2'], .5), mat(C['cian'], .2, 0, 1.2)
    for i in range(4):
        z = .09 + i * .17
        prism(hexpts(.62), .17, (i * .05 - .1, 0, z), blue, .04, (math.pi / 2, 0, math.radians(i * 14)))
    # moneda de pie delante, como el icono del juego (piezas hechas mirando a -Y y giradas juntas)
    E = bpy.data.objects.new('E', None); bpy.context.scene.collection.objects.link(E)
    parts = [prism(hexpts(.6), .18, (0, 0, 0), blue, .05), prism(hexpts(.46), .06, (0, -.1, 0), dark, .02)]
    for k in (-1, 0, 1): parts.append(box((k * .13, -.135, 0), (.05, .02, .5), clawm, .01, (0, math.radians(-18), 0)))
    for sgn in (-1, 1): parts.append(gem((sgn * .58, -.02, -sgn * .1), .1, (0, sgn * .4, 0), C['lima']))
    for o in parts: o.parent = E
    E.location = (.45, -.55, .58); E.rotation_euler = (0, 0, math.radians(-15))
    camera(loc=(2.0, -5.2, 2.4), look=(.2, -.2, .45), lens=75, res=(320, 320))

def pedestal():
    stone, stone2, gold = mat(C['morado'], .55), mat(C['morado2'], .6), mat(C['oro'], .3, .6)
    prism(hexpts(1.35, False), .45, (0, 0, .22), stone2, .06, (math.pi / 2, 0, 0))
    prism(hexpts(1.45, False), .08, (0, 0, .48), gold, .02, (math.pi / 2, 0, 0))
    prism(hexpts(1.05, False), .35, (0, 0, .68), stone, .05, (math.pi / 2, 0, 0))
    prism(hexpts(.95, False), .02, (0, 0, .9), mat(C['morado2'], .7), .0, (math.pi / 2, 0, 0))
    prism(hexpts(1.12, False), .07, (0, 0, .87), gold, .02, (math.pi / 2, 0, 0))
    bpy.ops.mesh.primitive_torus_add(major_radius=.8, minor_radius=.035, location=(0, 0, .92))
    t = bpy.context.object; t.data.materials.append(mat(C['lima'], .2, 0, 3)); bpy.ops.object.shade_smooth()
    for i in range(6):
        a = math.radians(30 + 60 * i); r = 1.32
        gem((math.cos(a) * r, math.sin(a) * r, .55), .2 if i % 2 else .15, (math.cos(a) * .5, -math.sin(a) * .1 + math.sin(a) * .5, 0), elong=2.2)
    camera(loc=(0, -6.5, 3.0), look=(0, 0, .55), lens=55, res=(512, 384))

def reloj():
    gold, frame = mat(C['oro'], .3, .6), mat(C['morado3'], .45)
    glass = mat(C['cian'], .05, 0, 0, 1.0); sand = mat(C['lima'], .5, 0, .8)
    prism(hexpts(.62, False), .14, (0, 0, .95), gold, .03, (math.pi / 2, 0, 0))
    prism(hexpts(.62, False), .14, (0, 0, -.95), gold, .03, (math.pi / 2, 0, 0))
    cyl((0, 0, .45), .45, .86, glass, r2=.07); cyl((0, 0, -.45), .07, .86, glass, r2=.45)
    cyl((0, 0, .32), .3, .3, sand, r2=.08); cyl((0, 0, -.68), .42, .4, sand, r2=.15)
    for i in range(3):
        a = math.radians(90 + 120 * i); cyl((math.cos(a) * .52, math.sin(a) * .52, 0), .06, 1.8, frame, 12)
    gem((0, 0, 1.15), .12)
    camera(loc=(1.2, -6, 1.2), look=(0, 0, 0), lens=60, res=(256, 320))

def flecha():
    pts = [(-.55, .55), (-.15, .55), (.45, 0), (-.15, -.55), (-.55, -.55), (.05, 0)]
    prism(pts, .3, (-.25, 0, 0), mat(C['lima'], .2, 0, .5), .05)
    prism(pts, .3, (.3, 0, 0), mat(C['lima'], .2, 0, .5), .05)
    camera(ortho=1.9, res=(256, 256))

def banner():
    W, H = 3.6, .55
    edge = [(-W, H), (W, H), (W - .35, 0), (W, -H), (-W, -H), (-W + .35, 0)]
    prism([(x * 1.02, z * 1.22) for x, z in edge], .2, (0, .08, 0), mat(C['oro'], .3, .6), .03)
    prism(edge, .25, (0, 0, 0), mat(C['morado'], .5), .04)
    prism([(-W * .86, H * .78), (W * .86, H * .78), (W * .86, -H * .78), (-W * .86, -H * .78)], .1, (0, -.14, 0), mat(C['morado2'], .6), .03)
    for x in (-1, 1): gem((x * W * .93, -.15, 0), .16, (0, x * .4, 0))
    camera(ortho=7.9, res=(1024, 192))

def camino(on):
    m = mat(C['lima'], .3, 0, .9) if on else mat(C['gris'], .6)
    m2 = mat(C['verde'], .4) if on else mat(C['gris2'], .7)
    prism([(-3, .2), (3, .2), (3, -.2), (-3, -.2)], .2, (0, .05, 0), m2, .0)
    prism([(-3, .13), (3, .13), (3, -.13), (-3, -.13)], .15, (0, -.08, 0), m, .0)
    for x in (-1, 0, 1):   # tornillos (se repiten cada 1 unidad: la pieza encaja consigo misma)
        cyl((x * 1.0, -.17, 0), .055, .06, mat(C['oro'] if on else C['gris2'], .3, .6), 16, (math.pi / 2, 0, 0))
    camera(ortho=2.0, res=(256, 64))

JOBS = {
    'nodo': lambda: nodo(False), 'nodo_hito': lambda: nodo(True), 'candado': candado, 'check': check,
    'cofre_azar': lambda: cofre('azar'), 'cofre_azul': lambda: cofre('azul'), 'cofre_roja': lambda: cofre('roja'), 'cofre_dorada': lambda: cofre('dorada'),
    'monedas': monedas, 'pedestal': pedestal, 'reloj': reloj, 'flecha': flecha, 'banner': banner,
    'camino_on': lambda: camino(True), 'camino_off': lambda: camino(False),
}
for name, fn in JOBS.items():
    if ONLY and name not in ONLY: continue
    reset(); MATS.clear(); fn(); render(name)
