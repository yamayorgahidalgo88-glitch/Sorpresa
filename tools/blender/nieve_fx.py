# Piezas 3D de los Soldados de las Nieves. Uso: blender -b -P nieve_fx.py -- carpeta_models
#  - yuki_shuriken.glb : shuriken de hielo facetado (objeto sólido con colores de vértice; createProp). Plano XY de glTF, gira alrededor de Z.
#  - cryo_bala.glb     : bala helada alargada hacia +Z (objeto sólido con colores de vértice).
#  - fx/fx_ventisca.glb: suelo (plano XZ de glTF): remolino de nieve con aro de 12 pinchos de hielo (colores sRGB + alfa; createFx).
#  - fx/fx_pua.glb     : cristal de hielo en punta, de pie (eje Y de glTF), de 0 a 1 de alto.
#  - fx/fx_tormenta.glb: ráfaga de escarcha en cono, larga 0..1 hacia +Z (cuatro planos cruzados, alfa en los vértices).
import bpy, bmesh, sys, math, random
from mathutils import Vector, Matrix
OUT = sys.argv[sys.argv.index('--') + 1]; random.seed(11)
def reset(): bpy.ops.wm.read_factory_settings(use_empty=True)
def clamp(x, a=0, b=1): return max(a, min(b, x))
def smooth(e0, e1, x): t = clamp((x - e0) / (e1 - e0)); return t * t * (3 - 2 * t)
def lin(c): return tuple((v / 12.92 if v <= .04045 else ((v + .055) / 1.055) ** 2.4) for v in c[:3]) + (c[3] if len(c) > 3 else 1,)
def export(name, bm, colfn, path, convert=False, alpha=False):
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    ob = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(ob)
    at = me.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT')
    for v in me.vertices:
        c = colfn(v.co, v.index); at.data[v.index].color = lin(c) if convert else c
    mat = bpy.data.materials.new(name); mat.use_nodes = True; nt = mat.node_tree; bs = nt.nodes['Principled BSDF']
    vc = nt.nodes.new('ShaderNodeVertexColor'); vc.layer_name = 'Col'; nt.links.new(vc.outputs['Color'], bs.inputs['Base Color'])
    if alpha: nt.links.new(vc.outputs['Alpha'], bs.inputs['Alpha']); mat.blend_method = 'BLEND'
    me.materials.append(mat)
    bpy.ops.export_scene.gltf(filepath=f'{OUT}/{path}', export_format='GLB', export_vertex_color='ACTIVE', export_all_vertex_colors=True, export_materials='EXPORT', use_selection=False)
    print('OK', path, len(me.vertices)); reset()

# ---------- helpers: caras planas con color propio ----------
def facet(bm, pts, col, store):
    vs = [bm.verts.new(p) for p in pts]
    try: f = bm.faces.new(vs)
    except ValueError: return
    for v in vs: store[v.index] = col
    return f
LIGHT = Vector((.35, .55, .75)).normalized()
def shade(n, base, hi=(.95, 1, 1), k=1.0):   # color de una cara según su normal (luz horneada)
    d = clamp(n.dot(LIGHT) * .5 + .5); t = clamp(d * k)
    return tuple(base[i] * (1 - t) + hi[i] * t for i in range(3)) + (1,)

