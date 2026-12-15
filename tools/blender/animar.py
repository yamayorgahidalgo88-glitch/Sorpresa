# Blender (modo consola): monta esqueleto + animaciones sobre un modelo de Meshy y exporta un .glb para el juego.
# uso: blender -b -P animar.py -- entrada.glb salida.glb definicion_rig.py animaciones.py [caras] [textura_px]
import bpy, sys, math, importlib.util
import numpy as np
from mathutils import Vector, Quaternion, Matrix
argv = sys.argv[sys.argv.index('--') + 1:]
SRC, OUT, RIGDEF, ANIMDEF = argv[:4]
NF = int(argv[4]) if len(argv) > 4 else 40000; TEX = int(argv[5]) if len(argv) > 5 else 2048
def load(p, n):
    sp = importlib.util.spec_from_file_location(n, p); m = importlib.util.module_from_spec(sp); sp.loader.exec_module(m); return m
R = load(RIGDEF, 'rigdef'); A = load(ANIMDEF, 'animdef')
B = lambda g: Vector((g[0], -g[2], g[1]))            # glTF (y arriba) -> Blender (z arriba)

bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=SRC)
meshes = [o for o in bpy.context.scene.objects if o.type == 'MESH']
for o in bpy.context.scene.objects: o.select_set(o in meshes)
bpy.context.view_layer.objects.active = meshes[0]
bpy.ops.object.parent_clear(type='CLEAR_KEEP_TRANSFORM')
if len(meshes) > 1: bpy.ops.object.join()
ob = bpy.context.view_layer.objects.active
for o in list(bpy.context.scene.objects):
    if o != ob: bpy.data.objects.remove(o, do_unlink=True)
bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
# modelo que no mira de frente: se gira alrededor del eje vertical (grados, variable de entorno YAW)
import os
_YAW = math.radians(float(os.environ.get('YAW', '0')))
# normalizar: pies en z=0, centrado en x/y, altura 1
co = np.zeros(len(ob.data.vertices) * 3); ob.data.vertices.foreach_get('co', co); co = co.reshape(-1, 3)
if _YAW: _c, _s = math.cos(_YAW), math.sin(_YAW); co[:, :2] = np.c_[co[:, 0] * _c - co[:, 1] * _s, co[:, 0] * _s + co[:, 1] * _c]
lo, hi = co.min(0), co.max(0); co -= [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, lo[2]]; co /= (hi[2] - lo[2])
co[:, 0] -= float(os.environ.get('OX', '0'))   # cuerpo descentrado por un objeto en la mano (látigo, aro...)
ob.data.vertices.foreach_set('co', co.ravel()); ob.data.update()
# unir vértices repetidos (costuras de textura) antes de aligerar: si no, cada isla se simplifica por separado y quedan grietas
if os.environ.get('UNIR', '1') == '1':
    import bmesh
    bm = bmesh.new(); bm.from_mesh(ob.data); n0 = len(bm.verts)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5); bm.to_mesh(ob.data); bm.free(); ob.data.update()
    print('unidos', n0 - len(ob.data.vertices))
# aligerar
nt = sum(len(p.vertices) - 2 for p in ob.data.polygons)
if nt > NF:
    md = ob.modifiers.new('dec', 'DECIMATE'); md.ratio = NF / nt; bpy.ops.object.modifier_apply(modifier='dec')
# material: solo el color (el juego lo pinta sin luces); textura reducida
for mat in ob.data.materials:
    nodes = mat.node_tree.nodes; bsdf = next((n for n in nodes if n.type == 'BSDF_PRINCIPLED'), None)
    if not bsdf: continue
    for inp in ('Metallic', 'Roughness', 'Normal'):
        for l in list(bsdf.inputs[inp].links): mat.node_tree.links.remove(l)
    bsdf.inputs['Metallic'].default_value = 0; bsdf.inputs['Roughness'].default_value = 1
    for n in list(nodes):
        if n.type == 'TEX_IMAGE' and not any(l.to_node == bsdf and l.to_socket.name == 'Base Color' for l in n.outputs[0].links): nodes.remove(n)
        elif n.type == 'NORMAL_MAP' or n.type == 'SEPARATE_COLOR': nodes.remove(n)
    for n in nodes:
        if n.type == 'TEX_IMAGE' and n.image and max(n.image.size) > TEX: n.image.scale(TEX, TEX)
