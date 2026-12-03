# Blender (consola): recalcula los PESOS de un personaje ya animado sin tocar su esqueleto ni sus animaciones.
# Pesos de Blender por calor (sobre una copia 10x más grande, porque en modelos pequeños falla), con:
#  - vértices de la textura unidos (el glTF los parte en las costuras y entonces el cálculo falla),
#  - la cabeza solo con la cabeza, ningún hueso moviendo zonas lejanas, suavizado y máx. 3 huesos por vértice,
#  - piezas rígidas (guantes, bomba, planta, ruedas…) tal como estaban.
# uso: blender -b -P repesar.py -- entrada_anim.glb salida.glb [ajustes.py]
import bpy, sys, bmesh, importlib.util
import numpy as np
from mathutils import Vector
argv = sys.argv[sys.argv.index('--') + 1:]
SRC, OUT = argv[:2]
class _O: pass
R = _O()
if len(argv) > 2:
    sp = importlib.util.spec_from_file_location('aj', argv[2]); R = importlib.util.module_from_spec(sp); sp.loader.exec_module(R)
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=SRC)
arm = next(o for o in bpy.context.scene.objects if o.type == 'ARMATURE')
ob = next(o for o in bpy.context.scene.objects if o.type == 'MESH' and any(m.type == 'ARMATURE' for m in o.modifiers))
others = [o for o in bpy.context.scene.objects if o.type == 'MESH' and o != ob]
print('malla', ob.name, len(ob.data.vertices), 'huesos', [b.name for b in arm.data.bones], 'otras', [o.name for o in others])
# unir vértices partidos por las costuras (conserva grupos y UV)
bm = bmesh.new(); bm.from_mesh(ob.data); n0 = len(bm.verts); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=getattr(R, 'MERGE', 1e-5)); bm.to_mesh(ob.data); bm.free(); ob.data.update()
nv = len(ob.data.vertices); print('unidos', n0, '->', nv)
bones = [b.name for b in arm.data.bones if b.use_deform and b.name != 'root']
old = np.zeros((nv, len(bones)))
gi = {vg.index: vg.name for vg in ob.vertex_groups}
for v in ob.data.vertices:
    for g in v.groups:
        n = gi[g.group]
        if n in bones: old[v.index, bones.index(n)] = g.weight
# posiciones en reposo (espacio del mundo) de vértices y huesos
arm.data.pose_position = 'REST'; bpy.context.view_layer.update()
Mw = ob.matrix_world
co = np.array([tuple(Mw @ v.co) for v in ob.data.vertices])
Aw = arm.matrix_world
seg = {b.name: (np.array(Aw @ b.head_local), np.array(Aw @ b.tail_local)) for b in arm.data.bones}
H = co[:, 2].max() - co[:, 2].min(); z0 = co[:, 2].min()
print('alto', round(H, 3))
def segd(P, a, b):
    d = b - a; t = np.clip(((P - a) @ d) / max(d @ d, 1e-12), 0, 1); return np.linalg.norm(P - (a + t[:, None] * d), axis=1)
D = np.stack([segd(co, *seg[n]) for n in bones], 1) / H
# pesos por calor en copias 10x
K = 10.0
tm = ob.copy(); tm.data = ob.data.copy(); tm.modifiers.clear(); tm.parent = None; tm.matrix_world = Mw.copy(); bpy.context.scene.collection.objects.link(tm)
for vg in list(tm.vertex_groups): tm.vertex_groups.remove(vg)
ta = arm.copy(); ta.data = arm.data.copy(); ta.animation_data_clear(); bpy.context.scene.collection.objects.link(ta)
ta.data.pose_position = 'REST'
for o in (tm, ta):
    o.scale = (o.scale[0] * K, o.scale[1] * K, o.scale[2] * K); o.location = o.location * K
