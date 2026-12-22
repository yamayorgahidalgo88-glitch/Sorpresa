# Piezas de la skin Coggy Lunar. Uso: python3 piezas_coggy.py -- bestiario/assets/models
#  - fx/fx_losa_sol.glb  : casilla propia: sol dorado.   fx/fx_losa_luna.glb : casilla rival: luna plateada.
import bpy, sys, math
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
m.export('fx_losa_sol')
# luna
m = M(); square(m, .47, (.16, .19, .34), .001); frame(m, .47, .41, (.96, .98, 1.0), (.55, .61, .74), .004); square(m, .41, (.22, .26, .45), .003)
disc(m, (-.02, 0), .30, (.55, .62, .80), .006); disc(m, (-.035, .01), .275, (.86, .89, .96), .008); disc(m, (.12, .08), .235, (.22, .26, .45), .010)
for c, r in (((-.2, .05), .045), ((-.12, -.15), .034), ((.02, -.2), .025), ((-.17, -.06), .016)): disc(m, c, r, (.63, .68, .82), .012, 16); disc(m, (c[0] - r * .18, c[1] + r * .18), r * .62, (.74, .78, .9), .013, 16)
for c, r in (((.22, .24), .075), ((.29, -.05), .045), ((.2, -.27), .055), ((.04, .12), .035)): star(m, c, r, (.97, .98, 1.0), .014)
m.export('fx_losa_luna')
