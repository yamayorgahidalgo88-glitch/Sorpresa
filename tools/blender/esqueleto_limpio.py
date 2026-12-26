# El esqueleto porteador de Báltor, suelto: se le quita el trozo de trono que se le quedó pegado detrás al recortarlo. Guarda nv_esqueleto.glb (con sus animaciones) y su retrato (esq.webp e infra.webp).
#   python3.11 -I tools/blender/esqueleto_limpio.py <carpeta temporal> [ver]
import bpy, sys, math, os
import numpy as np, bmesh
T = sys.argv[1]; A = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../bestiario/assets')) + '/'
bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=A + 'models/baltor_esq_anim.glb'); bpy.data.objects.remove(bpy.data.objects['Icosphere'])
rig = [o for o in bpy.data.objects if o.type == 'ARMATURE'][0]; me = [o for o in bpy.data.objects if o.type == 'MESH'][0]; rig.animation_data.action = None
for b in rig.pose.bones: b.matrix_basis.identity()
b = bmesh.new(); b.from_mesh(me.data); M = me.matrix_world; mal = []
for v in b.verts:
    x, y, z = M @ v.co
    if (z > .60 and y > .10 and x < .06) or (z > .63 and x < -.225) or (z > .50 and y > .13 and x < .1) or (z > .885 and x < -.10) or (z > .925 and x < -.015) or (z > .72 and x < -.165) or (x < -.275 and z > .5) or (y > .05 and z > .54 and z < .645 and x < -.13): mal.append(v)
print('quita', len(mal), 'de', len(b.verts), 'y', min((M @ v.co).y for v in b.verts), max((M @ v.co).y for v in b.verts)); bmesh.ops.delete(b, geom=mal, context='VERTS')
from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components   # astillas sueltas (los vértices de las costuras se cuentan como uno)
b.verts.ensure_lookup_table(); b.verts.index_update(); Q = np.array([v.co for v in b.verts]); _, w = np.unique(np.round(Q * 4000).astype(int), axis=0, return_inverse=True); w = w.ravel(); E = np.array([[w[e.verts[0].index], w[e.verts[1].index]] for e in b.edges])
l = connected_components(coo_matrix((np.ones(len(E)), E.T), shape=(w.max() + 1,) * 2), directed=False)[1]; t = np.bincount(l); print('trozos', sorted(t)[-6:]); bmesh.ops.delete(b, geom=[v for v in b.verts if t[l[w[v.index]]] < 120], context='VERTS')
b.to_mesh(me.data); b.free()
for a in bpy.data.actions: a.name = a.name.replace('_rig', '')
if 'ver' not in sys.argv: bpy.ops.object.select_all(action='SELECT'); bpy.ops.export_scene.gltf(filepath=A + 'models/nv_esqueleto.glb', export_format='GLB', export_animations=True, export_animation_mode='ACTIONS', export_image_format='JPEG', export_jpeg_quality=88)
rig.animation_data.action = bpy.data.actions['idle']; s = bpy.context.scene; s.frame_set(1); w = bpy.data.worlds.new('w'); s.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (1, 1, 1, 1)
c = bpy.data.cameras.new('c'); c.type = 'ORTHO'; c.ortho_scale = 1.06; k = bpy.data.objects.new('c', c); s.collection.objects.link(k); s.camera = k; s.render.engine = 'CYCLES'; s.cycles.samples = 40; s.render.film_transparent = True; s.view_settings.view_transform = 'Standard'; s.render.resolution_x = s.render.resolution_y = 640
from PIL import Image
for i, a in enumerate((12, -35, 35)):
    r = math.radians(a); k.location = (math.sin(r) * 5, -math.cos(r) * 5, .5); k.rotation_euler = (math.pi / 2, 0, r); s.render.filepath = f'{T}/esq{i}.png'; bpy.ops.render.render(write_still=True)
    if i == 0 and 'ver' not in sys.argv: im = Image.open(s.render.filepath); im = im.crop(im.getchannel('A').point(lambda v: 255 if v > 30 else 0).getbbox()); im.save(A + 'historia/esq.webp', quality=90, method=6)
