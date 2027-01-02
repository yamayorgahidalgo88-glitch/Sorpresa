"""2) Blender: simplifica, hace una versión para lejos y despliega las UV."""
import bpy, sys, numpy as np, bmesh
W, sp, tris = sys.argv[sys.argv.index('--') + 1:]; tris = int(tris); bpy.ops.wm.read_factory_settings(use_empty=True)
d = np.load(f'{W}/{sp}_alta.npz'); me = bpy.data.meshes.new('m'); me.from_pydata((d['v'] * [1, -1, 1]).tolist(), [], d['f'][:, ::-1].tolist()); o = bpy.data.objects.new('m', me); bpy.context.scene.collection.objects.link(o); bpy.context.view_layer.objects.active = o; o.select_set(True)
def dec(r): m = o.modifiers.new('d', 'DECIMATE'); m.ratio = r; m.use_collapse_triangulate = True; bpy.ops.object.modifier_apply(modifier='d')
# más densidad en la cabeza y las patas que en el lomo
w = o.vertex_groups.new(name='w'); z = d['v'][:, 2] / d['v'][:, 2].max(); dec(tris / len(me.polygons)); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=1.25, island_margin=.004, area_weight=.3, correct_aspect=False); bpy.ops.object.mode_set(mode='OBJECT')
def dump(n): me.calc_loop_triangles(); uv = np.empty(len(me.loops) * 2, 'f4'); me.uv_layers[0].data.foreach_get('uv', uv); v = np.empty(len(me.vertices) * 3, 'f4'); me.vertices.foreach_get('co', v); f = np.empty(len(me.polygons) * 3, 'i4'); me.polygons.foreach_get('vertices', f); np.savez(f'{W}/{sp}_{n}.npz', v=v.reshape(-1, 3) * [1, -1, 1], f=f.reshape(-1, 3), uv=uv.reshape(-1, 3, 2))
dump('baja'); dec(.24); dump('lejos')
