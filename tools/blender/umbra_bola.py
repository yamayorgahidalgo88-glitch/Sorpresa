# Bola de energía de sombra de Umbra (francotirador y sombras francotiradoras), hecha de cero en Blender.
# Uso: python3 umbra_bola.py salida.glb
# Capas (cada una es un objeto con nombre, el juego les da material y giro propios):
#   core   esfera negra (agujero)            normal
#   funnel embudo en espiral cian→azul       aditivo (alfa en los vértices)
#   arms   espirales finas brillantes        aditivo
#   blades cuchillas curvas añil con grosor  normal (luz horneada en los vértices)
#   halo   resplandor violeta                aditivo (alfa en los vértices)
#   shards cristales flotando                normal (luz horneada)
# El disco mira hacia +Z (se exporta sin convertir a Y arriba): el juego lo pone siempre de cara a la cámara.
import bpy, bmesh, math, random, sys, json, struct
from mathutils import Vector, Color

OUT = sys.argv[-1]
random.seed(7)
bpy.ops.wm.read_factory_settings(use_empty=True)

def lin(c): return c / 12.92 if c <= .04045 else ((c + .055) / 1.055) ** 2.4
def hexc(h, a=1.0):   # los colores de vértice del glTF van en espacio lineal
    h = h.lstrip('#'); return [lin(int(h[i:i + 2], 16) / 255) for i in (0, 2, 4)] + [a]

def mix(a, b, t):
    return [a[i] + (b[i] - a[i]) * t for i in range(4)]

def lit(c, n, amb=.55, k=.65):   # luz horneada: el juego usa materiales sin luz
    L = Vector((-.35, .55, .76)).normalized(); d = max(0.0, n.normalized().dot(L))
    s = amb + k * d; return [min(1, c[0] * s), min(1, c[1] * s), min(1, c[2] * s), c[3]]

def make(name, verts, faces, cols):
    me = bpy.data.meshes.new(name); me.from_pydata(verts, [], faces); me.update()
    at = me.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT')
    for i, c in enumerate(cols): at.data[i].color = c
    me.color_attributes.active_color = at
    ob = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(ob); return ob

def spiral_tone(r, th, arms, twist):   # bandas en espiral (como el remolino de la imagen)
    return .5 + .5 * math.cos(arms * th + twist * math.log(r))

CYAN, SKY, BLUE, INDIGO, VIOLET, NAVY = hexc('#9ff6ff'), hexc('#3fc8ff'), hexc('#2f5bff'), hexc('#3a22d8'), hexc('#6a3cff'), hexc('#160a5a')

# --- núcleo: esfera negra con un leve borde violeta ---
bpy.ops.mesh.primitive_uv_sphere_add(segments=40, ring_count=20, radius=.33)
core = bpy.context.active_object; core.name = 'core'
me = core.data; at = me.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT')
for v in me.vertices:
    rim = max(0.0, 1 - abs(v.co.z) / .33) ** 6
    at.data[v.index].color = mix(hexc('#010005'), hexc('#1c0d5c'), rim * .8)
me.color_attributes.active_color = at
for p in me.polygons: p.use_smooth = True

# --- embudo: anillo que se hunde hacia el núcleo, con bandas en espiral ---
SEG, RING, R0, R1 = 192, 30, .31, .86
V, F, C = [], [], []
for j in range(RING + 1):
    u = j / RING; r = R0 + (R1 - R0) * u ** 1.15
    for i in range(SEG):
        th = 2 * math.pi * i / SEG
        z = -.2 * (1 - u) ** 2
        V.append((r * math.cos(th), r * math.sin(th), z))
        band = spiral_tone(r, th, 5, 7.5) ** 1.6
        hi = mix(CYAN, SKY, min(1, u * 1.8)); lo = mix(BLUE, NAVY, u)
        c = mix(lo, hi, band * (1 - u * .6))
        a = 1 if u < .7 else max(0, 1 - (u - .7) / .3)
        C.append(c[:3] + [a])
for j in range(RING):
    for i in range(SEG):
        a, b = j * SEG + i, j * SEG + (i + 1) % SEG
        F.append((a, b, b + SEG, a + SEG))
