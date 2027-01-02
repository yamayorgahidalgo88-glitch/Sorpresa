# Muñeco de prueba: enseña unas animaciones SIN tener aún el modelo. python3.11 maniqui.py <x>_anim.py salida.png clip:t1,t2,… [clip:…]   (frente 3/4; una fila por clip)
import bpy, sys, math, os, importlib.util
from mathutils import Vector as V, Quaternion as Q
from PIL import Image
sp = importlib.util.spec_from_file_location('a', sys.argv[1]); A = importlib.util.module_from_spec(sp); sp.loader.exec_module(A)
B = lambda g: V((g[0], -g[2], g[1])); bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
J = {'root': ((0, 0, 0), None), 'hips': ((0, .24, 0), 'root'), 'chest': ((0, .36, 0), 'hips'), 'head': ((0, .56, 0), 'chest'), 'tecl': ((0, .38, .15), 'chest'), 'capa.L': ((.08, .52, -.08), 'chest'), 'capa.R': ((-.08, .52, -.08), 'chest'),
     'arm.L': ((.13, .49, 0), 'chest'), 'arm.R': ((-.13, .49, 0), 'chest'), 'hand.L': ((.19, .41, .06), 'arm.L'), 'hand.R': ((-.19, .39, .06), 'arm.R'), 'leg.L': ((.08, .24, 0), 'hips'), 'leg.R': ((-.08, .24, 0), 'hips')}
E = {}
for n, (p, pa) in J.items():
    o = bpy.data.objects.new(n, None); sc.collection.objects.link(o); o.rotation_mode = 'QUATERNION'; o['r'] = list(B(p) - (B(J[pa][0]) if pa else V())); o.location = o['r']; o.parent = E.get(pa); E[n] = o
def m(c):
    x = bpy.data.materials.new(c); x.use_nodes = True; h = [int(c[i:i + 2], 16) / 255 for i in (0, 2, 4)]; x.node_tree.nodes['Principled BSDF'].inputs[0].default_value = (*[v ** 2.2 for v in h], 1); return x
def pon(b, p, s, c, rot=0, esf=False):
    (bpy.ops.mesh.primitive_uv_sphere_add if esf else bpy.ops.mesh.primitive_cube_add)(); o = bpy.context.object; o.scale = (s[0], s[2], s[1]); o.location = B(p) - B(J[b][0]); o.rotation_euler = (0, -math.radians(rot), 0); o.parent = E[b]; o.data.materials.append(m(c))
def palo(b, p, q, r, c):
    p, q = B(p), B(q); bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=(q - p).length); o = bpy.context.object; o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = (q - p).to_track_quat('Z', 'Y'); o.location = (p + q) / 2 - B(J[b][0]); o.parent = E[b]; o.data.materials.append(m(c))
pon('hips', (0, .27, 0), (.1, .05, .07), '30283c'); pon('chest', (0, .45, 0), (.12, .1, .075), '4a3a55'); pon('head', (0, .74, 0), (.2, .18, .17), 'c9c2f0', esf=True); pon('head', (0, .83, -.04), (.21, .13, .18), '2c2438', esf=True)
for q in (1, -1): pon('head', (.075 * q, .73, .155), (.03, .035, .02), 'd01020', esf=True)
for l, q in (('L', 1), ('R', -1)): palo('leg.' + l, (.08 * q, .24, 0), (.09 * q, .05, 0), .045, '30283c'); pon('leg.' + l, (.09 * q, .04, .02), (.055, .04, .08), '1c1826'); pon('capa.' + l, (.1 * q, .33, -.12), (.09, .2, .012), 'a01030', rot=8 * q)
palo('arm.L', J['arm.L'][0], J['hand.L'][0], .035, '4a3a55'); palo('arm.R', J['arm.R'][0], J['hand.R'][0], .035, '4a3a55'); palo('hand.L', J['hand.L'][0], (.17, .43, .17), .032, 'c9c2f0'); pon('hand.L', (.17, .43, .18), (.04, .04, .04), 'c9c2f0', esf=True); palo('hand.R', J['hand.R'][0], (-.09, .385, .17), .032, 'c9c2f0'); pon('hand.R', (-.08, .385, .19), (.04, .035, .04), 'c9c2f0', esf=True)
pon('tecl', (-.02, .36, .17), (.17, .05, .022), '5a4630', rot=20); pon('tecl', (-.03, .365, .193), (.12, .03, .006), 'f4ecd8', rot=20); pon('tecl', (.2, .44, .17), (.07, .025, .018), 'c89a40', rot=20)
sc.world = bpy.data.worlds.new('w'); sc.world.use_nodes = True; sc.world.node_tree.nodes['Background'].inputs[0].default_value = (.6, .6, .75, 1); sc.world.node_tree.nodes['Background'].inputs[1].default_value = .8
l = bpy.data.lights.new('l', 'SUN'); l.energy = 2.5; lo = bpy.data.objects.new('l', l); lo.rotation_euler = (.7, -.4, 0); sc.collection.objects.link(lo); c = bpy.data.cameras.new('c'); c.type = 'ORTHO'; c.ortho_scale = 1.35; co = bpy.data.objects.new('c', c); p = V((-.9, -2.4, 1.0)); co.location = p; co.rotation_euler = (V((0, 0, .5)) - p).to_track_quat('-Z', 'Y').to_euler(); sc.collection.objects.link(co); sc.camera = co
sc.render.engine = 'CYCLES'; sc.cycles.samples = 6; sc.cycles.use_denoising = False; sc.render.resolution_x = sc.render.resolution_y = 220; sc.render.threads_mode = 'FIXED'; sc.render.threads = 2; T = sys.argv[2] + '.tmp.png'; sc.render.filepath = T
def pose(K, t):
    i = next((i for i in range(1, len(K)) if K[i][0] >= t), len(K) - 1); (a, P), (b, N) = K[i - 1], K[i]; u = min(1, max(0, (t - a) / (b - a))); u = u * u * (3 - 2 * u)
    for n, o in E.items():
        if n == 'root': o.location = B(P['loc']).lerp(B(N['loc']), u); continue
        def q(L):
            r = Q()
            for ax, d in L: r = Q(B(ax), math.radians(d)) @ r
            return r
        o.rotation_quaternion = q([(x[0], x[1] + (y[1] - x[1]) * u) for x, y in zip(P[n], N[n])])
F = [a.split(':') for a in sys.argv[3:]]; H = Image.new('RGB', (220 * max(len(f[1].split(',')) for f in F), 220 * len(F)))
for j, (n, ts) in enumerate(F):
    for i, t in enumerate(ts.split(',')): pose(A.CLIPS[n], float(t)); bpy.context.view_layer.update(); bpy.ops.render.render(write_still=True); H.paste(Image.open(T).convert('RGB'), (220 * i, 220 * j))
H.save(sys.argv[2]); os.remove(T)
