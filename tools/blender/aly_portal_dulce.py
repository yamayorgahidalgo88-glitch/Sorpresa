# Portal de chuches de la skin «Aly Monstruo de chuches»: mismas capas (y nombres) que aly_portal.py, en versión dulce:
# rosquilla glaseada con bastón de caramelo, gominolas, virutas, remolino de piruleta, fondo de chocolate y golosinas flotando.
# Uso: blender -b -P aly_portal_dulce.py -- salida.glb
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

LIME, LIME_HI, GREEN, DEEP, BLACK = hexc('#ff6fc0'), hexc('#fff0f8'), hexc('#ff2f8e'), hexc('#5a1a30'), hexc('#2a0d0a')   # rosa, nata, fresa, chocolate
CREAM, RED, CHOCO, WAFER = hexc('#fff1e2'), hexc('#f0203c'), hexc('#4a1a10'), hexc('#e0954a')
CANDY = [hexc(c) for c in ('#ff3f6e', '#ffc21a', '#35b8ff', '#5fd83a', '#a24cff', '#ff8a2a')]

# ---------- paso 1: rosquilla: abajo barquillo, encima glaseado rosa con goterones, y un bastón de caramelo a rayas por fuera ----------
def torus(name, R, r, seg, rs, colfn, z0=0, sq=1.0, warp=None):
    V, F, C = [], [], []
    for i in range(seg):
        a = 2 * math.pi * i / seg
        for k in range(rs):
            b = 2 * math.pi * k / rs; rr = r * (warp(a, b) if warp else 1); n = Vector((math.cos(b) * math.cos(a), math.cos(b) * math.sin(a), math.sin(b)))
            V.append(((R + rr * math.cos(b)) * math.cos(a), (R + rr * math.cos(b)) * math.sin(a), z0 + rr * math.sin(b) * sq)); C.append(lit(colfn(a, b), n, .62, .5))
    for i in range(seg):
        for k in range(rs): F.append((i * rs + k, ((i + 1) % seg) * rs + k, ((i + 1) % seg) * rs + (k + 1) % rs, i * rs + (k + 1) % rs))
    return V, F, C
def join(parts):
    V, F, C = [], [], []
    for v, f, c in parts:
        b = len(V); V += v; C += c; F += [tuple(i + b for i in q) for q in f]
    return V, F, C
drip = lambda a: .1 + .32 * math.sin(7 * a) + .22 * math.sin(11 * a + 1)   # hasta dónde baja el glaseado
def donut(a, b):
    t = b if b <= math.pi else b - 2 * math.pi            # -pi..pi, pi/2 = arriba
    top = math.sin(b) > -.05 - .35 * drip(a)
    return mix(hexc('#ff7ec6'), hexc('#ffc4e4'), max(0, math.sin(b)) ** 6) if top else WAFER
def cane(a, b): return CREAM if math.sin(16 * a + b) > .05 else RED
parts = [torus('d', .95, .13, 160, 20, donut, .04, .85), torus('c', 1.13, .045, 220, 10, cane, .0)]
# virutas de colores sobre el glaseado
for k in range(70):
    a = random.uniform(0, 2 * math.pi); b = random.uniform(.5, 2.6); r = .134; o = random.uniform(0, math.pi)
    n = Vector((math.cos(b) * math.cos(a), math.cos(b) * math.sin(a), math.sin(b))); p = Vector(((.95 + r * math.cos(b)) * math.cos(a), (.95 + r * math.cos(b)) * math.sin(a), .04 + r * math.sin(b) * .85))
    t1 = Vector((-math.sin(a), math.cos(a), 0)); t2 = n.cross(t1); d = t1 * math.cos(o) + t2 * math.sin(o); e = n.cross(d); L, W, H = .034, .011, .012; col = random.choice(CANDY)
    v = [tuple(p + d * x * L + e * y * W + n * z * H) for x in (-1, 1) for y in (-1, 1) for z in (0, 1)]
    f = [(1, 3, 7, 5), (0, 1, 5, 4), (2, 6, 7, 3), (0, 2, 3, 1), (4, 5, 7, 6)]
    parts.append((v, f, [[min(1, x * q) for x in col[:3]] + [1] for q in (.7, 1.15) * 4]))
make('ring', *join(parts))

