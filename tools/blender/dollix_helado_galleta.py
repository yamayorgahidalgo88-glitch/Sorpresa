# Galleta de chocolate para el puño de muelle de la skin Dollix Helado (se pinta en 2D al final del muelle).
# blender -b -P tools/blender/dollix_helado_galleta.py -- salida.png
# OJO (27-12-2026, derechos): el relieve de «flores» se parecía a una marca. La imagen final lleva fideos de colores pintados encima; si se rehace, no usar ese relieve.
import bpy, bmesh, math, sys
out = sys.argv[sys.argv.index('--') + 1]
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene

def mat(name, col, rough=.6, sss=0):
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*col, 1); b.inputs['Roughness'].default_value = rough
    return m
choc = mat('choc', (.045, .022, .016), .55)
cream = mat('cream', (.93, .9, .84), .45)

def cookie(z, top):
    # disco con borde festoneado (40 muescas) y relieve en la cara de fuera
    bm = bmesh.new(); N = 160; R = 1.0; H = .26
    ring = []
    for i in range(N):
        a = i / N * math.tau; r = R * (1 - .025 * (.5 + .5 * math.cos(a * 40)))
        ring.append((r * math.cos(a), r * math.sin(a)))
    bot = [bm.verts.new((x, y, 0)) for x, y in ring]; tp = [bm.verts.new((x, y, H)) for x, y in ring]
    for i in range(N):
        j = (i + 1) % N; bm.faces.new((bot[i], bot[j], tp[j], tp[i]))
    bm.faces.new(bot[::-1]); bm.faces.new(tp)
    me = bpy.data.meshes.new('c'); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new('cookie', me); sc.collection.objects.link(o); o.data.materials.append(choc)
    bv = o.modifiers.new('bv', 'BEVEL'); bv.width = .05; bv.segments = 3
    o.location.z = z
    if not top: return o
    # relieve: anillo, 12 «flores» alrededor y medallón central
    def add(obj): obj.data.materials.append(choc); obj.location.z += z + H
    bpy.ops.mesh.primitive_torus_add(major_radius=.82, minor_radius=.035, major_segments=96, minor_segments=8); t = bpy.context.object; t.scale.z = .5; add(t)
    bpy.ops.mesh.primitive_torus_add(major_radius=.42, minor_radius=.03, major_segments=64, minor_segments=8); t = bpy.context.object; t.scale.z = .5; add(t)
    for k in range(12):
        a = k / 12 * math.tau
        for d in range(4):   # cruz de 4 pétalos
            b = d / 4 * math.tau + a
            bpy.ops.mesh.primitive_uv_sphere_add(radius=.045, segments=12, ring_count=6, location=(.62 * math.cos(a) + .06 * math.cos(b), .62 * math.sin(a) + .06 * math.sin(b), 0))
            s = bpy.context.object; s.scale = (1.4, 1.4, .45); add(s)
    for k in range(24):
        a = k / 24 * math.tau
        bpy.ops.mesh.primitive_uv_sphere_add(radius=.03, segments=10, ring_count=5, location=(.92 * math.cos(a), .92 * math.sin(a), 0)); s = bpy.context.object; s.scale.z = .5; add(s)
    bpy.ops.mesh.primitive_cylinder_add(radius=.3, depth=.04, vertices=48, location=(0, 0, .0)); s = bpy.context.object; add(s)
    return o

cookie(0, False)
bpy.ops.mesh.primitive_cylinder_add(radius=.93, depth=.24, vertices=96, location=(0, 0, .26 + .12)); c = bpy.context.object; c.data.materials.append(cream)
bv = c.modifiers.new('bv', 'BEVEL'); bv.width = .06; bv.segments = 4
cookie(.26 + .24, True)
# todo junto, inclinado para ver la cara de arriba y el borde (con la crema)
root = bpy.data.objects.new('root', None); sc.collection.objects.link(root)
for o in list(sc.objects):
    if o is not root and o.type == 'MESH': o.parent = root
root.rotation_euler = (math.radians(58), 0, math.radians(8)); root.location.z = 0
cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); sc.collection.objects.link(cam); sc.camera = cam
cam.data.type = 'ORTHO'; cam.data.ortho_scale = 2.55; cam.location = (0, -10, .38); cam.rotation_euler = (math.radians(90), 0, 0)
for loc, e, s in [((-4, -6, 6), 900, 3), ((5, -3, 2), 300, 4), ((0, 5, 4), 500, 3)]:
    l = bpy.data.objects.new('l', bpy.data.lights.new('l', 'AREA')); l.data.energy = e; l.data.size = s; sc.collection.objects.link(l); l.location = loc
    l.rotation_euler = (0, 0, 0); d = l.constraints.new('TRACK_TO'); d.target = root; d.track_axis = 'TRACK_NEGATIVE_Z'; d.up_axis = 'UP_Y'
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.35, .3, .4, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .6
sc.render.engine = 'CYCLES'; sc.cycles.samples = 96; sc.cycles.device = 'CPU'; sc.render.film_transparent = True
sc.render.resolution_x = sc.render.resolution_y = 256; sc.render.image_settings.color_mode = 'RGBA'; sc.render.filepath = out
sc.view_settings.view_transform = 'Standard'
bpy.ops.render.render(write_still=True)
