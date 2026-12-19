# Piezas 3D de E.I.V. (Los Visitantes). Uso: blender -b -P eiv_fx.py -- carpeta_models
#  - eiv_ovni.glb: ovni pequeño del súper (luz horneada en Cycles a colores de vértice, con grietas rojas brillantes como E.I.V.)
#  - fx/fx_eiv_alerta.glb: triángulo de alerta rojo con «!» (colores reales sRGB + alfa); mira a +Z
#  - fx/fx_eiv_mira.glb: mira roja para el suelo (gris + alfa; el juego le pone el color); plano XY de glTF
#  - fx/fx_eiv_haz.glb: rayo con pulsos en «V» (gris + alfa), largo 0..1 hacia +Z, ancho 2
#  - fx/fx_eiv_hex.glb: aro hexagonal que viaja por el rayo (gris + alfa)
#  - fx/fx_eiv_carga: bola de rayitos de la carga del cañón (gris + alfa)
import bpy, bmesh, sys, math, random
from mathutils import Vector, Matrix
OUT = sys.argv[sys.argv.index('--') + 1]; random.seed(7)
def reset(): bpy.ops.wm.read_factory_settings(use_empty=True)
def clamp(x, a=0, b=1): return max(a, min(b, x))
def smooth(e0, e1, x): t = clamp((x - e0) / (e1 - e0)); return t * t * (3 - 2 * t)
def grey(i, a): return (i, i, i, clamp(a))

def finish(bm, name, colfn, drop=0.0):
    if drop:   # quita caras invisibles (alfa 0) para que pese menos
        bm.verts.index_update(); al = {v.index: colfn(v.co)[3] for v in bm.verts}
        bmesh.ops.delete(bm, geom=[f for f in bm.faces if max(al[v.index] for v in f.verts) <= drop], context='FACES')
        bmesh.ops.delete(bm, geom=[v for v in bm.verts if not v.link_faces], context='VERTS')
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    ob = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(ob)
    at = me.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT')
    for v in me.vertices: at.data[v.index].color = colfn(v.co)
    mat = bpy.data.materials.new(name); mat.use_nodes = True; nt = mat.node_tree; bs = nt.nodes['Principled BSDF']
    vc = nt.nodes.new('ShaderNodeVertexColor'); vc.layer_name = 'Col'
    nt.links.new(vc.outputs['Color'], bs.inputs['Base Color']); nt.links.new(vc.outputs['Alpha'], bs.inputs['Alpha']); mat.blend_method = 'BLEND'; me.materials.append(mat)
    bpy.ops.export_scene.gltf(filepath=f'{OUT}/fx/{name}.glb', export_format='GLB', export_vertex_color='ACTIVE', export_all_vertex_colors=True, export_materials='EXPORT', use_selection=False)
    print('OK', name, len(me.vertices)); reset()

def grid(n, size=1.0):   # rejilla plana en el plano XZ de Blender (= plano XY de glTF, mirando a +Z)
    bm = bmesh.new(); rows = []
    for j in range(n + 1):
        rows.append([bm.verts.new((-size + 2 * size * i / n, 0, -size + 2 * size * j / n)) for i in range(n + 1)])
    for j in range(n):
        for i in range(n): bm.faces.new((rows[j][i], rows[j + 1][i], rows[j + 1][i + 1], rows[j][i + 1]))
    return bm

# ---------- 2D: distancias con signo ----------
def sd_tri(px, py, r):   # triángulo equilátero (punta arriba), «radio» r
    k = math.sqrt(3); px = abs(px) - r; py = py + r / k
    if px + k * py > 0: px, py = (px - k * py) / 2, (-k * px - py) / 2
    px -= clamp(px, -2 * r, 0); return math.hypot(px, py) * (1 if py < 0 else -1)
def sd_seg(px, py, ax, ay, bx, by, r):
    pax, pay, bax, bay = px - ax, py - ay, bx - ax, by - ay; h = clamp((pax * bax + pay * bay) / (bax * bax + bay * bay))
    return math.hypot(pax - bax * h, pay - bay * h) - r

# ---------- ALERTA ----------
def alerta():
    bm = grid(120, 1.0)
    def col(co):
        x, y = co.x, co.z - .1
        d = sd_tri(x, y, .62) - .14           # triángulo redondeado
        ex = min(sd_seg(x, y, 0, .30, 0, -.06, .085 - .03 * clamp((.30 - y) / .36)), math.hypot(x, y + .25) - .085)   # «!»
        if d > 0:   # halo rojo de fuera
            return (1, .12, .1, .55 * math.exp(-(d / .09) ** 2))
        if d > -.07:   # borde blanco
            return (1, .97, .94, 1)
        if d > -.1:   # filo oscuro entre el borde y el relleno
            return (.45, .02, .03, 1)
        g = clamp((y + .5) / 1.1)   # relleno: rojo que se aclara hacia arriba
        base = (.78 + .22 * g, .05 + .12 * g, .06 + .08 * g)
        if ex < 0: return (1, 1, 1, 1)          # el «!» en blanco
        if ex < .035: return (.3, .0, .02, 1)   # contorno oscuro del «!»
        return (*base, 1)
    finish(bm, 'fx_eiv_alerta', col, drop=.004)

