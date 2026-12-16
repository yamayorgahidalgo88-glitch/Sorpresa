# Piezas 3D de los ataques de Batisko (torpedo de burbuja, presión, implosión, lago subterráneo, esquirlas de cristal).
# Uso: blender -b -P fx_batisko.py -- carpeta_salida
# Ejes: Blender Z = glTF Y (arriba); Blender -Y = glTF +Z. Las piezas "de cara" (burbuja) están en el plano XZ de Blender
# (= plano XY de glTF) y el juego las gira hacia la cámara.
import bpy, bmesh, sys, math, random
from mathutils import Vector, Matrix
out = sys.argv[sys.argv.index('--') + 1]
random.seed(7)
def reset(): bpy.ops.wm.read_factory_settings(use_empty=True)
def finish(bm, name, colfn):
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    ob = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(ob)
    at = me.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT')
    for v in me.vertices: at.data[v.index].color = colfn(v.co)
    for p in me.polygons: p.use_smooth = True
    mat = bpy.data.materials.new(name); mat.use_nodes = True
    nt = mat.node_tree; bs = nt.nodes['Principled BSDF']; vc = nt.nodes.new('ShaderNodeVertexColor'); vc.layer_name = 'Col'
    nt.links.new(vc.outputs['Color'], bs.inputs['Base Color']); nt.links.new(vc.outputs['Alpha'], bs.inputs['Alpha'])
    mat.blend_method = 'BLEND'; me.materials.append(mat)
    bpy.ops.export_scene.gltf(filepath=f'{out}/{name}.glb', export_format='GLB', export_vertex_color='ACTIVE', export_all_vertex_colors=True, export_materials='EXPORT', use_selection=False)
    reset()
def clamp(x, a=0, b=1): return max(a, min(b, x))
def smooth(e0, e1, x): t = clamp((x - e0) / (e1 - e0)); return t * t * (3 - 2 * t)
def mix(a, b, t): return tuple(a[i] + (b[i] - a[i]) * t for i in range(len(a)))

def disc(NR=28, NA=64, R=1.0):
    bm = bmesh.new(); c = bm.verts.new((0, 0, 0)); rings = []
    for j in range(1, NR + 1):
        r = R * j / NR; rings.append([bm.verts.new((r * math.cos(2 * math.pi * i / NA), 0, r * math.sin(2 * math.pi * i / NA))) for i in range(NA)])
    for i in range(NA): bm.faces.new((c, rings[0][i], rings[0][(i + 1) % NA]))
    for j in range(NR - 1):
        for i in range(NA): bm.faces.new((rings[j][i], rings[j][(i + 1) % NA], rings[j + 1][(i + 1) % NA], rings[j + 1][i]))
    return bm

# 1) BURBUJA (de cara a la cámara): borde fino brillante con un arcoíris suave (película de jabón), relleno casi transparente,
#    reflejo grande arriba a la izquierda (ventana) y un punto pequeño abajo a la derecha.
def burbuja():
    bm = disc(30, 72)
    def col(co):
        x, y = co.x, co.z; r = math.hypot(x, y); a = math.atan2(y, x)
        rim = smooth(.72, .93, r) * (1 - smooth(.97, 1.0, r))
        irid = (.55 + .45 * math.cos(a * 2 + 0.6), .75 + .25 * math.cos(a * 2 + 2.6), 1.0)   # cian / rosa / lila alrededor
        base = mix((1, 1, 1), irid, .55)
        fill = .1 + .12 * smooth(.3, .9, r)
        hx, hy = x + .38, y - .42; hl = math.exp(-((hx / .2) ** 2 + (hy / .12) ** 2) * 1.0)      # reflejo grande (elipse)
        if hx * .7 + hy * .7 > 0: hl *= 1
        h2 = math.exp(-(((x - .45) / .08) ** 2 + ((y + .5) / .06) ** 2))
        a_ = clamp(fill + rim * .85 + hl * .95 + h2 * .8)
        c = mix(base, (1, 1, 1), clamp(hl + h2))
        return (*c, a_)
    finish(bm, 'fx_burbuja', col)

# 2) TORPEDO: pequeño torpedo de latón con morro rojo, aletas en cruz y hélice (colores de verdad). Largo en -Y Blender (= +Z glTF).
def torpedo():
    bm = bmesh.new(); seg = 20; L = 1.0; prof = []
    for j in range(41):
        t = j / 40
        if t < .18: r = .16 * math.sqrt(1 - ((.18 - t) / .18) ** 2)      # morro redondo
        elif t < .85: r = .16
        else: r = .16 - (t - .85) / .15 * .1                            # cola que se estrecha
        prof.append((t, max(r, .005)))
    rings = []
    for t, r in prof:
        rings.append([bm.verts.new((r * math.cos(2 * math.pi * i / seg), -(.5 - t) * L, r * math.sin(2 * math.pi * i / seg))) for i in range(seg)])
    for j in range(len(rings) - 1):
        for i in range(seg): bm.faces.new((rings[j][i], rings[j][(i + 1) % seg], rings[j + 1][(i + 1) % seg], rings[j + 1][i]))
    # aletas (4) y hélice (3 palas) en la cola
    def box(c, s, rot):
        M = Matrix.Rotation(rot, 3, 'Y'); vs = []
        for dx in (-1, 1):
            for dy in (-1, 1):
                for dz in (-1, 1): vs.append(bm.verts.new(M @ Vector((c[0] + dx * s[0], c[1] + dy * s[1], c[2] + dz * s[2]))))
        F = [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)]
        for f in F: bm.faces.new([vs[k] for k in f])
    for k in range(4): box((.15, .3, 0), (.09, .07, .012), math.pi / 2 * k + math.pi / 4)
    for k in range(3): box((.09, .52, 0), (.09, .012, .03), 2 * math.pi / 3 * k)
    def col(co):
        t = .5 - co.y   # 0 morro, 1 cola (de -Y a +Y Blender ... aquí co.y = -(.5-t))
        t = co.y * -1 + .5
        r = math.hypot(co.x, co.z)
        if co.y > .44: return (.25, .22, .2, 1)                         # hélice oscura
        if r > .17: return (.85, .55, .12, 1)                           # aletas latón
        if t < .2: return (.95, .2, .18, 1)                             # morro rojo
        band = abs(t - .5) < .03 or abs(t - .3) < .02
        if band: return (.25, .2, .18, 1)
        g = .8 + .2 * (co.z / .16)                                      # luz de arriba
        return (.95 * g, .7 * g, .25 * g, 1)
    finish(bm, 'fx_torpedo', col)