bpy.context.view_layer.update()
for o in (tm, ta):
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o; bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
import numpy as _n
_c = _n.array([tuple(tm.matrix_world @ v.co) for v in tm.data.vertices]); print('DBG malla', _c.min(0).round(2), _c.max(0).round(2))
print('DBG huesos', [(b.name, tuple(round(x, 2) for x in (ta.matrix_world @ b.head_local))) for b in ta.data.bones])
bpy.ops.object.select_all(action='DESELECT'); tm.select_set(True); ta.select_set(True); bpy.context.view_layer.objects.active = ta
bpy.ops.object.parent_set(type='ARMATURE_AUTO')
W = np.zeros((nv, len(bones))); g2 = {vg.index: vg.name for vg in tm.vertex_groups}
for v in tm.data.vertices:
    for g in v.groups:
        n = g2[g.group]
        if n in bones: W[v.index, bones.index(n)] = g.weight
bpy.data.objects.remove(tm, do_unlink=True); bpy.data.objects.remove(ta, do_unlink=True)
miss = W.sum(1) < 1e-3; print('sin peso (calor):', int(miss.sum()))
fall = np.exp(-(D / getattr(R, 'SIGMA', .05)) ** 2) + 1e-9
W[miss] = fall[miss]
far = D > np.maximum(getattr(R, 'REACH', .22), D.min(1, keepdims=True) + .04); W[far] = 0
z = W.sum(1) < 1e-4; W[z] = fall[z]
# cabeza: por encima del cuello, si lo más cercano es la cabeza, solo cabeza
if 'head' in bones and getattr(R, 'HEAD_LOCK', True):
    hi = bones.index('head'); hy = seg['head'][0][2] + getattr(R, 'HEAD_PAD', .02) * H
    Dh = D.copy(); Dh[:, hi] -= getattr(R, 'HEAD_BIAS', .05)   # la cabeza 'gana' cerca del cuello (bigote, orejas, pelo)
    m = (co[:, 2] > hy) & (Dh.argmin(1) == hi); W[m] = 0; W[m, hi] = 1; print('cabeza', int(m.sum()))
# piezas rígidas: los vértices que antes eran 100% de estos huesos se quedan así
rigid = np.zeros(nv, bool)
for b in getattr(R, 'KEEP', []):
    if b in bones:
        m = old[:, bones.index(b)] > .95; W[m] = 0; W[m, bones.index(b)] = 1; rigid |= m; print('rígida', b, int(m.sum()))
for b, fn in getattr(R, 'FORCE', {}).items():
    P = np.c_[co[:, 0], co[:, 2] - z0, -co[:, 1]] / H     # glTF: x, y arriba, z delante (alto 1)
    m = np.asarray(fn(P), bool) & ~rigid; W[m] = 0; W[m, bones.index(b)] = 1; print('forzada', b, int(m.sum()))
for b, fn, k in getattr(R, 'MIX', []):
    P = np.c_[co[:, 0], co[:, 2] - z0, -co[:, 1]] / H
    m = np.asarray(fn(P), bool) & ~rigid; W[m] = W[m] / np.maximum(W[m].sum(1, keepdims=True), 1e-9) * (1 - k); W[m, bones.index(b)] += k; print('mezcla', b, int(m.sum()))
# suavizado
bm = bmesh.new(); bm.from_mesh(ob.data); bm.verts.ensure_lookup_table()
nb = [[e.other_vert(v).index for e in v.link_edges] for v in bm.verts]; bm.free()
for _ in range(getattr(R, 'SMOOTH', 2)):
    W2 = W.copy()
    for i in range(nv):
        if rigid[i] or not nb[i]: continue
        W2[i] = .5 * W[i] + .5 * W[nb[i]].mean(0)
    W = W2
top = np.argsort(-W, 1)[:, 3:]; np.put_along_axis(W, top, 0, 1)
W /= W.sum(1, keepdims=True)
for n in bones:
    if n in ob.vertex_groups: ob.vertex_groups.remove(ob.vertex_groups[n])
for j, n in enumerate(bones):
    vg = ob.vertex_groups.new(name=n); idx = np.where(W[:, j] > .005)[0]
    for i in idx: vg.add([int(i)], float(W[i, j]), 'REPLACE')
arm.data.pose_position = 'POSE'
for o in bpy.context.scene.objects: o.select_set(True)
bpy.ops.export_scene.gltf(filepath=OUT, export_format='GLB', use_selection=True, export_animations=True, export_animation_mode='ACTIONS',
    export_force_sampling=True, export_image_format='JPEG', export_jpeg_quality=88, export_apply=False, export_yup=True, export_morph=False, export_skins=True)
print('OK', OUT)
