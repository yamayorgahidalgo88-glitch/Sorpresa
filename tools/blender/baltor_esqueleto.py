# Saca el esqueleto porteador delantero izquierdo del modelo de Báltor (rey.glb) como modelo aparte (para la invocación de ★2).
# uso: blender -b -P baltor_esqueleto.py -- rey.glb salida.glb
import bpy, sys, bmesh
import numpy as np
a = sys.argv[sys.argv.index('--') + 1:]
bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=a[0])
ms = [o for o in bpy.context.scene.objects if o.type == 'MESH']
for o in bpy.context.scene.objects: o.select_set(o in ms)
bpy.context.view_layer.objects.active = ms[0]; bpy.ops.object.parent_clear(type='CLEAR_KEEP_TRANSFORM')
if len(ms) > 1: bpy.ops.object.join()
ob = bpy.context.view_layer.objects.active
for o in list(bpy.context.scene.objects):
    if o != ob: bpy.data.objects.remove(o, do_unlink=True)
bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
co = np.zeros(len(ob.data.vertices) * 3); ob.data.vertices.foreach_get('co', co); co = co.reshape(-1, 3)
lo, hi = co.min(0), co.max(0); n = (co - [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, lo[2]]) / (hi[2] - lo[2])
gx, gy, gz = n[:, 0], n[:, 2], -n[:, 1]                      # coordenadas glTF del modelo normalizado
legs = (gy < 0.135) & (np.hypot(gx - 0.25, gz - 0.24) < 0.1)
arms = (gy > 0.12) & (gy < 0.215) & (np.abs(gx - 0.25) < 0.13) & (np.abs(gz - 0.245) < 0.09)
head = (gy > 0.2) & (gy < 0.34) & (np.hypot((gx - 0.25) / 0.115, (gz - 0.255) / 0.125) < 1) & (np.hypot((gx - 0.25) / 0.115, (gy - 0.25) / 0.095) < 1.15)
keep = legs | arms | head   # sin el larguero ni la base del trono
bm = bmesh.new(); bm.from_mesh(ob.data); bm.verts.ensure_lookup_table()
bmesh.ops.delete(bm, geom=[v for v in bm.verts if not keep[v.index]], context='VERTS'); bm.to_mesh(ob.data); bm.free(); ob.data.update()
print('esqueleto vertices', len(ob.data.vertices))
bpy.ops.export_scene.gltf(filepath=a[1], export_format='GLB')