# ---------- SHURIKEN ----------
def shuriken():
    bm = bmesh.new(); st = {}
    NP = 4; R, r_in, T = 1.0, .34, .16
    outline = []
    for i in range(NP * 2):   # puntas curvadas: cada punta con un pequeño giro (aspa)
        a = math.pi / NP * i + (math.pi / NP) * .0
        rad = R if i % 2 == 0 else r_in
        a += (.22 if i % 2 == 0 else 0)
        outline.append(Vector((math.cos(a) * rad, math.sin(a) * rad, 0)))
    top, bot = Vector((0, 0, T)), Vector((0, 0, -T)); n = len(outline)
    mid = [Vector((p.x * .5, p.y * .5, 0)) for p in outline]
    for i in range(n):
        j = (i + 1) % n; a, b = outline[i], outline[j]
        for z, c in ((1, top), (-1, bot)):
            tip = Vector((0, 0, 0))
            # dos triángulos por borde (centro -> punto medio de anillo -> borde) para dar un facetado marcado
            m = (a + b) / 2 * .55; m.z = z * T * .55
            for tri in ((Vector((0, 0, z * T)), a.copy(), m), (Vector((0, 0, z * T)), m, b.copy())):
                nrm = (tri[1] - tri[0]).cross(tri[2] - tri[0]); nrm = nrm.normalized() * (1 if nrm.z * z > 0 else -1)
                rr = (tri[1].length + tri[2].length) / 2
                base = (.22, .62, .98); hi = (.9, 1, 1)
                col = shade(nrm, base, hi, 1.25)
                tipk = smooth(.5, 1, max(tri[1].length, tri[2].length)); col = tuple(col[i] * (1 - tipk * .35) + (.86, .98, 1)[i] * tipk * .35 for i in range(3)) + (1,)
                facet(bm, tri, col, st)
    # núcleo: pequeño orbe azul oscuro en el centro (agujero del shuriken)
    bmesh.ops.create_uvsphere(bm, u_segments=10, v_segments=6, radius=.2, matrix=Matrix.Translation((0, 0, 0)) @ Matrix.Diagonal((1, 1, 1.3, 1)))
    bm.verts.ensure_lookup_table()
    cols = {}
    def col(co, i):
        if i in st: return st[i]
        return (.06, .22, .55, 1) if co.length < .25 and abs(co.z) < .3 else (.9, 1, 1, 1)
    # Blender Z-up -> glTF Y-up: giramos para que el shuriken quede en el plano XY de glTF (cara a +Z)
    bmesh.ops.rotate(bm, verts=bm.verts, matrix=Matrix.Rotation(math.pi / 2, 3, 'X'))
    export('yuki_shuriken', bm, col, 'yuki_shuriken.glb', convert=True)

# ---------- BALA HELADA ----------
def bala():
    bm = bmesh.new(); st = {}; NS = 10
    prof = [(0, 1.0), (.28, .78), (.8, .52), (1.0, .38), (1.25, .38), (1.3, 0)]   # (z, radio) a lo largo de +Z; la punta delante
    rings = []
    for z, rad in prof:
        rings.append([bm.verts.new((math.cos(2 * math.pi * k / NS) * rad * .26, math.sin(2 * math.pi * k / NS) * rad * .26, z * .8 - .1)) for k in range(NS)])
    tip = bm.verts.new((0, 0, 1.0 + .1)); back = bm.verts.new((0, 0, -.18))
    for i in range(len(rings) - 1):
        for k in range(NS): bm.faces.new((rings[i][k], rings[i][(k + 1) % NS], rings[i + 1][(k + 1) % NS], rings[i + 1][k]))
    for k in range(NS): bm.faces.new((rings[0][(k + 1) % NS], rings[0][k], back))
    me_cols = {}
    def col(co, i):
        t = clamp((co.z + .2) / 1.3)   # 0 atrás (azul) -> 1 punta (casi blanca)
        return (.2 + .7 * t ** 1.6, .6 + .38 * t, .98, 1)
    bmesh.ops.rotate(bm, verts=bm.verts, matrix=Matrix.Rotation(math.pi / 2, 3, 'X'))   # la punta (+Z de Blender) pasa a +Z de glTF
    export('cryo_bala', bm, col, 'cryo_bala.glb', convert=True)

# ---------- 2D ----------
def grid(n, size=1.0):   # plano horizontal XY de Blender (= suelo en glTF)
    bm = bmesh.new(); rows = []
    for j in range(n + 1): rows.append([bm.verts.new((-size + 2 * size * i / n, -size + 2 * size * j / n, 0)) for i in range(n + 1)])
    for j in range(n):
        for i in range(n): bm.faces.new((rows[j][i], rows[j][i + 1], rows[j + 1][i + 1], rows[j + 1][i]))
    return bm
def hash2(x, y): return (math.sin(x * 127.1 + y * 311.7) * 43758.5453) % 1

