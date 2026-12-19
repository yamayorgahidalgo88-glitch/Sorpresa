# Bastón de caramelo que lanza la skin «Blob Dulce» (en lugar del cuchillo). Colores en los vértices con la luz ya pintada
# (createProp los pinta sin luces). Largo 1 a lo largo de +Y de glTF (Z de Blender), gancho arriba. Uso: blender -b -P glop_dulce_props.py -- carpeta_models
import bpy, bmesh, sys, math
from mathutils import Vector
out = sys.argv[sys.argv.index('--') + 1]
bpy.ops.wm.read_factory_settings(use_empty=True)
# eje del bastón: recto de z=0 a 0,72 y gancho de radio 0,14 hacia -X (media vuelta)
path = []
for i in range(140): path.append(Vector((0, 0, .72 * i / 139)))
for i in range(1, 71):
    a = math.pi * i / 70; path.append(Vector((-.14 + .14 * math.cos(a), 0, .72 + .14 * math.sin(a))))
R, SEG = .055, 32
bm = bmesh.new(); rings = []; L = 0; lens = [0]
for i in range(1, len(path)): L += (path[i] - path[i - 1]).length; lens.append(L)
for i, p in enumerate(path):
    t = (path[min(i + 1, len(path) - 1)] - path[max(i - 1, 0)]).normalized()
    n = t.cross(Vector((0, 1, 0))).normalized(); b = t.cross(n)
    rings.append([(bm.verts.new(p + (n * math.cos(2 * math.pi * k / SEG) + b * math.sin(2 * math.pi * k / SEG)) * R), lens[i], k / SEG) for k in range(SEG)])
for a, c in zip(rings, rings[1:]):
    for k in range(SEG): j = (k + 1) % SEG; bm.faces.new((a[k][0], a[j][0], c[j][0], c[k][0]))
for end in (rings[0], rings[-1]):   # tapas redondeadas (abanico)
    cen = bm.verts.new(sum((v[0].co for v in end), Vector()) / SEG)
    for k in range(SEG): f = bm.faces.new((end[k][0], end[(k + 1) % SEG][0], cen))
bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
co_info = {}
for r in rings:
    for v, s_, u_ in r: co_info[tuple(round(c, 5) for c in v.co)] = (s_, u_)
me = bpy.data.meshes.new('baston'); bm.to_mesh(me); bm.free()
ob = bpy.data.objects.new('baston', me); bpy.context.scene.collection.objects.link(ob)
for p in me.polygons: p.use_smooth = True
me.update()
at = me.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT')
Ld = Vector((-.4, -.6, .7)).normalized()
for v in me.vertices:
    s, u = co_info.get(tuple(round(c, 5) for c in v.co), (0, 0))
    stripe = math.sin((s * 9 + u) * 2 * math.pi)   # rayas en espiral
    base = Vector((.86, .05, .1)) if stripe > .25 else (Vector((.95, .92, .9)) if stripe < -.1 else Vector((.95, .55, .55)))
    nd = max(0, v.normal.dot(Ld)); sh = .5 + .55 * nd; spec = max(0, v.normal.dot(Ld)) ** 18 * .6
    c = base * sh + Vector((spec, spec, spec))
    at.data[v.index].color = (min(1, c.x), min(1, c.y), min(1, c.z), 1)
mat = bpy.data.materials.new('baston'); mat.use_nodes = True; nt = mat.node_tree; vc = nt.nodes.new('ShaderNodeVertexColor'); vc.layer_name = 'Col'
nt.links.new(vc.outputs['Color'], nt.nodes['Principled BSDF'].inputs['Base Color']); me.materials.append(mat)
bpy.ops.export_scene.gltf(filepath=f'{out}/glop_baston.glb', export_format='GLB', export_vertex_color='ACTIVE', export_all_vertex_colors=True, export_materials='EXPORT', use_selection=False)
print('OK baston', len(me.vertices))