make('funnel', V, F, C)

# --- espirales finas brillantes ---
V, F, C = [], [], []
ARMS, STEPS = 7, 40
for k in range(ARMS):
    off = 2 * math.pi * k / ARMS + random.uniform(-.15, .15)
    base = len(V)
    for s in range(STEPS + 1):
        u = s / STEPS; r = .34 + .5 * u ** 1.1; th = off + 2.3 * u
        w = .045 * math.sin(math.pi * min(1, u * 1.25)) + .004
        n = Vector((math.cos(th), math.sin(th), 0)); tn = Vector((-math.sin(th), math.cos(th), 0))
        p = n * r; z = -.16 * (1 - u) ** 2 + .015
        for sg in (-1, 1):
            q = p + tn * w * sg; V.append((q.x, q.y, z))
            C.append(mix(hexc('#e8fdff'), CYAN, u)[:3] + [(1 - u) ** .7])
        if s: F.append((base + 2 * s - 2, base + 2 * s - 1, base + 2 * s + 1, base + 2 * s))
make('arms', V, F, C)

# --- cuchillas curvas: media luna afilada con grosor (solidify) y un pincho secundario ---
def blade_outline(r_in, r_out, th0, sweep, wid, steps=22):
    pts_a, pts_b = [], []
    for s in range(steps + 1):
        u = s / steps; r = r_in + (r_out - r_in) * u; th = th0 + sweep * u ** 1.3
        w = wid * math.sin(math.pi * u ** .7) * (1 - u) ** .35
        n = Vector((math.cos(th), math.sin(th), 0)); tn = Vector((-math.sin(th), math.cos(th), 0))
        pts_a.append((n * r + tn * w * .25, u)); pts_b.append((n * r - tn * w, u))
    return pts_a, pts_b

bm = bmesh.new(); colv = {}
NB = 11
for k in range(NB):
    th0 = 2 * math.pi * k / NB + random.uniform(-.12, .12)
    for (ri, ro, sw, wd, dth) in ((.5, 1.0 + random.uniform(-.06, .06), 1.0, .27, 0), (.66, .86, .6, .1, .3)):
        A, B = blade_outline(ri, ro, th0 + dth, sw, wd)
        ring = [p for p, _ in A] + [p for p, _ in reversed(B[1:-1])]
        us = [u for _, u in A] + [u for _, u in reversed(B[1:-1])]
        side = [0] * len(A) + [1] * (len(B) - 2)   # 0 = borde de ataque (claro), 1 = borde exterior (oscuro)
        vs = []
        for p, u, sd in zip(ring, us, side):
            z = -.07 * (1 - u) + .02
            v = bm.verts.new((p.x, p.y, z)); vs.append(v); colv[v] = (u, sd)
        f = bm.faces.new(vs)
bm.verts.ensure_lookup_table()
me = bpy.data.meshes.new('blades'); bm.to_mesh(me); bm.free()
blades = bpy.data.objects.new('blades', me); bpy.context.collection.objects.link(blades)
bpy.context.view_layer.objects.active = blades; blades.select_set(True)
# triangula, da grosor y bisela un poco (Blender)
mod = blades.modifiers.new('tri', 'TRIANGULATE')
mod = blades.modifiers.new('grosor', 'SOLIDIFY'); mod.thickness = .045; mod.offset = 0
mod = blades.modifiers.new('bisel', 'BEVEL'); mod.width = .008; mod.segments = 1; mod.limit_method = 'ANGLE'
bpy.ops.object.convert(target='MESH')
me = blades.data
# colores por vértice (planos por cara para que se note el facetado)
bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.split_edges(bm, edges=bm.edges[:]); bm.to_mesh(me); bm.free()
me.update()
at = me.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT')
for p in me.polygons:
    for vi in p.vertices:
        co = me.vertices[vi].co; r = co.xy.length; u = max(0, min(1, (r - .46) / .54))
        c = mix(hexc('#5b3df5'), INDIGO, min(1, u * 1.6)); c = mix(c, NAVY, max(0, u - .45) / .55)
        at.data[vi].color = lit(c, p.normal, .75, .45)
