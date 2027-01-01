# Quita las manchas claras de la pintura de Amon-Ra (espalda, bajo el tocado, y puño izquierdo). Uso: python3.11 amonra_pintura.py entrada.glb salida.glb (modelo ya normalizado)
import bpy, sys, numpy as np, cv2
bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=sys.argv[1]); o = next(x for x in bpy.data.objects if x.type == 'MESH'); me = o.data; me.calc_loop_triangles()
n = len(me.vertices); co = np.zeros(n * 3); me.vertices.foreach_get('co', co); co = co.reshape(-1, 3); M = np.array(o.matrix_world); co = co @ M[:3, :3].T + M[:3, 3]; P = np.c_[co[:, 0], co[:, 2], -co[:, 1]]
im = next(nd for nd in me.materials[0].node_tree.nodes if nd.type == 'BSDF_PRINCIPLED').inputs['Base Color'].links[0].from_node.image; w, h = im.size
px = np.array(im.pixels[:], np.float32).reshape(h, w, -1); uv = np.zeros(len(me.loops) * 2); me.uv_layers[0].data.foreach_get('uv', uv); uv = uv.reshape(-1, 2)
m = np.zeros((h, w), np.uint8)
for t in me.loop_triangles:
    c = P[list(t.vertices)].mean(0); x, y, z = c
    if (z < .06 and .565 < y < .7 and x < .2) or y > .84 or (x > .31 and z < -.25 and y < .385): cv2.fillConvexPoly(m, np.round(uv[list(t.loops)] * [w, h] - .5).astype(np.int32), 1)
r, g, b = px[..., 0], px[..., 1], px[..., 2]; osc = (r < .2) & (b < .3) & (r + g < .3); oro = (r - b > .18) & (r > .25) & (g > .15); azul = b - r > .22
mal = (m > 0) & ~oro & ~azul & ~osc; mal = cv2.morphologyEx(mal.astype(np.uint8), cv2.MORPH_OPEN, np.ones((3, 3), np.uint8)); mal = cv2.dilate(mal, np.ones((5, 5), np.uint8)) > 0; mal &= (m > 0) & ~(oro & (r > .6)) & ~azul
neg = np.median(px[osc][:, :3], 0); print('texels', mal.sum(), 'negro', neg); px[mal, :3] = neg; im.pixels = px.ravel(); im.update(); im.pack()
bpy.ops.export_scene.gltf(filepath=sys.argv[2], export_format='GLB', export_image_format='AUTO', export_normals=False)