print('caras', len(ob.data.polygons), 'vertices', len(ob.data.vertices))

# esqueleto
ad = bpy.data.armatures.new('rig'); arm = bpy.data.objects.new('rig', ad); bpy.context.scene.collection.objects.link(arm)
bpy.context.view_layer.objects.active = arm; bpy.ops.object.mode_set(mode='EDIT')
rb = ad.edit_bones.new('root'); rb.head = B(R.ROOT); rb.tail = B((R.ROOT[0], R.ROOT[1] + 0.08, R.ROOT[2]))
for name, (h, t, par) in R.BONES.items():
    eb = ad.edit_bones.new(name); eb.head = B(h); eb.tail = B(t)
for name, (h, t, par) in R.BONES.items():
    ad.edit_bones[name].parent = ad.edit_bones[par or 'root']
bpy.ops.object.mode_set(mode='OBJECT')
# pesos
# pieza que debe separarse limpia (p. ej. la plantita de Sevora): se corta de la malla para que al moverla no arrastre la piel
SPLIT = None
def face_lum(bm):
    # brillo medio (0-255) de la textura en el centro de cada cara: sirve para separar piezas por color (p. ej. neumático negro / buje gris)
    img = next((n.image for m_ in ob.data.materials for n in m_.node_tree.nodes if n.type == 'TEX_IMAGE' and n.image), None)
    uvl = bm.loops.layers.uv.active
    if img is None or uvl is None: return np.full(len(bm.faces), 128.0)
    w_, h_ = img.size; px = np.array(img.pixels[:], dtype=np.float32).reshape(h_, w_, -1)[..., :3] * 255
    uv = np.array([np.mean([l[uvl].uv for l in f.loops], axis=0) for f in bm.faces])
    xi = np.clip((uv[:, 0] % 1 * (w_ - 1)).astype(int), 0, w_ - 1); yi = np.clip((uv[:, 1] % 1 * (h_ - 1)).astype(int), 0, h_ - 1)
    global FACE_RGB; FACE_RGB = px[yi, xi]
    return px[yi, xi].mean(1)
FACE_RGB = None
def call_fn(fn, cen, lum, bm=None):
    try: m_ = np.asarray(fn(cen, lum, FACE_RGB), bool) if getattr(fn, 'rgb', False) else np.asarray(fn(cen, lum), bool)
    except TypeError: m_ = np.asarray(fn(cen), bool)
    if bm is not None and getattr(R, 'KEEP_LARGEST', False) and m_.any():   # se queda solo con el trozo conectado más grande (sin restos sueltos del cuerpo)
        bm.faces.ensure_lookup_table(); sel = set(np.where(m_)[0].tolist()); seen = set(); best = []
        for st in sel:
            if st in seen: continue
            comp = []; stack = [st]; seen.add(st)
            while stack:
                i = stack.pop(); comp.append(i)
                for v in bm.faces[i].verts:
                    for f2 in v.link_faces:
                        j = f2.index
                        if j in sel and j not in seen: seen.add(j); stack.append(j)
            if len(comp) > len(best): best = comp
        m_ = np.zeros(len(m_), bool); m_[best] = True
    return m_
if hasattr(R, 'SPLITS'):   # varias piezas a cortar (p. ej. los dos guantes)
    import bmesh
    for k, (bn, pn, fn) in enumerate(R.SPLITS):
        bm = bmesh.new(); bm.from_mesh(ob.data); bm.faces.ensure_lookup_table()
        cen = np.array([[f.calc_center_median()[0], f.calc_center_median()[2], -f.calc_center_median()[1]] for f in bm.faces])
        lum = face_lum(bm)
        sel = [f for f, m_ in zip(bm.faces, call_fn(fn, cen, lum, bm)) if m_]
        bmesh.ops.split(bm, geom=sel + list({e for f in sel for e in f.edges}) + list({v for f in sel for v in f.verts}))
        bm.to_mesh(ob.data); bm.free(); ob.data.update()
    MULTI = []
    bm = bmesh.new(); bm.from_mesh(ob.data); bm.faces.ensure_lookup_table()
    cen = np.array([[f.calc_center_median()[0], f.calc_center_median()[2], -f.calc_center_median()[1]] for f in bm.faces])
    lum = face_lum(bm)
    for bn, pn, fn in R.SPLITS:
        msk = np.zeros(len(ob.data.vertices), bool)
        for f, m_ in zip(bm.faces, call_fn(fn, cen, lum, bm)):
            if m_:
                for v in f.verts: msk[v.index] = True
        MULTI.append((bn, msk)); print('pieza', bn, int(msk.sum()))
    bm.free()
    # encoger cada pieza un pelo hacia su centro para que el exportador no vuelva a soldar el corte
    co = np.zeros(len(ob.data.vertices) * 3); ob.data.vertices.foreach_get('co', co); co = co.reshape(-1, 3)
    for bn, msk in MULTI:
        c0 = co[msk].mean(0); co[msk] = c0 + (co[msk] - c0) * 0.995
    ob.data.vertices.foreach_set('co', co.ravel()); ob.data.update()
