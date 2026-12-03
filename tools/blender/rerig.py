# Blender (consola): vuelve a montar el esqueleto de un personaje YA animado (assets/models/<x>_anim.glb) con articulaciones
# de verdad (codo, muñeca, rodilla, cuello) y pesos calculados por Blender (calor / "automatic weights"), para que al mover
# un brazo no se estire el torso. Conserva las piezas rígidas que ya iban sueltas (guantes, bomba, planta, bate…).
# uso: blender -b -P rerig.py -- entrada_anim.glb salida.glb definicion_rig.py animaciones.py
import bpy, sys, math, importlib.util, bmesh
import numpy as np
from mathutils import Vector, Quaternion
argv = sys.argv[sys.argv.index('--') + 1:]
SRC, OUT, RIGDEF, ANIMDEF = argv[:4]
def load(p, n):
    sp = importlib.util.spec_from_file_location(n, p); m = importlib.util.module_from_spec(sp); sp.loader.exec_module(m); return m
R = load(RIGDEF, 'rigdef'); A = load(ANIMDEF, 'animdef')
B = lambda g: Vector((g[0], -g[2], g[1]))
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=SRC)
meshes = [o for o in bpy.context.scene.objects if o.type == 'MESH']
for o in bpy.context.scene.objects: o.select_set(o in meshes)
bpy.context.view_layer.objects.active = meshes[0]
for o in meshes:
    for m in list(o.modifiers): o.modifiers.remove(m)
bpy.ops.object.parent_clear(type='CLEAR_KEEP_TRANSFORM')
if len(meshes) > 1: bpy.ops.object.join()
ob = bpy.context.view_layer.objects.active
for o in list(bpy.context.scene.objects):
    if o != ob: bpy.data.objects.remove(o, do_unlink=True)
bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
# el glTF parte los vértices en las costuras de la textura: se vuelven a unir (las UV van por esquina, no se pierden)
bm = bmesh.new(); bm.from_mesh(ob.data); n0 = len(bm.verts); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=getattr(R, 'MERGE', 4e-4)); bm.to_mesh(ob.data); bm.free(); ob.data.update()
print('unidos', n0, '->', len(ob.data.vertices))
nv = len(ob.data.vertices)
co = np.zeros(nv * 3); ob.data.vertices.foreach_get('co', co); co = co.reshape(-1, 3)
G = np.stack([co[:, 0], co[:, 2], -co[:, 1]], 1)          # posiciones en ejes glTF
print('vertices', nv, 'alto', round(G[:, 1].max() - G[:, 1].min(), 3))
# pesos antiguos (para piezas rígidas que se conservan)
old = {vg.name: np.zeros(nv) for vg in ob.vertex_groups}
idx2name = {vg.index: vg.name for vg in ob.vertex_groups}
for v in ob.data.vertices:
    for g in v.groups: old[idx2name[g.group]][v.index] = g.weight
for vg in list(ob.vertex_groups): ob.vertex_groups.remove(vg)
# esqueleto
ad = bpy.data.armatures.new('rig'); arm = bpy.data.objects.new('rig', ad); bpy.context.scene.collection.objects.link(arm)
bpy.context.view_layer.objects.active = arm; bpy.ops.object.mode_set(mode='EDIT')
RT = getattr(R, 'ROOT', (0, 0, 0)); rb = ad.edit_bones.new('root'); rb.head = B(RT); rb.tail = B((RT[0], RT[1] + .08, RT[2])); rb.use_deform = False
for name, (h, t, par) in R.BONES.items():
    eb = ad.edit_bones.new(name); eb.head = B(h); eb.tail = B(t)
for name, (h, t, par) in R.BONES.items():
    ad.edit_bones[name].parent = ad.edit_bones[par or 'root']
    if par and (Vector(ad.edit_bones[par].tail) - Vector(ad.edit_bones[name].head)).length < 1e-4: ad.edit_bones[name].use_connect = True
