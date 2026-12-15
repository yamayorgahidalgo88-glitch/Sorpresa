# Portal de abducción de Aly (súper), hecho de cero en Blender, paso a paso y por capas.
# Uso: blender -b -P aly_portal.py -- salida.glb
# El portal está en el plano XY (mira hacia +Z); el haz de luz sube por +Z. Se exporta sin pasar a Y arriba:
# el juego lo tumba en el suelo (rotación -90° en X) y anima cada capa por su nombre.
# Capas:
#   1. ring    aro mecánico de 12 segmentos (metal lila de la armadura de Aly) con bisel y luces lima   normal (luz horneada)
#   2. bolts   remaches/pistones en cada junta del aro                                                normal (luz horneada)
#   3. runes   anillo de glifos alienígenas que brillan                                                aditivo
#   4. vortex  embudo en espiral que se hunde: lima -> verde -> negro                                  aditivo (alfa en vértices)
#   5. core    fondo oscuro del embudo (el "agujero")                                                  normal
#   6. beam    haz de abducción: cilindro de luz con franjas que se desvanece hacia arriba            aditivo
#   7. halo    resplandor lima en el suelo                                                             aditivo
#   8. shards  cristales verdes flotando alrededor                                                     normal (luz horneada)
#   9. motes   chispas pequeñas que suben dentro del haz                                               aditivo
import bpy, bmesh, math, random, sys, json, struct
from mathutils import Vector

OUT = sys.argv[-1]
random.seed(11)
bpy.ops.wm.read_factory_settings(use_empty=True)

def lin(c): return c / 12.92 if c <= .04045 else ((c + .055) / 1.055) ** 2.4
def hexc(h, a=1.0):   # colores de vértice glTF en espacio lineal
    h = h.lstrip('#'); return [lin(int(h[i:i + 2], 16) / 255) for i in (0, 2, 4)] + [a]
def mix(a, b, t): return [a[i] + (b[i] - a[i]) * t for i in range(4)]
def lit(c, n, amb=.55, k=.6):   # luz horneada (el juego pinta sin luces)
    L = Vector((-.35, .45, .82)).normalized(); d = max(0.0, n.normalized().dot(L))
    s = amb + k * d; return [min(1, c[0] * s), min(1, c[1] * s), min(1, c[2] * s), c[3]]
def make(name, verts, faces, cols):
    me = bpy.data.meshes.new(name); me.from_pydata(verts, [], faces); me.update()
    at = me.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT')
    for i, c in enumerate(cols): at.data[i].color = c
    me.color_attributes.active_color = at
    ob = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(ob); return ob
def bake_faces(ob, colfn, amb=.6, k=.55):
    # separa aristas (caras planas) y pinta cada cara con su color + luz horneada
    me = ob.data; bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.split_edges(bm, edges=bm.edges[:]); bm.to_mesh(me); bm.free(); me.update()
    at = me.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT')
    for p in me.polygons:
        cen = p.center
        for vi in p.vertices: at.data[vi].color = lit(colfn(cen, p.normal), p.normal, amb, k)
    me.color_attributes.active_color = at

LIME, LIME_HI, GREEN, DEEP, BLACK = hexc('#c6ff2e'), hexc('#f2ffc0'), hexc('#4fd11a'), hexc('#0d3a08'), hexc('#020602')
ARMOR, ARMOR_D, DARK = hexc('#d7cfe6'), hexc('#8f86a3'), hexc('#241f2e')

