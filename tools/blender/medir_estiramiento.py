# mide cuánto se estira/encoge la malla en las animaciones: % de aristas con longitud >1,5x o <0,5x de la de reposo
import bpy, sys, numpy as np, bmesh
f = sys.argv[sys.argv.index('--') + 1]
bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=f)
arm = next(o for o in bpy.context.scene.objects if o.type == 'ARMATURE')
ob = next(o for o in bpy.context.scene.objects if o.type == 'MESH' and any(m.type == 'ARMATURE' for m in o.modifiers))
E_ = np.array([e.vertices[:] for e in ob.data.edges])
dg = bpy.context.evaluated_depsgraph_get()
def pos():
    ev = ob.evaluated_get(dg); me = ev.to_mesh(); c = np.zeros(len(me.vertices) * 3); me.vertices.foreach_get('co', c); ev.to_mesh_clear(); return c.reshape(-1, 3)
arm.animation_data.action = None
for pb in arm.pose.bones: pb.rotation_quaternion = (1, 0, 0, 0); pb.location = (0, 0, 0)
bpy.context.view_layer.update(); P0 = pos(); L0 = np.linalg.norm(P0[E_[:, 0]] - P0[E_[:, 1]], axis=1) + 1e-9
res = []
import os; ONLY = os.environ.get('CLIPS', 'attack,super,cheer,walk,attack2,slide,set').split(',')
print('ACTS', [a.name for a in bpy.data.actions])
for act in bpy.data.actions:
    nm = act.name.replace('_rig', '')
    if nm not in ONLY: continue
    arm.animation_data.action = act; f0, f1 = act.frame_range; bad = []
    for fr in np.linspace(f0, f1, 8):
        bpy.context.scene.frame_set(int(fr)); dg.update(); P = pos()
        r = np.linalg.norm(P[E_[:, 0]] - P[E_[:, 1]], axis=1) / L0
        bad.append(((r > 1.5) | (r < .5)).mean() * 100)
    res.append(f'{nm}:{max(bad):.2f}')
print('ESTIRA', f.split('/')[-1], ' '.join(res))
