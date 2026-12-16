import bpy, math
bpy.ops.wm.read_factory_settings(use_empty=True)
S = bpy.context.scene
def mat(n, col, em=0, rough=.4, metal=.3):
    m = bpy.data.materials.new(n); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*col, 1); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    if em: b.inputs['Emission Color'].default_value = (*col, 1); b.inputs['Emission Strength'].default_value = em
    return m
TIRE = mat('neumatico', (.07, .08, .16), rough=.55, metal=.1); CYAN = mat('cian', (.15, .95, 1), em=2.5); RIM = mat('llanta', (.55, .6, .7), rough=.25, metal=.9); MARK = mat('marcas', (.82, .85, .9), rough=.4)
objs = []
def add(o, m): o.data.materials.append(m); objs.append(o); return o
# neumático: toro grueso
bpy.ops.mesh.primitive_torus_add(major_radius=.38, minor_radius=.12, major_segments=64, minor_segments=20); t = add(bpy.context.object, TIRE); t.scale.z = .75
bpy.ops.object.shade_smooth()
# llanta metálica
bpy.ops.mesh.primitive_cylinder_add(radius=.3, depth=.13, vertices=64); add(bpy.context.object, RIM)
# aros de neón cian en las dos caras
for z in (.075, -.075):
    for r in (.44, .2):
        bpy.ops.mesh.primitive_torus_add(major_radius=r, minor_radius=.014, major_segments=64, minor_segments=8, location=(0, 0, z * (1.1 if r > .3 else 1))); add(bpy.context.object, CYAN)
# buje cian
bpy.ops.mesh.primitive_cylinder_add(radius=.075, depth=.17, vertices=32); add(bpy.context.object, CYAN)
# radios y marcas de velocidad (arcos) en las caras
for i in range(5):
    a = i * 2 * math.pi / 5
    for z in (.068, -.068):
        bpy.ops.mesh.primitive_cube_add(size=1, location=(math.cos(a) * .19, math.sin(a) * .19, z), rotation=(0, 0, a)); o = add(bpy.context.object, MARK); o.scale = (.2, .035, .01)
for i in range(3):
    a0 = i * 2 * math.pi / 3
    for z in (.105, -.105):
        bpy.ops.mesh.primitive_torus_add(major_radius=.4, minor_radius=.012, major_segments=48, minor_segments=6, location=(0, 0, z)); o = add(bpy.context.object, MARK)
        bpy.ops.object.mode_set(mode='EDIT'); import bmesh; bm = bmesh.from_edit_mesh(o.data)
        for v in bm.verts:
            ang = (math.atan2(v.co.y, v.co.x) - a0) % (2 * math.pi)
            v.select = ang > 1.1
        bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.select], context='VERTS'); bmesh.update_edit_mesh(o.data); bpy.ops.object.mode_set(mode='OBJECT')
bpy.ops.object.select_all(action='DESELECT')
for o in objs: o.select_set(True)
bpy.context.view_layer.objects.active = objs[0]; bpy.ops.object.join(); d = bpy.context.object; d.name = 'disco'
bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
S.render.engine = 'CYCLES'; S.cycles.samples = 24; S.render.resolution_x = S.render.resolution_y = 400; S.render.film_transparent = True
cam = bpy.data.objects.new('c', bpy.data.cameras.new('c')); S.collection.objects.link(cam); cam.location = (0, -1.5, 1.1); cam.rotation_euler = (.94, 0, 0); S.camera = cam
l = bpy.data.objects.new('l', bpy.data.lights.new('l', 'SUN')); S.collection.objects.link(l); l.rotation_euler = (.6, .3, 0); l.data.energy = 3
S.render.filepath = '/tmp/maxer/disco2.png'; bpy.ops.render.render(write_still=True)
bpy.ops.object.select_all(action='DESELECT'); d.select_set(True)
bpy.ops.export_scene.gltf(filepath='/home/user/Sorpresa/bestiario/assets/models/maxer_disco.glb', export_format='GLB', use_selection=True)
print('VERTS', len(d.data.vertices))
