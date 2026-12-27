# Unión de los dos estadios (mitad y mitad): rocas a medio derretir con un canal de lava. Estilo dibujo 3D redondeado.
#   python3.11 tools/blender/fundido.py  → bestiario/assets/estadios/fundido_roca.webp (con hueco para la lava) y fundido_lava.webp. Las dos se repiten en horizontal sin costura.
import bpy, math, random, sys, os
from mathutils import Vector, noise
T = sys.argv[1] if len(sys.argv) > 1 else '/tmp/fundido/'; os.makedirs(T, exist_ok=True); random.seed(11); LARGO, ALTO = 8.0, 2.5
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.samples = 48; sc.cycles.use_denoising = True; sc.cycles.device = 'CPU'; sc.render.film_transparent = True; sc.view_settings.view_transform = 'Standard'
sc.render.resolution_x, sc.render.resolution_y = 1024, 320
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.55, .5, .85, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .55
INC = math.radians(40); cam = bpy.data.objects.new('c', bpy.data.cameras.new('c')); cam.data.type = 'ORTHO'; cam.data.ortho_scale = LARGO; cam.rotation_euler = (INC, 0, 0); cam.location = (0, -20 * math.sin(INC), 20 * math.cos(INC)); sc.collection.objects.link(cam); sc.camera = cam
sol = bpy.data.objects.new('s', bpy.data.lights.new('s', 'SUN')); sol.data.energy = 3.2; sol.data.angle = .3; sol.data.color = (1, .95, .86); sol.rotation_euler = (math.radians(38), math.radians(-28), 0); sc.collection.objects.link(sol)
def mat(n, col, rough=.55, emi=None, f=0):
    m = bpy.data.materials.new(n); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = (*col, 1); b.inputs['Roughness'].default_value = rough
    if emi: b.inputs['Emission Color'].default_value = (*emi, 1); b.inputs['Emission Strength'].default_value = f
    return m
