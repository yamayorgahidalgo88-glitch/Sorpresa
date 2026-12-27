# Parte un personaje de armadura en piezas RÍGIDAS (una por hueso), tapa los cortes en oscuro y mete bolas oscuras en las articulaciones.
# Así puede mover los brazos de verdad sin estirarse. Uso: python3 piezas.py entrada.glb salida.glb definicion_rig.py   (luego animar.py con UNIR=0)
# La definición del rig necesita weights(P), OSCURO (punto del modelo cuya textura es negra) y BOLAS [(hueso, centro, radio)].
import bpy, bmesh, sys, os, importlib.util, json, numpy as np
from mathutils import Vector, Matrix
SRC, OUT, RD = sys.argv[1:4]
sp = importlib.util.spec_from_file_location('r', RD); R = importlib.util.module_from_spec(sp); sp.loader.exec_module(R)
bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=SRC)
ob = next(o for o in bpy.data.objects if o.type == 'MESH'); bpy.context.view_layer.objects.active = ob; ob.select_set(True); bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
NF = int(sys.argv[4]) if len(sys.argv) > 4 else 26000
bm = bmesh.new(); bm.from_mesh(ob.data); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5); bm.to_mesh(ob.data); bm.free()
md = ob.modifiers.new('d', 'DECIMATE'); md.ratio = min(1, NF / len(ob.data.polygons)); bpy.ops.object.modifier_apply(modifier='d')
bm = bmesh.new(); bm.from_mesh(ob.data); 
for eje, v in getattr(R, 'CORTES', []):   # planos de corte (ejes glTF): bordes rectos y limpios
    no = {'x': (1, 0, 0), 'y': (0, 0, 1), 'z': (0, -1, 0)}[eje]
    bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], dist=1e-5, plane_co=Vector(no) * v, plane_no=no)
bmesh.ops.triangulate(bm, faces=bm.faces); bm.verts.ensure_lookup_table(); bm.faces.ensure_lookup_table(); uv = bm.loops.layers.uv.active
P = lambda c: np.array([c.x, c.z, -c.y])
Q0 = np.array([P(v.co) for v in bm.verts]); names, W = R.weights(Q0)
F = np.array([[v.index for v in f.verts] for f in bm.faces]); nb = [[g.index for e in f.edges for g in e.link_faces if g is not f] for f in bm.faces]
S = R.weights(Q0[F].mean(1))[1] if hasattr(R, 'CORTES') else W[F].sum(1); S /= S.sum(1, keepdims=True)
for _ in range(getattr(R, 'ALISAR', 6)): S = np.array([.5 * S[i] + .5 * S[n].mean(0) if n else S[i] for i, n in enumerate(nb)])
lab = S.argmax(1)
if hasattr(R, 'semillas'):   # cortes invisibles: por la tela oscura y los pliegues (corte_minimo.py)
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from corte_minimo import etiquetas
    im = next(n.image for n in ob.data.materials[0].node_tree.nodes if n.type == 'TEX_IMAGE'); w, h = im.size; px = np.array(im.pixels[:], np.float32).reshape(h, w, 4)
    def mira(U): return px[(U[:, 1] % 1 * h).astype(int) % h, (U[:, 0] % 1 * w).astype(int) % w, :3]
    K = np.array([[l[uv].uv[:] for l in f.loops] for f in bm.faces]); m_ = K.mean(1); co = np.max([mira(m_)] + [mira(K[:, k] * .8 + m_ * .2) for k in range(3)], 0)   # oscura solo si TODA la cara lo es
    lab = np.array([names.index(k) for k in etiquetas(Q0, F, np.array([P(f.normal) for f in bm.faces]), co, *(R.semillas(Q0[F].mean(1), co) if R.semillas.__code__.co_argcount > 1 else R.semillas(Q0[F].mean(1))))])
for _ in range(3):   # islitas sueltas: se unen a la pieza de alrededor
    seen = np.full(len(lab), -1); comps = []
    for i in range(len(lab)):
        if seen[i] >= 0: continue
        st = [i]; seen[i] = len(comps); c = []
        while st:
            j = st.pop(); c.append(j)
            for k in nb[j]:
                if seen[k] < 0 and lab[k] == lab[i]: seen[k] = len(comps); st.append(k)
        comps.append(c)
    for c in comps:
        if len(c) > getattr(R, 'ISLA', 250): continue
        o = [lab[k] for j in c for k in nb[j] if lab[k] != lab[c[0]]]
        if o: lab[c] = np.bincount(o).argmax()
Q = np.array([P(v.co) for v in bm.verts]); dk = bm.verts[int(np.linalg.norm(Q - np.array(R.OSCURO), axis=1).argmin())].link_loops[0][uv].uv.copy()
me = bmesh.new(); ul = me.loops.layers.uv.new('UVMap'); bl = me.verts.layers.int.new('hueso')
for j, n in enumerate(names):
    fs = np.where(lab == j)[0]
    if not len(fs): continue
    mp = {}; cen = Vector(np.mean([bm.verts[v].co for v in np.unique(F[fs])], 0))
    borde = set()
    for i in fs:
        for e in bm.faces[i].edges:
            if any(lab[g.index] != j for g in e.link_faces): borde |= {v.index for v in e.verts}
    for i in fs:
        for v in F[i]:
            if v not in mp:
                co = bm.verts[v].co.copy()
                if v in borde: co += (cen - co).normalized() * 6e-4
                if hasattr(R, 'semillas'): co = bm.verts[v].co.copy() + ((cen - bm.verts[v].co).normalized() * getattr(R, 'ENCOGER', 0) if v in borde else Vector())   # sin encoger (o solo ENCOGER): así no queda raya
                w = me.verts.new(co); w[bl] = j; mp[v] = w
        f = me.faces.new([mp[v] for v in F[i]]); f.smooth = True
        for a, b in zip(f.loops, bm.faces[i].loops): a[ul].uv = b[uv].uv
    B = {}
    for w in mp.values():
        for e in w.link_edges:
            if len(e.link_faces) == 1: B[e] = 1
    r = bmesh.ops.holes_fill(me, edges=list(B), sides=0); r2 = bmesh.ops.triangulate(me, faces=r['faces'])
    for f in r2['faces']:
        f.smooth = False
        for l in f.loops: l[ul].uv = dk
    print(n, len(fs), 'tapa', len(r2['faces']))
for h, c, rad in R.BOLAS:
    rs = rad if isinstance(rad, tuple) else (rad,) * 3
    g = bmesh.ops.create_uvsphere(me, u_segments=12, v_segments=8, radius=1, matrix=Matrix.Translation((c[0], -c[2], c[1])) @ Matrix.Diagonal((rs[0], rs[2], rs[1], 1)))
    for v in g['verts']:
        v[bl] = names.index(h)
        for f in v.link_faces:
            f.smooth = True
            for l in f.loops: l[ul].uv = dk
me.to_mesh(ob.data); ob.data.update()
# los huesos viajan al siguiente paso en un fichero al lado (posición -> hueso)
np.savez(OUT + '.npz', P=np.array([P(v.co) for v in me.verts]), L=np.array([v[bl] for v in me.verts]))
bpy.ops.export_scene.gltf(filepath=OUT, export_format='GLB', use_selection=True, export_image_format='AUTO')
