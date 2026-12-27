# Efectos de Syle infectado: las fichas de Syle podridas (piedra con musgo, vetas tóxicas) con baba verde que chorrea, y el charco que dejan.
# Uso: python3.11 -I syle_zombi_fx.py bestiario/assets/models      (lee fx/fx_syle_*.glb) → fx/fx_syzo_{peon,alfil,torre,caballo,corona,rey,charco}.glb
import bpy, sys, os, math, random, numpy as np
from mathutils import Vector, noise
from mathutils.bvhtree import BVHTree
OUT = sys.argv[1]; TAU = math.tau
mz = lambda a, b, t: np.array(a) * (1 - t) + np.array(b) * t
paso = lambda a, b, v: (lambda t: t * t * (3 - 2 * t))(min(1, max(0, (v - a) / (b - a))))
def podrido(c, p, n, rey):   # color de la ficha: marfil → piedra con musgo; azul → verde tóxico; con vetas que brillan
    r, g, b = c[:3]; k = noise.fractal(Vector(p) * 5.5, 1, 2, 3); veta = abs(noise.noise(Vector(p) * 6.5 + Vector((7, 3, 1)))); sh = .75 + .25 * max(0, n[2] * .5 + .5)
    if b > r * 1.25: q = np.array((.36, .95, .10)) if g > .6 else (np.array((.045, .075, .085)) if rey else np.array((.05, .22, .06)))
    elif rey and r > b * 1.8: q = np.array((.52, .98, .14))
    else: q = mz((.80, .80, .62), (.16, .27, .12), paso(-.12, .22, k)) * max(.55, min(1, max(c[:3]) + .1))
    if b <= r * 1.25 and not (rey and r > b * 1.8) or rey and b > r * 1.25 and max(c[:3]) < .8: q = mz((.42, 1, .12), q, paso(.008, .03, veta))
    return np.clip(q * sh, 0, 1)
def bolas(L, vox=.017, caras=1500):   # bolas → una sola malla blanda
    bpy.ops.object.select_all(action='DESELECT'); O = []
    for p, r in L: bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=1, location=p); o = bpy.context.object; o.scale = r if hasattr(r, '__len__') else (r,) * 3; O.append(o)
    for o in O: o.select_set(True)
    bpy.ops.object.join(); o = bpy.context.object; bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    m = o.modifiers.new('r', 'REMESH'); m.mode = 'VOXEL'; m.voxel_size = vox; m = o.modifiers.new('s', 'SMOOTH'); m.iterations = 7; m.factor = .6; m = o.modifiers.new('d', 'DECIMATE'); m.ratio = 1
    e = o.evaluated_get(bpy.context.evaluated_depsgraph_get()); t = sum(len(p.vertices) - 2 for p in e.data.polygons); m.ratio = min(1, caras / t); bpy.ops.object.convert(target='MESH'); o = bpy.context.object
    me = o.data; V = [tuple(v.co) for v in me.vertices]; N = [tuple(v.normal) for v in me.vertices]; F = [tuple(p.vertices) for p in me.polygons]; return V, N, F
def baba(V, N, z0, z1):   # verde, más clara por arriba y con brillo
    C = []
    for p, n in zip(V, N): t = paso(z0, z1, p[2]); q = mz((.10, .42, .04), (.36, .90, .08), t * .6 + .4 * max(0, n[2])); q = mz(q, (.86, 1, .55), paso(.80, .97, n[2] * .8 - n[1] * .45 + n[0] * .25)); C.append((*q, 1))
    return C