# 3) LAGO SUBTERRÁNEO: losa de agua cuadrada (1x1, esquinas redondeadas) con olas suaves en la superficie.
#    Centro azul profundo, cáusticas turquesa y un borde de espuma blanca que se difumina hacia fuera.
def lago():
    bm = bmesh.new(); N = 48; g = []
    for j in range(N + 1):
        row = []
        for i in range(N + 1):
            x = -.5 + i / N; y = -.5 + j / N
            h = .012 * math.sin(x * 19 + y * 7) + .008 * math.sin(y * 23 - x * 5)
            row.append(bm.verts.new((x, y, h)))
        g.append(row)
    for j in range(N):
        for i in range(N): bm.faces.new((g[j][i], g[j][i + 1], g[j + 1][i + 1], g[j + 1][i]))
    def col(co):
        x, y = co.x, co.y
        # distancia a un cuadrado de esquinas redondeadas (0 en el borde, + dentro)
        qx, qy = abs(x) - .36, abs(y) - .36; d = .5 - .36 - (math.hypot(max(qx, 0), max(qy, 0)) + min(max(qx, qy), 0))
        inside = smooth(-.005, .03, d)
        deep = smooth(.02, .2, d)
        ca = .5 + .5 * math.sin(x * 31 + math.sin(y * 17) * 2) * math.sin(y * 29 + math.sin(x * 13) * 2)
        caust = smooth(.72, .95, ca) * deep
        c = mix((.18, .72, .82), (.02, .22, .48), deep)
        c = mix(c, (.45, .95, 1.0), caust * .7)
        foam = math.exp(-((d - .03) / .025) ** 2) * (.7 + .3 * math.sin(math.atan2(y, x) * 14 + x * 9))
        c = mix(c, (.95, 1, 1), clamp(foam))
        a = clamp(inside * (.72 + .18 * deep) + foam * .6)
        return (*c, a)
    finish(bm, 'fx_lago', col)

# 4) CORONA DE AGUA: salpicadura en forma de corona (cilindro abierto con puntas que suben), para la implosión y el lago.
def corona():
    bm = bmesh.new(); NA = 48; NH = 10; rings = []
    for j in range(NH + 1):
        t = j / NH; ring = []
        for i in range(NA):
            a = 2 * math.pi * i / NA; spike = .5 + .5 * math.cos(a * 8)
            r = .5 + .35 * t + .08 * spike * t; h = t * (.35 + .4 * spike ** 2)
            ring.append(bm.verts.new((r * math.cos(a), r * math.sin(a), h)))
        rings.append(ring)
    for j in range(NH):
        for i in range(NA): bm.faces.new((rings[j][i], rings[j][(i + 1) % NA], rings[j + 1][(i + 1) % NA], rings[j + 1][i]))
    def col(co):
        r = math.hypot(co.x, co.y); t = clamp((r - .5) / .43)
        a = (1 - smooth(.55, 1, t)) * smooth(0, .08, t + .02)
        return (*mix((1, 1, 1), (.75, .95, 1), t), a * .9)
    finish(bm, 'fx_corona', col)

# 5) ESQUIRLA DE CRISTAL (amatista): prisma hexagonal con punta, morado con aristas claras (colores de verdad).
def cristal():
    bm = bmesh.new(); seg = 6; r = .18
    bot = [bm.verts.new((r * .8 * math.cos(2 * math.pi * i / seg), r * .8 * math.sin(2 * math.pi * i / seg), 0)) for i in range(seg)]
    top = [bm.verts.new((r * math.cos(2 * math.pi * i / seg + .1), r * math.sin(2 * math.pi * i / seg + .1), .62)) for i in range(seg)]
    tip = bm.verts.new((0.02, 0.01, 1.0)); base = bm.verts.new((0, 0, -.06))
    for i in range(seg):
        k = (i + 1) % seg
        bm.faces.new((bot[i], bot[k], top[k], top[i])); bm.faces.new((top[i], top[k], tip)); bm.faces.new((bot[k], bot[i], base))
    bmesh.ops.split_edges(bm, edges=bm.edges[:])    # caras planas (facetas)
    def col(co):
        t = clamp(co.z); ang = math.atan2(co.y, co.x)
        f = .75 + .25 * math.cos(ang * 3)
        c = mix((.35, .1, .7), (.85, .55, 1.0), t) ; c = tuple(v * f for v in c)
        if co.z > .95: c = (1, .9, 1)
        return (*c, 1)
    finish(bm, 'fx_cristal', col)

for f in (burbuja, torpedo, lago, corona, cristal): f()