# ---------- paso 2: gominolas de azúcar alrededor ----------
parts = []
for k in range(12):
    a = 2 * math.pi * k / 12; cx, cy = 1.13 * math.cos(a), 1.13 * math.sin(a); col = CANDY[k % 6]; V, F, C = [], [], []; RS, SG = 7, 14
    for j in range(RS + 1):
        u = j / RS; rr = .085 * math.cos(u * math.pi / 2) ** .7 if j < RS else 0.001; z = .03 + .13 * math.sin(u * math.pi / 2)
        for i in range(SG):
            t = 2 * math.pi * i / SG; V.append((cx + rr * math.cos(t), cy + rr * math.sin(t), z)); n = Vector((math.cos(t) * (1 - u), math.sin(t) * (1 - u), u + .1))
            c = lit(col, n, .7, .5); C.append([min(1, x + (.22 if random.random() < .25 else 0)) for x in c[:3]] + [1])
    for j in range(RS):
        for i in range(SG): F.append((j * SG + i, j * SG + (i + 1) % SG, (j + 1) * SG + (i + 1) % SG, (j + 1) * SG + i))
    parts.append((V, F, C))
make('bolts', *join(parts))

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
        V.append((r * math.cos(th), r * math.sin(th), .012 + .02 * u))   # plano sobre el suelo (hundido no se vería)
        band = 1 / (1 + math.exp(-9 * math.cos(5 * th - 7 * math.log(r))))   # remolino de piruleta: franjas nítidas nata / fresa
        c = mix(DEEP, mix(GREEN, LIME_HI, band), min(1, u * 2.2))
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
        C.append(mix(LIME, LIME_HI, stripe * (1 - u))[:3] + [(1 - u) ** 1.6 * .3 * stripe])
for j in range(ST):
    for i in range(SEG):
        a, b = j * SEG + i, j * SEG + (i + 1) % SEG; F.append((a, b, b + SEG, a + SEG))
make('beam', V, F, C)

# ---------- paso 7: resplandor en el suelo ----------
SEG, RING = 96, 14
V, F, C = [(0, 0, -.01)], [], [hexc('#ff6fc0', .0)]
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
parts = []
def blob(cen, rx, ry, rz, colfn, sg=16, rs=10):
    V, F, C = [], [], []
    for j in range(rs + 1):
        p = math.pi * j / rs - math.pi / 2
        for i in range(sg):
            t = 2 * math.pi * i / sg; n = Vector((math.cos(p) * math.cos(t), math.cos(p) * math.sin(t), math.sin(p)))
            V.append((cen.x + rx * n.x, cen.y + ry * n.y, cen.z + rz * n.z)); C.append(lit(colfn(t, p), n, .68, .5))
    for j in range(rs):
        for i in range(sg): F.append((j * sg + i, j * sg + (i + 1) % sg, (j + 1) * sg + (i + 1) % sg, (j + 1) * sg + i))
    return V, F, C
def cone(cen, d, L, W, col):   # lazo del envoltorio
    t1 = d.orthogonal().normalized(); t2 = d.cross(t1); V = [tuple(cen)]; C = [col]; F = []
    for i in range(10):
        a = 2 * math.pi * i / 10; w = W * (1 if i % 2 else .7); V.append(tuple(cen + d * L + (t1 * math.cos(a) + t2 * math.sin(a)) * w)); C.append(mix(col, CREAM, .5 * (i % 2)))
    for i in range(10): F.append((0, 1 + i, 1 + (i + 1) % 10))
    return V, F, C
for k in range(10):
    th = 2 * math.pi * k / 10 + random.uniform(-.12, .12); r = random.uniform(1.28, 1.42); cen = Vector((r * math.cos(th), r * math.sin(th), random.uniform(.2, .6))); col = CANDY[k % 6]
    if k % 2:   # caramelo envuelto
        d = Vector((-math.sin(th), math.cos(th), .3)).normalized()
        parts.append(blob(cen, .1, .1, .1, lambda t, p, col=col: col if math.sin(4 * t + 5 * p) > 0 else CREAM)); parts.append(cone(cen + d * .08, d, .09, .07, col)); parts.append(cone(cen - d * .08, -d, .09, .07, col))
    else:       # lacasito
        parts.append(blob(cen, .1, .1, .055, lambda t, p, col=col: col))
V, F, C = join(parts)
make('shards', V, F, C)

# ---------- paso 9: chispas que suben dentro del haz ----------
V, F, C = [], [], []
for k in range(60):
    th = random.uniform(0, 2 * math.pi); r = random.uniform(.1, .7); z = random.uniform(0, 1.6); s = random.uniform(.018, .034); col = random.choice(CANDY)
    cx, cy = r * math.cos(th), r * math.sin(th); b = len(V)
    for dx, dz in ((0, s * 2), (s, 0), (0, -s * 2), (-s, 0)):   # rombo vertical (se ve de lado)
        V.append((cx + dx * math.cos(th + math.pi / 2), cy + dx * math.sin(th + math.pi / 2), z + dz)); C.append(mix(col, LIME_HI, .25)[:3] + [max(.15, 1 - z / 1.6)])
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
