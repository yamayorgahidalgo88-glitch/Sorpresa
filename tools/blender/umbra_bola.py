# Bola de energía de sombra de Umbra (disparo francotirador): núcleo negro, anillo cian, remolino de cuchillas azules/violetas y esquirlas.
# Colores en los vértices (el juego la pinta sin luces). Está en el plano XY mirando a +Z (en el juego se orienta a la cámara y gira).
# uso: python3 umbra_bola.py salida.glb
import bpy, bmesh, math, random, sys
OUT = sys.argv[-1]
random.seed(7)
bpy.ops.wm.read_factory_settings(use_empty=True)
bm = bmesh.new(); col = bm.loops.layers.color.new('Col')
def lin(h):
    c = [int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    return [(v / 12.92 if v <= .04045 else ((v + .055) / 1.055) ** 2.4) for v in c] + [1]
def paint(face, cols):
    for l, c in zip(face.loops, cols): l[col] = c
def dface(vs, cols):   # cara doble: la trasera usa vértices copiados (el juego dibuja solo el lado de delante)
    f = bm.faces.new(vs); paint(f, cols)
    cp = [bm.verts.new(v.co) for v in vs]; g = bm.faces.new(cp[::-1]); paint(g, cols[::-1])
def mix(a, b, t): return [a[i] + (b[i] - a[i]) * t for i in range(4)]
CORE, RING, INNER, MID, OUTER = lin('#04020c'), lin('#58e0ff'), lin('#3fc4ff'), lin('#4a35ff'), lin('#1f0f86')
# núcleo: esfera achatada negra
r = bmesh.ops.create_uvsphere(bm, u_segments=20, v_segments=12, radius=.34)
for v in r['verts']: v.co.z *= .55
for f in bm.faces: paint(f, [CORE] * len(f.loops))
nf0 = len(bm.faces)
# anillo brillante alrededor del núcleo
N = 32; R0, R1 = .34, .45
ring = []
for i in range(N):
    a = i / N * 2 * math.pi
    ring.append((bm.verts.new((math.cos(a) * R0, math.sin(a) * R0, .02)), bm.verts.new((math.cos(a) * R1, math.sin(a) * R1, .02))))
for i in range(N):
    a, b = ring[i], ring[(i + 1) % N]
    dface([a[0], a[1], b[1], b[0]], [RING, mix(RING, INNER, .6), mix(RING, INNER, .6), RING])
# cuchillas en espiral: cada una es una media luna que se afina hacia la punta
ARMS, SEG = 9, 14
for k in range(ARMS):
    th0 = k / ARMS * 2 * math.pi + random.uniform(-.08, .08); L = random.uniform(.85, 1.08)
    rows = []
    for s in range(SEG + 1):
        t = s / SEG; rad = .42 + (L - .42) * t; th = th0 + 1.9 * t ** .9
        w = (.17 * math.sin(math.pi * min(1, t * .9 + .05) ** .85) + .01) * (1.15 - .25 * t)
        cx, cy = math.cos(th) * rad, math.sin(th) * rad; nx, ny = -math.sin(th - .35) * w, math.cos(th - .35) * w
        z = .035 * math.sin(math.pi * t)
        rows.append((bm.verts.new((cx - nx, cy - ny, 0)), bm.verts.new((cx, cy, z)), bm.verts.new((cx + nx, cy + ny, 0)), t))
    for s in range(SEG):
        a, b = rows[s], rows[s + 1]
        def c(t): return mix(INNER, MID, min(1, t * 1.6)) if t < .62 else mix(MID, OUTER, (t - .62) / .38)
        for q in ([a[0], a[1], b[1], b[0]], [a[1], a[2], b[2], b[1]]):
            dface(q, [c(a[3]) if (v in (a[0], a[1], a[2])) else c(b[3]) for v in q])
# esquirlas sueltas alrededor
for k in range(14):
    a = random.uniform(0, 2 * math.pi); d = random.uniform(1.0, 1.35); s = random.uniform(.035, .075)
    cx, cy = math.cos(a) * d, math.sin(a) * d; ang = random.uniform(0, 6.28)
    pts = [(cx + math.cos(ang + i * 2.1) * s * (1.6 if i == 0 else 1), cy + math.sin(ang + i * 2.1) * s * (1.6 if i == 0 else 1), 0) for i in range(3)]
    vs = [bm.verts.new(p) for p in pts]
    dface(vs, [mix(MID, OUTER, random.random())] * 3)
me = bpy.data.meshes.new('bola'); bm.to_mesh(me); bm.free()
for ca in [c for c in me.color_attributes if c.name != 'Col']: me.color_attributes.remove(ca)   # solo nuestra capa: así sale como COLOR_0
print('capas de color:', [c.name for c in me.color_attributes])
ob = bpy.data.objects.new('bola', me); bpy.context.collection.objects.link(ob)
mat = bpy.data.materials.new('m'); mat.use_nodes = True
nt = mat.node_tree; nt.nodes.clear(); a = nt.nodes.new('ShaderNodeVertexColor'); a.layer_name = 'Col'; b = nt.nodes.new('ShaderNodeBsdfPrincipled'); o = nt.nodes.new('ShaderNodeOutputMaterial')
nt.links.new(a.outputs[0], b.inputs['Base Color']); nt.links.new(b.outputs[0], o.inputs['Surface']); mat.use_backface_culling = False
ob.data.materials.append(mat)
bpy.context.view_layer.objects.active = ob; ob.select_set(True)
kw = dict(filepath=OUT, export_format='GLB', use_selection=True, export_yup=False, export_apply=True)
try: bpy.ops.export_scene.gltf(**kw, export_vertex_color='ACTIVE')
except TypeError: bpy.ops.export_scene.gltf(**kw)
print('OK', OUT, len(me.polygons))
# Blender 5 exporta además un COLOR_0 blanco por defecto: se quita y COLOR_1 (nuestros colores) pasa a ser COLOR_0
import json, struct
d = open(OUT, 'rb').read(); n = struct.unpack('<I', d[12:16])[0]; js = json.loads(d[20:20 + n]); rest = d[20 + n:]
at = js['meshes'][0]['primitives'][0]['attributes']
if 'COLOR_1' in at: at['COLOR_0'] = at.pop('COLOR_1')
j = json.dumps(js, separators=(',', ':')).encode(); j += b' ' * ((4 - len(j) % 4) % 4)
open(OUT, 'wb').write(struct.pack('<III', 0x46546C67, 2, 12 + 8 + len(j) + len(rest)) + struct.pack('<II', len(j), 0x4E4F534A) + j + rest)
print('colores corregidos')