# ---------- paso 1: aro mecánico (12 segmentos con hueco entre ellos) ----------
NSEG, R_IN, R_OUT, GAP = 12, .86, 1.06, .035
bm = bmesh.new()
for k in range(NSEG):
    a0 = 2 * math.pi * k / NSEG + GAP; a1 = 2 * math.pi * (k + 1) / NSEG - GAP; st = 10
    inner, outer = [], []
    for s in range(st + 1):
        a = a0 + (a1 - a0) * s / st
        inner.append(bm.verts.new((R_IN * math.cos(a), R_IN * math.sin(a), 0)))
        bump = .03 * math.sin(math.pi * s / st)   # el borde exterior se abomba un poco en cada segmento
        outer.append(bm.verts.new(((R_OUT + bump) * math.cos(a), (R_OUT + bump) * math.sin(a), 0)))
    for s in range(st): bm.faces.new((inner[s], inner[s + 1], outer[s + 1], outer[s]))
me = bpy.data.meshes.new('ring'); bm.to_mesh(me); bm.free()
ring = bpy.data.objects.new('ring', me); bpy.context.collection.objects.link(ring)
bpy.context.view_layer.objects.active = ring; ring.select_set(True)
m = ring.modifiers.new('grosor', 'SOLIDIFY'); m.thickness = .12; m.offset = 1
m = ring.modifiers.new('bisel', 'BEVEL'); m.width = .022; m.segments = 2; m.limit_method = 'ANGLE'
bpy.ops.object.convert(target='MESH'); ring.select_set(False)
def ring_col(c, n):
    r = Vector((c.x, c.y)).length; a = math.atan2(c.y, c.x) % (2 * math.pi / NSEG) / (2 * math.pi / NSEG)
    if n.z > .7 and .925 < r < .995 and .2 < a < .8: return LIME_HI if abs(a - .5) < .12 else LIME   # franja de luz en la cara de arriba
    if n.z > .7: return ARMOR
    if Vector((n.x, n.y)).dot(Vector((c.x, c.y))) < 0: return DARK          # cara de dentro: oscura
    return ARMOR_D
bake_faces(ring, ring_col)

# ---------- paso 2: remaches / pistones en las juntas ----------
bm = bmesh.new()
for k in range(NSEG):
    a = 2 * math.pi * k / NSEG; c = Vector((.96 * math.cos(a), .96 * math.sin(a), .1))
    res = bmesh.ops.create_cone(bm, cap_ends=True, segments=8, radius1=.055, radius2=.04, depth=.09)
    bmesh.ops.translate(bm, verts=res['verts'], vec=c)
    res = bmesh.ops.create_cone(bm, cap_ends=True, segments=8, radius1=.025, radius2=.025, depth=.03)
    bmesh.ops.translate(bm, verts=res['verts'], vec=c + Vector((0, 0, .055)))
me = bpy.data.meshes.new('bolts'); bm.to_mesh(me); bm.free()
bolts = bpy.data.objects.new('bolts', me); bpy.context.collection.objects.link(bolts)
bake_faces(bolts, lambda c, n: LIME if c.z > .13 else DARK, .7, .5)

# ---------- paso 3: runas alienígenas (glifos de barras y puntos) ----------
V, F, C = [], [], []
def quad(cx, cy, w, h, ang, z, col):
    ca, sa = math.cos(ang), math.sin(ang); b = len(V)
    for dx, dy in ((-w, -h), (w, -h), (w, h), (-w, h)):
        V.append((cx + dx * ca - dy * sa, cy + dx * sa + dy * ca, z)); C.append(col)
    F.append((b, b + 1, b + 2, b + 3))
NR = 24
for k in range(NR):
    a = 2 * math.pi * k / NR; r = .76; t = a + math.pi / 2
    cx, cy = r * math.cos(a), r * math.sin(a)
    kind = k % 4
    if kind == 0: quad(cx, cy, .045, .012, t, .02, LIME); quad(cx + .03 * math.cos(a), cy + .03 * math.sin(a), .012, .03, t, .02, LIME)
    elif kind == 1:
        for j in (-1, 0, 1): quad(cx + j * .03 * math.cos(t), cy + j * .03 * math.sin(t), .009, .009 + .012 * (j == 0), t, .02, LIME_HI)
    elif kind == 2: quad(cx, cy, .04, .01, t + .5, .02, LIME); quad(cx, cy, .04, .01, t - .5, .02, LIME)
    else: quad(cx, cy, .012, .04, t, .02, GREEN); quad(cx - .025 * math.cos(a), cy - .025 * math.sin(a), .03, .009, t, .02, LIME)