elif hasattr(R, 'split_faces'):
    import bmesh
    bm = bmesh.new(); bm.from_mesh(ob.data); bm.faces.ensure_lookup_table()
    cen = np.array([[f.calc_center_median()[0], f.calc_center_median()[2], -f.calc_center_median()[1]] for f in bm.faces])
    mask = call_fn(R.split_faces, cen, face_lum(bm)); sel = [f for f, m_ in zip(bm.faces, mask) if m_]
    bmesh.ops.split(bm, geom=sel + list({e for f in sel for e in f.edges}) + list({v for f in sel for v in f.verts}))
    bm.to_mesh(ob.data); bm.free(); ob.data.update()
    bm = bmesh.new(); bm.from_mesh(ob.data); bm.faces.ensure_lookup_table()
    cen = np.array([[f.calc_center_median()[0], f.calc_center_median()[2], -f.calc_center_median()[1]] for f in bm.faces])
    mask = call_fn(R.split_faces, cen, face_lum(bm)); SPLIT = np.zeros(len(ob.data.vertices), bool); other = np.zeros(len(ob.data.vertices), bool)
    for f, m_ in zip(bm.faces, mask):
        for v in f.verts: (SPLIT if m_ else other)[v.index] = True
    bm.free(); print('pieza separada: vertices', int(SPLIT.sum()), 'compartidos', int((SPLIT & other).sum()))
co = np.zeros(len(ob.data.vertices) * 3); ob.data.vertices.foreach_get('co', co); co = co.reshape(-1, 3)
G = np.stack([co[:, 0], co[:, 2], -co[:, 1]], 1)
VCOL = None
if hasattr(R, 'weights_c') or os.environ.get('DUMP'):   # color de la textura en cada vértice (separar piezas por color: falda, piel, pelo…)
    img = next((n.image for m_ in ob.data.materials for n in m_.node_tree.nodes if n.type == 'TEX_IMAGE' and n.image), None)
    VCOL = np.full((len(G), 3), 128.0)
    if img is not None and ob.data.uv_layers.active:
        w_, h_ = img.size; px = np.array(img.pixels[:], dtype=np.float32).reshape(h_, w_, -1)[..., :3] * 255
        uvd = ob.data.uv_layers.active.data; vi = np.zeros(len(ob.data.loops), int); ob.data.loops.foreach_get('vertex_index', vi)
        uv = np.zeros(len(uvd) * 2); uvd.foreach_get('uv', uv); uv = uv.reshape(-1, 2)
        xi = np.clip((uv[:, 0] % 1 * (w_ - 1)).astype(int), 0, w_ - 1); yi = np.clip((uv[:, 1] % 1 * (h_ - 1)).astype(int), 0, h_ - 1)
        VCOL[vi] = px[yi, xi]
    if os.environ.get('DUMP'): np.savez(os.environ['DUMP'], G=G, C=VCOL)
LAB = None
if hasattr(R, 'weights_i'):   # piezas sueltas de la malla (virutas): etiqueta de isla por vértice (se sueldan los vértices duplicados por UV)
    _, wid = np.unique(np.round(G * 1e4).astype(np.int64), axis=0, return_inverse=True); wid = wid.reshape(-1)
    par = list(range(wid.max() + 1))
    def _f(i):
        while par[i] != i: par[i] = par[par[i]]; i = par[i]
        return i
    for pg in ob.data.polygons:
        vs = [wid[v] for v in pg.vertices]
        for v in vs[1:]: par[_f(v)] = _f(vs[0])
    root_ = np.array([_f(i) for i in range(len(par))]); LAB = root_[wid]
    print('islas', len(np.unique(LAB)))
