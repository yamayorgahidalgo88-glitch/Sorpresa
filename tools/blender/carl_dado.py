# Dado de Carl (básico, súper y jefe): cubo redondeado de lado 1 centrado, con los puntos en la textura. Caras (ejes glTF): +Z 1, -Z 6, +X 2, -X 5, +Y 3, -Y 4. Uso: python3 carl_dado.py bestiario/assets/models/carl_dado.glb
import bpy, sys, numpy as np
R = 128; P = {1: [(0, 0)], 2: [(-1, -1), (1, 1)], 3: [(-1, -1), (0, 0), (1, 1)], 4: [(-1, -1), (1, 1), (-1, 1), (1, -1)]}; P[5] = P[4] + [(0, 0)]; P[6] = P[4] + [(-1, 0), (1, 0)]
im = np.zeros((2 * R, 4 * R, 4), np.float32); im[..., 3] = 1; Y, X = np.meshgrid((np.arange(R) + .5) / R * 2 - 1, (np.arange(R) + .5) / R * 2 - 1, indexing='ij')
LUZ = {1: 1., 6: .97, 2: .97, 5: .97, 3: 1.03, 4: .92}
for n in range(1, 7):
    c = np.ones((R, R, 3)) * np.array([.95, .86, .91]) * LUZ[n]; b = np.maximum(np.abs(X), np.abs(Y)); c *= (1 - .16 * np.clip((b - .8) / .2, 0, 1) ** 2)[..., None]; r = .27 if n == 1 else .19
    for a, d in P[n]: k = np.clip((r - np.hypot(X - a * .5, Y - d * .5)) / .03 + .5, 0, 1)[..., None]; c = c * (1 - k) + np.array([.07, .06, .09]) * k
    i = n - 1; im[(i // 4) * R:(i // 4 + 1) * R, (i % 4) * R:(i % 4 + 1) * R, :3] = np.clip(c, 0, 1)
bpy.ops.wm.read_factory_settings(use_empty=True); I = bpy.data.images.new('dado', 4 * R, 2 * R); I.pixels = im.ravel(); I.pack()
V = []; F = []; U = []; N = 9; t = np.linspace(-1, 1, N); t = np.sign(t) * np.abs(t) ** .7; EJ = {1: ((1, 0, 0), (0, 1, 0), (0, 0, 1)), 6: ((-1, 0, 0), (0, 1, 0), (0, 0, -1)), 2: ((0, 0, -1), (0, 1, 0), (1, 0, 0)), 5: ((0, 0, 1), (0, 1, 0), (-1, 0, 0)), 3: ((1, 0, 0), (0, 0, -1), (0, 1, 0)), 4: ((1, 0, 0), (0, 0, 1), (0, -1, 0))}
for n, (a, b, c) in EJ.items():
    a, b, c = map(np.array, (a, b, c)); o = len(V)
    for j in range(N):
        for i in range(N):
            q = a * t[i] + b * t[j] + c; nu = np.clip(q, -.74, .74); d = q - nu; l = np.linalg.norm(d); q = nu + d / l * .26 if l > 0 else q; q = q / 2; V.append((q[0], -q[2], q[1])); k = n - 1; U.append((((k % 4) + .5 + t[i] * .497) / 4, ((k // 4) + .5 + t[j] * .497) / 2))
    F += [(o + j * N + i, o + j * N + i + 1, o + (j + 1) * N + i + 1, o + (j + 1) * N + i) for j in range(N - 1) for i in range(N - 1)]
me = bpy.data.meshes.new('dado'); me.from_pydata(V, [], F); uv = me.uv_layers.new(); [setattr(uv.data[l.index], 'uv', U[l.vertex_index]) for l in me.loops]
m = bpy.data.materials.new('dado'); m.use_nodes = True; tx = m.node_tree.nodes.new('ShaderNodeTexImage'); tx.image = I; bs = next(x for x in m.node_tree.nodes if x.type == 'BSDF_PRINCIPLED'); m.node_tree.links.new(tx.outputs[0], bs.inputs['Base Color']); me.materials.append(m)
ob = bpy.data.objects.new('dado', me); bpy.context.scene.collection.objects.link(ob); bpy.ops.export_scene.gltf(filepath=sys.argv[1], export_format='GLB')