# ---------- MIRA DEL SUELO ----------
def mira():
    bm = grid(84, 1.0)
    def col(co):
        x, y = co.x, co.z; r = math.hypot(x, y); a = math.degrees(math.atan2(y, x)) % 90
        al = 0
        ring = abs(r - .88) < .045 and not (40 < a < 50)            # aro exterior en 4 arcos
        if ring: al = 1
        al = max(al, math.exp(-((r - .88) / .09) ** 2) * .35)        # brillo del aro
        if abs(r - .6) < .018 and (a % 22.5) < 15: al = max(al, .85)    # aro interior a trazos
        for k in range(4):   # 4 flechas que apuntan al centro
            c, s = math.cos(k * math.pi / 2), math.sin(k * math.pi / 2); u, v = x * c + y * s, -x * s + y * c
            if .66 < u < .82 and abs(v) < (u - .66) * .55: al = 1
        if r < .07: al = 1
        al = max(al, .18 * (1 - smooth(0, .86, r)))   # relleno tenue
        return grey(1 if al > .9 else .8, al)
    finish(bm, 'fx_eiv_mira', col, drop=.004)

# ---------- RAYO: planos cruzados con pulsos en V ----------
def haz():
    bm = bmesh.new(); NX, NT = 12, 80
    for k in range(4):
        R = Matrix.Rotation(math.pi * k / 4, 3, 'Y'); g = []
        for j in range(NT + 1): g.append([bm.verts.new(R @ Vector((-1 + 2 * i / NX, -j / NT, 0))) for i in range(NX + 1)])
        for j in range(NT):
            for i in range(NX): bm.faces.new((g[j][i], g[j][i + 1], g[j + 1][i + 1], g[j + 1][i]))
    def col(co):
        t = -co.y; r = math.hypot(co.x, co.z)
        bell = math.exp(-(r * 1.9) ** 2); hot = math.exp(-(r * 5) ** 2)
        chev = .5 + .5 * math.cos((t * 9 - r * 1.2) * 2 * math.pi)        # V que apuntan hacia delante
        e = smooth(0, .03, t) * smooth(1, .96, t)
        return grey(.6 + .4 * hot, bell * (.55 + .45 * chev ** 3) * e)
    finish(bm, 'fx_eiv_haz', col)

# ---------- ARO HEXAGONAL ----------
def hexa():
    bm = bmesh.new(); pts = []
    for i in range(6):
        a0, a1 = math.pi / 3 * i + math.pi / 6, math.pi / 3 * (i + 1) + math.pi / 6
        for s in range(8):
            f = s / 8; a = Vector((math.cos(a0), 0, math.sin(a0))).lerp(Vector((math.cos(a1), 0, math.sin(a1))), f); pts.append(a)
    inn = [bm.verts.new(p * .82) for p in pts]; out = [bm.verts.new(p * 1.0) for p in pts]; N = len(pts)
    for i in range(N): j = (i + 1) % N; bm.faces.new((inn[i], inn[j], out[j], out[i]))
    def col(co):
        a = math.degrees(math.atan2(co.z, co.x)) - 30; c = abs(((a + 30) % 60) - 30) / 30   # 1 en las esquinas
        return grey(1, .45 + .55 * c ** 2)
    finish(bm, 'fx_eiv_hex', col)

# ---------- CARGA: rayitos alrededor de una bola ----------
def carga():
    bm = bmesh.new()
    for k in range(14):
        d = Vector((random.uniform(-1, 1), random.uniform(-1, 1), random.uniform(-1, 1))).normalized()
        side = d.cross(Vector((0, 0, 1)) if abs(d.z) < .9 else Vector((1, 0, 0))).normalized(); up = d.cross(side)
        prev = None; n = 7
        for i in range(n + 1):
            t = i / n; r = .25 + .75 * t; jit = (random.uniform(-.12, .12) * side + random.uniform(-.12, .12) * up) * (0 if i in (0, n) else 1)
            c = d * r + jit; w = .045 * (1 - t * .7)
            p1 = bm.verts.new(c + side * w); p2 = bm.verts.new(c - side * w)
            if prev: bm.faces.new((prev[0], prev[1], p2, p1))
            prev = (p1, p2)
    finish(bm, 'fx_eiv_carga', lambda co: grey(1, 1 - smooth(.5, 1.05, co.length) * .9))