# ---------- VENTISCA (suelo) ----------
def ventisca():
    bm = grid(100, 1.0)
    def col(co, i):
        x, y = co.x, co.y; r = math.hypot(x, y); a = math.atan2(y, x)
        arms = .5 + .5 * math.cos(3 * (a - r * 4.6))            # 3 brazos del remolino
        body = smooth(1.0, .15, r) * (.1 + .5 * arms ** 2)
        ring = math.exp(-((r - .78) / .05) ** 2)
        ph = abs(((a / (2 * math.pi)) * 12) % 1 - .5)            # 12 pinchos
        spike = 0.0
        if .76 < r < 1.0:
            w = .26 * (1 - (r - .76) / .24); spike = 1.0 if ph < w else 0.0
            spike *= smooth(.0, .06, w - ph)
        core = math.exp(-(r / .18) ** 2)
        al = clamp(body + ring * .8 + spike + core * .6)
        w = clamp(.55 + .45 * (spike + ring + core))
        return (.62 + .38 * w, .9 + .1 * w, 1, al * smooth(1.05, .92, r))
    export('fx_ventisca', bm, col, 'fx/fx_ventisca.glb', alpha=True)

# ---------- PÚA DE HIELO ----------
def pua():
    bm = bmesh.new(); st = {}; N = 6
    base = [Vector((math.cos(2 * math.pi * k / N) * .26, math.sin(2 * math.pi * k / N) * .26, 0)) for k in range(N)]
    mid = [Vector((math.cos(2 * math.pi * k / N + .2) * .2, math.sin(2 * math.pi * k / N + .2) * .2, .45)) for k in range(N)]
    tipv = Vector((0, 0, 1.0))
    for k in range(N):
        j = (k + 1) % N
        for tri in ((base[k], base[j], mid[j]), (base[k], mid[j], mid[k]), (mid[k], mid[j], tipv)):
            nrm = (tri[1] - tri[0]).cross(tri[2] - tri[0]).normalized()
            c = shade(nrm, (.35, .72, 1.0), (.95, 1, 1), 1.3); z = sum(p.z for p in tri) / 3
            c = tuple(c[i] * (1 - z * .3) + (1, 1, 1)[i] * z * .3 for i in range(3)) + (.92,)
            facet(bm, tri, c, st)
    bmesh.ops.rotate(bm, verts=bm.verts, matrix=Matrix.Rotation(-math.pi / 2, 3, 'X')) if False else None
    export('fx_pua', bm, lambda co, i: st.get(i, (.8, .95, 1, .9)), 'fx/fx_pua.glb', alpha=True)

# ---------- TORMENTA (cono de escarcha, +Z) ----------
def tormenta():
    bm = bmesh.new(); NX, NT = 14, 90
    for k in range(4):
        R = Matrix.Rotation(math.pi * k / 4, 3, 'Y'); g = []
        for j in range(NT + 1): g.append([bm.verts.new(R @ Vector((-1 + 2 * i / NX, -j / NT, 0))) for i in range(NX + 1)])
        for j in range(NT):
            for i in range(NX): bm.faces.new((g[j][i], g[j][i + 1], g[j + 1][i + 1], g[j + 1][i]))
    def col(co, idx):
        t = -co.y; r = math.hypot(co.x, co.z)
        wid = .22 + .78 * t ** .7                                     # cono que se abre hacia delante
        cone = math.exp(-(r / wid * 1.5) ** 2)
        streak = .5 + .5 * math.cos((r / wid * 6 + t * 14) * math.pi)  # estrías de ventisca
        fl = hash2(round(co.x * 9), round(t * 60) + 3 * (idx % 5)); spark = 1.0 if fl > .93 else 0.0
        e = smooth(0, .04, t) * smooth(1, .9, t)
        w = clamp(.25 + .75 * streak ** 2 * cone + spark)
        return (.55 + .45 * w, .85 + .15 * w, 1, clamp(cone * (.35 + .5 * streak) + spark * cone) * e)
    export('fx_tormenta', bm, col, 'fx/fx_tormenta.glb', alpha=True)

reset(); shuriken(); bala(); ventisca(); pua(); tormenta()