# círculo fino que une las runas
SEG = 128
for rr in (.70, .82):
    b = len(V)
    for i in range(SEG):
        a = 2 * math.pi * i / SEG
        for dr in (-.006, .006): V.append(((rr + dr) * math.cos(a), (rr + dr) * math.sin(a), .02)); C.append(mix(LIME, GREEN, .3))
    for i in range(SEG):
        j = (i + 1) % SEG; F.append((b + 2 * i, b + 2 * j, b + 2 * j + 1, b + 2 * i + 1))
make('runes', V, F, C)

# ---------- paso 4: embudo en espiral que se hunde ----------
SEG, RING, R0, R1 = 160, 28, .1, .86
V, F, C = [], [], []
for j in range(RING + 1):
    u = j / RING; r = R0 + (R1 - R0) * u ** 1.2
    for i in range(SEG):
        th = 2 * math.pi * i / SEG
        V.append((r * math.cos(th), r * math.sin(th), -.32 * (1 - u) ** 2))
        band = (.5 + .5 * math.cos(6 * th - 9 * math.log(r))) ** 2
        c = mix(mix(BLACK, DEEP, min(1, u * 2.5)), mix(GREEN, LIME_HI, u), band * min(1, u * 1.6))
        a = min(1, u * 3) * (1 if u < .8 else max(0, 1 - (u - .8) / .2))
        C.append(c[:3] + [a])
for j in range(RING):
    for i in range(SEG):
        a, b = j * SEG + i, j * SEG + (i + 1) % SEG; F.append((a, b, b + SEG, a + SEG))
make('vortex', V, F, C)

# ---------- paso 5: fondo oscuro del embudo ----------
bpy.ops.mesh.primitive_circle_add(vertices=48, radius=.9, fill_type='TRIFAN', location=(0, 0, -.34))
core = bpy.context.active_object; core.name = 'core'; core.data.name = 'core'
at = core.data.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT')
for v in core.data.vertices: at.data[v.index].color = mix(BLACK, DEEP, min(1, v.co.xy.length / .9) ** 2)
core.data.color_attributes.active_color = at; core.select_set(False)

# ---------- paso 6: haz de abducción (cilindro con franjas que se desvanece) ----------
SEG, ST, H = 64, 14, 1.8
V, F, C = [], [], []
for j in range(ST + 1):
    u = j / ST; r = .78 - .12 * u
    for i in range(SEG):
        th = 2 * math.pi * i / SEG; V.append((r * math.cos(th), r * math.sin(th), u * H))
        stripe = .55 + .45 * (math.cos(8 * th + u * 5) ** 8)
        C.append(mix(LIME, LIME_HI, stripe * (1 - u))[:3] + [(1 - u) ** 1.6 * .55 * stripe])
for j in range(ST):
    for i in range(SEG):
        a, b = j * SEG + i, j * SEG + (i + 1) % SEG; F.append((a, b, b + SEG, a + SEG))
make('beam', V, F, C)

# ---------- paso 7: resplandor en el suelo ----------
SEG, RING = 96, 14
V, F, C = [(0, 0, -.01)], [], [hexc('#c6ff2e', .0)]
for j in range(1, RING + 1):
    u = j / RING; r = .9 + .7 * u
    for i in range(SEG):
        th = 2 * math.pi * i / SEG; V.append((r * math.cos(th), r * math.sin(th), -.01)); C.append(mix(LIME, GREEN, u)[:3] + [.5 * (1 - u) ** 2])
