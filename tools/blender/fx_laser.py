# Piezas 3D de los láseres (Ogul, Kogi) y de la granada láser del súper de Ogul.
# Todo en blanco/gris con alfa en los vértices: el color se pone en el juego (material.color), así sirven en rojo y en azul.
# Uso: blender -b -P fx_laser.py -- carpeta_salida
# Ejes: Blender -Y = glTF +Z (hacia donde apunta el haz en three.js; largo 0..1). Plano XZ de Blender = plano XY de glTF (mira a la cámara).
import bpy, bmesh, sys, math, random
from mathutils import Vector, Matrix
out = sys.argv[sys.argv.index('--') + 1]
random.seed(11)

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

def clamp(x, a=0, b=1): return max(a, min(b, x))
def smooth(e0, e1, x): t = clamp((x - e0) / (e1 - e0)); return t * t * (3 - 2 * t)
def grey(i, a): return (i, i, i, clamp(a))

def ends(t, a=.04, b=.05):   # el haz se afina al salir y al llegar
    return smooth(0, a, t) * smooth(1, 1 - b, t)

# 1) HAZ: 4 planos cruzados (se ve lleno desde cualquier lado). Ancho 2 (x -1..1), largo 0..1.
#    Alfa en campana a lo ancho + vetas de energía a lo largo (se ven moverse porque el juego desplaza/escala el haz).
def haz():
    bm = bmesh.new(); NX, NT = 10, 40
    for k in range(4):
        R = Matrix.Rotation(math.pi * k / 4, 3, 'Y'); grid = []
        for j in range(NT + 1):
            row = []
            for i in range(NX + 1):
                x = -1 + 2 * i / NX; row.append(bm.verts.new(R @ Vector((x, -j / NT, 0))))
            grid.append(row)
        for j in range(NT):
            for i in range(NX): bm.faces.new((grid[j][i], grid[j][i + 1], grid[j + 1][i + 1], grid[j + 1][i]))
    def col(co):
        t = -co.y; r = math.hypot(co.x, co.z)
        bell = math.exp(-(r * 2.1) ** 2); hot = math.exp(-(r * 5.5) ** 2)
        vein = .78 + .14 * math.sin(t * 61 + 1.3) + .08 * math.sin(t * 157)
        return grey(.55 + .45 * hot, bell * vein * ends(t))
    finish(bm, 'fx_laser_haz', col)