names, W = R.weights_i(G, LAB) if hasattr(R, 'weights_i') else R.weights_c(G, VCOL) if hasattr(R, 'weights_c') else R.weights(G)
if hasattr(R, 'SPLITS'):
    allm = np.zeros(len(W), bool)
    for bn, msk in MULTI: j = names.index(bn); W[~msk, j] = 0; W[msk] = 0; W[msk, j] = 1; allm |= msk   # el hueso de la pieza solo mueve la pieza
    z = W.sum(1) < 1e-6; W[z, names.index('chest') if 'chest' in names else 0] = 1
    W /= W.sum(1, keepdims=True)
if SPLIT is not None:
    j = names.index(R.SPLIT_BONE)
    W[SPLIT] = 0; W[SPLIT, j] = 1
    W[~SPLIT, j] = 0; z = W[~SPLIT].sum(1) < 1e-6; idx = np.where(~SPLIT)[0][z]; W[idx, names.index(R.SPLIT_PARENT)] = 1
    W /= W.sum(1, keepdims=True)
for j, n in enumerate(names):
    vg = ob.vertex_groups.new(name=n); idx = np.where(W[:, j] > 0.01)[0]
    for i in idx: vg.add([int(i)], float(W[i, j]), 'REPLACE')
ob.parent = arm; md = ob.modifiers.new('arm', 'ARMATURE'); md.object = arm

# animaciones: rotaciones dadas en ejes del mundo glTF (x: izquierda del personaje, y: arriba, z: delante)
FPS = 30; bpy.context.scene.render.fps = FPS
arm.animation_data_create()
def qworld(rots):
    q = Quaternion()
    for ax, deg in rots: q = Quaternion(B(ax).normalized(), math.radians(deg)) @ q
    return q
for clip, keys in A.CLIPS.items():
    act = bpy.data.actions.new(clip); act.use_fake_user = True; arm.animation_data.action = act
    bones = set(['root']) | {b for _, pose in keys for b in pose if not b.startswith('loc')} | {b[4:] for _, pose in keys for b in pose if b.startswith('loc:')}
    lbones = {b[4:] for _, pose in keys for b in pose if b.startswith('loc:')}   # huesos que también se desplazan ('loc:hueso')
    prevq = {}
    for t, pose in keys:
        f = round(t * FPS) + 1
        for bn in bones:
            pb = arm.pose.bones[bn]; pb.rotation_mode = 'QUATERNION'
            M = pb.bone.matrix_local.to_3x3()
            qw = qworld(pose.get(bn, []))
            q = (M.inverted() @ qw.to_matrix() @ M).to_quaternion()
            if bn in prevq and prevq[bn].dot(q) < 0: q = Quaternion((-q.w, -q.x, -q.y, -q.z))   # misma rama que la clave anterior (giros de más de 180°: ruedas)
            prevq[bn] = q.copy(); pb.rotation_quaternion = q
            pb.keyframe_insert('rotation_quaternion', frame=f)
            if bn == 'root':
                pb.location = M.inverted() @ B(pose.get('loc', (0, 0, 0))); pb.keyframe_insert('location', frame=f)
            elif bn in lbones:
                pb.location = M.inverted() @ B(pose.get('loc:' + bn, (0, 0, 0))); pb.keyframe_insert('location', frame=f)
    try: fcs = list(act.fcurves)                                    # Blender 4.x
    except AttributeError: fcs = [fc for l in act.layers for st in l.strips for cb in st.channelbags for fc in cb.fcurves]   # Blender 5.x
    for fc in fcs:
        for k in fc.keyframe_points: k.interpolation = A.INTERP.get(clip, 'BEZIER')
arm.animation_data.action = None
for o in bpy.context.scene.objects: o.select_set(True)
kw = dict(filepath=OUT, export_format='GLB', use_selection=True, export_animations=True, export_animation_mode='ACTIONS', export_force_sampling=True,
          export_image_format='JPEG', export_apply=False, export_yup=True, export_morph=False, export_skins=True)
try: bpy.ops.export_scene.gltf(**kw, export_jpeg_quality=85)
except TypeError: bpy.ops.export_scene.gltf(**kw)
print('OK', OUT)
