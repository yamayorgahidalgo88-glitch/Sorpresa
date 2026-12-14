# Saca un pétalo suelto de nelu_loto.glb y lo exporta como nelu_petalo.glb con la punta hacia +Z (para volar como una flecha).
import bpy, sys, bmesh, numpy as np
src, out = sys.argv[-2], sys.argv[-1]
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=src)
o = [x for x in bpy.data.objects if x.type == 'MESH'][0]
bpy.context.view_layer.objects.active = o; o.select_set(True)
bm = bmesh.new(); bm.from_mesh(o.data); bm.verts.ensure_lookup_table()
seen = set(); parts = []
for v in bm.verts:
    if v.index in seen: continue
    st = [v]; comp = []; seen.add(v.index)
    while st:
        x = st.pop(); comp.append(x.index)
        for e in x.link_edges:
            w = e.other_vert(x)
            if w.index not in seen: seen.add(w.index); st.append(w)
    P = np.array([bm.verts[i].co[:] for i in comp]); ext = P.max(0) - P.min(0)
    parts.append((len(comp), comp, ext))
# pétalo: pieza grande y alargada
best = max(parts, key=lambda p: p[0] * (sorted(p[2])[2] / max(1e-6, sorted(p[2])[1])))
keep = set(best[1])
for i, p in enumerate(sorted(parts, key=lambda p: -p[0])[:6]): print('PARTE', p[0], np.round(p[2], 3))
bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.index not in keep], context='VERTS')
P = np.array([v.co[:] for v in bm.verts]); P -= P.mean(0)
# eje largo -> +Z (PCA)
w, V = np.linalg.eigh(np.cov(P.T)); ax = V[:, 2]; P2 = P @ V[:, ::-1]  # columnas: largo, medio, corto
tip = P2[:, 0]; 
if np.abs(tip.max()) < np.abs(tip.min()): P2[:, 0] *= -1; P2[:, 1] *= -1
# ejes Blender: largo -> -Y (glTF +Z), medio -> X, corto (grosor) -> Z (glTF Y, plano)
for v, q in zip(bm.verts, P2): v.co = (q[1], -q[0], q[2])
bm.to_mesh(o.data); o.data.update()
print('PETALO', len(keep), np.round(P2.max(0) - P2.min(0), 3))
bpy.ops.export_scene.gltf(filepath=out, export_format='GLB', use_selection=True, export_animations=False)
