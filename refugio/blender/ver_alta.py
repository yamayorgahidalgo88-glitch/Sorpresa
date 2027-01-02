import bpy, sys, numpy as np, math
W, *sps = sys.argv[sys.argv.index('--') + 1:]
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.samples = 14; sc.cycles.use_denoising = False; sc.render.threads_mode = 'FIXED'; sc.render.threads = 2; sc.render.resolution_x, sc.render.resolution_y = 620, 460; sc.view_settings.view_transform = 'Standard'
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.55, .62, .7, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .8
l = bpy.data.lights.new('s', 'SUN'); l.energy = 3; l.angle = .1; lo = bpy.data.objects.new('s', l); lo.rotation_euler = (.7, .5, .5); sc.collection.objects.link(lo); cam = bpy.data.objects.new('c', bpy.data.cameras.new('c')); cam.data.lens = 70; sc.collection.objects.link(cam); sc.camera = cam
def mat(n, **k): m = bpy.data.materials.new(n); m.use_nodes = True; return m
for sp in sps:
    d = np.load(f'{W}/{sp}_alta.npz'); v = d['v'][:, [0, 1, 2]] * [1, -1, 1]; f = d['f'][:, ::-1]; me = bpy.data.meshes.new(sp); me.from_pydata(v.tolist(), [], f.tolist()); me.polygons.foreach_set('use_smooth', [True] * len(f)); a = me.color_attributes.new('c', 'FLOAT_COLOR', 'POINT'); c = np.ones((len(v), 4)); c[:, :3] = d['c'] ** 2.2; a.data.foreach_set('color', c.ravel())
    m = mat(sp); nt = m.node_tree; at = nt.nodes.new('ShaderNodeVertexColor'); at.layer_name = 'c'; p = nt.nodes['Principled BSDF']; nt.links.new(at.outputs[0], p.inputs[0]); p.inputs['Roughness'].default_value = .8; me.materials.append(m); o = bpy.data.objects.new(sp, me); sc.collection.objects.link(o); obs = [o]
    em = mat('e'); em.node_tree.nodes['Principled BSDF'].inputs[0].default_value = (.01, .006, .004, 1); em.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value = .08
    for e in d['eyes']:
        for s in (-1, 1): bpy.ops.mesh.primitive_uv_sphere_add(radius=e[3], location=(s * e[0], -e[1], e[2])); q = bpy.context.object; q.data.materials.append(em); q.data.polygons.foreach_set('use_smooth', [True] * len(q.data.polygons)); obs.append(q)
    c = (v.min(0) + v.max(0)) / 2; R = np.linalg.norm(np.ptp(v, 0)) / 2
    from mathutils import Vector
    for nm, yaw, pit in (('lado', 90, 4), ('tres', 35, 12)):
        y, p_ = math.radians(yaw), math.radians(pit); dr = Vector((math.sin(y) * math.cos(p_), -math.cos(y) * math.cos(p_), math.sin(p_))); cam.location = Vector(c) + dr * R * (5.2 if sp in ('jirafa', 'flamenco', 'pinguino') else 4.1); cam.rotation_euler = dr.to_track_quat('Z', 'Y').to_euler(); sc.render.filepath = f'{W}/v_{sp}_{nm}.png'; bpy.ops.render.render(write_still=True)
    for q in obs: bpy.data.objects.remove(q)
