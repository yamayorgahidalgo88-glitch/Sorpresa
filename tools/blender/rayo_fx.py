# Rayo dorado que le cae a Crowan (skin Rey del Trueno) en el súper. Uso: python3 rayo_fx.py -- bestiario/assets/models
#  - fx/fx_rayo_dorado.glb : rayo en zigzag de 0 (suelo) a 1 (cielo) de alto, con núcleo blanco, funda dorada, halo y ramas.
#  - fx/fx_rayo_suelo.glb  : grietas eléctricas doradas en el suelo, radio 1.
import bpy, sys, math, random
from mathutils import Vector
OUT = sys.argv[sys.argv.index('--') + 1]
def reset(): bpy.ops.wm.read_factory_settings(use_empty=True)
class M:
    def __init__(s): s.v, s.f, s.c = [], [], []
    def quad(s, pts, col):
        n = len(s.v); s.v += [tuple(p) for p in pts]; s.c += [col] * len(pts); s.f.append(tuple(range(n, n + len(pts))))
    def export(s, name, path):
        me = bpy.data.meshes.new(name); me.from_pydata(s.v, [], s.f); me.update()
        ob = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(ob)
        at = me.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT')
        for i, c in enumerate(s.c): at.data[i].color = c
        mat = bpy.data.materials.new(name); mat.use_nodes = True; nt = mat.node_tree; bs = nt.nodes['Principled BSDF']
        vc = nt.nodes.new('ShaderNodeVertexColor'); vc.layer_name = 'Col'; nt.links.new(vc.outputs['Color'], bs.inputs['Base Color'])
        nt.links.new(vc.outputs['Alpha'], bs.inputs['Alpha']); mat.blend_method = 'BLEND'; me.materials.append(mat)
        bpy.ops.export_scene.gltf(filepath=f'{OUT}/{path}', export_format='GLB', export_vertex_color='ACTIVE', export_all_vertex_colors=True, export_materials='EXPORT')
        print('OK', path, len(s.v)); reset()
CORE, GOLD, HALO = (1.0, .99, .9, 1.0), (1.0, .82, .18, .92), (1.0, .74, .08, .34)   # sRGB (createFx los pasa a lineal)
def tube(m, pts, radii, col, sides=6):
    rings = []
    for i, p in enumerate(pts):
        d = (pts[min(i + 1, len(pts) - 1)] - pts[max(i - 1, 0)]).normalized(); a = d.orthogonal().normalized(); b = d.cross(a)
        rings.append([p + (a * math.cos(k * 2 * math.pi / sides) + b * math.sin(k * 2 * math.pi / sides)) * radii[i] for k in range(sides)])
    for i in range(len(pts) - 1):
        for k in range(sides): m.quad([rings[i][k], rings[i][(k + 1) % sides], rings[i + 1][(k + 1) % sides], rings[i + 1][k]], col)
def zig(p0, p1, n, amp):
    out = [p0]
    for i in range(1, n):
        t = i / n; side = 1 if i % 2 else -1
        out.append(p0.lerp(p1, t) + Vector((side * amp * random.uniform(.55, 1.2), random.uniform(-amp, amp) * .5, random.uniform(-.015, .015))))
    out.append(p1); return out
reset(); random.seed(5); m = M()
main = zig(Vector((0, 0, 0)), Vector((.04, 0, 1.0)), 8, .075)   # Blender: z arriba
rad = [.004 + .028 * math.sin(math.pi * min(.92, i / (len(main) - 1) * .8 + .12)) for i in range(len(main))]
tube(m, main, [r * .55 for r in rad], CORE); tube(m, main, [r * 1.25 for r in rad], GOLD); tube(m, main, [r * 2.7 for r in rad], HALO)
for i, sx in ((2, -1), (4, 1), (6, -1)):
    br = zig(main[i], main[i] + Vector((sx * .2, random.uniform(-.05, .05), -.11)), 4, .025)
    rr = [.012, .010, .008, .006, .001]; tube(m, br, [r * .6 for r in rr], CORE, 5); tube(m, br, [r * 1.5 for r in rr], GOLD, 5)
m.export('rayo', 'fx/fx_rayo_dorado.glb')
random.seed(9); m = M()
for k in range(9):
    a = k * 2 * math.pi / 9 + random.uniform(-.25, .25); end = Vector((math.cos(a), math.sin(a), .02)) * random.uniform(.7, 1.0)
    pts = zig(Vector((0, 0, .02)), end, 5, .08); rr = [.05, .042, .032, .022, .012, .002]
    tube(m, pts, [r * .5 for r in rr], CORE, 4); tube(m, pts, [r for r in rr], GOLD, 4)
m.export('grietas', 'fx/fx_rayo_suelo.glb')
