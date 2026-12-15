# Efectos 3D estilo Clash Mini (colores pintados en los vértices, con alfa para bordes suaves).
# Uso: blender -b -P fx_efectos.py -- carpeta_salida
# Ejes: se modela con Z arriba (Blender); en glTF queda Y arriba y -Y de Blender pasa a ser +Z (hacia donde «mira» el objeto en three.js).
import bpy, bmesh, sys, math, random
from mathutils import Vector
out = sys.argv[sys.argv.index('--') + 1]
random.seed(7)

def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)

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

def lerp(a, b, t): return tuple(x + (y - x) * t for x, y in zip(a, b))
def clamp(x, a=0, b=1): return max(a, min(b, x))

def revolve(profile, seg=16, axis='Y'):
    """profile: lista (t, r) a lo largo del eje -Y de Blender (= +Z en glTF). Cierra los extremos si r=0."""
    bm = bmesh.new(); rings = []
    for t, r in profile:
        ring = []
        for i in range(seg):
            a = 2 * math.pi * i / seg
            ring.append(bm.verts.new((r * math.cos(a), -t, r * math.sin(a))))
        rings.append(ring)
    for a, b in zip(rings, rings[1:]):
        for i in range(seg):
            j = (i + 1) % seg; bm.faces.new((a[i], a[j], b[j], b[i]))
    for ring, flip in ((rings[0], True), (rings[-1], False)):
        c = bm.verts.new(sum((v.co for v in ring), Vector()) / seg)
        for i in range(seg):
            j = (i + 1) % seg; bm.faces.new((ring[j], ring[i], c) if flip else (ring[i], ring[j], c))
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return bm

def drop_profile():   # gota: cabeza redonda delante (+Z glTF), punta fina detrás; radio 1
    P = []
    for i in range(13):   # media esfera delantera
        a = math.pi / 2 * i / 12; P.append((math.cos(a), math.sin(a)))
    P = P[::-1]
    for i in range(1, 11):   # cola que se afina hasta la punta (longitud 1,8)
        k = i / 10; P.append((-1.8 * k, (1 - k) ** 1.6))
    P = [(t, r) for t, r in P]
    return [(t, r) for t, r in reversed(P)]

def shade_drop(base, hi, dark):
    def f(co):   # luz de arriba-delante: brillo blanco arriba, sombra abajo
        n = co.normalized() if co.length > 1e-6 else Vector((0, 0, 1))
        k = clamp(.5 + .5 * n.z); c = lerp(dark, base, k)
        if n.z > .55 and co.y < .2: c = lerp(c, hi, clamp((n.z - .55) * 3))
        return (*c, 1)
    return f

# ── gota de agua (azul clarito, brillo blanco)
reset(); finish(revolve(drop_profile(), 14), 'fx_gota', shade_drop((.45, .82, 1), (1, 1, 1), (.18, .5, .9)))
# ── gota de tinta (morado muy oscuro con brillo violeta)
reset(); finish(revolve(drop_profile(), 14), 'fx_gota_tinta', shade_drop((.1, .06, .16), (.62, .52, .82), (.03, .02, .05)))

# ── chorro de tinta: tubo ondulado de 0 a 1 en +Z (glTF) con la cabeza gorda al final; radio máximo 1
def jet_profile():
    P = [(0, .0), (.005, .35)]
    for i in range(1, 30):
        t = i / 30; r = .38 + .32 * t + .1 * math.sin(t * 19) * (1 - t * .5)
        P.append((t * .86, r))
    for i in range(0, 11):   # cabeza redondeada
        a = math.pi / 2 * i / 10; P.append((.86 + .14 * math.sin(a) * 1.4, max(0.0, 1.0 * math.cos(a))))
    return P
def shade_jet(co):
    n = Vector((co.x, 0, co.z)); n = n.normalized() if n.length > 1e-6 else Vector((0, 0, 1))
    c = lerp((.02, .01, .04), (.13, .07, .2), clamp(.5 + .5 * n.z))
    if n.z > .6: c = lerp(c, (.7, .6, .9), clamp((n.z - .6) * 2.2) * .8)   # reflejo húmedo arriba
    return (*c, 1)
reset(); finish(revolve(jet_profile(), 14), 'fx_chorro_tinta', shade_jet)

