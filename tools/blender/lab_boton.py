# Botón «Ir al laboratorio» de la tienda (provisional): placa metálica morada con luces verdes, matraz con líquido y flecha. El texto lo pone el juego encima.
# Uso: blender -b -P lab_boton.py -- salida.png
import bpy, math, sys
OUT = sys.argv[-1]; bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
def lin(c): return c / 12.92 if c <= .04045 else ((c + .055) / 1.055) ** 2.4
def hx(h): h = h.lstrip('#'); return [lin(int(h[i:i + 2], 16) / 255) for i in (0, 2, 4)] + [1]
def mat(n, c, emi=0, rough=.45, metal=.1):
    m = bpy.data.materials.new(n); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = hx(c); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    if emi: b.inputs['Emission Color'].default_value = hx(c); b.inputs['Emission Strength'].default_value = emi
    return m
P1, P2, P3, P4 = mat('claro', '#a98bff'), mat('medio', '#6a45d8'), mat('oscuro', '#371f8f'), mat('fondo', '#1d1160')
GR, GL, AZ, CR = mat('verde', '#6dff3a', 2.2), mat('verde2', '#c8ff8a', 3), mat('azul', '#58d8ff', 1.6), mat('cristal', '#cfe6ff', .25, .1)
def prism(pts, z0, z1, m, bev=.04):   # polígono en XY extruido en Z y biselado
    n = len(pts); V = [(x, y, z0) for x, y in pts] + [(x, y, z1) for x, y in pts]; F = [tuple(range(n))[::-1], tuple(range(n, 2 * n))] + [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)]
    me = bpy.data.meshes.new('p'); me.from_pydata(V, [], F); o = bpy.data.objects.new('p', me); sc.collection.objects.link(o); me.materials.append(m)
    if bev: b = o.modifiers.new('b', 'BEVEL'); b.width = bev; b.segments = 3
    return o
def oct_(x0, y0, x1, y1, c): return [(x0 + c, y0), (x1 - c, y0), (x1, y0 + c), (x1, y1 - c), (x1 - c, y1), (x0 + c, y1), (x0, y1 - c), (x0, y0 + c)]
W, H = 4.5, 1.32   # semiancho y semialto
prism(oct_(-W, -H, W, H, .42), -.4, 0, P3, .1)
prism(oct_(-W + .16, -H + .16, W - .16, H - .16, .36), 0, .16, P2, .08)
prism(oct_(-W + .42, -H + .4, W - .42, H - .4, .28), .14, .2, P4, .03)
for s in (-1, 1):   # cantoneras claras y luces
    for t in (-1, 1): prism([(s * x, t * y) for x, y in ((W - .02, H - .75), (W - .02, H - .4), (W - .4, H - .02), (W - 1.25, H - .02), (W - 1.45, H - .24), (W - .55, H - .24), (W - .26, H - .52), (W - .26, H - .6))][::s * t], .1, .34, P1, .045)
    prism(oct_(-.95, s * (H - .2) - .1, .95, s * (H - .2) + .1, .1), .12, .3, P3, .03); prism(oct_(-.8, s * (H - .2) - .05, .8, s * (H - .2) + .05, .05), .2, .34, GR, .02)
def lathe(prof, x, y, z, m, seg=48):   # perfil (r, y) girado alrededor del eje Y
    V, F = [], []; n = len(prof)
    for i in range(seg):
        a = 2 * math.pi * i / seg; V += [(x + r * math.cos(a), y + h, z + r * math.sin(a)) for r, h in prof]
    for i in range(seg):
        for k in range(n - 1): F.append((i * n + k, i * n + k + 1, ((i + 1) % seg) * n + k + 1, ((i + 1) % seg) * n + k))
    me = bpy.data.meshes.new('l'); me.from_pydata(V, [], F); me.materials.append(m); o = bpy.data.objects.new('l', me); sc.collection.objects.link(o)
    for p in me.polygons: p.use_smooth = True
    return o
fx = -3.2   # matraz
lathe([(0, -.72), (.6, -.72), (.68, -.62), (.62, -.45), (.36, .0), (0, .0)], fx, 0, .75, GR)
lathe([(.36, .0), (.24, .22), (.2, .34), (.2, .62)], fx, 0, .75, CR); lathe([(0, .6), (.29, .6), (.31, .68), (.29, .76), (0, .76)], fx, 0, .75, P1)
for x, y, r in ((-.2, -.45, .09), (.15, -.3, .06), (.05, -.55, .05), (-.02, .16, .06)):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r, location=(fx + x, y, 1.4)); bpy.context.active_object.data.materials.append(GL)
prism([(3.0, -.55), (3.65, 0), (3.0, .55), (2.72, .55), (3.3, 0), (2.72, -.55)], .18, .4, GR, .04)   # flecha
for i in range(3): prism(oct_(2.05 + i * .2, -.1, 2.17 + i * .2, .1, .04), .18, .26, AZ, .01)
w = bpy.data.worlds.new('w'); w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = hx('#8a78ff'); w.node_tree.nodes['Background'].inputs[1].default_value = .55; sc.world = w
for loc, e, sz, c in (((-3, 5, 7), 620, 5, '#ffffff'), ((5, -4, 5), 160, 4, '#7dff5a')):
    l = bpy.data.lights.new('a', 'AREA'); l.energy = e; l.size = sz; l.color = hx(c)[:3]; o = bpy.data.objects.new('a', l); o.location = loc; sc.collection.objects.link(o)
    d = -o.location; o.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()
c = bpy.data.cameras.new('c'); c.type = 'ORTHO'; c.ortho_scale = 9.3; o = bpy.data.objects.new('c', c); o.location = (0, 0, 10); sc.collection.objects.link(o); sc.camera = o
sc.render.engine = 'CYCLES'; sc.cycles.samples = 48; sc.cycles.use_denoising = False; sc.render.film_transparent = True; sc.render.resolution_x, sc.render.resolution_y = 1000, 310; sc.view_settings.view_transform = 'Standard'; sc.render.filepath = OUT
bpy.ops.render.render(write_still=True)
