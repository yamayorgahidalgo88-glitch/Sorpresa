# Separa las partes que solo se tocan (rasta con hombro, antebrazo con caja) y tapa el hueco con el color de cada parte, para que no salgan astillas al moverse. Uso: python3 joki_separar.py entrada.glb salida.glb
import bpy, bmesh, sys, os, numpy as np; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import joki_rig as R
bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=sys.argv[1]); ob = next(o for o in bpy.data.objects if o.type == 'MESH'); bpy.context.view_layer.objects.active = ob; ob.select_set(True); bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
bm = bmesh.new(); bm.from_mesh(ob.data); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5); bm.verts.ensure_lookup_table(); bm.faces.ensure_lookup_table(); uv = bm.loops.layers.uv.active
V = np.array([(v.co.x, v.co.z, -v.co.y) for v in bm.verts]); F = np.array([[v.index for v in f.verts] for f in bm.faces]); names, W = R.weights(V); I = names.index
alto = W[:, [I('head'), I('rasta.L'), I('rasta.R')]].sum(1); br = W[:, [I(k) for k in names if k[:3] in ('arm', 'han')]].sum(1); y = V[F][..., 1].mean(1)
mal = (np.ptp(alto[F], 1) > .5) & (br[F].max(1) > .1) | (np.ptp(br[F], 1) > .9) & (y < .27)
cerca = lambda p: bm.verts[int(np.linalg.norm(V - np.array(p), axis=1).argmin())].link_loops[0][uv].uv.copy()
PIEL, PELO, ROJO = cerca((.36, .33, .03)), cerca((.25, .52, .245)), cerca((.195, .2, -.12)); toc = {v for i in np.where(mal)[0] for v in F[i]}
borde = {e for i in np.where(mal)[0] for e in bm.faces[i].edges}; verts = [bm.verts[i] for i in toc]; tipo = {bm.verts[i]: 'pelo' if alto[i] > .5 else 'piel' if br[i] > .5 else 'caja' for i in toc}
bmesh.ops.delete(bm, geom=[bm.faces[i] for i in np.where(mal)[0]], context='FACES')
ed = [e for v in verts if v.is_valid for e in v.link_edges if len(e.link_faces) == 1]; ed = list(set(ed))
r = bmesh.ops.holes_fill(bm, edges=ed, sides=0); r = bmesh.ops.triangulate(bm, faces=r['faces']); n = {}
for f in r['faces']:
    q = [tipo.get(v, 'piel') for v in f.verts]; k = max(set(q), key=q.count); n[k] = n.get(k, 0) + 1; f.smooth = True
    for l in f.loops: l[uv].uv = {'piel': PIEL, 'pelo': PELO, 'caja': ROJO}[k]
print('fuera', mal.sum(), 'tapa', n, 'bordes sueltos', sum(len(e.link_faces) == 1 for e in bm.edges)); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(ob.data); ob.data.update()
bpy.ops.export_scene.gltf(filepath=sys.argv[2], export_format='GLB', use_selection=True, export_image_format='AUTO')