for i in range(SEG): F.append((0, 1 + i, 1 + (i + 1) % SEG))
for j in range(RING - 1):
    for i in range(SEG):
        a, b = 1 + j * SEG + i, 1 + j * SEG + (i + 1) % SEG; F.append((a, b, b + SEG, a + SEG))
make('halo', V, F, C)

# ---------- paso 8: cristales flotando ----------
V, F, C = [], [], []
for k in range(14):
    th = 2 * math.pi * k / 14 + random.uniform(-.15, .15); r = random.uniform(1.12, 1.35)
    cen = Vector((r * math.cos(th), r * math.sin(th), random.uniform(.15, .7)))
    L = random.uniform(.07, .13); W = L * random.uniform(.35, .5); n = random.choice((4, 5, 6))
    ax = Vector((random.uniform(-.3, .3), random.uniform(-.3, .3), 1)).normalized()
    t1 = ax.orthogonal().normalized(); t2 = ax.cross(t1)
    rg = [cen + (t1 * math.cos(2 * math.pi * i / n) + t2 * math.sin(2 * math.pi * i / n)) * W for i in range(n)]
    tips = (cen + ax * L, cen - ax * L * .7); col = mix(GREEN, LIME, random.random())
    for tp in tips:
        for i in range(n):
            a, b = rg[i], rg[(i + 1) % n]; tri = (tp, a, b) if tp == tips[0] else (tp, b, a)
            nn = (tri[1] - tri[0]).cross(tri[2] - tri[0])
            if nn.dot(tri[0] - cen) < 0: tri = (tri[0], tri[2], tri[1]); nn = -nn
            b0 = len(V); V += [tuple(x) for x in tri]; F.append((b0, b0 + 1, b0 + 2)); C += [lit(col, nn, .65, .7)] * 3
make('shards', V, F, C)

# ---------- paso 9: chispas que suben dentro del haz ----------
V, F, C = [], [], []
for k in range(60):
    th = random.uniform(0, 2 * math.pi); r = random.uniform(.1, .7); z = random.uniform(0, 1.6); s = random.uniform(.012, .028)
    cx, cy = r * math.cos(th), r * math.sin(th); b = len(V)
    for dx, dz in ((0, s * 2), (s, 0), (0, -s * 2), (-s, 0)):   # rombo vertical (se ve de lado)
        V.append((cx + dx * math.cos(th + math.pi / 2), cy + dx * math.sin(th + math.pi / 2), z + dz)); C.append(LIME_HI[:3] + [max(.15, 1 - z / 1.6)])
    F.append((b, b + 1, b + 2, b + 3))
make('motes', V, F, C)

# ---------- exportar (solo el color 'Col') ----------
for ob in bpy.data.objects:
    for a in [a.name for a in ob.data.color_attributes if a.name != 'Col']: ob.data.color_attributes.remove(ob.data.color_attributes[a])
    ob.select_set(True)
kw = dict(filepath=OUT, export_format='GLB', use_selection=True, export_yup=False, export_apply=True, export_normals=False, export_materials='NONE')
try: bpy.ops.export_scene.gltf(**kw, export_vertex_color='ACTIVE')
except TypeError: bpy.ops.export_scene.gltf(**kw)
d = open(OUT, 'rb').read(); n = struct.unpack('<I', d[12:16])[0]; js = json.loads(d[20:20 + n]); rest = d[20 + n:]
for m_ in js['meshes']:
    for p in m_['primitives']:
        at = p['attributes']
        if 'COLOR_1' in at: at['COLOR_0'] = at.pop('COLOR_1')
j = json.dumps(js, separators=(',', ':')).encode(); j += b' ' * ((4 - len(j) % 4) % 4)
open(OUT, 'wb').write(struct.pack('<III', 0x46546C67, 2, 12 + 8 + len(j) + len(rest)) + struct.pack('<II', len(j), 0x4E4F534A) + j + rest)
print('ok', [m_['name'] for m_ in js['meshes']], len(d))