def exporta(n, V, F, C):
    bpy.ops.wm.read_factory_settings(use_empty=True); me = bpy.data.meshes.new('m'); me.from_pydata(V, [], F); me.update(); me.polygons.foreach_set('use_smooth', [True] * len(me.polygons)); o = bpy.data.objects.new('m', me); bpy.context.scene.collection.objects.link(o)
    at = me.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT'); at.data.foreach_set('color', np.array(C, np.float32).ravel()); mt = bpy.data.materials.new('m'); mt.use_nodes = True; nt = mt.node_tree; bs = nt.nodes['Principled BSDF']; vc = nt.nodes.new('ShaderNodeVertexColor'); vc.layer_name = 'Col'
    nt.links.new(vc.outputs['Color'], bs.inputs['Base Color']); nt.links.new(vc.outputs['Alpha'], bs.inputs['Alpha']); mt.blend_method = 'BLEND'; me.materials.append(mt)
    f = f'{OUT}/fx/fx_syzo_{n}.glb'; bpy.ops.export_scene.gltf(filepath=f, export_format='GLB', export_vertex_color='ACTIVE', export_all_vertex_colors=True); print('OK', n, len(V), os.path.getsize(f) // 1024, 'KB', flush=True)
def subdivide(me, n):   # más puntos para que las vetas y el musgo salgan finos
    import bmesh; b = bmesh.new(); b.from_mesh(me); bmesh.ops.remove_doubles(b, verts=b.verts, dist=1e-5)
    for _ in range(2 if n != 'caballo' else 1): bmesh.ops.subdivide_edges(b, edges=[e for e in b.edges if e.calc_length() > .065], cuts=1); bmesh.ops.triangulate(b, faces=[f for f in b.faces if len(f.verts) > 4])
    b.normal_update(); b.to_mesh(me); b.free()
CIMA = {'peon': (.79, 9, .13, .55), 'alfil': (.80, 8, .12, .5), 'torre': (.92, 10, .1, .5), 'caballo': (.80, 9, .12, .5), 'rey': (.80, 11, .13, .62), 'corona': (.12, 10, .02, .16)}   # altura desde la que chorrea, nº de chorretones, largo mín y máx
def ficha(n):
    bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=f'{OUT}/fx/fx_syle_{n}.glb'); o = next(x for x in bpy.data.objects if x.type == 'MESH'); me = o.data; me.transform(o.matrix_world); subdivide(me, n); at = me.color_attributes[0]; vc = np.zeros((len(me.vertices), 4))
    if at.domain == 'CORNER':
        for l, d in zip(me.loops, at.data): vc[l.vertex_index] = d.color
    else:
        for i, d in enumerate(at.data): vc[i] = d.color
    V = [tuple(v.co) for v in me.vertices]; N = [tuple(v.normal) for v in me.vertices]; F = [tuple(p.vertices) for p in me.polygons]; C = [(*podrido(c, p, q, n == 'rey'), 1) for c, p, q in zip(vc, V, N)]
    T = BVHTree.FromPolygons(V, F); z, k, l0, l1 = CIMA[n]; R = random.Random(sum(map(ord, n))); cy = -.12 if n == 'caballo' else 0; L = []
    def pega(a, h, dentro=0):   # punto de la superficie en el ángulo a y la altura h
        d = Vector((math.cos(a), math.sin(a), 0)); q = T.ray_cast(Vector((0, cy, h)) + d * 1.2, -d); return q[0] - d * dentro if q[0] else None
    if n == 'corona':
        for i in range(k): 
            a = (i + .5 * R.random()) / k * TAU; la = l0 + (l1 - l0) * R.random(); r = .335
            for j in range(7): t = j / 6; L.append(((math.cos(a) * r, math.sin(a) * r, .12 - (la + .1) * t), .038 * (1 - .45 * t) + (.014 if j == 6 else 0)))
        for i in range(26): a = i / 26 * TAU; L.append(((math.cos(a) * .325, math.sin(a) * .325, .1 + .02 * math.sin(a * 5)), .042))
    else:
        for i in range(34):   # capa de baba que cubre la cima
            a = i / 34 * TAU * 5; h = z + (.25 if n != 'torre' else .1) * (i / 34); p = pega(a, h, .012)
            if p and not (n == 'caballo' and p[1] < -.12): L.append((tuple(p), .05 + .012 * R.random()))
        for i in range(k):
            a = (i + .45 * R.random()) / k * TAU; la = l0 + (l1 - l0) * R.random() ** 1.3; m = 5 + int(la * 22); r0 = .034 + .014 * R.random()
            for j in range(m):
                t = j / (m - 1); p = pega(a + .05 * math.sin(t * 5 + i), z - la * t, .006)
                if p: L.append((tuple(p), r0 * (1 - .5 * t) + (r0 * .45 if j == m - 1 else 0)))
        top = max(p[2] for p in V)
        if n in ('peon', 'alfil'): L += [((0, 0, top - .02), .07), ((.03, -.04, top - .01), .05)]
        for i in range(11):   # baba que sube por un lado del pie
            a = 3.6 + i * .28; r = .315; L.append(((math.cos(a) * r, math.sin(a) * r, .05 + .035 * R.random()), .05 + .035 * abs(math.sin(i * 1.3))))
    v, q, f = bolas(L); b = len(V); C2 = baba(v, q, 0, z + .1); exporta(n, V + v, F + [tuple(i + b for i in x) for x in f], C + C2)
def charco():   # charco redondeado con gotas y burbujas (radio ~0,5)
    bpy.ops.wm.read_factory_settings(use_empty=True); R = random.Random(8); L = [((0, 0, 0), (.3, .29, .035))]
    for i in range(9): a = i / 9 * TAU + R.random() * .4; r = .24 + .1 * R.random(); L.append(((math.cos(a) * r, math.sin(a) * r, 0), (.1 + .05 * R.random(), .1 + .04 * R.random(), .032)))
    for i in range(7): a = R.random() * TAU; r = .43 + .07 * R.random(); L.append(((math.cos(a) * r, math.sin(a) * r, 0), (.035 + .02 * R.random(),) * 2 + (.025,)))
    for i in range(7): a = R.random() * TAU; r = .28 * R.random(); L.append(((math.cos(a) * r, math.sin(a) * r, .03), .025 + .025 * R.random()))
    v, q, f = bolas(L, .013, 1700); C = []
    for p, n in zip(v, q): r = math.hypot(p[0], p[1]); c = mz((.38, .92, .09), (.13, .50, .05), paso(.1, .42, r)); c = mz(c, (.88, 1, .55), paso(.055, .075, p[2]) * .8); C.append((*c, .94))
    exporta('charco', v, f, C)
for n in (sys.argv[2:] or [*CIMA, 'charco']): charco() if n == 'charco' else ficha(n)
