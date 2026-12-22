# Piezas de las skins Rix Faraón y Feirón Kraken. Uso: python3 piezas_skins2.py -- bestiario/assets/models
#  - rix_ankh.glb      : llave de Anubis (en lugar del hueso), de 0 a 1 de alto.
#  - rix_piramide.glb  : pirámide de arenisca con punta de oro (en lugar de los colmillos), de 0 a 1.
#  - fx/fx_chorro_agua.glb : chorro de agua azul de 0 a 1 en +Z (en lugar del chorro de tinta).
import bpy, bmesh, sys, math
from mathutils import Vector
OUT = sys.argv[sys.argv.index('--') + 1]
def reset(): bpy.ops.wm.read_factory_settings(use_empty=True)
def clamp(x): return max(0.0, min(1.0, x))
def mix(a, b, t): return tuple(a[i] + (b[i] - a[i]) * t for i in range(3))
def lin(c): return tuple((v / 12.92 if v <= .04045 else ((v + .055) / 1.055) ** 2.4) for v in c[:3]) + (1.0,)
LIGHT = Vector((-.45, -.6, .65)).normalized()
class M:   # caras sueltas con color por vértice (Blender: z arriba, -y delante)
    def __init__(s): s.v, s.f, s.c = [], [], []
    def face(s, pts, col, edge=.0):
        pts = [Vector(p) for p in pts]; n = (pts[1] - pts[0]).cross(pts[2] - pts[0]).normalized()
        d = .62 + .5 * clamp(n.dot(LIGHT) * .5 + .5)
        c = tuple(clamp(v * d) for v in col); k = len(s.v)
        s.v += [tuple(p) for p in pts]; s.c += [c] * len(pts); s.f.append(tuple(range(k, k + len(pts))))
    def export(s, name, path, convert=True):
        me = bpy.data.meshes.new(name); me.from_pydata(s.v, [], s.f); me.update()
        ob = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(ob)
        at = me.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT')
        for i, c in enumerate(s.c): at.data[i].color = lin(c) if convert else (*c, 1)
        mat = bpy.data.materials.new(name); mat.use_nodes = True; nt = mat.node_tree; bs = nt.nodes['Principled BSDF']
        vc = nt.nodes.new('ShaderNodeVertexColor'); vc.layer_name = 'Col'; nt.links.new(vc.outputs['Color'], bs.inputs['Base Color']); me.materials.append(mat)
        bpy.ops.export_scene.gltf(filepath=f'{OUT}/{path}', export_format='GLB', export_vertex_color='ACTIVE', export_all_vertex_colors=True, export_materials='EXPORT')
        print('OK', path, len(s.v)); reset()
GOLD, DARK, TURQ, SAND = (1.0, .74, .16), (.42, .24, .05), (.14, .82, .86), (.93, .74, .42)
def ring(m, pts, rad, col, sides=8, closed=False):   # tubo por una línea en el plano XZ
    n = len(pts); R = []
    for i, p in enumerate(pts):
        a, b = pts[(i - 1) % n] if closed or i else p, pts[(i + 1) % n] if closed or i < n - 1 else p
        d = (Vector(b) - Vector(a)).normalized(); u = Vector((0, 1, 0)); w = d.cross(u).normalized()
        R.append([Vector(p) + (w * math.cos(k * 2 * math.pi / sides) + u * math.sin(k * 2 * math.pi / sides)) * rad for k in range(sides)])
    for i in range(n if closed else n - 1):
        j = (i + 1) % n
        for k in range(sides): m.face([R[i][k], R[j][k], R[j][(k + 1) % sides], R[i][(k + 1) % sides]], col)
    if not closed:
        m.face(list(R[0]), col); m.face(list(reversed(R[-1])), col)
def box(m, x0, x1, y0, y1, z0, z1, col):
    p = [Vector((x, y, z)) for x in (x0, x1) for y in (y0, y1) for z in (z0, z1)]
    for f in ((0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)): m.face([p[i] for i in f], col)
