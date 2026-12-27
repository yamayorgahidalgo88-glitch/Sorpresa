# Añade a la malla de Gabriel Infectado (ya en piezas) el resto de la jeringuilla (tubo con líquido, aro y aguja), escondido en la cabeza. Uso: python3.11 -I gabriel_zombi_jeringa.py entrada.glb salida.glb
import bpy, bmesh, sys, os, math, numpy as np; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import gabriel_zombi_rig as R
bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=sys.argv[1]); ob = next(o for o in bpy.data.objects if o.type == 'MESH'); bpy.context.view_layer.objects.active = ob; ob.select_set(True); bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
bm = bmesh.new(); bm.from_mesh(ob.data); uv = bm.loops.layers.uv.active; bm.verts.ensure_lookup_table(); V = np.array([(v.co.x, v.co.z, -v.co.y) for v in bm.verts])
im = next(n.image for n in ob.data.materials[0].node_tree.nodes if n.type == 'TEX_IMAGE'); w, h = im.size; px = np.array(im.pixels[:], np.float32).reshape(h, w, 4)[..., :3]
def color(sel, c):
    b = None
    for i in np.where(sel)[0]:
        for l in bm.verts[i].link_loops:
            u = l[uv].uv; k = np.abs(px[int(u[1] % 1 * h) % h, int(u[0] % 1 * w) % w] - np.array(c)).sum()
            if b is None or k < b[0]: b = (k, u.copy())
    return b[1]
z = V[:, 0] > .24; AGUA, GRIS, METAL = color(np.abs(V[:, 0]) > .2, (.36, .66, .58)), color(z & (V[:, 1] < .86), (.62, .61, .62)), color(V[:, 0] < -.3, (.5, .5, .52))
F, E = np.array(R.FLE), np.array(R.EJE) / np.linalg.norm(R.EJE); a = np.cross(E, (0, 1, 0)); a /= np.linalg.norm(a); b = np.cross(E, a); N = 14; T = np.linspace(0, 2 * math.pi, N, endpoint=False); nuevos = []
d = dict(np.load(sys.argv[1] + '.npz')); k = list(R.BONES).index('flecha'); from scipy.spatial import cKDTree
L = d['L'][cKDTree(d['P']).query(V)[1]]; dk = bm.verts[int(np.linalg.norm(V - np.array(R.OSCURO), axis=1).argmin())].link_loops[0][uv].uv.copy()
for f in bm.faces:   # las tapas de los cortes de la jeringuilla, grises (no del color del pelo)
    if all((l[uv].uv - dk).length < 1e-4 for l in f.loops) and all(L[v.index] in (k, k + 1) for v in f.verts):
        for l in f.loops: l[uv].uv = GRIS
def tubo(xr, u):   # [(distancia, radio)]
    P = [F + E * x + r * (math.cos(t) * a + math.sin(t) * b) for x, r in xr for t in T]; vs = [bm.verts.new((p[0], -p[2], p[1])) for p in P]; nuevos.extend(P)
    for i in range(len(xr) - 1):
        for j in range(N):
            f = bm.faces.new([vs[i * N + j], vs[i * N + (j + 1) % N], vs[(i + 1) * N + (j + 1) % N], vs[(i + 1) * N + j]][::-1]); f.smooth = True
            for l in f.loops: l[uv].uv = u
tubo([(-.052, .001), (-.052, .047), (.0, .047), (.17, .044)], AGUA); tubo([(.055, .0435), (.055, .0505), (.068, .0505), (.068, .0435)], GRIS); tubo([(.168, .001), (.168, .048), (.194, .048), (.207, .027), (.222, .022)], GRIS); tubo([(.22, .022), (.36, .0008)], METAL)
bm.to_mesh(ob.data); ob.data.update()
d['P'] = np.r_[d['P'], np.array(nuevos)]; d['L'] = np.r_[d['L'], np.full(len(nuevos), k)]; np.savez(sys.argv[2] + '.npz', **d)
bpy.ops.export_scene.gltf(filepath=sys.argv[2], export_format='GLB', export_image_format='JPEG', export_jpeg_quality=92); print('JERINGA', len(nuevos))
