# Piezas 3D de Glacius. Uso: python3 glacius_fx.py -- bestiario/assets/models
#  - glacius_obus.glb        : obús real del bazooka hacia +Z (createProp): casco de acero azul, aros y corona de oro, punta de cristal, aletas.
#  - fx/fx_glaciar.glb       : iceberg del Decreto helado, de 0 a 1 de alto (createFx sólido).
#  - fx/fx_suelo_hielo.glb   : placa de hielo agrietada en el suelo, radio 1 (createFx).
#  - fx/fx_hielo_trozo.glb   : esquirla suelta (createFx).
import bpy, bmesh, sys, math, random
from mathutils import Vector
OUT = sys.argv[sys.argv.index('--') + 1]; random.seed(7)
def reset(): bpy.ops.wm.read_factory_settings(use_empty=True)
def clamp(x, a=0, b=1): return max(a, min(b, x))
def mix(a, b, t): return tuple(a[i] + (b[i] - a[i]) * t for i in range(3))
def lin(c): return tuple((v / 12.92 if v <= .04045 else ((v + .055) / 1.055) ** 2.4) for v in c[:3]) + (c[3],)
class M:   # malla por caras, con color por vértice (cada cara tiene los suyos: facetas marcadas)
    def __init__(s): s.v, s.f, s.c = [], [], []
    def tri(s, pts, cols):
        n = len(s.v); s.v += [tuple(p) for p in pts]; s.c += cols; s.f.append(tuple(range(n, n + len(pts))))
    def export(s, name, path, convert=False):
        me = bpy.data.meshes.new(name); me.from_pydata(s.v, [], s.f); me.update()
        ob = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(ob)
        at = me.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT')
        for i, c in enumerate(s.c): at.data[i].color = lin(c) if convert else c
        mat = bpy.data.materials.new(name); mat.use_nodes = True; nt = mat.node_tree; bs = nt.nodes['Principled BSDF']
        vc = nt.nodes.new('ShaderNodeVertexColor'); vc.layer_name = 'Col'; nt.links.new(vc.outputs['Color'], bs.inputs['Base Color'])
        nt.links.new(vc.outputs['Alpha'], bs.inputs['Alpha']); mat.blend_method = 'BLEND'; me.materials.append(mat)
        bpy.ops.export_scene.gltf(filepath=f'{OUT}/{path}', export_format='GLB', export_vertex_color='ACTIVE', export_all_vertex_colors=True, export_materials='EXPORT')
        print('OK', path, len(s.v)); reset()

LIGHT = Vector((-.45, -.6, .65)).normalized()
DEEP, MID, PALE, WHITE = (.08, .27, .66), (.25, .62, .93), (.68, .91, 1.0), (.97, 1.0, 1.0)
def icecol(n, h, a=1.0):   # hielo: azul profundo abajo y en sombra, casi blanco arriba y a la luz
    d = clamp(n.dot(LIGHT) * .5 + .5); t = clamp(d * .75 + h * .4 - .08)
    c = mix(DEEP, MID, clamp(t * 2)) if t < .5 else mix(MID, PALE, clamp((t - .5) * 2.4))
    if t > .9: c = mix(c, WHITE, (t - .9) * 10)
    return c + (a,)
def face(m, pts, H, a=1.0, snow=0.0):   # faceta con bordes más claros (brillo de arista)
    n = (pts[1] - pts[0]).cross(pts[2] - pts[0]).normalized(); cen = sum(pts, Vector()) / len(pts)
    base = icecol(n, cen.z / H, a)
    if snow and n.z > snow: base = mix(base, WHITE, .85) + (a,)
    edge = mix(base, WHITE, .42) + (a,)
    k = len(pts)
    for i in range(k): m.tri((pts[i], pts[(i + 1) % k], cen), [edge, edge, base])

def crystal(m, origin, h, r, lean, N=6, twist=0.0, H=1.0):   # prisma de hielo con punta irregular
    ax = Vector((lean[0], lean[1], 1)).normalized(); u = ax.orthogonal().normalized(); w = ax.cross(u)
    def ring(t, rr, ph): return [origin + ax * (h * t) + (u * math.cos(ph + 2 * math.pi * k / N) + w * math.sin(ph + 2 * math.pi * k / N)) * rr * random.uniform(.8, 1.2) for k in range(N)]
    R = [ring(0, r, twist), ring(.42, r * .93, twist + .12), ring(.72, r * .66, twist + .3)]
    tip = origin + ax * h + u * random.uniform(-.3, .3) * r
    for i in range(2):
        for k in range(N):
            j = (k + 1) % N; face(m, [R[i][k], R[i][j], R[i + 1][j]], H); face(m, [R[i][k], R[i + 1][j], R[i + 1][k]], H)
    for k in range(N): face(m, [R[2][k], R[2][(k + 1) % N], tip], H)

