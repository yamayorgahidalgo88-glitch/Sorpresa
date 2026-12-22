# Icono «nivel de jefe» del club: calavera con corona, SOLO líneas (curvas de Blender, cámara ortográfica, fondo transparente).
# Uso: python3 tools/blender/icono_jefe_club.py salida.png
import bpy, sys, math
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
mat = bpy.data.materials.new('linea'); mat.use_nodes = True
nt = mat.node_tree; nt.nodes.clear()
em = nt.nodes.new('ShaderNodeEmission'); em.inputs[0].default_value = (1, 1, 1, 1)
out = nt.nodes.new('ShaderNodeOutputMaterial'); nt.links.new(em.outputs[0], out.inputs[0])
G = .11   # grosor
def bola(x, y, r):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r, location=(x, y, 0)); bpy.context.object.data.materials.append(mat)
def linea(pts, cerrada=False, g=G):
    cu = bpy.data.curves.new('c', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = g; cu.bevel_resolution = 6
    tramos = list(zip(pts, pts[1:])) + ([(pts[-1], pts[0])] if cerrada else [])
    for a, b in tramos:   # cada tramo por separado: así las esquinas no se estrechan (las bolas las redondean)
        s = cu.splines.new('POLY'); s.points.add(1); s.points[0].co = (*a, 0, 1); s.points[1].co = (*b, 0, 1)
    o = bpy.data.objects.new('c', cu); sc.collection.objects.link(o); cu.materials.append(mat)
    for x, y in pts: bola(x, y, g)   # puntas y esquinas redondas
def bez(p0, p1, p2, p3, n=24):
    return [tuple((1-t)**3*p0[k] + 3*(1-t)**2*t*p1[k] + 3*(1-t)*t*t*p2[k] + t**3*p3[k] for k in (0, 1)) for t in (i / n for i in range(n + 1))]
def arco(cx, cy, rx, ry, a=0, b=360, n=40):
    return [(cx + rx * math.cos(math.radians(a + (b - a) * i / n)), cy + ry * math.sin(math.radians(a + (b - a) * i / n))) for i in range(n + 1)]
# cráneo y mandíbula (media figura y su espejo)
der = bez((0, 1.25), (1.3, 1.25), (2.15, .4), (2.05, -.7)) + bez((2.05, -.7), (2.0, -1.3), (1.75, -1.55), (1.35, -1.7))[1:] + bez((1.35, -1.7), (1.2, -1.8), (1.3, -2.3), (1.1, -2.6))[1:] + bez((1.1, -2.6), (.9, -2.85), (.5, -2.85), (0, -2.85))[1:]
linea(der); linea([(-x, y) for x, y in der])
# ojos y nariz
for s in (-1, 1): linea(arco(.85 * s, -.55, .5, .55), True)
linea([(0, -1.08), (.3, -1.62), (-.3, -1.62)], True, g=G * .7)
# dientes
linea(bez((-.95, -2.1), (-.3, -1.95), (.3, -1.95), (.95, -2.1)))
for x in (-.45, 0, .45): linea([(x, -2.0), (x, -2.8)], g=G * .8)
# corona
linea([(-1.45, 1.35), (-1.8, 2.85), (-.85, 2.1), (0, 3.15), (.85, 2.1), (1.8, 2.85), (1.45, 1.35)], False)
linea(bez((-1.45, 1.35), (-.6, 1.65), (.6, 1.65), (1.45, 1.35)))
for x, y in ((-1.83, 3.02), (0, 3.34), (1.83, 3.02)): bola(x, y, .2)
cam = bpy.data.cameras.new('cam'); cam.type = 'ORTHO'; cam.ortho_scale = 6.9
co = bpy.data.objects.new('cam', cam); sc.collection.objects.link(co); co.location = (0, .28, 10); sc.camera = co
sc.render.engine = 'CYCLES'; sc.cycles.samples = 32; sc.render.film_transparent = True
sc.view_settings.view_transform = 'Standard'
sc.render.resolution_x = sc.render.resolution_y = 512; sc.render.image_settings.color_mode = 'RGBA'
sc.render.filepath = sys.argv[-1]; bpy.ops.render.render(write_still=True)
