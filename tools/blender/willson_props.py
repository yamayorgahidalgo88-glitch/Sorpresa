# Objetos de Willson con colores en los vértices (createProp los pinta así): plato volador, café del súper y miga de galleta.
# Uso: blender -b -P willson_props.py -- carpeta_salida
import bpy, bmesh, sys, math, random
out = sys.argv[sys.argv.index('--') + 1]; random.seed(3)
def reset(): bpy.ops.wm.read_factory_settings(use_empty=True)
def paint(o, col):
    me = o.data; at = me.color_attributes.get('Col') or me.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT')
    for i in range(len(me.vertices)): at.data[i].color = (*col, 1)
def colfn(o, fn):
    me = o.data; at = me.color_attributes.get('Col') or me.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT')
    for v in me.vertices: at.data[v.index].color = (*fn(v.co), 1)
def export(name):
    objs = [o for o in bpy.context.scene.objects if o.type == 'MESH']
    for o in objs: o.select_set(True); bpy.ops.object.shade_smooth() if False else None
    bpy.context.view_layer.objects.active = objs[0]; bpy.ops.object.join(); o = bpy.context.object
    bpy.ops.object.shade_smooth_by_angle(angle=math.radians(35))
    mat = bpy.data.materials.new(name); mat.use_nodes = True; nt = mat.node_tree; vc = nt.nodes.new('ShaderNodeVertexColor'); vc.layer_name = 'Col'
    nt.links.new(vc.outputs['Color'], nt.nodes['Principled BSDF'].inputs['Base Color']); o.data.materials.clear(); o.data.materials.append(mat)
    bpy.ops.export_scene.gltf(filepath=f'{out}/{name}.glb', export_format='GLB', export_vertex_color='ACTIVE', export_all_vertex_colors=True, export_materials='EXPORT', use_selection=False)
    print('OK', name, len(o.data.vertices)); reset()
BLANCO, CREMA, GRANATE, CAFE, ESPUMA, GALLETA, GLASEADO = (1, .97, .92), (.93, .86, .76), (.55, .07, .1), (.28, .13, .05), (.85, .66, .45), (.75, .38, .12), (1, .95, .88)

# 1) PLATO VOLADOR: plato llano blanco con ribete granate (como la vajilla de su bandeja)
reset()
bpy.ops.mesh.primitive_cylinder_add(vertices=48, radius=.5, depth=.05, location=(0, 0, 0)); a = bpy.context.object
bm = bmesh.new(); bm.from_mesh(a.data)
for v in bm.verts:   # el borde sube un poco: forma de plato
    r = math.hypot(v.co.x, v.co.y)
    if r > .3 and v.co.z > 0: v.co.z += (r - .3) * .35
bm.to_mesh(a.data); bm.free()
colfn(a, lambda c: GRANATE if math.hypot(c.x, c.y) > .43 and c.z > 0 else (BLANCO if math.hypot(c.x, c.y) > .3 or c.z < 0 else CREMA))
export('willson_plato')

# 2) CAFÉ: taza blanca en su platillo, con café y espuma, y un hilo de vapor
reset()
bpy.ops.mesh.primitive_cylinder_add(vertices=40, radius=.42, depth=.04, location=(0, 0, .02)); paint(bpy.context.object, BLANCO)
bpy.ops.mesh.primitive_cone_add(vertices=40, radius1=.18, radius2=.25, depth=.32, location=(0, 0, .2)); paint(bpy.context.object, BLANCO)
bpy.ops.mesh.primitive_cylinder_add(vertices=40, radius=.225, depth=.02, location=(0, 0, .345)); o = bpy.context.object
colfn(o, lambda c: ESPUMA if math.hypot(c.x - .04, c.y + .03) < .08 else CAFE)
bpy.ops.mesh.primitive_torus_add(major_radius=.09, minor_radius=.025, location=(.27, 0, .22), rotation=(math.pi / 2, 0, 0)); paint(bpy.context.object, BLANCO)
for i in range(3):   # vapor: tres bolitas que suben haciendo ese
    bpy.ops.mesh.primitive_uv_sphere_add(segments=12, ring_count=8, radius=.05 - i * .01, location=(math.sin(i * 1.6) * .06, 0, .45 + i * .1)); paint(bpy.context.object, (.95, .95, .98))
export('willson_cafe')

# 3) MIGA: trocito de galleta de jengibre con un poco de glaseado
reset()
bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=.3); o = bpy.context.object
bm = bmesh.new(); bm.from_mesh(o.data)
for v in bm.verts: v.co *= .8 + random.random() * .35; v.co.z *= .6
bm.to_mesh(o.data); bm.free()
colfn(o, lambda c: GLASEADO if c.z > .1 and c.x > -.05 else GALLETA)
export('willson_miga')