def glaciar():
    m = M()
    crystal(m, Vector((0, 0, 0)), 1.0, .24, (0, .03), 7, H=1.0)
    for i, (a, d, h, r) in enumerate([(.2, .24, .74, .15), (1.3, .25, .52, .13), (2.3, .27, .66, .15), (3.4, .24, .45, .12), (4.3, .28, .6, .14), (5.4, .25, .4, .12)]):
        o = Vector((math.cos(a) * d, math.sin(a) * d, -.01)); crystal(m, o, h, r, (math.cos(a) * .32, math.sin(a) * .32), 5, a, H=.85)
    for i in range(13):   # trozos y púas pequeñas alrededor
        a = i / 13 * 2 * math.pi + random.uniform(-.2, .2); d = random.uniform(.4, .52)
        crystal(m, Vector((math.cos(a) * d, math.sin(a) * d, -.01)), random.uniform(.12, .27), random.uniform(.045, .075), (math.cos(a) * .7, math.sin(a) * .7), 4, a, H=.45)
    # base de nieve apelmazada
    N = 18; outer = [Vector((math.cos(2 * math.pi * k / N) * random.uniform(.52, .62), math.sin(2 * math.pi * k / N) * random.uniform(.52, .62), 0)) for k in range(N)]
    inner = [Vector((p.x * .68, p.y * .68, random.uniform(.07, .13))) for p in outer]
    for k in range(N):
        j = (k + 1) % N
        for tri in ((outer[k], outer[j], inner[j]), (outer[k], inner[j], inner[k])): face(m, list(tri), .14, snow=.45)
    m.export('fx_glaciar', 'fx/fx_glaciar.glb')

def suelo():
    m = M(); N = 40
    rad = [random.uniform(.8, 1.0) if k % 2 else random.uniform(.93, 1.08) for k in range(N)]
    def P(k, f): a = 2 * math.pi * k / N; return Vector((math.cos(a) * rad[k % N] * f, math.sin(a) * rad[k % N] * f, 0))
    rings = [(0, (.62, .87, 1.0, .5)), (.45, (.55, .83, 1.0, .46)), (.82, (.78, .95, 1.0, .72)), (1.0, (.95, 1.0, 1.0, 0.0))]
    for i in range(len(rings) - 1):
        (f0, c0), (f1, c1) = rings[i], rings[i + 1]
        for k in range(N):
            if f0 == 0: m.tri((Vector((0, 0, 0)), P(k, f1), P(k + 1, f1)), [c0, c1, c1])
            else: m.tri((P(k, f0), P(k, f1), P(k + 1, f1)), [c0, c1, c1]); m.tri((P(k, f0), P(k + 1, f1), P(k + 1, f0)), [c0, c1, c0])
    def line(a, b, w0, w1, c0, c1, z):
        d = (b - a).normalized(); s = Vector((-d.y, d.x, 0))
        m.tri((a + s * w0 + Vector((0, 0, z)), a - s * w0 + Vector((0, 0, z)), b - s * w1 + Vector((0, 0, z))), [c0, c0, c1])
        m.tri((a + s * w0 + Vector((0, 0, z)), b - s * w1 + Vector((0, 0, z)), b + s * w1 + Vector((0, 0, z))), [c0, c1, c1])
    W, Wf = (1, 1, 1, .95), (.9, .98, 1, .25)
    for i in range(9):   # grietas en zigzag con ramas
        a = i / 9 * 2 * math.pi + random.uniform(-.25, .25); p = Vector((math.cos(a) * .08, math.sin(a) * .08, 0)); n = 4
        for s in range(n):
            a2 = a + random.uniform(-.55, .55); q = p + Vector((math.cos(a2), math.sin(a2), 0)) * .22
            line(p, q, .024 * (1 - s / n) + .004, .024 * (1 - (s + 1) / n) + .002, W, W if s < n - 1 else Wf, .002)
            if s in (1, 2):
                a3 = a2 + random.choice((-1, 1)) * random.uniform(.7, 1.1); b = q + Vector((math.cos(a3), math.sin(a3), 0)) * random.uniform(.1, .2)
                line(q, b, .01, .001, W, Wf, .003)
            p = q
    for i in range(46):   # destellos de escarcha
        a, d, r = random.uniform(0, 6.28), math.sqrt(random.random()) * .85, random.uniform(.008, .022)
        c = Vector((math.cos(a) * d, math.sin(a) * d, .004))
        for dx, dy in ((r * 2.2, 0), (0, r * 2.2)):
            m.tri((c + Vector((dx, dy, 0)), c + Vector((-dy * .18, dx * .18, 0)), c - Vector((dx, dy, 0)), c - Vector((-dy * .18, dx * .18, 0))), [(1, 1, 1, .1), (1, 1, 1, 1), (1, 1, 1, .1), (1, 1, 1, 1)])
    m.export('fx_suelo_hielo', 'fx/fx_suelo_hielo.glb')

def trozo():
    m = M(); top, bot = Vector((0, 0, 1.3)), Vector((0, 0, -1.0))
    ring = [Vector((math.cos(k * 1.5708) * random.uniform(.45, .7), math.sin(k * 1.5708) * random.uniform(.45, .7), random.uniform(-.2, .2))) for k in range(4)]
    for k in range(4):
        j = (k + 1) % 4; face(m, [ring[k], ring[j], top], 1.3); face(m, [ring[j], ring[k], bot], 1.3)
    m.export('fx_hielo_trozo', 'fx/fx_hielo_trozo.glb')