def roca_mat(n, col):   # arriba piedra; hacia la lava (abajo) al rojo vivo, como si se derritiera
    m = mat(n, col, .6); t = m.node_tree; b = t.nodes['Principled BSDF']; g = t.nodes.new('ShaderNodeNewGeometry'); s = t.nodes.new('ShaderNodeSeparateXYZ'); t.links.new(g.outputs['Position'], s.inputs[0])
    ab = t.nodes.new('ShaderNodeMath'); ab.operation = 'ABSOLUTE'; t.links.new(s.outputs['Y'], ab.inputs[0]); ad = t.nodes.new('ShaderNodeMath'); ad.operation = 'ADD'; t.links.new(ab.outputs[0], ad.inputs[0])
    z = t.nodes.new('ShaderNodeMath'); z.operation = 'MULTIPLY'; z.inputs[1].default_value = 1.1; t.links.new(s.outputs['Z'], z.inputs[0]); t.links.new(z.outputs[0], ad.inputs[1])
    r = t.nodes.new('ShaderNodeValToRGB'); e = r.color_ramp.elements; e[0].position = .34; e[0].color = (1, .42, .03, 1); e[1].position = .66; e[1].color = (0, 0, 0, 1); q = e.new(.47); q.color = (.75, .05, 0, 1); t.links.new(ad.outputs[0], r.inputs[0]); t.links.new(r.outputs[0], b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = 1.7; return m
MR = [roca_mat('a', (.082, .046, .11)), roca_mat('b', (.12, .066, .135)), roca_mat('c', (.056, .033, .085))]
def roca(x, y, s, alto, m):
    bpy.ops.mesh.primitive_cube_add(size=1); o = bpy.context.object; me = o.data
    for v in me.vertices: v.co += Vector([random.uniform(-.13, .13) for _ in range(3)])
    o.scale = (s * random.uniform(.9, 1.25), s * random.uniform(.8, 1.05), alto); o.rotation_euler = (random.uniform(-.12, .12), random.uniform(-.12, .12), random.uniform(-.5, .5)); bpy.ops.object.transform_apply(location=False)
    b = o.modifiers.new('b', 'BEVEL'); b.width = .11 * s / .6; b.segments = 3; u = o.modifiers.new('s', 'SUBSURF'); u.levels = u.render_levels = 1; bpy.ops.object.shade_smooth(); o.data.materials.append(m); o.location = (x, y, alto * .28)
    for d in (-LARGO, LARGO):   # copia a cada lado: así la tira se repite sin costura
        c = o.copy(); c.location.x += d; sc.collection.objects.link(c)
x = -LARGO / 2
for lado in (1, -1):
    x = -LARGO / 2 + (.2 if lado < 0 else 0); fin = x + LARGO
    while x < fin - .3:
        s = random.uniform(.5, .82); s = min(s, (fin - x) / 1.0); roca(x + s / 2, lado * random.uniform(.60, .70), s, s * random.uniform(.55, .85), random.choice(MR))
        if random.random() < .75: roca(x + s * random.uniform(.2, .8), lado * random.uniform(1.0, 1.16), s * random.uniform(.38, .55), s * .34, random.choice(MR))   # piedrecitas por fuera
        x += s * random.uniform(.92, 1.02)
# canal de lava: superficie con burbujas suaves
def lava():
    bpy.ops.mesh.primitive_grid_add(x_subdivisions=400, y_subdivisions=70, size=1); o = bpy.context.object; o.scale = (LARGO * 1.5, 1.7, 1); bpy.ops.object.transform_apply()
    for v in o.data.vertices:
        a = v.co.x / LARGO * 2 * math.pi; p = Vector((math.cos(a) * 1.9, math.sin(a) * 1.9, v.co.y * 1.7)); d = noise.voronoi(p * 1.15)[0]; v.co.z = .05 + .20 * (min(1, d[1] - d[0]) ** .6) + .05 * noise.noise(p * 2)
    bpy.ops.object.shade_smooth(); m = mat('l', (1, .3, .02), .3); t = m.node_tree; b = t.nodes['Principled BSDF']; g = t.nodes.new('ShaderNodeNewGeometry'); s = t.nodes.new('ShaderNodeSeparateXYZ'); t.links.new(g.outputs['Position'], s.inputs[0]); r = t.nodes.new('ShaderNodeValToRGB'); mp = t.nodes.new('ShaderNodeMapRange'); mp.inputs[1].default_value = .05; mp.inputs[2].default_value = .26; t.links.new(s.outputs['Z'], mp.inputs[0]); t.links.new(mp.outputs[0], r.inputs[0])
    e = r.color_ramp.elements; e[0].position = .05; e[0].color = (1, .66, .08, 1); e[1].position = .85; e[1].color = (.62, .03, .0, 1); q = e.new(.30); q.color = (1, .22, .01, 1); t.links.new(r.outputs[0], b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = .95; b.inputs['Base Color'].default_value = (.25, .03, 0, 1); o.data.materials.append(m); return o
rocas = [o for o in sc.objects if o.type == 'MESH']; L = lava(); L.visible_camera = False
def saca(n): sc.render.filepath = T + n + '.png'; sc.render.image_settings.color_mode = 'RGBA'; bpy.ops.render.render(write_still=True)
saca('roca'); L.visible_camera = True
for o in rocas: o.hide_render = True
saca('lava')
from PIL import Image, ImageFilter
import numpy as np
D = 'bestiario/assets/estadios/'
r = Image.open(T + 'roca.png'); r.save(D + 'fundido_roca.webp', quality=90); l = Image.open(T + 'lava.png').convert('RGBA'); a = np.asarray(l).astype(float); a[..., :3] = np.clip(a[..., :3] * [1.05, 1.02, 1], 0, 255); Image.fromarray(a.astype('uint8')).save(D + 'fundido_lava.webp', quality=88)
v = Image.new('RGBA', (2048, 640), (120, 130, 190, 255))
for i in (0, 1): v.alpha_composite(l, (i * 1024, 160)); v.alpha_composite(r, (i * 1024, 160))
v.convert('RGB').save(T + 'ver.png')