def gem(m, c, r, col):
    c = Vector(c); top = c + Vector((0, -r * .8, 0)); pts = [c + Vector((math.cos(i * math.pi / 4) * r, 0, math.sin(i * math.pi / 4) * r)) for i in range(8)]
    for i in range(8): m.face([pts[i], pts[(i + 1) % 8], top], col); m.face([pts[(i + 1) % 8], pts[i], c - (top - c)], col)
# llave de Anubis: lazo arriba, travesaño y mango, todo de oro con gema turquesa
reset(); m = M()
loop = [(math.sin(t) * .17 * (1 if math.cos(t) > 0 else .55 + .45 * (1 + math.cos(t))), 0, .78 + math.cos(t) * .175) for t in [i * 2 * math.pi / 28 for i in range(28)]]
ring(m, loop, .055, GOLD, closed=True)
ring(m, [(-.29, 0, .555), (.29, 0, .555)], .062, GOLD)
ring(m, [(0, 0, .56), (0, 0, .04)], .058, GOLD)
for x in (-.29, .29): box(m, x - .025, x + .025, -.08, .08, .47, .64, DARK)
box(m, -.085, .085, -.085, .085, .0, .06, DARK); box(m, -.075, .075, -.075, .075, .40, .45, TURQ)
gem(m, (0, -.075, .555), .075, TURQ); gem(m, (0, -.055, .96), .045, TURQ)
m.export('ankh', 'rix_ankh.glb')
# pirámide escalonada en hiladas de piedra, punta de oro
reset(); m = M()
B, H, N = .42, 1.0, 7
for i in range(N):
    z0, z1 = H * i / N, H * (i + 1) / N; r0 = B * (1 - i / N); r1 = B * (1 - (i + 1) / N) + .012
    col = GOLD if i >= N - 2 else mix(SAND, (.78, .55, .28), (i % 2) * .7)
    if i == N - 1: r1 = 0
    a = [(-r0, -r0, z0), (r0, -r0, z0), (r0, r0, z0), (-r0, r0, z0)]; b = [(-r1, -r1, z1), (r1, -r1, z1), (r1, r1, z1), (-r1, r1, z1)]
    for k in range(4): m.face([a[k], a[(k + 1) % 4], b[(k + 1) % 4], b[k]], col)
    if i < N - 1: m.face(b, mix(col, (1, 1, 1), .25))
m.export('piramide', 'rix_piramide.glb')
# chorro de agua: tubo ondulado con la cabeza gorda, azul con reflejos
reset(); m = M()
P = [(.0, .05), (.005, .35)] + [(i / 30 * .86, .38 + .32 * i / 30 + .1 * math.sin(i / 30 * 19) * (1 - i / 60)) for i in range(1, 30)] + \
    [(.86 + .14 * math.sin(math.pi / 2 * i / 10) * 1.4, max(0.0, math.cos(math.pi / 2 * i / 10))) for i in range(11)]
S = 14
def pt(t, r, k): a = k * 2 * math.pi / S; return Vector((math.cos(a) * r, -t, math.sin(a) * r))
for i in range(len(P) - 1):
    for k in range(S):
        a = (k + .5) * 2 * math.pi / S; up = math.sin(a)
        c = mix((.05, .32, .85), (.22, .68, 1.0), clamp(.5 + .6 * up))
        if up > .65: c = mix(c, (.9, .98, 1.0), clamp((up - .65) * 2.6))
        pts = [pt(*P[i], k), pt(*P[i], k + 1), pt(*P[i + 1], k + 1), pt(*P[i + 1], k)]
        n = len(m.v); m.v += [tuple(p) for p in pts]; m.c += [c] * 4; m.f.append((n, n + 3, n + 2, n + 1))
m.export('agua', 'fx/fx_chorro_agua.glb', convert=False)
