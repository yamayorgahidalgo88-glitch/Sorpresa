"""Blender: simplifica y despliega UV. La cabeza se infla antes para que reciba más triángulos y más textura."""
import bpy, sys, numpy as np
W, sp, tris = sys.argv[sys.argv.index('--') + 1:]; bpy.ops.wm.read_factory_settings(use_empty=True); d = np.load(f'{W}/{sp}_alta.npz'); K, U0 = 1.95, 1.47
sm = lambda u: (lambda t: t * t * (3 - 2 * t))(np.clip((u - U0) / .09, 0, 1)); g = lambda u: 1 + (K - 1) * sm(u); tu = np.linspace(U0, 2.1, 4000); tw = U0 + (tu - U0) * g(tu)
def warp(v): v = v.copy(); k = g(v[:, 2]); v[:, :2] *= k[:, None]; v[:, 2] = np.where(v[:, 2] > U0, U0 + (v[:, 2] - U0) * k, v[:, 2]); return v
def back(v): v = v.copy(); u = np.where(v[:, 2] > U0, np.interp(v[:, 2], tw, tu), v[:, 2]); v[:, :2] /= g(u)[:, None]; v[:, 2] = u; return v
me = bpy.data.meshes.new('m'); me.from_pydata((warp(d['v'].astype('f8')) * [1, -1, 1]).tolist(), [], d['f'][:, ::-1].tolist()); o = bpy.data.objects.new('m', me); bpy.context.scene.collection.objects.link(o); bpy.context.view_layer.objects.active = o; o.select_set(True)
m = o.modifiers.new('d', 'DECIMATE'); m.ratio = int(tris) / len(me.polygons); m.use_collapse_triangulate = True; bpy.ops.object.modifier_apply(modifier='d'); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=1.25, island_margin=.004, area_weight=.3, correct_aspect=False); bpy.ops.object.mode_set(mode='OBJECT')
def dump(n): me.calc_loop_triangles(); uv = np.empty(len(me.loops) * 2, 'f4'); me.uv_layers[0].data.foreach_get('uv', uv); v = np.empty(len(me.vertices) * 3, 'f4'); me.vertices.foreach_get('co', v); f = np.empty(len(me.polygons) * 3, 'i4'); me.polygons.foreach_get('vertices', f); np.savez(f'{W}/{sp}_{n}.npz', v=back(v.reshape(-1, 3) * [1, -1, 1]).astype('f4'), f=f.reshape(-1, 3), uv=uv.reshape(-1, 3, 2))
dump('baja')
if sp[0] == 'v': m = o.modifiers.new('d', 'DECIMATE'); m.ratio = .3; m.use_collapse_triangulate = True; bpy.ops.object.modifier_apply(modifier='d'); dump('lejos')      # los visitantes, también para verlos de lejos