# ---------- OVNI PEQUEÑO (luz horneada) ----------
def ovni():
    reset(); sc = bpy.context.scene
    def mat(name, base, rough=.35, metal=.6, emit=None, es=0.0, mask=False):
        m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']
        b.inputs['Base Color'].default_value = (*base, 1); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
        if emit:
            b.inputs['Emission Color'].default_value = (*emit, 1); b.inputs['Emission Strength'].default_value = es
            if mask:   # grietas: la intensidad de la emisión sale del atributo 'Mask'
                at = nt.nodes.new('ShaderNodeAttribute'); at.attribute_name = 'Mask'; mu = nt.nodes.new('ShaderNodeMath'); mu.operation = 'MULTIPLY'; mu.inputs[1].default_value = es
                nt.links.new(at.outputs['Fac'], mu.inputs[0]); nt.links.new(mu.outputs[0], b.inputs['Emission Strength'])
        return m
    BLACK = mat('negro', (.025, .022, .03), .32, .75, (1, .05, .03), 6, mask=True)
    TRIM = mat('borde', (.06, .05, .06), .25, .9)
    RED = mat('rojo', (.5, .01, .01), .3, .2, (1, .03, .02), 1.6)
    GLASS = mat('cristal', (.25, .01, .03), .06, .0, (.7, .03, .05), .6)
    GREEN = mat('alien', (.45, .75, .2), .5, .0)
    objs = []
    def add(o, m): o.data.materials.append(m); objs.append(o); return o
    # platillo (malla densa: las grietas se pintan por vértice)
    bpy.ops.mesh.primitive_uv_sphere_add(segments=128, ring_count=48, radius=.5); s = add(bpy.context.object, BLACK); s.scale = (1, 1, .3)
    bpy.ops.object.transform_apply(scale=True)
    bm = bmesh.new(); bm.from_mesh(s.data)
    for v in bm.verts:   # parte de arriba más plana, de abajo más honda (forma de platillo)
        if v.co.z > 0: v.co.z *= .75
        r = math.hypot(v.co.x, v.co.y)
    bm.to_mesh(s.data); bm.free()
    seeds = [Vector((random.uniform(-.55, .55), random.uniform(-.55, .55), random.uniform(-.2, .2))) for _ in range(46)]
    mk = s.data.color_attributes.new('Mask', 'FLOAT_COLOR', 'POINT')
    for v in s.data.vertices:   # grietas tipo Voronoi (bordes entre celdas) como las de E.I.V.
        p = v.co; ds = sorted((p - q).length for q in seeds); e = ds[1] - ds[0]
        r = math.hypot(p.x, p.y); top = p.z > .06 and r < .24
        m_ = 0 if top else math.exp(-(e / .012) ** 2)
        mk.data[v.index].color = (m_, m_, m_, 1)
    # aro del borde y luces rectangulares
    bpy.ops.mesh.primitive_torus_add(major_radius=.5, minor_radius=.035, major_segments=96, minor_segments=12); add(bpy.context.object, TRIM)
    for i in range(10):
        a = 2 * math.pi * i / 10 + .3
        bpy.ops.mesh.primitive_cube_add(size=1, location=(.455 * math.cos(a), .455 * math.sin(a), -.035), rotation=(0, 0, a)); o = add(bpy.context.object, RED); o.scale = (.03, .07, .022)
    # cabina con cristal, piloto alien dentro
    bpy.ops.mesh.primitive_cylinder_add(vertices=64, radius=.22, depth=.06, location=(0, 0, .12)); add(bpy.context.object, TRIM)
    bpy.ops.mesh.primitive_uv_sphere_add(segments=24, ring_count=16, radius=.09, location=(0, -.02, .2)); o = add(bpy.context.object, GREEN); o.scale = (1, .9, 1.1)
    for sx in (-1, 1):   # ojos negros grandes
        bpy.ops.mesh.primitive_uv_sphere_add(segments=16, ring_count=10, radius=.03, location=(sx * .036, -.1, .2), rotation=(0, sx * .5, 0)); o = add(bpy.context.object, BLACK); o.scale = (1, .5, 1.5)
    bpy.ops.mesh.primitive_torus_add(major_radius=.215, minor_radius=.03, major_segments=64, minor_segments=10, location=(0, 0, .15)); add(bpy.context.object, TRIM)
    # casco espartano negro con cresta roja (mini E.I.V.)
    bpy.ops.mesh.primitive_uv_sphere_add(segments=32, ring_count=16, radius=.1, location=(0, .01, .245)); o = add(bpy.context.object, TRIM); o.scale = (1, 1, .8)
    bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.co.z < -.02 or (v.co.y < -.04 and v.co.z < .05)], context='VERTS'); bm.to_mesh(o.data); bm.free()
    for k in range(5):
        bpy.ops.mesh.primitive_cube_add(size=1, location=(0, .07 - k * .03, .34 + .02 * math.sin(k / 4 * math.pi)), rotation=(-.4 + k * .2, 0, 0)); o = add(bpy.context.object, RED); o.scale = (.022, .036, .075)
    # antena con bombilla
    bpy.ops.mesh.primitive_cylinder_add(vertices=12, radius=.008, depth=.1, location=(.12, .1, .23), rotation=(-.35, .3, 0)); add(bpy.context.object, TRIM)
    bpy.ops.mesh.primitive_uv_sphere_add(segments=16, ring_count=10, radius=.022, location=(.135, .118, .28)); add(bpy.context.object, RED)
    # panza: emisor rojo
    bpy.ops.mesh.primitive_cylinder_add(vertices=64, radius=.2, depth=.06, location=(0, 0, -.15)); add(bpy.context.object, TRIM)
    bpy.ops.mesh.primitive_torus_add(major_radius=.15, minor_radius=.025, major_segments=64, minor_segments=10, location=(0, 0, -.18)); add(bpy.context.object, RED)
    bpy.ops.mesh.primitive_uv_sphere_add(segments=32, ring_count=12, radius=.11, location=(0, 0, -.18)); o = add(bpy.context.object, RED); o.scale = (1, 1, .35)
    # cañón delante (-Y de Blender = +Z de glTF)
    bpy.ops.mesh.primitive_cylinder_add(vertices=32, radius=.05, depth=.2, location=(0, -.46, -.05), rotation=(math.pi / 2, 0, 0)); add(bpy.context.object, TRIM)
    for k in range(3):
        bpy.ops.mesh.primitive_torus_add(major_radius=.055, minor_radius=.012, major_segments=32, minor_segments=8, location=(0, -.4 - k * .05, -.05), rotation=(math.pi / 2, 0, 0)); add(bpy.context.object, RED if k == 1 else TRIM)
    bpy.ops.mesh.primitive_uv_sphere_add(segments=24, ring_count=12, radius=.045, location=(0, -.57, -.05)); add(bpy.context.object, RED)
    # luces y fondo para hornear
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs['Color'].default_value = (.32, .3, .4, 1); w.node_tree.nodes['Background'].inputs['Strength'].default_value = .9
    for loc, e, c in (((2, -3, 4), 5, (1, .95, .9)), ((-3, 2, 1.5), 3, (.6, .7, 1)), ((0, 3, -2), 2.5, (1, .3, .25))):
        bpy.ops.object.light_add(type='SUN', location=loc); L = bpy.context.object; L.data.energy = e; L.data.color = c; L.rotation_euler = (Vector((0, 0, 0)) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    sc.render.engine = 'CYCLES'; sc.cycles.samples = 96; sc.cycles.device = 'CPU'
    for o in objs:
        o.select_set(True); bpy.context.view_layer.objects.active = o
        if o.type == 'MESH':
            for p in o.data.polygons: p.use_smooth = True
            ca = o.data.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT'); o.data.color_attributes.active_color = ca
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs: o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    bpy.ops.object.bake(type='COMBINED', target='VERTEX_COLORS')
    for o in objs:
        if 'Mask' in o.data.color_attributes: o.data.color_attributes.remove(o.data.color_attributes['Mask'])
    for ob in list(sc.objects):
        if ob.type == 'LIGHT': bpy.data.objects.remove(ob)
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs: o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]; bpy.ops.object.join(); o = bpy.context.object
    m = bpy.data.materials.new('ovni'); m.use_nodes = True; nt = m.node_tree; vc = nt.nodes.new('ShaderNodeVertexColor'); vc.layer_name = 'Col'
    nt.links.new(vc.outputs['Color'], nt.nodes['Principled BSDF'].inputs['Base Color']); o.data.materials.clear(); o.data.materials.append(m)
    o.data.color_attributes.active_color = o.data.color_attributes['Col']
    bpy.ops.export_scene.gltf(filepath=f'{OUT}/eiv_ovni.glb', export_format='GLB', export_vertex_color='ACTIVE', export_all_vertex_colors=True, export_materials='EXPORT', use_selection=False)
    print('OK eiv_ovni', len(o.data.vertices))

reset()
for f in (alerta, mira, haz, hexa, carga): f()
ovni()
