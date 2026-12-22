# Piezas de la skin Coggy Lunar. Uso: python3 piezas_coggy.py -- bestiario/assets/models
#  - fx/fx_rayo_humo.glb : una voluta de humo (en el juego se encadenan en zigzag y forman el rayo).
#  - fx/fx_nube_humo.glb : bocanada al impactar.
#  - fx/fx_losa_sol.glb  : casilla propia: sol dorado.   fx/fx_losa_luna.glb : casilla rival: luna plateada.
import bpy, bmesh, sys, math, random
from mathutils import Vector, noise
OUT = sys.argv[sys.argv.index('--') + 1]
def clamp(x): return max(0.0, min(1.0, x))
def mix(a, b, t): return tuple(a[i] + (b[i] - a[i]) * clamp(t) for i in range(3))
class M:
    def __init__(s): s.v, s.f, s.c = [], [], []
    def face(s, pts, cols):
        k = len(s.v); s.v += [tuple(p) for p in pts]; s.c += cols; s.f.append(tuple(range(k, k + len(pts))))
    def export(s, name):
        bpy.ops.wm.read_factory_settings(use_empty=True)
        me = bpy.data.meshes.new(name); me.from_pydata(s.v, [], s.f); me.update()
        ob = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(ob)
        at = me.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT')
        for i, c in enumerate(s.c): at.data[i].color = (*c[:3], c[3] if len(c) > 3 else 1)
        mat = bpy.data.materials.new(name); mat.use_nodes = True; nt = mat.node_tree; bs = nt.nodes['Principled BSDF']
        vc = nt.nodes.new('ShaderNodeVertexColor'); vc.layer_name = 'Col'; nt.links.new(vc.outputs['Color'], bs.inputs['Base Color']); nt.links.new(vc.outputs['Alpha'], bs.inputs['Alpha']); me.materials.append(mat)
        bpy.ops.export_scene.gltf(filepath=f'{OUT}/fx/{name}.glb', export_format='GLB', export_vertex_color='ACTIVE', export_all_vertex_colors=True, export_materials='EXPORT')
        print('OK', name, len(s.v))
LIGHT = Vector((-.3, -.3, .9)).normalized()
def puff(m, c, r, seed, col, alpha):   # bola de humo arrugada
    bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=2, radius=1)
    off = Vector((seed * 3.1, seed * 1.7, seed * 5.3))
    P = {v.index: v.co * (1 + .45 * noise.noise(v.co * 1.9 + off)) for v in bm.verts}
    for f in bm.faces:
        pts = [Vector(c) + P[v.index] * r for v in f.verts]
        cols = [(*mix((.40, .37, .55), col, .5 + .7 * v.co.normalized().dot(LIGHT)), alpha) for v in f.verts]
        m.face(pts, cols)
    bm.free()
random.seed(7)
m = M()   # voluta: tres bolas de humo arrugadas, apretadas
for i, (c, r, col) in enumerate((((0, 0, 0), .72, (.95, .94, 1.0)), ((.42, .18, .2), .46, (.82, .80, .96)), ((-.36, -.2, -.16), .5, (.74, .71, .92)))):
    puff(m, c, r, i + 3, col, .85)
m.export('fx_rayo_humo')
m = M()
for i in range(16):
    a = random.random() * 6.283; e = random.random() * 2 - 1; q = math.sqrt(1 - e * e); d = .15 + random.random() * .5
    puff(m, (math.cos(a) * q * d, math.sin(a) * q * d, e * d), .28 + random.random() * .22, i + 90, (.95, .94, 1.0) if i % 3 else (.72, .70, .9), .85)
m.export('fx_nube_humo')
# losas: cuadrado de 1x1 (centrado, plano en el suelo) con relieve. Blender: plano XY, z arriba.
def quad(m, pts, col, z): 
    m.face([(x, y, z) for x, y in pts], [(*col, 1)] * len(pts))
def square(m, r, col, z): quad(m, [(-r, -r), (r, -r), (r, r), (-r, r)], col, z)
def frame(m, r0, r1, c_top, c_side, z):
    o = [(-r0, -r0), (r0, -r0), (r0, r0), (-r0, r0)]; i = [(-r1, -r1), (r1, -r1), (r1, r1), (-r1, r1)]
    for k in range(4): quad(m, [o[k], o[(k + 1) % 4], i[(k + 1) % 4], i[k]], c_top if k in (2, 3) else c_side, z)
def disc(m, c, r, col, z, n=36):
    for k in range(n):
        a, b = k * 6.283185 / n, (k + 1) * 6.283185 / n
        quad(m, [c, (c[0] + math.cos(a) * r, c[1] + math.sin(a) * r), (c[0] + math.cos(b) * r, c[1] + math.sin(b) * r)], col, z)
def star(m, c, r, col, z, pts=4):
    for k in range(pts * 2):
        a, b = k * math.pi / pts, (k + 1) * math.pi / pts; ra, rb = (r, r * .32) if k % 2 == 0 else (r * .32, r)
        quad(m, [c, (c[0] + math.cos(a) * ra, c[1] + math.sin(a) * ra), (c[0] + math.cos(b) * rb, c[1] + math.sin(b) * rb)], col, z)
# sol
m = M(); square(m, .47, (.95, .55, .04), .001); frame(m, .47, .41, (1.0, .9, .45), (.72, .38, .02), .004); square(m, .41, (1.0, .72, .10), .003)
for k in range(12):
    a = k * math.pi / 6; L = .39 if k % 2 == 0 else .32; w = .17
    quad(m, [(math.cos(a - w) * .2, math.sin(a - w) * .2), (math.cos(a) * L, math.sin(a) * L), (math.cos(a + w) * .2, math.sin(a + w) * .2)], (1.0, .93, .35) if k % 2 == 0 else (1.0, .52, .03), .006)
disc(m, (0, 0), .235, (.80, .40, .02), .008); disc(m, (0, 0), .21, (1.0, .86, .22), .010); disc(m, (-.035, .035), .14, (1.0, .95, .55), .012)
for sx in (-.075, .075): disc(m, (sx, .015), .024, (.45, .2, .0), .016)
for k in range(9): disc(m, (-.075 + k * .01875, -.07 - .035 * math.sin(math.pi * k / 8)), .012, (.45, .2, .0), .016, 10)
m.export('fx_losa_sol')
# luna
m = M(); square(m, .47, (.16, .19, .34), .001); frame(m, .47, .41, (.96, .98, 1.0), (.55, .61, .74), .004); square(m, .41, (.22, .26, .45), .003)
disc(m, (-.02, 0), .30, (.55, .62, .80), .006); disc(m, (-.035, .01), .275, (.86, .89, .96), .008); disc(m, (.12, .08), .235, (.22, .26, .45), .010)
for c, r in (((-.2, .05), .045), ((-.12, -.15), .034), ((.02, -.2), .025), ((-.17, -.06), .016)): disc(m, c, r, (.63, .68, .82), .012, 16); disc(m, (c[0] - r * .18, c[1] + r * .18), r * .62, (.74, .78, .9), .013, 16)
for c, r in (((.22, .24), .075), ((.29, -.05), .045), ((.2, -.27), .055), ((.04, .12), .035)): star(m, c, r, (.97, .98, 1.0), .014)
m.export('fx_losa_luna')