me.color_attributes.active_color = at
blades.select_set(False)

# --- halo: disco violeta que se desvanece ---
SEG, RING = 96, 16
V, F, C = [(0, 0, -.05)], [], [hexc('#4a2cff', 0)]
for j in range(1, RING + 1):
    u = j / RING; r = .3 + .95 * u
    for i in range(SEG):
        th = 2 * math.pi * i / SEG; V.append((r * math.cos(th), r * math.sin(th), -.06))
        a = .55 * (1 - u) ** 1.8 if u > .02 else .5
        C.append(mix(hexc('#7a5cff'), hexc('#3a1fe0'), u)[:3] + [a * .8])
for i in range(SEG): F.append((0, 1 + i, 1 + (i + 1) % SEG))
for j in range(RING - 1):
    for i in range(SEG):
        a, b = 1 + j * SEG + i, 1 + j * SEG + (i + 1) % SEG
        F.append((a, b, b + SEG, a + SEG))
make('halo', V, F, C)

# --- cristales flotando: bipirámides alargadas, caras planas con luz horneada ---
V, F, C = [], [], []
for k in range(16):
    th = 2 * math.pi * k / 16 + random.uniform(-.18, .18); r = random.uniform(.98, 1.32)
    cen = Vector((r * math.cos(th), r * math.sin(th), random.uniform(-.12, .12)))
    L = random.uniform(.06, .12); W = L * random.uniform(.35, .5); n = random.choice((4, 5))
    ax = Vector((random.uniform(-1, 1), random.uniform(-1, 1), random.uniform(-.4, .4))).normalized()
    t1 = ax.orthogonal().normalized(); t2 = ax.cross(t1)
    ring = [cen + (t1 * math.cos(2 * math.pi * i / n) + t2 * math.sin(2 * math.pi * i / n)) * W for i in range(n)]
    tips = (cen + ax * L, cen - ax * L * .6)
    col = mix(hexc('#2a14b8'), hexc('#4a2cf0'), random.random())
    for tp in tips:
        for i in range(n):
            a, b = ring[i], ring[(i + 1) % n]
            tri = (tp, a, b) if tp == tips[0] else (tp, b, a)
            nn = (tri[1] - tri[0]).cross(tri[2] - tri[0])
            if nn.dot(tri[0] - cen) < 0: tri = (tri[0], tri[2], tri[1]); nn = -nn
            b0 = len(V); V += [tuple(x) for x in tri]; F.append((b0, b0 + 1, b0 + 2))
            C += [lit(col, nn, .55, .8)] * 3
make('shards', V, F, C)

# exporta solo los colores 'Col'
for ob in bpy.data.objects:
    for a in [a.name for a in ob.data.color_attributes if a.name != 'Col']: ob.data.color_attributes.remove(ob.data.color_attributes[a])
    ob.select_set(True)
kw = dict(filepath=OUT, export_format='GLB', use_selection=True, export_yup=False, export_apply=True, export_normals=False, export_materials='NONE')
try: bpy.ops.export_scene.gltf(**kw, export_vertex_color='ACTIVE')
except TypeError: bpy.ops.export_scene.gltf(**kw)

# Blender 5 añade un COLOR_0 blanco y pone los colores reales en COLOR_1: se deja solo el real como COLOR_0
d = open(OUT, 'rb').read(); n = struct.unpack('<I', d[12:16])[0]; js = json.loads(d[20:20 + n]); rest = d[20 + n:]
for m in js['meshes']:
    for p in m['primitives']:
        at = p['attributes']
        if 'COLOR_1' in at: at['COLOR_0'] = at.pop('COLOR_1')
j = json.dumps(js, separators=(',', ':')).encode(); j += b' ' * ((4 - len(j) % 4) % 4)
open(OUT, 'wb').write(struct.pack('<III', 0x46546C67, 2, 12 + 8 + len(j) + len(rest)) + struct.pack('<II', len(j), 0x4E4F534A) + j + rest)
print('ok', [(m['name'], list(m['primitives'][0]['attributes'])) for m in js['meshes']], len(d))
