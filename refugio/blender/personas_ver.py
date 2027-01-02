import bpy, sys, math, numpy as np
from mathutils import Vector
W, *L = sys.argv[sys.argv.index('--') + 1:]; bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.samples = 12; sc.cycles.use_denoising = False; sc.view_settings.view_transform = 'Standard'; w = bpy.data.worlds.new('w'); w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.7, .8, .95, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .75; sc.world = w; l = bpy.data.lights.new('s', 'SUN'); l.energy = 2.6; l.angle = .1; o = bpy.data.objects.new('s', l); o.rotation_euler = (.8, .1, -.5); sc.collection.objects.link(o)
m = bpy.data.materials.new('m'); m.use_nodes = True; c = m.node_tree.nodes.new('ShaderNodeVertexColor'); c.layer_name = 'c'; m.node_tree.links.new(c.outputs[0], m.node_tree.nodes['Principled BSDF'].inputs[0]); m.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value = .75
for i, n in enumerate(L):
    d = np.load(f'{W}/{n}_ver.npz')
    for y, x, rot, s in ((0, i * 1.15, .35, 1), (1, i * 1.15, .3, 3.2)):
        me = bpy.data.meshes.new(n); me.from_pydata((d['v'] * [1, -1, 1]).tolist(), [], d['f'][:, ::-1].tolist()); a = me.color_attributes.new('c', 'FLOAT_COLOR', 'POINT'); a.data.foreach_set('color', np.c_[d['c'] ** 2.2, np.ones(len(d['v']))].astype('f4').ravel()); me.polygons.foreach_set('use_smooth', [True] * len(me.polygons)); me.materials.append(m); o = bpy.data.objects.new(n, me); sc.collection.objects.link(o); o.rotation_euler[2] = rot; o.scale = (s,) * 3; o.location = (x, 0, 0 if not y else 2.6 - 1.45 * s); 
        if y: bpy.context.view_layer.objects.active = o; z = o.modifiers.new('b', 'BOOLEAN') if 0 else None
# plano que oculta el cuerpo de los retratos
c = bpy.data.cameras.new('c'); c.type = 'ORTHO'; co = bpy.data.objects.new('c', c); sc.collection.objects.link(co); sc.camera = co; co.rotation_euler = (math.pi / 2, 0, 0); n = len(L); sc.render.resolution_x = 320 * n
for nm, z, h in (('cuerpo', .95, 1.95), ('cara', 3.25, 1.35)):
    for o in sc.objects:
        if o.type == 'MESH': o.hide_render = (o.scale[0] > 2) != (nm == 'cara')
    c.ortho_scale = 1.15 * n; sc.render.resolution_y = int(320 * h / 1.15); co.location = ((n - 1) * .575, -10, z); sc.render.filepath = f'{W}/g_{nm}.png'; bpy.ops.render.render(write_still=True)
