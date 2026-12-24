# El hacha que lanza Artur superhéroe: la suya de verdad, recortada del modelo; el trozo de mango que tapaba el puño se rehace.   python3 artur_heroe_hacha.py nor.glb salida.glb
import bpy, sys, bmesh, math, numpy as np
from mathutils import Vector, Matrix
bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=sys.argv[1]); o = next(x for x in bpy.data.objects if x.type == 'MESH'); bpy.context.view_layer.objects.active = o; o.select_set(True); bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
def fuera(f):
    c = f.calc_center_median(); x, y, z = c.x, c.z, -c.y
    return not (y > .55 and x < -.1 and z > .075 or x < -.125 and z > .06 and (y > .478 and (x < -.17 or z > .1) or y < .352 and x > -.215 and z > .09))
bmesh.ops.delete(bm, geom=[f for f in bm.faces if fuera(f)], context='FACES')
vis = set(); G = []
for f in bm.faces:
    if f in vis: continue
    st = [f]; vis.add(f); g = []
    while st:
        q = st.pop(); g.append(q)
        for e in q.edges:
            for k in e.link_faces:
                if k not in vis: vis.add(k); st.append(k)
    G.append(g)
z = lambda g: sum(f.calc_center_median().z for f in g) / len(g); arr = max((g for g in G if z(g) > .45), key=len); aba = max((g for g in G if z(g) < .4), key=len); bmesh.ops.delete(bm, geom=[f for g in G if g is not arr and g is not aba for f in g], context='FACES')
bm.to_mesh(o.data); bm.free(); P = np.array([v.co for v in o.data.vertices]); q_ = P[(P[:, 2] > .478) & (P[:, 2] < .51) & (P[:, 0] > -.24)]; a = (q_.max(0) + q_.min(0)) / 2; q_ = P[(P[:, 2] > .325) & (P[:, 2] < .352)]; b = (q_.max(0) + q_.min(0)) / 2; print('piezas', len(P), a, b)
im = next(n.image for n in o.data.materials[0].node_tree.nodes if n.type == 'TEX_IMAGE'); w, h = im.size; px = np.array(im.pixels[:], np.float32).reshape(h, w, 4); uv = np.array([l.uv[:] for l in o.data.uv_layers.active.data]); K = px[(uv[:, 1] % 1 * h).astype(int) % h, (uv[:, 0] % 1 * w).astype(int) % w, :3]; osc = uv[np.argmin(np.abs(K - [.13, .12, .15]).sum(1))]
v = Vector(a - b); bpy.ops.mesh.primitive_cylinder_add(vertices=12, radius=.021, depth=v.length * 1.25, location=(a + b) / 2, rotation=v.to_track_quat('Z', 'Y').to_euler()); c = bpy.context.object; c.data.materials.append(o.data.materials[0]); 
for l in c.data.uv_layers.active.data: l.uv = osc
c.data.uv_layers.active.name = o.data.uv_layers.active.name; o.select_set(True); bpy.context.view_layer.objects.active = o; bpy.ops.object.join(); o.data.transform(Matrix.Rotation(0, 4, 'X') @ v.to_track_quat('Z', 'Y').to_matrix().to_4x4().inverted())
m = o.modifiers.new('d', 'DECIMATE'); m.ratio = min(1, 5000 / len(o.data.polygons)); bpy.ops.object.modifier_apply(modifier='d'); P = np.array([q.co for q in o.data.vertices]); c0 = (P.max(0) + P.min(0)) / 2; k = 1 / (P[:, 2].max() - P[:, 2].min()); 
A = P[P[:, 2] > c0[2]]; A = A - A.mean(0); an = np.linalg.eigh(np.cov(A[:, :2].T))[1][:, 1]; o.data.transform(Matrix.Rotation(-math.atan2(an[1], an[0]), 4, 'Z') @ Matrix.Scale(k, 4) @ Matrix.Translation(-Vector(c0)))
for n in o.data.materials[0].node_tree.nodes:
    if n.type == 'TEX_IMAGE' and n.image: n.image.scale(512, 512); n.image.pack()
bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.ops.export_scene.gltf(filepath=sys.argv[2], use_selection=True, export_format='GLB', export_image_format='WEBP', export_animations=False); print('caras', len(o.data.polygons))