# 2) NÚCLEO: tubo fino y muy brillante (blanco), con las puntas redondeadas.
def nucleo():
    bm = bmesh.new(); seg = 12; NT = 30; rings = []
    for j in range(NT + 1):
        t = j / NT; r = (.35 + .65 * math.sqrt(ends(t, .03, .03))); ring = []
        for i in range(seg):
            a = 2 * math.pi * i / seg; ring.append(bm.verts.new((r * math.cos(a), -t, r * math.sin(a))))
        rings.append(ring)
    for a, b in zip(rings, rings[1:]):
        for i in range(seg): j = (i + 1) % seg; bm.faces.new((a[i], a[j], b[j], b[i]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    finish(bm, 'fx_laser_nucleo', lambda co: grey(1, .95 * ends(-co.y, .03, .03) + .05))

# 3) ESPIRAL: dos cintas de energía que se enroscan alrededor del haz (radio 1, 5 vueltas). El juego la hace girar.
def espiral():
    bm = bmesh.new(); N = 220; turns = 5
    for s in range(2):
        prev = None
        for j in range(N + 1):
            t = j / N; a = 2 * math.pi * turns * t + math.pi * s
            c, d = math.cos(a), math.sin(a); w = .22
            p1 = bm.verts.new(((1 - w) * c, -t, (1 - w) * d)); p2 = bm.verts.new(((1 + w) * c, -t, (1 + w) * d))
            if prev: bm.faces.new((prev[0], prev[1], p2, p1))
            prev = (p1, p2)
    def col(co):
        t = -co.y; r = math.hypot(co.x, co.z); edge = 1 - abs(r - 1) / .22
        flick = .6 + .4 * math.sin(t * 23) ** 2
        return grey(1, smooth(0, .6, edge) * flick * ends(t, .08, .1))
    finish(bm, 'fx_laser_espiral', col)

# 4) DESTELLO: estrella de 8 puntas (4 largas, 4 cortas) con centro redondo; plana, mira a +Z (la cámara en el juego).
def destello():
    bm = bmesh.new(); N = 96; 
    c = bm.verts.new((0, 0, 0)); ring2 = []; ring1 = []
    for i in range(N):
        a = 2 * math.pi * i / N
        long_ = abs(math.cos(2 * a)) ** 22; short_ = abs(math.sin(2 * a)) ** 22 * .5
        rr = .32 + .68 * max(long_, short_)
        ring1.append(bm.verts.new((.18 * math.cos(a), 0, .18 * math.sin(a))))
        ring2.append(bm.verts.new((rr * math.cos(a), 0, rr * math.sin(a))))
    for i in range(N):
        j = (i + 1) % N; bm.faces.new((c, ring1[i], ring1[j])); bm.faces.new((ring1[i], ring2[i], ring2[j], ring1[j]))
    def col(co):
        r = co.length
        return grey(1, 1 if r < .19 else math.exp(-((r - .18) * 3.2) ** 2) * (1 - smooth(.85, 1, r)) + .0)
    finish(bm, 'fx_destello', col)

# 5) ONDA: anillo plano que se abre en el impacto (mira a +Z). Borde exterior marcado, interior difuso.
def onda():
    bm = bmesh.new(); N = 64; radii = [.45, .62, .78, .9, .96, 1.0]; rings = []
    for r in radii: rings.append([bm.verts.new((r * math.cos(2 * math.pi * i / N), 0, r * math.sin(2 * math.pi * i / N))) for i in range(N)])
    for a, b in zip(rings, rings[1:]):
        for i in range(N): j = (i + 1) % N; bm.faces.new((a[i], a[j], b[j], b[i]))
    def col(co):
        r = co.length; return grey(1, smooth(.45, .9, r) * (1 - smooth(.94, 1, r)))
    finish(bm, 'fx_onda', col)

# 6) CHISPA: rombo alargado (2 planos cruzados), punta brillante delante (+Z) y cola que se apaga.
def chispa():
    bm = bmesh.new()
    for k in range(2):
        R = Matrix.Rotation(math.pi / 2 * k, 3, 'Y')
        pts = [Vector((0, -.25, 0)), Vector((.12, 0, 0)), Vector((0, 1, 0)), Vector((-.12, 0, 0))]   # -Y delante
        vs = [bm.verts.new(R @ p) for p in pts]; bm.faces.new(vs)
    bmesh.ops.subdivide_edges(bm, edges=bm.edges[:], cuts=3, use_grid_fill=True)
    finish(bm, 'fx_chispa', lambda co: grey(1, clamp(1 - (co.y + .25) / 1.25) ** 1.4))

# 7) GRANADA LÁSER (súper de Ogul): núcleo, coraza de cristal de energía y anillo con estela.
def granada_nucleo():
    bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=3, radius=1)
    def col(co):
        n = co.normalized(); hi = clamp(n.dot(Vector((-.3, -.4, .85)))) ** 6
        return (1, .78 + .22 * hi, .82 + .18 * hi, 1)
    finish(bm, 'fx_granada_nucleo', col)

def granada_capa():   # coraza facetada con pinchos cortos: parece energía contenida a punto de reventar
    bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=2, radius=1)
    for v in bm.verts:
        n = v.co.normalized(); s = 1 + .22 * (random.random() ** 3)
        v.co = n * s
    for f in bm.faces: f.smooth = False
    def col(co):
        s = co.length; n = co.normalized(); band = .5 + .5 * math.sin(n.z * 9 + n.x * 5)
        return grey(.75 + .25 * smooth(1.05, 1.2, s), .18 + .35 * smooth(1, 1.2, s) + .12 * band)
    finish(bm, 'fx_granada_capa', col)

def anillo():   # toro fino alrededor del eje Y de Blender (= eje Z del haz en glTF); el brillo da media vuelta (estela)
    bm = bmesh.new(); N, M, R, r = 72, 8, 1, .07; rings = []
    for i in range(N):
        a = 2 * math.pi * i / N; c = Vector((R * math.cos(a), 0, R * math.sin(a))); ring = []
        for j in range(M):
            b = 2 * math.pi * j / M; d = Vector((math.cos(a) * math.cos(b), math.sin(b), math.sin(a) * math.cos(b)))
            ring.append(bm.verts.new(c + d * r))
        rings.append(ring)
    for i in range(N):
        a, b = rings[i], rings[(i + 1) % N]
        for j in range(M): k = (j + 1) % M; bm.faces.new((a[j], a[k], b[k], b[j]))
    def col(co):
        a = (math.atan2(co.z, co.x) / (2 * math.pi)) % 1
        return grey(1, .15 + .85 * a ** 2.2)
    finish(bm, 'fx_anillo', col)

reset()
for f in (haz, nucleo, espiral, destello, onda, chispa, granada_nucleo, granada_capa, anillo): f()
print('OK')
