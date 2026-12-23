# Añade a la malla de Gabriel (ya en piezas) el palo y la punta de corazón de la flecha, escondidos en la cabeza, y los apunta en el .npz de piezas. Uso: python3 gabriel_flecha.py entrada.glb salida.glb
import bpy, sys, os, math, numpy as np; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import gabriel_rig as R
bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=sys.argv[1]); ob = next(o for o in bpy.data.objects if o.type == 'MESH'); bpy.context.view_layer.objects.active = ob; ob.select_set(True); bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
import bmesh; bm = bmesh.new(); bm.from_mesh(ob.data); uv = bm.loops.layers.uv.active; bm.verts.ensure_lookup_table()
V = np.array([(v.co.x, v.co.z, -v.co.y) for v in bm.verts])
def cerca(p): return bm.verts[int(np.linalg.norm(V - np.array(p), axis=1).argmin())].link_loops[0][uv].uv.copy()
im = next(n.image for n in ob.data.materials[0].node_tree.nodes if n.type == 'TEX_IMAGE'); w, h = im.size; px = np.array(im.pixels[:], np.float32).reshape(h, w, 4)[..., :3]
def color(sel, c):   # punto de la textura, entre los de esa zona, más parecido a un color
    c = np.array(c); b = None
    for i in np.where(sel)[0]:
        for l in bm.verts[i].link_loops:
            u = l[uv].uv; k = np.abs(px[int(u[1] % 1 * h) % h, int(u[0] % 1 * w) % w] - c).sum()
            if b is None or k < b[0]: b = (k, u.copy())
    return b[1]
ROJO = color((V[:, 0] > .3) & (V[:, 1] > .74), (.62, .1, .13)); PALO = color((V[:, 0] > .27) & (V[:, 0] < .30) & (V[:, 1] > .82) & (V[:, 1] < .85), (.33, .2, .14))
X0, Y0, Z0 = R.FLE; nuevos = []
def pon(P, F, u):
    vs = [bm.verts.new((p[0], -p[2], p[1])) for p in P]; nuevos.extend(P)
    for f in F:
        g = bm.faces.new([vs[i] for i in f]); g.smooth = True; g.material_index = 0
        for l in g.loops: l[uv].uv = u
N = 10; A = np.linspace(0, 2 * math.pi, N, endpoint=False); E = np.array(R.EJE); lado = np.cross(E, (0, 1, 0)); xs = (-.02, .27)   # palo: desde la entrada hasta la punta
P = [tuple(np.array(R.FLE) + E * x + .0125 * (math.cos(a) * np.array([0, 1, 0]) + math.sin(a) * lado)) for x in xs for a in A]; pon(P, [(i, (i + 1) % N, N + (i + 1) % N, N + i) for i in range(N)], PALO)
# corazón: hinchado, con la punta hacia delante (-x)
nt, nr = 36, 6; P, F = [], []
for s in (1, -1):
    for j in range(nr + 1):
        r = j / nr
        for i in range(nt): t = 2 * math.pi * i / nt; hx = 16 * math.sin(t) ** 3 / 17; hy = (13 * math.cos(t) - 5 * math.cos(2 * t) - 2 * math.cos(3 * t) - math.cos(4 * t)) / 17; P.append(tuple(np.array(R.FLE) + E * (.27 - (hy + .1) * r * .062) + np.array([0, hx * r * .062, 0]) + lado * s * .028 * math.sqrt(max(0, 1 - r * r))))
o = nt * (nr + 1)
for q in (0, o):
    for j in range(nr):
        for i in range(nt): a, b, c, d = q + j * nt + i, q + j * nt + (i + 1) % nt, q + (j + 1) * nt + (i + 1) % nt, q + (j + 1) * nt + i; F.append((a, b, c, d) if q else (d, c, b, a))
pon(P, F, ROJO); bmesh.ops.recalc_face_normals(bm, faces=bm.faces[-len(F):]) if False else None
bm.to_mesh(ob.data); ob.data.update(); f = sys.argv[1] + '.npz'; d = dict(np.load(f)); k = list(R.BONES).index('flecha')
d['P'] = np.r_[d['P'], np.array(nuevos)]; d['L'] = np.r_[d['L'], np.full(len(nuevos), k)]; np.savez(sys.argv[2] + '.npz', **d)
bpy.ops.export_scene.gltf(filepath=sys.argv[2], export_format='GLB', export_image_format='JPEG', export_jpeg_quality=92); print('FLECHA', len(nuevos))