def obus():   # hacia +Z de glTF = -Y de Blender; largo ~1,6 centrado
    m = M(); N = 16
    V = lambda z, r, k, off=0.0: Vector((math.cos(2 * math.pi * (k + off) / N) * r, -z, math.sin(2 * math.pi * (k + off) / N) * r))
    L = Vector((-.4, -.3, .85)).normalized()
    def col(n, base, spec):
        d = clamp(n.dot(L) * .5 + .5); c = mix(tuple(x * .38 for x in base), base, clamp(d * 1.5))
        return mix(c, spec, clamp((d - .72) * 3.4)) + (1,)
    def lathe(prof, base, spec):
        for (z0, r0), (z1, r1) in zip(prof, prof[1:]):
            for k in range(N):
                pts = [V(z0, r0, k), V(z0, r0, k + 1), V(z1, r1, k + 1), V(z1, r1, k)]
                cs = []
                for i, (z, r, kk) in enumerate(((z0, r0, k), (z0, r0, k + 1), (z1, r1, k + 1), (z1, r1, k))):
                    a = 2 * math.pi * kk / N; dz, dr = z1 - z0, r1 - r0
                    n = Vector((math.cos(a) * dz, dr, math.sin(a) * dz)).normalized()
                    cs.append(col(n, base, spec))
                m.tri(pts, cs)
    STEEL, SHI = (.17, .33, .68), (.8, .93, 1.0); GOLD, GHI = (.98, .74, .16), (1.0, .98, .72)
    lathe([(-.62, .0), (-.62, .2), (-.52, .2)], (.2, .2, .3), SHI)                     # tobera
    lathe([(-.52, .2), (-.45, .3), (.18, .34), (.28, .32)], STEEL, SHI)                # casco
    lathe([(-.47, .3), (-.45, .37), (-.33, .375), (-.31, .31)], GOLD, GHI)             # aro trasero
    lathe([(.2, .34), (.22, .41), (.37, .41), (.39, .33)], GOLD, GHI)                  # aro delantero
    for k in range(0, N, 2):   # corona real: picos de oro que abrazan la punta, con una gema
        a, b, t = V(.37, .405, k), V(.37, .405, k + 2), V(.6, .36, k + 1)
        n = Vector((t.x, .35, t.z)).normalized(); c = col(n, GOLD, GHI); hi = mix(c, GHI, .55) + (1,)
        m.tri((a, b, t), [c, c, hi])
        g = V(.3, .43, k + 1); u = Vector((-g.z, 0, g.x)).normalized() * .035
        m.tri((g + u, g + Vector((0, -.045, 0)), g - u, g + Vector((0, .045, 0))), [(.45, .9, 1, 1), (.95, 1, 1, 1), (.25, .65, .95, 1), (.6, .95, 1, 1)])
    # punta de cristal de hielo facetada
    R = [[V(.37, .31, k) for k in range(8 * 2) if k % 2 == 0], [V(.68, .27, k, 1.0) for k in range(16) if k % 2 == 0]]
    tip = Vector((0, -1.08, 0))
    def ice(pts):
        cen = sum(pts, Vector()) / 3; n = (pts[1] - pts[0]).cross(pts[2] - pts[0]).normalized()
        if n.dot(Vector((cen.x, 0, cen.z))) < 0: n = -n
        d = clamp(n.dot(L) * .5 + .5); base = mix((.2, .6, .95), (.86, .98, 1.0), clamp(d * 1.25 - .12 + (-cen.y - .37) * .5)) + (1,); e = mix(base, WHITE, .55) + (1,)
        for i in range(3): m.tri((pts[i], pts[(i + 1) % 3], cen), [e, e, base])
    for k in range(8):
        j = (k + 1) % 8; ice([R[0][k], R[0][j], R[1][k]]); ice([R[1][k], R[0][j], R[1][j]]); ice([R[1][k], R[1][j], tip])
    for k in range(4):   # aletas con borde dorado
        a = math.pi / 4 + k * math.pi / 2; d = Vector((math.cos(a), 0, math.sin(a))); side = Vector((-d.z, 0, d.x)) * .025
        P = lambda z, r: d * r + Vector((0, -z, 0))
        for s, sh in ((side, .0), (-side, .25)):
            c = mix((.3, .62, .95), (.1, .2, .45), sh) + (1,)
            m.tri((P(-.2, .31) + s, P(-.58, .26) + s, P(-.68, .6) + s, P(-.5, .6) + s), [c, c, (.75, .93, 1, 1), c])
        m.tri((P(-.5, .6) + side, P(-.68, .6) + side, P(-.68, .6) - side, P(-.5, .6) - side), [GOLD + (1,)] * 4)
        m.tri((P(-.2, .31) + side, P(-.5, .6) + side, P(-.5, .6) - side, P(-.2, .31) - side), [GHI + (1,)] * 4)
    m.export('glacius_obus', 'glacius_obus.glb', convert=True)

reset(); glaciar(); suelo(); trozo(); obus()
