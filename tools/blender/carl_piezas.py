# Carl: de qué hueso es cada trozo suelto del modelo (cabeza, dados del brazo, mano…). Uso: python3 -I carl_piezas.py entregables/carl/carl_reducido.glb piezas.npz ligero.glb → luego PIEZAS=piezas.npz animar.py -- ligero.glb … 99999 1024
import bpy, sys, numpy as np
from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components as cc; from scipy.spatial import cKDTree
bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=sys.argv[1]); P = []; E = []; o = 0
import bmesh
me = [x for x in bpy.data.objects if x.type == 'MESH']; me[0].select_set(True); bpy.context.view_layer.objects.active = me[0]; bpy.ops.object.parent_clear(type='CLEAR_KEEP_TRANSFORM'); bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
bm = bmesh.new(); bm.from_mesh(me[0].data); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5); bm.to_mesh(me[0].data); bm.free(); md = me[0].modifiers.new('d', 'DECIMATE'); md.ratio = 34000 / len(me[0].data.polygons); bpy.ops.object.modifier_apply(modifier='d')   # aligerar ANTES de repartir: así ningún triángulo queda entre dos huesos
ob = me[0]; Q = np.array([v.co for v in ob.data.vertices]); a, b = Q.min(0), Q.max(0); k = b[2] - a[2]; G = lambda x, y, z: np.array([(a[0] + b[0]) / 2 + x * k, (a[1] + b[1]) / 2 - z * k, a[2] + y * k])   # relleno bajo la camisa: al levantar el brazo no se ve el hueco
bm = bmesh.new(); bm.from_mesh(ob.data); uv = bm.loops.layers.uv.active; bm.verts.ensure_lookup_table(); t = G(0, .55, -.2); luv = bm.verts[int(np.linalg.norm(Q - t, axis=1).argmin())].link_loops[0][uv].uv.copy()
r = bmesh.ops.create_icosphere(bm, subdivisions=3, radius=1); c = G(-.005, .53, -.012)
for v in r['verts']:
    q = np.sign(v.co) * np.abs(np.array(v.co)) ** .7; v.co = c + q * np.array([.122, .095, .13]) * k
    for l in v.link_loops: l[uv].uv = luv
bm.to_mesh(ob.data); bm.free()
bpy.ops.export_scene.gltf(filepath=sys.argv[3], export_format='GLB', export_image_format='AUTO', export_normals=False)
for ob in bpy.data.objects:
    if ob.type != 'MESH': continue
    v = np.array([ob.matrix_world @ x.co for x in ob.data.vertices]); P.append(v); E.append(np.array([x.vertices[:] for x in ob.data.edges]) + o); o += len(v)
P = np.concatenate(P); E = np.concatenate(E); lo, hi = P.min(0), P.max(0); P = (P - [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, lo[2]]) / (hi[2] - lo[2]); P = np.c_[P[:, 0], P[:, 2], -P[:, 1]]
_, i = np.unique(np.round(P, 5), axis=0, return_inverse=True); i = i.ravel(); n = i.max() + 1; _, l = cc(coo_matrix((np.ones(len(E)), (i[E[:, 0]], i[E[:, 1]])), (n, n)), False); L = l[i]; nc = np.bincount(L)
N = ['head', 'pant', 'arm.R', 'hand.R', 'arm.L', 'hand.L', 'hips', 'chest', 'leg.R', 'leg.L', 'dadoA', 'dadoB']; T = np.full(len(P), -1)
C = {'head': (0, .84), 'pant': (0, .27), 'arm.R': (-.235, .535), 'hand.R': (-.30, .323), 'hand.L': (.272, .389), 'hips': (.087, .355), 'chest': (0, .534), 'leg.R': (-.143, .083), 'leg.L': (.133, .083), 'arm.L': (.178, .568)}
gr = [c for c in np.argsort(-nc) if nc[c] >= 420 and P[L == c][:, 0].min() < .28][:14]
for c in gr:
    q = P[L == c]; m = (q.min(0) + q.max(0)) / 2; b = min(C, key=lambda k: np.hypot(m[0] - C[k][0], m[1] - C[k][1])); T[L == c] = N.index(b); print(nc[c], m.round(3), b)
for c in np.unique(L):   # los dos dados que flotan y las motitas sueltas (con el trozo grande más cercano)
    k = L == c
    if T[k][0] >= 0: continue
    q = P[k]; m = q.mean(0)
    if m[0] > .30 and m[1] > .415 and q[:, 0].min() > .28: T[k] = N.index('dadoA' if m[1] > .545 else 'dadoB')
g = T >= 0; t = cKDTree(P[g]); f = T[g]
for c in np.unique(L):
    k = L == c
    if T[k][0] < 0: T[k] = np.bincount(f[t.query(P[k])[1]]).argmax()
print({n: int((T == j).sum()) for j, n in enumerate(N)}); np.savez(sys.argv[2], P=P, L=T, N=np.array(N))