for n in getattr(R, 'NODEFORM', []): ad.edit_bones[n].use_deform = False
bpy.ops.object.mode_set(mode='OBJECT')
# pesos automáticos (calor). El cálculo falla en modelos pequeños: se hace sobre copias 10 veces más grandes
K = 10.0
tm = ob.copy(); tm.data = ob.data.copy(); bpy.context.scene.collection.objects.link(tm); tm.scale = (K, K, K)
ta = arm.copy(); ta.data = arm.data.copy(); bpy.context.scene.collection.objects.link(ta); ta.scale = (K, K, K)
bpy.ops.object.select_all(action='DESELECT'); tm.select_set(True); bpy.context.view_layer.objects.active = tm; bpy.ops.object.transform_apply(scale=True)
bpy.ops.object.select_all(action='DESELECT'); ta.select_set(True); bpy.context.view_layer.objects.active = ta; bpy.ops.object.transform_apply(scale=True)
bpy.ops.object.select_all(action='DESELECT'); tm.select_set(True); ta.select_set(True); bpy.context.view_layer.objects.active = ta
bpy.ops.object.parent_set(type='ARMATURE_AUTO')
for vg in tm.vertex_groups: ob.vertex_groups.new(name=vg.name)
gmap = {vg.index: vg.name for vg in tm.vertex_groups}
for v in tm.data.vertices:
    for g in v.groups: ob.vertex_groups[gmap[g.group]].add([v.index], g.weight, 'REPLACE')
bpy.data.objects.remove(tm, do_unlink=True); bpy.data.objects.remove(ta, do_unlink=True)
ob.parent = arm; md = ob.modifiers.new('arm', 'ARMATURE'); md.object = arm
names = [n for n in R.BONES if n not in getattr(R, 'NODEFORM', [])]
W = np.zeros((nv, len(names)))
gi = {vg.index: vg.name for vg in ob.vertex_groups}
for v in ob.data.vertices:
    for g in v.groups:
        n = gi[g.group]
        if n in names: W[v.index, names.index(n)] = g.weight
# vértices sin peso (el cálculo de calor falla en mallas no cerradas): hueso más cercano, suavizado
def segd(P, a, b):
    a = np.array(a); b = np.array(b); d = b - a; t = np.clip(((P - a) @ d) / max(d @ d, 1e-9), 0, 1); return np.linalg.norm(P - (a + t[:, None] * d), axis=1)
D = np.stack([segd(G, *R.BONES[n][:2]) for n in names], 1)
miss = W.sum(1) < 1e-3; print('sin peso (calor):', int(miss.sum()), 'de', nv)
fall = np.exp(-(D / getattr(R, 'SIGMA', .05)) ** 2) + 1e-9
W[miss] = fall[miss]
# limitar a 3 huesos por vértice y que un hueso no "toque" zonas lejanas de él (evita tirones del torso desde el brazo)
far = D > np.maximum(getattr(R, 'REACH', .22), D.min(1, keepdims=True) + .04); W[far] = 0   # ningún hueso mueve zonas lejanas de él (orejas, costados…)
z = W.sum(1) < 1e-4; W[z] = fall[z] * ~far[z]; W[z & (W.sum(1) < 1e-9)] = fall[z & (W.sum(1) < 1e-9)]
# cabeza: lo que está por encima del cuello y más cerca de la cabeza que de cualquier brazo va solo con la cabeza (orejas, pelo…)
if getattr(R, 'HEAD_LOCK', True) and 'head' in names:
    hy = R.BONES['head'][0][1] + getattr(R, 'HEAD_PAD', .02); hi = names.index('head')
    Dh = D.copy(); Dh[:, hi] -= getattr(R, 'HEAD_BIAS', .05)
    m = (G[:, 1] > hy) & (Dh.argmin(1) == hi); W[m] = 0; W[m, hi] = 1; print('cabeza', int(m.sum()))
# piezas rígidas conservadas
KEEPD = getattr(R, 'KEEP', {}); KEEPD = KEEPD if isinstance(KEEPD, dict) else {b: b for b in KEEPD}
for newb, oldb in KEEPD.items():
    if oldb in old:
        m = old[oldb] > .95; W[m] = 0; W[m, names.index(newb)] = 1; print('rígida', newb, '<-', oldb, int(m.sum()))
for newb, fn in getattr(R, 'FORCE', {}).items():
    m = np.asarray(fn(G), bool); W[m] = 0; W[m, names.index(newb)] = 1; print('forzada', newb, int(m.sum()))
for newb, fn, k in getattr(R, 'MIX', []):   # zonas que siguen en parte a otro hueso (hombreras con el pecho…)
    m = np.asarray(fn(G), bool); W[m] = W[m] / np.maximum(W[m].sum(1, keepdims=True), 1e-9) * (1 - k); W[m, names.index(newb)] += k; print('mezcla', newb, k, int(m.sum()))