# ── manchas planas en el suelo (Z=0): borde irregular + gotitas alrededor, alfa suave en el borde
def splat(name, inner, outer, edgeA=.0, lobes=7, dots=7, seed=1):
    random.seed(seed); bm = bmesh.new(); seg = 48
    amp = [random.uniform(.12, .3) for _ in range(lobes)]; ph = [random.uniform(0, 6.3) for _ in range(lobes)]
    def R(a): return 1 + sum(amp[i] * math.sin(a * (i + 2) + ph[i]) for i in range(lobes)) / lobes * 1.6
    c = bm.verts.new((0, 0, 0)); ring1 = []; ring2 = []
    for i in range(seg):
        a = 2 * math.pi * i / seg; r = .82 * R(a)
        ring1.append(bm.verts.new((r * math.cos(a) * .8, r * math.sin(a) * .8, 0)))
        ring2.append(bm.verts.new((r * math.cos(a), r * math.sin(a), 0)))
    for i in range(seg):
        j = (i + 1) % seg; bm.faces.new((c, ring1[i], ring1[j])); bm.faces.new((ring1[i], ring2[i], ring2[j], ring1[j]))
    for k in range(dots):   # gotitas sueltas
        a = random.uniform(0, 6.283); d = random.uniform(1.15, 1.6); rr = random.uniform(.06, .14)
        cc = bm.verts.new((d * math.cos(a), d * math.sin(a), 0)); rg = []
        for i in range(10):
            b = 2 * math.pi * i / 10; rg.append(bm.verts.new((cc.co.x + rr * math.cos(b) * 1.3, cc.co.y + rr * math.sin(b), 0)))
        for i in range(10): bm.faces.new((cc, rg[i], rg[(i + 1) % 10]))
    def col(co):
        d = math.hypot(co.x, co.y); return (*lerp(inner, outer, clamp(d / 1.1)), 1 if d < .95 else (edgeA if abs(d - round(d, 3)) > 9 else (edgeA if d > 1.02 and d < 1.12 else 1)))
    finish(bm, name, lambda co: (*lerp(inner, outer, clamp(math.hypot(co.x, co.y) / 1.05)), 1.0 if math.hypot(co.x, co.y) < .9 * 0.8 * 1.3 else .85))
reset(); splat('fx_charco', (.75, .93, 1), (.4, .76, 1), seed=3)
reset(); splat('fx_mancha_tinta', (.05, .03, .09), (.14, .08, .2), seed=5)

# ── marca de quemado: mancha oscura con borde marrón y alfa que se desvanece hacia fuera
def scorch():
    random.seed(11); bm = bmesh.new(); seg = 56; rings = 6
    amp = [random.uniform(.05, .14) for _ in range(6)]; ph = [random.uniform(0, 6.3) for _ in range(6)]
    def R(a): return 1 + sum(amp[i] * math.sin(a * (i + 3) + ph[i]) for i in range(6))
    c = bm.verts.new((0, 0, 0)); prev = None; allr = []
    for k in range(1, rings + 1):
        rk = k / rings; ring = []
        for i in range(seg):
            a = 2 * math.pi * i / seg; r = rk * (R(a) if k > 2 else 1)
            ring.append(bm.verts.new((r * math.cos(a), r * math.sin(a), 0)))
        if prev is None:
            for i in range(seg): bm.faces.new((c, ring[i], ring[(i + 1) % seg]))
        else:
            for i in range(seg): j = (i + 1) % seg; bm.faces.new((prev[i], ring[i], ring[j], prev[j]))
        prev = ring
    def col(co):
        d = math.hypot(co.x, co.y); a = math.atan2(co.y, co.x)
        streak = .5 + .5 * math.sin(a * 9 + d * 4)   # rayitas de la explosión
        cc = lerp((.08, .05, .04), (.22, .12, .07), clamp(d * .9 + streak * .15))
        return (*cc, clamp(1.15 - d ** 2.2) * .92)
    finish(bm, 'fx_quemado', col)
reset(); scorch()

# ── llama: lengua de fuego (base ancha y redonda, punta ondulada hacia arriba), amarillo abajo → naranja → rojo arriba
def flame():
    bm = bmesh.new(); seg = 12; rings = []
    H = 2.2
    for k in range(17):
        t = k / 16; z = t * H
        r = (math.sin(min(1, t * 2.2) * math.pi / 2) * (1 - t) ** 1.1) * 1.0 + .001
        off = .25 * math.sin(t * 5.5) * t
        ring = [bm.verts.new((off + r * math.cos(2 * math.pi * i / seg), r * math.sin(2 * math.pi * i / seg) * .75, z)) for i in range(seg)]
        rings.append(ring)
    for a, b in zip(rings, rings[1:]):
        for i in range(seg): j = (i + 1) % seg; bm.faces.new((a[i], a[j], b[j], b[i]))
    cb = bm.verts.new((0, 0, 0))
    for i in range(seg): bm.faces.new((rings[0][(i + 1) % seg], rings[0][i], cb))
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-4); bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    def col(co):
        t = clamp(co.z / H)
        c = lerp((1, .95, .55), (1, .62, .12), clamp(t * 2.2)) if t < .45 else lerp((1, .62, .12), (.92, .22, .08), clamp((t - .45) * 2))
        return (*c, 1)
    finish(bm, 'fx_llama', col)
reset(); flame()
print('OK efectos')