# suavizado en la malla (2 pasadas) salvo piezas rígidas
bm = bmesh.new(); bm.from_mesh(ob.data); bm.verts.ensure_lookup_table()
nb = [[e.other_vert(v).index for e in v.link_edges] for v in bm.verts]; bm.free()
rigid = np.zeros(nv, bool)
for newb, oldb in KEEPD.items():
    if oldb in old: rigid |= old[oldb] > .95
for _ in range(getattr(R, 'SMOOTH', 2)):
    W2 = W.copy()
    for i in range(nv):
        if rigid[i] or not nb[i]: continue
        W2[i] = .5 * W[i] + .5 * W[nb[i]].mean(0)
    W = W2
if getattr(R, 'WEIGHTS', 'heat') == 'old':   # conservar los pesos que ya tenía (solo cambian las animaciones)
    W = np.stack([old.get(n, np.zeros(nv)) for n in names], 1) + 1e-9
top = np.argsort(-W, 1)[:, 3:]; np.put_along_axis(W, top, 0, 1)
W /= W.sum(1, keepdims=True)
for vg in list(ob.vertex_groups): ob.vertex_groups.remove(vg)
for j, n in enumerate(names):
    vg = ob.vertex_groups.new(name=n); idx = np.where(W[:, j] > .005)[0]
    for i in idx: vg.add([int(i)], float(W[i, j]), 'REPLACE')
# brazos más naturales: el hombro no gira más de ARM_LIMIT grados por eje; lo que sobra lo hace el codo (hueso hijo), si lo hay
LIM = getattr(R, 'ARM_LIMIT', 70)
child = {}
for n, (h, t, par) in R.BONES.items():
    if par: child.setdefault(par, n)
for clip, keys in A.CLIPS.items():
    for t, pose in keys:
        for side in ('R', 'L'):
            an = 'arm.' + side
            if an not in pose: continue
            rots = []; extra = []
            for ax, deg in pose[an]:
                if abs(deg) > LIM: extra.append((ax, deg - LIM * (1 if deg > 0 else -1))); deg = LIM * (1 if deg > 0 else -1)
                rots.append((ax, deg))
            pose[an] = rots
            ch = child.get(an)
            if extra and ch and ch in R.BONES and getattr(R, 'ARM_TO_ELBOW', True):
                pose[ch] = list(pose.get(ch, [])) + [(ax, d * .6) for ax, d in extra]
for _a in list(bpy.data.actions): bpy.data.actions.remove(_a)   # fuera las animaciones viejas importadas
# animaciones (mismo formato que animar.py)
FPS = 30; bpy.context.scene.render.fps = FPS
arm.animation_data_create()
def qworld(rots):
    q = Quaternion()
    for ax, deg in rots: q = Quaternion(B(ax).normalized(), math.radians(deg)) @ q
    return q
for clip, keys in A.CLIPS.items():
    act = bpy.data.actions.new(clip); act.use_fake_user = True; arm.animation_data.action = act
    bones = set(['root']) | {b for _, pose in keys for b in pose if b != 'loc'}
    prevq = {}
    for t, pose in keys:
        f = round(t * FPS) + 1
        for bn in bones:
            pb = arm.pose.bones[bn]; pb.rotation_mode = 'QUATERNION'
            M = pb.bone.matrix_local.to_3x3(); qw = qworld(pose.get(bn, []))
            q = (M.inverted() @ qw.to_matrix() @ M).to_quaternion()
            if bn in prevq and prevq[bn].dot(q) < 0: q = Quaternion((-q.w, -q.x, -q.y, -q.z))
            prevq[bn] = q.copy(); pb.rotation_quaternion = q; pb.keyframe_insert('rotation_quaternion', frame=f)
            if bn == 'root': pb.location = M.inverted() @ B(pose.get('loc', (0, 0, 0))); pb.keyframe_insert('location', frame=f)
    for fc in act.fcurves:
        for k in fc.keyframe_points: k.interpolation = A.INTERP.get(clip, 'BEZIER')
arm.animation_data.action = None
for o in bpy.context.scene.objects: o.select_set(True)
bpy.ops.export_scene.gltf(filepath=OUT, export_format='GLB', use_selection=True, export_animations=True, export_animation_mode='ACTIONS',
    export_force_sampling=True, export_image_format='JPEG', export_jpeg_quality=88, export_apply=False, export_yup=True, export_morph=False, export_skins=True)
print('OK', OUT)
