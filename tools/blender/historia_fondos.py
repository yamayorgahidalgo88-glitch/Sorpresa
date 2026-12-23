# Fondos del modo historia (conversaciones y minijuegos) hechos enteros en Blender.
#   python3 historia_fondos.py escena carpeta_salida [escala%] [muestras]      escena: nombre de una función de ESC (o «lista»)
import bpy, bmesh, sys, math, random, os
from mathutils import Vector, noise
R = math.radians; HERE = os.path.dirname(os.path.abspath(__file__)); MOD = HERE + '/../../bestiario/assets/models/'
sc = None; FOG = None; _m = {}
def lin(c): return c / 12.92 if c <= .04045 else ((c + .055) / 1.055) ** 2.4
def hx(h): h = h.lstrip('#'); return [lin(int(h[i:i + 2], 16) / 255) for i in (0, 2, 4)] + [1]
def M(c, rough=.75, emi=0, var=.18, sc_=2.2, metal=0, bump=0, fog=1, trans=0):
    """Material: color con manchas suaves, relieve opcional y niebla con la distancia (solo para la cámara)."""
    k = (c, rough, emi, var, sc_, metal, bump, fog, trans)
    if k in _m: return _m[k]
    m = bpy.data.materials.new('m'); m.use_nodes = True; n, l = m.node_tree.nodes, m.node_tree.links; b = n['Principled BSDF']; o = n['Material Output']; q = hx(c)
    b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    if trans: b.inputs['Transmission Weight'].default_value = trans
    if var or bump:
        tc = n.new('ShaderNodeTexCoord'); no = n.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value = sc_; no.inputs['Detail'].default_value = 5; l.new(tc.outputs['Object'], no.inputs['Vector'])
        rp = n.new('ShaderNodeValToRGB'); rp.color_ramp.elements[0].position = .32; rp.color_ramp.elements[1].position = .68
        rp.color_ramp.elements[0].color = [v * (1 - var * 1.6) for v in q[:3]] + [1]; rp.color_ramp.elements[1].color = [min(1, v * (1 + var * 1.6)) for v in q[:3]] + [1]; l.new(no.outputs['Fac'], rp.inputs[0]); l.new(rp.outputs[0], b.inputs['Base Color'])
        if emi: l.new(rp.outputs[0], b.inputs['Emission Color'])
        if bump: bu = n.new('ShaderNodeBump'); bu.inputs['Strength'].default_value = bump; bu.inputs['Distance'].default_value = .25; l.new(no.outputs['Fac'], bu.inputs['Height']); l.new(bu.outputs[0], b.inputs['Normal'])
    else: b.inputs['Base Color'].default_value = q; b.inputs['Emission Color'].default_value = q
    b.inputs['Emission Strength'].default_value = emi
    if FOG and fog:
        cd = n.new('ShaderNodeCameraData'); mr = n.new('ShaderNodeMapRange'); mr.inputs[1].default_value, mr.inputs[2].default_value, mr.inputs[4].default_value = FOG[1], FOG[2], FOG[3]; l.new(cd.outputs['View Distance'], mr.inputs[0])
        lp = n.new('ShaderNodeLightPath'); mu = n.new('ShaderNodeMath'); mu.operation = 'MULTIPLY'; l.new(mr.outputs[0], mu.inputs[0]); l.new(lp.outputs['Is Camera Ray'], mu.inputs[1])
        e = n.new('ShaderNodeEmission'); e.inputs[0].default_value = hx(FOG[0]); mx = n.new('ShaderNodeMixShader'); l.new(mu.outputs[0], mx.inputs[0]); l.new(b.outputs[0], mx.inputs[1]); l.new(e.outputs[0], mx.inputs[2]); l.new(mx.outputs[0], o.inputs[0])
    _m[k] = m; return m
def mesh(V, F, m, smooth=False, loc=(0, 0, 0), rot=(0, 0, 0), s=1, bev=0):
    me = bpy.data.meshes.new('o'); me.from_pydata(V, [], F); me.update(); o = bpy.data.objects.new('o', me); sc.collection.objects.link(o); me.materials.append(m); o.location = loc; o.rotation_euler = [R(a) for a in rot]; o.scale = (s,) * 3 if isinstance(s, (int, float)) else s
    if smooth: me.shade_smooth()
    if bev: b = o.modifiers.new('b', 'BEVEL'); b.width = bev; b.segments = 2; b.limit_method = 'ANGLE'
    return o
def box(x, y, z, a, b, c, m, rot=(0, 0, 0), bev=.03):   # centro y tamaños
    V = [(sx * a / 2, sy * b / 2, sz * c / 2) for sx in (-1, 1) for sy in (-1, 1) for sz in (-1, 1)]; return mesh(V, [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)], m, loc=(x, y, z), rot=rot, bev=bev)
def cyl(p, q, r, m, r2=None, n=20, smooth=True):   # tronco de cono entre dos puntos
    p, q = Vector(p), Vector(q); d = q - p; ra = d.to_track_quat('Z', 'Y'); r2 = r if r2 is None else r2
    V = [p + ra @ Vector((r * math.cos(6.2832 * i / n), r * math.sin(6.2832 * i / n), 0)) for i in range(n)] + [q + ra @ Vector((r2 * math.cos(6.2832 * i / n), r2 * math.sin(6.2832 * i / n), 0)) for i in range(n)]
    o = mesh(V, [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)] + [tuple(range(n))[::-1], tuple(range(n, 2 * n))], m, smooth)
    if smooth and n > 8:
        for f in o.data.polygons[-2:]: f.use_smooth = False
    return o
def ball(x, y, z, r, m, s=(1, 1, 1), sub=3): 
    bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=sub, radius=r); me = bpy.data.meshes.new('b'); bm.to_mesh(me); bm.free(); me.materials.append(m); me.shade_smooth(); o = bpy.data.objects.new('b', me); o.location = (x, y, z); o.scale = s; sc.collection.objects.link(o); return o
def rock(x, y, z, s, m, seed=None, amp=.38, sub=3, smooth=False):
    seed = random.random() * 99 if seed is None else seed; bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=sub, radius=1); of = Vector((seed, seed * 1.7, -seed))
    for v in bm.verts: k = noise.noise(v.co * 1.1 + of) * amp + noise.noise(v.co * 2.6 + of) * amp * .45; v.co *= 1 + k
    me = bpy.data.meshes.new('r'); bm.to_mesh(me); bm.free(); me.materials.append(m); o = bpy.data.objects.new('r', me); sc.collection.objects.link(o); o.location = (x, y, z); o.scale = (s,) * 3 if isinstance(s, (int, float)) else s; o.rotation_euler = (0, 0, seed)
    if smooth: me.shade_smooth()
    return o
def crystal(x, y, z, h, r, m, tilt=(0, 0), n=6):   # prisma con punta
    a0 = random.random() * 3; ring = lambda rr, zz: [(rr * math.cos(a0 + 6.2832 * i / n), rr * math.sin(a0 + 6.2832 * i / n), zz) for i in range(n)]
    V = ring(r * .8, 0) + ring(r, h * .68) + [(r * .15, 0, h)]; F = [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)] + [(n + i, n + (i + 1) % n, 2 * n) for i in range(n)]; return mesh(V, F, m, loc=(x, y, z), rot=(tilt[0], tilt[1], 0), bev=r * .06)
def cluster(x, y, z, s, m, k=7, down=False, light=None):
    for i in range(k):
        a = random.random() * 6.28; d = random.random() * .5 * s if i else 0; t = 0 if not i else random.uniform(12, 38); h = s * (1.7 if not i else random.uniform(.6, 1.3)); f = 180 if down else 0
        crystal(x + d * math.cos(a), y + d * math.sin(a), z, h, s * random.uniform(.14, .24), m if not isinstance(m, list) else random.choice(m), (f - t * math.sin(a), t * math.cos(a)))
    if light: point(x, y - s * .8, z + (-.9 if down else .9) * s, *light)
def point(x, y, z, e, c, r=.25): l = bpy.data.lights.new('l', 'POINT'); l.energy = e; l.color = hx(c)[:3]; l.shadow_soft_size = r; o = bpy.data.objects.new('l', l); o.location = (x, y, z); sc.collection.objects.link(o)
def area(p, t, e, c, s=4): l = bpy.data.lights.new('l', 'AREA'); l.energy = e; l.color = hx(c)[:3]; l.size = s; o = bpy.data.objects.new('l', l); o.location = p; o.rotation_euler = (Vector(t) - Vector(p)).to_track_quat('-Z', 'Y').to_euler(); sc.collection.objects.link(o)
def sun(rot, e, c, ang=3): l = bpy.data.lights.new('s', 'SUN'); l.energy = e; l.color = hx(c)[:3]; l.angle = R(ang); o = bpy.data.objects.new('s', l); o.rotation_euler = [R(a) for a in rot]; sc.collection.objects.link(o)
def grid(x0, x1, y0, y1, nx, ny, f, m, smooth=True):   # suelo z = f(x, y)
    V = [(x0 + (x1 - x0) * i / nx, y0 + (y1 - y0) * j / ny, 0) for j in range(ny + 1) for i in range(nx + 1)]; V = [(x, y, f(x, y)) for x, y, _ in V]
    return mesh(V, [(j * (nx + 1) + i, j * (nx + 1) + i + 1, (j + 1) * (nx + 1) + i + 1, (j + 1) * (nx + 1) + i) for j in range(ny) for i in range(nx)], m, smooth)
def nz(x, y, z=0, f=1): return noise.noise(Vector((x * f, y * f, z)))
def cave(m, rx=5, rz=6, y0=-12, y1=14, zc=3, floor=0, seed=0, na=90, ny=80, floorm=None, hole=None):   # galería: paredes rugosas y suelo casi llano
    V, F = [], []
    for j in range(ny + 1):
        y = y0 + (y1 - y0) * j / ny
        for i in range(na):
            a = 6.2832 * i / na; c, s = math.cos(a), math.sin(a); k = 1 + .30 * noise.noise(Vector((c * 1.6 + seed, s * 1.6, y * .28))) + .16 * noise.noise(Vector((c * 4 + seed, s * 4, y * .8))) + .05 * noise.noise(Vector((c * 11, s * 11, y * 2.2)))
            z = zc + rz * s * k
            if z < floor: z = floor + .16 * nz(c * rx * k, y, seed, 1.1)
            V.append((rx * c * k, y, z))
    for j in range(ny):
        for i in range(na):
            if hole and hole(j / ny, i / na): continue
            F.append((j * na + i, (j + 1) * na + i, (j + 1) * na + (i + 1) % na, j * na + (i + 1) % na))
    F.append(tuple(ny * na + i for i in range(na))); return mesh(V, F, m)
def stal(x, y, z, h, r, m, up=False):   # estalactita / estalagmita
    V, F, n, k = [], [], 10, 7; s = 1 if up else -1; sd = random.random() * 50
    for j in range(k + 1):
        t = j / k; rr = r * (1 - t) ** 1.25 + .012
        for i in range(n): a = 6.2832 * i / n; q = rr * (1 + .3 * noise.noise(Vector((math.cos(a) * 1.5, math.sin(a) * 1.5, t * 3 + sd)))); V.append((q * math.cos(a), q * math.sin(a), s * h * t))
    for j in range(k):
        for i in range(n): F.append((j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i))
    return mesh(V, F, m, loc=(x, y, z))
def cloud(x, y, z, s, m):
    for i in range(7): ball(x + (i - 3) * s * .5, y + random.uniform(-.2, .2) * s, z + random.uniform(0, .25) * s, s * (.62 - abs(i - 3) * .1) * random.uniform(.85, 1.15), m)
def tree(x, y, z, h, trunk, leaf, pine=False):
    cyl((x, y, z), (x + random.uniform(-.1, .1) * h, y, z + h * .55), h * .055, trunk, h * .035, 10)
    if pine:
        for i in range(4): t = i / 4; cyl((x, y, z + h * (.22 + .2 * i)), (x, y, z + h * (.52 + .2 * i)), h * (.27 - .05 * i), leaf, .01, 11, False)
    else:
        for i in range(8): a = i * .9; rock(x + math.cos(a) * h * .2, y + math.sin(a) * h * .16, z + h * (.6 + .09 * (i % 4)), h * random.uniform(.17, .23), leaf, amp=.25, sub=2)
def palm(x, y, z, h, trunk, leaf):
    p = Vector((x, y, z))
    for i in range(9): q = p + Vector((.05 * h * (i / 9) * 1.6, 0, h / 9)); cyl(p, q, h * .042 * (1.25 - i * .05), trunk, h * .034 * (1.2 - i * .05), 10); p = q
    for k in range(9):
        a = 6.2832 * k / 9 + .2; V, F = [], []
        for i in range(9): t = i / 8; r = h * .5 * t; zz = h * (.16 * math.sin(t * 2.2) - .3 * t * t); w = h * .075 * math.sin(math.pi * min(1, t * .93 + .07)); c, s = math.cos(a), math.sin(a); V += [(c * r - s * w, s * r + c * w, zz - w * .5), (c * r, s * r, zz), (c * r + s * w, s * r - c * w, zz - w * .5)]
        for i in range(8): F += [(i * 3, i * 3 + 3, i * 3 + 4, i * 3 + 1), (i * 3 + 1, i * 3 + 4, i * 3 + 5, i * 3 + 2)]
        mesh(V, F, leaf, True, loc=p)
def lantern(x, y, z, s=1, e=60, c='#ffb84a', metal=None):
    me = metal or M('#3a2c22', .5, var=.05, metal=.6); g = M(c, .4, 7, 0, fog=0); cyl((x, y, z), (x, y, z + .06 * s), .17 * s, me); cyl((x, y, z + .06 * s), (x, y, z + .34 * s), .115 * s, g); cyl((x, y, z + .34 * s), (x, y, z + .46 * s), .18 * s, me, .05 * s)
    for i in range(4): a = i * 1.57 + .78; cyl((x + .14 * s * math.cos(a), y + .14 * s * math.sin(a), z), (x + .14 * s * math.cos(a), y + .14 * s * math.sin(a), z + .36 * s), .014 * s, me, n=6)
    point(x, y - .3 * s, z + .2 * s, e, c, .12)
def fire(x, y, z, s=1, e=260, stones=True):
    for i in range(6): a = i * 1.05; cyl((x + .5 * s * math.cos(a), y + .5 * s * math.sin(a), z + .06 * s), (x - .1 * s * math.cos(a), y - .1 * s * math.sin(a), z + .34 * s), .07 * s, M('#4a2c1a', .9), n=8)
    for r, h, c, em in ((.34, .95, '#ff5a10', 5), (.24, .78, '#ff9a1a', 8), (.13, .52, '#ffe07a', 12)):
        for k in range(4): a = k * 1.57 + r * 9; cyl((x + .13 * s * math.cos(a), y - .04 - (.35 - r) * .4 + .1 * s * math.sin(a), z + .12 * s), (x + .05 * s * math.cos(a * 2), y - (.35 - r) * .4, z + (h - .09 * k) * s), r * s * .55, M(c, .5, em, 0, fog=0), .01, 9)
    if stones:
        for i in range(9): a = i * .698; rock(x + .72 * s * math.cos(a), y + .72 * s * math.sin(a), z + .06, .17 * s, M('#6a6472'), sub=2)
    point(x, y - .5 * s, z + .9 * s, e, '#ff8a2a', .3)
def text(t, x, y, z, s, m, rot=(90, 0, 0), ext=.02):
    c = bpy.data.curves.new('t', 'FONT'); c.body = t; c.size = s; c.align_x = 'CENTER'; c.extrude = ext; c.font = bpy.data.fonts.load(HERE + '/lilita.ttf', check_existing=True); o = bpy.data.objects.new('t', c); o.location = (x, y, z); o.rotation_euler = [R(a) for a in rot]; c.materials.append(m); sc.collection.objects.link(o); return o
def line(pts, r, m):   # trazo (tiza, cable, cuerda)
    c = bpy.data.curves.new('c', 'CURVE'); c.dimensions = '3D'; c.bevel_depth = r; s = c.splines.new('POLY'); s.points.add(len(pts) - 1)
    for p, q in zip(s.points, pts): p.co = (*q, 1)
    c.materials.append(m); o = bpy.data.objects.new('c', c); sc.collection.objects.link(o); return o
def glb(f, x, y, z, s=1, rot=(0, 0, 0)):
    a = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=MOD + f + '.glb'); e = bpy.data.objects.new('e', None); sc.collection.objects.link(e)
    for o in set(bpy.data.objects) - a - {e}:
        if o.name.startswith('Icosphere'): o.hide_render = True
        if not o.parent: o.parent = e
    e.location = (x, y, z); e.scale = (s,) * 3; e.rotation_euler = [R(v) for v in rot]; return e
def cam(p, t, lens=30): c = bpy.data.cameras.new('c'); c.lens = lens; c.sensor_fit = 'VERTICAL'; c.sensor_height = 36; o = bpy.data.objects.new('c', c); o.location = p; o.rotation_euler = (Vector(t) - Vector(p)).to_track_quat('-Z', 'Y').to_euler(); sc.collection.objects.link(o); sc.camera = o; return o
def world(stops, amb, k=1):   # cielo en degradado para la cámara y luz ambiente lisa para lo demás; stops = [(altura 0..1, color)]
    w = bpy.data.worlds.new('w'); w.use_nodes = True; n, l = w.node_tree.nodes, w.node_tree.links; bg = n['Background']; tc = n.new('ShaderNodeTexCoord'); sp = n.new('ShaderNodeSeparateXYZ'); l.new(tc.outputs['Window'], sp.inputs[0]); rp = n.new('ShaderNodeValToRGB'); l.new(sp.outputs[1], rp.inputs[0]); e = rp.color_ramp.elements
    while len(e) < len(stops): e.new(.5)
    for a, (p, c) in zip(e, stops): a.position = p; a.color = hx(c)
    lp = n.new('ShaderNodeLightPath'); mx = n.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.inputs[6].default_value = [v * k for v in hx(amb)[:3]] + [1]; l.new(lp.outputs[0], mx.inputs[0]); l.new(rp.outputs[0], mx.inputs[7]); l.new(mx.outputs[2], bg.inputs[0]); sc.world = w
def fog(c, a, b, k=.9): global FOG; FOG = (c, a, b, k)

def charco(x, y, z, a, b, m, n=70): return mesh([(x, y, z)] + [(x + math.cos(6.2832 * i / n) * a * (1 + .5 * nz(math.cos(6.2832 * i / n), math.sin(6.2832 * i / n), 7, 1.6)), y + math.sin(6.2832 * i / n) * b * (1 + .5 * nz(math.cos(6.2832 * i / n), math.sin(6.2832 * i / n), 7, 1.6)), z) for i in range(n)], [(0, i + 1, (i + 1) % n + 1) for i in range(n)], m)
# ---------- escenas ----------
def cueva_base(seed, c='#4a4f86', dark='#20264f', amb='#5a68b8', k=.5, **kw):
    world([(0, dark), (1, dark)], amb, k); m = M(c, .85, var=.3, sc_=.7, bump=.35); cave(m, seed=seed, **kw); random.seed(seed + 5)
    for i in range(16): x = random.uniform(-4, 4); stal(x, random.uniform(0, 9), 8.9 - abs(x) * .5, random.uniform(1, 3.1), random.uniform(.2, .5), m)
    for i in range(9): s = random.choice((-1, 1)); stal(s * random.uniform(2.6, 4.3), random.uniform(0, 8), -.1, random.uniform(.6, 1.9), random.uniform(.2, .42), m, True)
    return m
def cueva():
    fog('#2f56b8', 10, 30, .55); m = cueva_base(3); cam((0, -9.5, 3), (0, 3, 3.7), 27)
    A = M('#38d8ff', .2, 2.2, .25), M('#7a8cff', .2, 1.8, .25), M('#b06bff', .2, 1.8, .25)
    for x, y, s, c in ((-3.2, 2, 1.5, 0), (3.3, 3.4, 1.7, 2), (-2.6, 7, 1.3, 1), (2.2, 8.5, 1.1, 0), (3.6, -2, 1.0, 1), (-3.7, -2.4, .9, 2)): cluster(x, y, .1, s, A[c], 8, light=(120 * s, ('#38d8ff', '#7a8cff', '#b06bff')[c]))
    for x, y, s in ((-1.6, 5, .8), (2, 6, .7)): cluster(x, y, 8.4, s, A[0], 5, True, (60, '#38d8ff'))
    charco(.1, 3.2, .17, 1.9, 4.6, M('#1a7ac8', .04, .16, .1)); area((0, 4, 7.6), (0, 4, 0), 420, '#cfe4ff', 1.6); area((0, -9, 7), (0, 3, 2), 240, '#8ab0ff', 5)
def derrumbe():
    fog('#c8a070', 8, 24, .5); m = cueva_base(8, '#6a5a6a', '#d8b888', '#8a7a9a', .42, y1=7); cam((0, -9.5, 3), (0, 3, 3.7), 27); random.seed(4); rm = M('#7a6a72', .85, var=.28, sc_=1.2, bump=.3)
    for i in range(46): x = random.gauss(0, 1.7); z = random.uniform(.2, 6.2) * (1 - min(1, abs(x) / 6)); rock(x, 3.4 + z * .18 + random.uniform(-.7, .4) - (6 - z) * .22, z, random.uniform(.5, 1.05), rm)
    for i in range(14): rock(random.uniform(-3.6, 3.6), random.uniform(-5, 1), .1, random.uniform(.12, .38), rm, sub=2)
    b = M('#ffe9b0', 1, 9, 0, fog=0); box(.4, 6.2, 5.9, 3.6, .1, 1.6, b); point(.5, 2.2, 6.4, 420, '#ffdc9a', .4); area((1.2, 3.6, 7.6), (-1, -4, .5), 420, '#ffe2a8', .7); area((0, -9, 6), (0, 2, 2), 160, '#8aa0ff', 5)
    for a in ((-2.6, -1.2, 20), (2.9, -.4, -28)): box(a[0], a[1], 1.4, .28, .28, 3, M('#7a5230', .85), (0, a[2], 0))
def campamento():
    fog('#4a3a8a', 9, 26, .6); m = cueva_base(12, '#5a5590', '#241f4a', '#6a62b0', .55); cam((0, -9.5, 3), (0, 3, 3.3), 27); wo, wd = M('#9a6236', .8), M('#6a4024', .85)
    T = M('#2aa7b8', .85, var=.1), M('#1c7486', .9, var=.1)   # tienda de campaña
    mesh([(-1.5, 0, 0), (1.5, 0, 0), (0, 0, 2.5), (-1.5, 2.8, 0), (1.5, 2.8, 0), (0, 2.8, 2.5)], [(0, 2, 5, 3), (1, 4, 5, 2), (3, 5, 4)], T[0], loc=(-2.1, 2.2, .05), rot=(0, 0, 14)); mesh([(-1.5, 0, 0), (-.45, -.25, 0), (0, 0, 2.5), (1.5, 0, 0), (.45, -.25, 0)], [(0, 1, 2), (4, 3, 2)], T[1], loc=(-2.1, 2.17, .05), rot=(0, 0, 14)); point(-2, 3.2, .8, 45, '#ffc060')
    fire(.35, .9, .05, 1.0, 240); cyl((-.45, .9, .1), (-.45, .9, 1.55), .035, wd); cyl((1.15, .9, .1), (1.15, .9, 1.55), .035, wd); cyl((-.5, .9, 1.5), (1.2, .9, 1.5), .03, wd); ball(.35, .9, 1.15, .27, M('#3a3f4a', .4, metal=.8), (1, 1, .8))
    box(2.7, 3, 1.05, 1.9, 1, .1, wo); [cyl((2.7 + a, 3 + b, 0), (2.7 + a, 3 + b, 1.05), .05, wd) for a in (-.8, .8) for b in (-.4, .4)]; lantern(3.2, 3, 1.1, 1.1, 90); box(2.35, 2.9, 1.13, .9, .65, .02, M('#f0deb0', .9)); [box(2 + i * .05, 3.25, 1.2 + i * .1, .5, .34, .09, M(c)) for i, c in enumerate(('#c8453a', '#3a7ac8', '#e0b040'))]
    for i in range(5): box(3.4 - (i % 2) * .75, .5 + i * .16, .33 + (i // 2) * .62, .62, .62, .62, wo, (0, 0, i * 9), .05)
    pts = [(-4 + 8 * i / 24, 4.4, 5.6 - 1.0 * abs(math.sin(math.pi * i / 8))) for i in range(25)]; line(pts, .02, wd); [(ball(p[0], p[1], p[2] - .13, .1, M(('#ffd05a', '#ff7ab0', '#6ae0ff')[i % 3], .4, 9, 0, fog=0)), point(p[0], p[1] - .2, p[2] - .2, 16, '#ffd08a')) for i, p in enumerate(pts) if i % 2]
    cluster(-3.6, 6, 0, 1.4, M('#38d8ff', .2, 2, .2), light=(120, '#38d8ff')); cluster(3.4, 7.4, 0, 1.6, M('#b06bff', .2, 2, .2), light=(130, '#b06bff')); area((0, -9, 7), (0, 2, 2), 200, '#8a9cff', 5)
def amatista():
    fog('#7a3ad0', 8, 25, .7); m = cueva_base(21, '#54407e', '#2a1450', '#8a5ae0', .55); cam((0, -9.5, 3), (0, 3, 3.7), 27); A = [M('#a64dff', .15, 1.0, .3), M('#7a2ae8', .15, .8, .3), M('#d88cff', .15, 1.4, .25)]; random.seed(9)
    for i in range(20): s = random.choice((-1, 1)); y = random.uniform(-3, 9); cluster(s * random.uniform(2.2, 4.4), y, random.uniform(0, .4), random.uniform(.8, 2), A, 7, light=(75, '#b45cff') if i % 3 == 0 else None)
    for i in range(9): cluster(random.uniform(-3, 3), random.uniform(3, 9), 8.7, random.uniform(.7, 1.5), A, 6, True, (60, '#d88cff') if i % 3 == 0 else None)
    cluster(0, 9, .1, 3, A, 12, light=(420, '#e0a0ff')); area((1, -8, 7), (0, 2, 2), 160, '#ffb060', 3)
def playa(noche=False):
    if noche: world([(.35, '#3a5ab0'), (.62, '#1a2a70'), (1, '#0c1440')], '#4a68d0', .55); fog('#3a5ab0', 14, 60, .6); sun((38, 20, 30), 1.6, '#a8c4ff')
    else: world([(.38, '#ffe6b8'), (.55, '#9adcff'), (1, '#2f8fe8')], '#bfe0ff', .75); fog('#bfe6ff', 16, 70, .7); sun((42, 16, 30), 4.2, '#fff0cc')
    cam((0, -10, 2.7), (0, 4, 3.3), 27); random.seed(2); sand = M('#f2d391' if not noche else '#b8a680', .95, var=.08, sc_=6, bump=.12); grid(-14, 14, -12, 6, 60, 50, lambda x, y: .22 * nz(x, y, 1, .5) + .05 * nz(x, y, 3, 2) - max(0, y - 1.5) * .22 + max(0, x - 1) * .12, sand)
    sea = M('#1fb2d8' if not noche else '#1c4a9a', .12, .08, .2, .5, bump=.25); grid(-60, 60, 1.6, 90, 90, 60, lambda x, y: -.18 + .07 * nz(x, y, 5, .7), sea); fm = M('#ffffff', .8, .35, .05); line([(-14 + i * .28, 2.7 + .35 * nz(i * .28, 0, 9, .5) - .06 * max(0, i * .28 - 14), -.13) for i in range(70)], .07, fm); line([(-14 + i * .28, 4 + .4 * nz(i * .28, 0, 4, .6), -.12) for i in range(78)], .045, fm)
    rm = M('#a5795a' if not noche else '#5a5478', .9, var=.25, sc_=.8, bump=.4); gm = M('#5fb04a' if not noche else '#2f6a5a', .9)
    for p in ((5.2, 7, 2.2, 3.4), (4.2, 9, 4.6, 3.2), (6.2, 5, 1, 2.6), (3.2, 8.4, 6.6, 2.4), (7, 9, 7, 4), (1.75, 6.6, .9, 1.35), (1.7, 7.6, 3.4, 1.3)): rock(p[0], p[1], p[2], p[3], rm, sub=4, amp=.3)
    for p in ((3.4, 7.6, 8.7, 1.5), (5, 7.2, 8.2, 1.6), (6.4, 6.4, 6.9, 1.5)): rock(p[0], p[1], p[2], (p[3], p[3], .7), gm, sub=3, amp=.3)
    ball(3.15, 3.95, 1.15, 1.02, M('#0c1230', 1, 0, 0, fog=0), (1, .55, 1.3)); [rock(3.15 + 1.12 * math.cos(a), 3.75, 1.15 + 1.5 * math.sin(a), random.uniform(.3, .46), rm) for a in [i * .52 - .3 for i in range(8)]]
    cluster(2.95, 3.35, .28, .34, M('#38d8ff', .2, 4, .1, fog=0), 5, light=(26, '#38d8ff')); palm(-3.2, 1.2, 0, 5.2, M('#9a6a3e', .9), M('#46a83e' if not noche else '#2a6a58', .8)); palm(-4.3, 3, -.2, 4.2, M('#9a6a3e', .9), M('#3a9a46' if not noche else '#2a6a58', .8))
    for i in range(12): rock(random.uniform(-4, 4), random.uniform(-6, 0), .05, random.uniform(.05, .2), rm, sub=2)
    if noche:
        ball(-3.4, 46, 21, 2.6, M('#fff6d8', .8, 3.4, .06, .5, fog=0)); [ball(random.uniform(-26, 26), 60, random.uniform(14, 44), random.uniform(.05, .13), M('#ffffff', .5, 6, 0, fog=0), sub=1) for _ in range(110)]; point(-3, 20, 8, 900, '#cfe0ff')
    else: [cloud(x, 55, z, s, M('#ffffff', 1, .55, .03, fog=0)) for x, z, s in ((-9, 20, 3.4), (7, 27, 3), (-3, 13, 2))]
def playanoche(): playa(True)
def salida():
    fog('#ffb27a', 13, 60, .55); world([(.40, '#ffe2a0'), (.56, '#ff9a6a'), (.75, '#a866c8'), (1, '#4a4aa8')], '#c89ad8', .6); cam((0, -9.5, 3), (0, 4, 3.6), 27); m = M('#5a4a78', .9, var=.3, sc_=.8, bump=.35); cave(m, 4.4, 5.2, -12, 5, 3, 0, seed=31); bpy.context.view_layer.update()
    o = sc.collection.objects[-1]; bm = bmesh.new(); bm.from_mesh(o.data); bm.faces.ensure_lookup_table(); bmesh.ops.delete(bm, geom=[max(bm.faces, key=lambda f: len(f.verts))], context='FACES'); bm.to_mesh(o.data); bm.free()
    grid(-90, 90, 5, 160, 60, 60, lambda x, y: -.6 + .1 * nz(x, y, 5, .5), M('#e88a7a', .1, .1, .2, .4, bump=.2)); ball(0.6, 150, 15, 9, M('#fff0b0', 1, 5, 0, fog=0)); area((0, 11, 5), (0, -6, 1.5), 1300, '#ffb870', 4); area((0, -11, 7), (0, 0, 2), 170, '#9a8aff', 4)
    random.seed(3); [cloud(x, 120, z, s, M('#ffc0a8', 1, .5, .03, fog=0)) for x, z, s in ((-20, 38, 6), (22, 46, 5), (-4, 58, 4))]; A = [M('#a64dff', .15, 1.5, .3), M('#d88cff', .15, 1.8, .25), M('#38d8ff', .2, 1.8, .2)]
    for x, y, s, c in ((-3.2, 1, 1.4, 0), (3.3, 0, 1.3, 2), (-3.4, -3, .9, 2), (3.5, -3.4, 1, 1)): cluster(x, y, .1, s, A[c], 7, light=(90, '#c88cff'))
    for i in range(9): x = random.uniform(-3, 3); stal(x, random.uniform(-1, 4), 7.7 - abs(x) * .5, random.uniform(.8, 2), .3, m)
    [rock(random.choice((-1, 1)) * random.uniform(2, 3.6), random.uniform(3, 5), .2, random.uniform(.3, .7), m) for _ in range(8)]
def aula():
    fog(None, 0, 1) if 0 else None; world([(0, '#cfe8ff'), (1, '#cfe8ff')], '#ffe8cc', .55); cam((0, -8.2, 2.9), (0, 3, 3.0), 26); wood, wd = M('#c98a4e', .6, var=.12, sc_=1.5), M('#8a552c', .7, var=.12)
    box(0, 5, 3.6, 12, .2, 8, M('#ffe3ae', .95, var=.05)); box(0, 4.88, .75, 12, .1, 1.5, M('#5fb0a8', .8, var=.06)); box(0, 4.84, 1.52, 12, .14, .1, wd); grid(-7, 7, -9, 5, 2, 2, lambda x, y: 0, M('#d9a66a', .45, var=.12, sc_=1)); [box(-7 + i * .9, -2, .006, .02, 14, .01, wd, bev=0) for i in range(16)]; box(0, 5, 7.6, 12, 14, .1, M('#fff3dc', .9, var=0))
    box(-.3, 4.82, 3.75, 4.6, .12, 2.7, wd, bev=.06); box(-.3, 4.76, 3.75, 4.3, .06, 2.4, M('#1f6a4c', .9, var=.12, sc_=1)); ch = M('#f4fff4', .9, .5, 0); y = 4.7
    line([(-1.9, y, 3), (-1.1, y, 4.35), (-.85, y, 4.35), (-.1, y, 3), (-1.9, y, 3)], .025, ch); line([(-1.15, y, 4.35), (-1.3, y, 4.75), (-1, y, 4.62), (-.85, y, 4.85), (-.8, y, 4.35)], .025, M('#ff9a6a', .9, .7, 0)); [line([(-2.2 + t * .2, y, 2.85 - k * .13 + .04 * math.sin(t * .9 + k)) for t in range(14)], .015, M(c, .9, .6, 0)) for k, c in enumerate(('#ffe07a', '#ffb0a0', '#a0e0ff'))]
    for x, z, s, c in ((.75, 4.15, .42, '#d9a0ff'), (1.45, 4.35, .3, '#8ae4ff')): line([(x - s * .5, y, z - s * .5), (x - s * .5, y, z + s * .4), (x, y, z + s), (x + s * .5, y, z + s * .4), (x + s * .5, y, z - s * .5), (x - s * .5, y, z - s * .5)], .022, M(c, .9, .7, 0)); line([(x, y, z + s), (x, y, z - s * .5)], .014, M(c, .9, .7, 0))
    text('GEO', .95, y + .02, 2.95, .55, ch, ext=.004)
    for i in range(3):   # estantería con minerales
        box(3.35, 4.6, 2.3 + i * .85, 1.6, .5, .07, wood); random.seed(i)
        for k in range(3): c = ('#a64dff', '#38d8ff', '#ff7a5a', '#5ad87a', '#ffd04a')[(i * 2 + k) % 5]; (cluster(2.85 + k * .5, 4.5, 2.34 + i * .85, .24, M(c, .2, .5, .2), 4) if (i + k) % 2 else rock(2.85 + k * .5, 4.5, 2.47 + i * .85, .17, M(c, .7), sub=2))
    box(-3.85, 4.86, 4, 1.7, .1, 2.6, M('#fff8ea', .6, var=0)); box(-3.85, 4.82, 4, 1.45, .08, 2.35, M('#a8e2ff', .3, 1.7, 0)); box(-3.85, 4.75, 4, .07, .05, 2.35, M('#fff8ea', var=0)); box(-3.85, 4.75, 4, 1.45, .05, .07, M('#fff8ea', var=0))
    for x, y0 in ((-1.7, -.2), (1.7, -.2), (-1.7, 2.3), (1.7, 2.3)): box(x, y0, .95, 1.9, .9, .1, wood, bev=.04); [cyl((x + a, y0 + b, 0), (x + a, y0 + b, .9), .045, M('#4a6a9a', .4, metal=.5)) for a in (-.8, .8) for b in (-.35, .35)]; box(x - .3, y0, 1.04, .5, .36, .07, M(('#e8503a', '#3a8ae8')[int(x > 0)])); rock(x + .45, y0, 1.12, .15, M('#8a7a9a'), sub=2)
    ball(0, 3.4, 1.55, .34, M('#3a9ae0', .4, var=.5, sc_=3)); cyl((0, 3.4, .9), (0, 3.4, 1.25), .05, wd); box(0, 3.5, .45, 1.5, .8, .9, wood); area((-6, -1, 6), (1, 3, 1), 520, '#fff0cc', 4); area((3, -6, 7), (0, 2, 2), 240, '#ffe2c0', 4)
def patio():
    world([(.38, '#d8f2ff'), (1, '#4aa8f0')], '#cfe8ff', .75); fog('#cfeaff', 16, 60, .5); sun((45, 18, 25), 3.8, '#fff0d0'); cam((0, -10, 2.8), (0, 4, 3.4), 27); br, wh = M('#d8694a', .9, var=.12, sc_=5), M('#fff2dc', .7, var=.04); random.seed(6)
    grid(-20, 20, -12, 30, 4, 4, lambda x, y: 0, M('#7a8a9a', .95, var=.1, sc_=2, bump=.1)); [box(x, -1, .01, .09, 16, .02, wh, bev=0) for x in (-3.2, 3.2)]; line([(1.6 * math.cos(a * .13), -1 + 1.6 * math.sin(a * .13), .02) for a in range(50)], .04, wh)
    box(0, 13, 4.2, 17, 4, 8.4, br, bev=.08); box(0, 12.9, 8.5, 17.6, 4.6, .45, wh); box(0, 10.9, 4.35, 17.2, .3, .25, wh)
    for r in range(2):
        for x in (-6.4, -4, 4, 6.4, -1.9, 1.9) if r else (-6.4, -4, 4, 6.4): box(x, 10.93, 2.5 + r * 3.6, 1.5, .16, 2.1, wh); box(x, 10.86, 2.5 + r * 3.6, 1.25, .12, 1.85, M('#6ac0ea', .15, .35, .15, .6)); box(x, 10.78, 2.5 + r * 3.6, .07, .05, 1.85, wh)
    box(0, 10.7, 1.7, 3, .5, 3.4, wh); box(-.62, 10.4, 1.45, 1.15, .12, 2.8, M('#2f7a8a', .5)); box(.62, 10.4, 1.45, 1.15, .12, 2.8, M('#2f7a8a', .5)); box(0, 10.3, .12, 4, 1.4, .24, wh); cyl((0, 10.7, 6.7), (0, 10.55, 6.7), .75, wh); cyl((0, 10.6, 6.7), (0, 10.5, 6.7), .62, M('#fffbe8', .5, .3, 0)); line([(0, 10.45, 7.1), (0, 10.45, 6.7), (.28, 10.45, 6.55)], .04, M('#2a2a3a'))
    for x, y, h in ((-5.2, 5, 6), (5.4, 6, 6.6), (-6.4, 9, 6)): tree(x, y, 0, h, M('#8a5a34', .9), M('#58b848', .9, var=.2))
    for s in (-1, 1): box(s * 3.9, 3, .55, .5, 2.2, .12, M('#c98a4e')); [box(s * 3.9, 3 + b, .27, .4, .15, .55, M('#5a6070')) for b in (-.8, .8)]
    [cloud(x, 40, z, s, M('#ffffff', 1, .6, .03, fog=0)) for x, z, s in ((-8, 20, 2.6), (8, 25, 2.4))]
def zoo():
    world([(0, '#0c1434'), (1, '#0c1434')], '#5a6ac0', .5); cam((0, -8.6, 2.8), (0, 3, 3.3), 26); wall, st = M('#3a4a7a', .85, var=.1), M('#8a93b0', .35, var=.05, metal=.6); random.seed(11)
    grid(-7, 7, -10, 4, 2, 2, lambda x, y: 0, M('#5a6a94', .25, var=.12, sc_=1)); [box(-6 + i * 1.2, -3, .005, .03, 14, .012, M('#33406a'), bev=0) for i in range(11)]; [box(0, -9 + i * 1.2, .005, 14, .03, .012, M('#33406a'), bev=0) for i in range(11)]
    for x in (-4.6, 4.6): box(x, 3.4, 3.6, 2.8, .5, 7.6, wall)
    box(0, 3.4, 7.0, 7, .5, 1.5, wall); box(0, 3.4, .5, 7, .5, 1.1, wall); [box(x, 3.1, 3.6, .22, .5, 5.4, st, bev=.05) for x in (-3.2, 3.2)]; box(0, 3.1, 6.25, 6.6, .5, .22, st, bev=.05); box(0, 3.1, 1.05, 6.6, .5, .22, st, bev=.05)
    box(0, 10, 4, 12, .2, 9, M('#1a2a68', .9, .35, .2, .3)); ball(-1.2, 9.4, 4.9, 1.0, M('#fff2c8', .8, 3, .08, 1)); rk = M('#4a4470', .9, var=.25, bump=.3)
    for x, y, z, s in ((-3.4, 7, .8, 1.7), (3.2, 7.4, 1, 1.9), (0, 8, .2, 1.4), (-1.6, 6, .5, .8)): rock(x, y, z, s, rk)
    tr = M('#5a3a34', .9); line([(-4, 6, 1), (-2.6, 6, 3), (-1.4, 5.8, 4.2), (.6, 5.8, 5.1), (3.6, 6, 5.4)], .14, tr); line([(-1.4, 5.8, 4.2), (-1.8, 5.6, 5.4), (-2.6, 5.6, 6.2)], .09, tr); line([(3.6, 6.4, 2), (2.4, 6, 3.6), (1.4, 5.8, 3.9)], .1, tr); point(-1, 7, 4.5, 260, '#8aa0ff'); point(2, 5, 3, 120, '#b070ff')
    for x, y, z, s, r in ((-.4, 5.2, 4.3, .75, 180), (1.3, 5.2, 4.75, .8, 180), (2.5, 5.3, 4.85, .7, 180), (-2.2, 4.8, 3.0, 1.0, 0), (.9, 4.7, 2.7, 1.15, 0), (2.4, 5, 3.4, .8, 0)): glb('barny_bat', x, y, z, s, (0, r, random.uniform(-25, 25)))
    for x in (-3, -1, 1, 3): cyl((x, 1.6, 0), (x, 1.6, 1.0), .06, st)
    cyl((-4, 1.6, 1), (4, 1.6, 1), .06, st); box(2.3, 1.35, 1.35, 1.0, .08, .7, M('#ffcf5a', .6), (-25, 0, 0)); glb('barny_bat', 2.3, 1.25, 1.42, .5, (-25, 0, 0)); [(cyl((x, 0, 7.4), (x, 0, 7.2), .45, st, .6), ball(x, 0, 7.15, .4, M('#cfe0ff', .5, 6, 0), (1, 1, .3)), area((x, 0, 7), (x, .5, 0), 90, '#a8c0ff', .8)) for x in (-2.2, 2.2)]
    for x, m1 in ((-4.7, '#3a9a5a'), (4.7, '#3a9a5a')): cyl((x, 1.8, 0), (x, 1.8, .8), .35, M('#c86a4a'), .45); [cyl((x, 1.8, .8), (x + math.cos(a) * .8, 1.8 + math.sin(a) * .6, 2 + .5 * math.sin(a * 3)), .16, M(m1), .01, 6) for a in range(7)]
def mapa():   # minijuego de Barny: la mesa vista desde arriba, con el pergamino en blanco (la cuadrícula la pinta el juego)
    world([(0, '#201838'), (1, '#201838')], '#8a78c0', .38); cam((0, 0, 16), (0, 0.001, 0), 35.5); random.seed(5); [box(-5.2 + i * 1.16, 0, -.1, 1.12, 18, .2, M(('#8a5630', '#7c4b28', '#945f38')[i % 3], .7, var=.22, sc_=1.1, bump=.15), bev=.04) for i in range(10)]
    pm = M('#efd9a4', .95, var=.10, sc_=.9, bump=.05); n = 60; ed = lambda t, k: .16 * nz(t * 3, k * 9, 3) + .06 * nz(t * 12, k * 7, 1); V = []
    for j in range(n + 1):
        for i in range(n + 1): u, v = i / n * 2 - 1, j / n * 2 - 1; V.append((u * (4.15 + ed(v, 1 if u > 0 else 2)), v * (5.35 + ed(u, 3 if v > 0 else 4)) + .55, .05 + .3 * max(0, abs(u) - .86) * max(0, abs(v) - .8) * 40 * .3))
    mesh(V, [(j * (n + 1) + i, j * (n + 1) + i + 1, (j + 1) * (n + 1) + i + 1, (j + 1) * (n + 1) + i) for j in range(n) for i in range(n)], pm, True)
    ink = M('#8a5a34', .9, var=0); [line([(x0, y0, .09), (x1, y1, .09)], .035, ink) for x0, y0, x1, y1 in ((-3.8, -4.4, 3.8, -4.4), (-3.8, 5.5, 3.8, 5.5), (-3.8, -4.4, -3.8, 5.5), (3.8, -4.4, 3.8, 5.5))]
    for x, y, c in ((-4.3, 6.4, '#a64dff'), (4.4, -6.2, '#38d8ff')): cluster(x, y, 0, .7, M(c, .2, 1.2, .2), 8, light=(50, c))
    lantern(4.1, 6.5, 0, 2.6, 520); br = M('#c8963a', .3, var=.1, metal=.8); cyl((-3.9, -6.4, 0), (-3.9, -6.4, .3), .85, br); cyl((-3.9, -6.4, .3), (-3.9, -6.4, .32), .7, M('#fff4dc', .5, var=0)); mesh([(-.1, 0, 0), (.1, 0, 0), (0, .6, 0)], [(0, 1, 2)], M('#e03a3a', .4, .3, 0), loc=(-3.9, -6.4, .35), rot=(0, 0, 25)); mesh([(-.1, 0, 0), (.1, 0, 0), (0, -.6, 0)], [(0, 2, 1)], M('#3a4a6a', .4, 0, 0), loc=(-3.9, -6.4, .35), rot=(0, 0, 25))
    cyl((-1.2, -6.3, .1), (1.4, -6.9, .1), .11, M('#ffc83a', .5, var=0), n=6); cyl((1.4, -6.9, .1), (1.75, -6.98, .1), .11, M('#f0d8b0', var=0), .01, 6); area((3, 5, 9), (0, 0, 0), 420, '#ffcf8a', 3); area((-5, -6, 9), (0, 0, 0), 260, '#9a9cff', 4)
def tunel():   # minijuego de Batisko: pared del fondo del túnel (se repite en vertical sin que se note)
    world([(0, '#101430'), (1, '#101430')], '#6a7ae0', .35); H = 9.6774; c = cam((0, 0, 20), (0, .001, 0), 50); c.data.type = 'ORTHO'; c.data.ortho_scale = H; per = lambda x, y, f, s: noise.noise(Vector((x * f, math.cos(y * 6.2832 / H) * H * f / 6.2832, math.sin(y * 6.2832 / H) * H * f / 6.2832 + s)))
    def f(x, y): return 1.0 * per(x, y, .55, 3) + .55 * abs(per(x, y, 1.3, 9)) + .16 * per(x, y, 3.6, 1)
    grid(-3.6, 3.6, -H, H, 190, 500, f, M('#46508c', .85, var=0), False); random.seed(8)
    for i in range(7): x, y = random.uniform(-2.6, 2.6), random.uniform(-H / 2, H / 2); cc = random.choice(('#38d8ff', '#a64dff', '#7a8cff')); st = random.getstate(); [(random.setstate(st), cluster(x, y + d, f(x, y) - .1, .3, M(cc, .2, 1.1, .2), 6, light=(9, cc))) for d in (-H, 0, H)]
    sun((38, 25, 0), 2.6, '#aab8ff', 8)
CAMJ = ((0, -7.2, 5.6), (0, 1.05, .35), 30)   # cámara del minijuego del campamento: la misma que usa js/historia3d.js
def campjuego():   # minijuego de Jaspe: el campamento visto desde el agua (los objetos y Batisko los pone el juego en 3D)
    fog('#4a3a9a', 11, 28, .7); world([(0, '#241f4a'), (1, '#241f4a')], '#7a70c8', .55); cam(*CAMJ); m = M('#5e568e', .85, var=.28, sc_=.7, bump=.3); random.seed(14); cave(m, 6.2, 6.6, -10, 13, 2.4, -.35, seed=44)
    sh = lambda x: -2.55 + .22 * math.sin(x * 1.3) + .1 * math.sin(x * 3.1); fl = lambda x, y: (.03 * nz(x, y, 2, 1.4) if y > sh(x) else -.0 - min(.9, (sh(x) - y) * .8)); grid(-7, 7, -7, 9, 120, 130, fl, M('#8a7aa8', .9, var=.16, sc_=1.6, bump=.18)); grid(-8, 8, -8, -2, 60, 30, lambda x, y: -.16 + .015 * nz(x, y, 4, 2), M('#1f8ad8', .06, .22, .18, .8))
    for i in range(24): x = -3.6 + i * .31; rock(x, sh(x) + random.uniform(-.1, .1), -.05, random.uniform(.09, .2), m, sub=2)
    for i in range(12): x = random.uniform(-4, 4); stal(x, random.uniform(5, 9), 8 - abs(x) * .4, random.uniform(1, 2.6), .35, m)
    T = M('#2aa7b8', .85, var=.1), M('#1c7486', .9, var=.1); mesh([(-1.3, 0, 0), (1.3, 0, 0), (0, 0, 2.2), (-1.3, 2.4, 0), (1.3, 2.4, 0), (0, 2.4, 2.2)], [(0, 2, 5, 3), (1, 4, 5, 2), (3, 5, 4)], T[0], loc=(-2.0, 4.6, 0), rot=(0, 0, 16)); mesh([(-1.3, 0, 0), (-.4, -.25, 0), (0, 0, 2.2), (1.3, 0, 0), (.4, -.25, 0)], [(0, 1, 2), (4, 3, 2)], T[1], loc=(-2.0, 4.57, 0), rot=(0, 0, 16)); point(-2, 5.3, .8, 40, '#ffc060')
    fire(1.75, 4.6, 0, .8, 260); wd = M('#6a4024', .85); pts = [(-4 + 8 * i / 24, 6.4, 4.7 - .8 * abs(math.sin(math.pi * i / 8))) for i in range(25)]; line(pts, .02, wd); [(ball(p[0], p[1], p[2] - .13, .1, M(('#ffd05a', '#ff7ab0', '#6ae0ff')[i % 3], .4, 8, 0, fog=0)), point(p[0], p[1] - .2, p[2] - .2, 14, '#ffd08a')) for i, p in enumerate(pts) if i % 2]
    cluster(-3.6, 7, 0, 1.4, M('#38d8ff', .2, 1.8, .2), light=(120, '#38d8ff')); cluster(3.6, 7, 0, 1.6, M('#b06bff', .2, 1.8, .2), light=(130, '#b06bff')); cluster(-3.0, -3.4, -.3, .5, M('#b06bff', .2, 1.8, .2), light=(26, '#b06bff')); cluster(3.0, -3.7, -.3, .55, M('#38d8ff', .2, 1.8, .2), light=(26, '#38d8ff')); area((0, -7, 9), (0, 2, 0), 420, '#c8bcff', 5)
# ---------- «Los del Último Minuto» ----------
def barrio():
    world([(.40, '#ffd9a0'), (.6, '#f08a7a'), (1, '#5a58b0')], '#d8a8c8', .6); fog('#f0a890', 14, 60, .55); sun((62, 8, 40), 3, '#ffb070'); cam((0, -10, 2.7), (0, 4, 3.5), 27); random.seed(3); grid(-20, 20, -12, 40, 60, 60, lambda x, y: .06 * nz(x, y, 1, .7), M('#c08a5a', .95, var=.14, sc_=2, bump=.2)); wl = M('#f4ead8', .9, var=.15); line([(1.9 * math.cos(a * .105), -1 + 1.9 * math.sin(a * .105), .05) for a in range(61)], .035, wl); box(0, 5, .05, 9, .1, .03, wl)
    for x, y, w, h, c in ((-6, 16, 5.4, 12, '#8a8fa0'), (0, 20, 5.6, 15.5, '#9a94a4'), (6, 16.5, 5.2, 11, '#7f889c')):
        box(x, y, h / 2, w, 3.4, h, M(c, .95, var=.12, sc_=.6)); box(x, y, h, w + .3, 3.7, .25, M('#6a6e80'))
        for i in range(int(h // 1.7)):
            for k in range(4): lit = random.random() < .42; box(x + (k - 1.5) * w / 4.4, y - 1.72, 1.4 + i * 1.65, .72, .08, .95, M('#ffd66a', .5, 2.6, 0) if lit else M('#3f4a68', .2, var=.1)); (box(x + (k - 1.5) * w / 4.4, y - 1.95, .85 + i * 1.65, .95, .4, .1, M('#6a6e80')) if (i + k) % 3 == 0 else None)
    for s in (-1, 1): pass
    gp = M('#f2f2f2', .5, var=.05); [cyl((x, 8, 0), (x, 8, 2.5), .07, gp) for x in (-2, 2)]; cyl((-2, 8, 2.5), (2, 8, 2.5), .07, gp); [cyl((x, 8, 2.5), (x, 9.2, 0), .04, gp) for x in (-2, 2)]
    line([(-6, 11, 6), (-2, 11, 5.4), (2, 11, 5.5), (6, 11, 6.2)], .02, M('#3a3a4a')); [box(-3.4 + i * .95, 11, 4.95 + .04 * i, .6, .04, .8, M(c, .9)) for i, c in enumerate(('#e8503a', '#ffffff', '#3a8ae8', '#ffd04a', '#5ab868', '#ffffff', '#d870b0'))]
    cyl((-3.7, 3.5, 0), (-3.7, 3.5, 5.4), .07, M('#3a4050', .4, metal=.6)); cyl((-3.7, 3.5, 5.4), (-2.9, 3.5, 5.6), .05, M('#3a4050', .4, metal=.6)); ball(-2.85, 3.5, 5.5, .2, M('#fff0b0', .4, 9, 0, fog=0), (1.2, 1, .6)); point(-2.85, 3.4, 5.2, 180, '#ffe0a0'); [box(x, 11.6, .6, 1.9, .3, 1.2, M('#a0604a', .95, var=.2, sc_=4)) for x in (-6, -4.1, 4.1, 6)]
    cyl((4, 4, 0), (4, 4, 1), .4, M('#4a6a5a', .6, metal=.4)); ball(1.1, 1.2, .24, .24, M('#ffffff', .6, var=.25, sc_=6)); [rock(random.uniform(-4, 4), random.uniform(-6, 3), .02, random.uniform(.04, .12), M('#8a6a50'), sub=2) for _ in range(16)]
def gimnasio():
    world([(0, '#dfeaff'), (1, '#dfeaff')], '#ffe6cc', .5); cam((0, -9.4, 2.9), (0, 4, 3.5), 26); fl = M('#e0a25a', .22, var=.12, sc_=1.2); grid(-9, 9, -11, 9, 2, 2, lambda x, y: 0, fl); [box(-8 + i * .55, -1, .004, .015, 22, .008, M('#b87a3c', .4), bev=0) for i in range(30)]; wl, bl = M('#ffffff', .4, var=0), M('#2f7de1', .4, var=0); [box(x, -1, .012, .1, 20, .012, wl, bev=0) for x in (-3.6, 3.6)]; box(0, 2, .012, 7.2, .1, .012, wl, bev=0); box(0, -1.6, .012, 7.2, .1, .012, bl, bev=0)
    box(0, 9, 4.5, 18, .3, 9.4, M('#ffedd0', .9, var=.05)); box(0, 8.8, 1.2, 18, .2, 2.4, M('#2f6fc8', .7, var=.06)); box(0, 8.75, 2.45, 18, .2, .12, wl); [box(x, 8.8, 6.7, 1.9, .1, 1.7, M('#c8ecff', .3, 2.2, 0)) for x in (-4.6, -2.3, 0, 2.3, 4.6)]; [box(x, 8.74, 6.7, .08, .08, 1.7, M('#5a6a8a')) for x in [k * .575 for k in range(-10, 11)]]
    [box(x, 0, 4.5, .3, 22, 9.4, M('#ffe2ba', .9, var=.05)) for x in (-7, 7)]; [box(0, -4 + i * 3.6, 8.5, 14, .22, .4, M('#c8503a', .5, var=.05)) for i in range(4)]; box(0, 0, 9, 14, 22, .1, M('#f4e4cc', .9)); [(box(x, y, 8.15, 1.5, .5, .12, M('#ffffff', .4, 7, 0)), area((x, y, 8), (x, y, 0), 95, '#fff4dc', 1.2)) for x in (-2.6, 2.6) for y in (-3, 1.4, 5)]
    [box(s * (5.2 + k * .55), 3, .35 + k * .5, .55, 9, .5, M(('#ff9a3a', '#ffb35a', '#ffc87a')[k])) for s in (-1, 1) for k in range(3)]
    po = M('#d8dce8', .3, var=.05, metal=.6); [cyl((s * 4.1, 2, 0), (s * 4.1, 2, 4.1), .09, po) for s in (-1, 1)]; [cyl((s * 4.1, 2, 0), (s * 4.1, 2, 1.7), .16, M('#2f7de1', .7)) for s in (-1, 1)]; ne = M('#f6f8ff', .8, .1, 0); [cyl((-4.05, 2, 2.7 + i * .16), (4.05, 2, 2.7 + i * .16), .012, ne, n=5) for i in range(8)]; [cyl((-4 + i * .2, 2, 2.7), (-4 + i * .2, 2, 3.95), .011, ne, n=5) for i in range(41)]; box(0, 2, 3.98, 8.1, .06, .16, wl); box(0, 2, 2.68, 8.1, .05, .07, wl)
    for x, y, r in ((-2.4, .3, .27), (2.7, 4.5, .27), (3.1, 5, .27)): ball(x, y, r, r, M('#ffd23a', .5, var=0)); [line([(x + 1.01 * r * math.cos(a) * math.cos(b * .13), y + 1.01 * r * math.sin(a) * math.cos(b * .13), r + 1.01 * r * math.sin(b * .13)) for b in range(49)], .012, M('#2f6fc8', .5, var=0)) for a in (.2, 1.25, 2.3)]
    box(0, 8.7, 5.02, 2.6, .15, .95, M('#1c2440', .5, var=0)); text('3 : 2', 0, 8.6, 4.76, .75, M('#ff6a3a', .5, 4, 0))
def trono():
    world([(.3, '#ff7a2a'), (.55, '#a01c1c'), (1, '#2a0820')], '#a03a3a', .5); fog('#c83a1a', 11, 42, .65); cam((0, -10, 2.9), (0, 4, 3.8), 27); random.seed(5); m = M('#4a2a38', .85, var=.3, sc_=.9, bump=.35); d = M('#2a1826', .6, var=.2); lv = M('#ff6a10', .5, 4.5, .55, 1.4, fog=0); go = M('#e0a030', .3, var=.1, metal=.8)
    grid(-20, 20, -12, 34, 90, 90, lambda x, y: -.35, lv); [box(0, -3 + 0, -.1, 6.4, 14, .5, m, bev=.1)]; [box(0, 4.6 + i * .5, .2 + i * .28, 5.6 - i * .5, 3, .32, M('#5a3244', .7), bev=.06) for i in range(4)]; box(0, -2.4, .165, 1.9, 13, .03, M('#b81c2c', .9, var=.08), bev=0); [box(s * .98, -2.4, .17, .1, 13, .035, go, bev=0) for s in (-1, 1)]
    box(0, 6.6, 2.0, 1.9, 1.2, 1.4, d, bev=.1); box(0, 7.2, 3.9, 2.1, .4, 3.6, d, bev=.1); box(0, 6.95, 3.7, 1.4, .12, 2.6, M('#b81c2c', .8)); [box(s * 1.1, 6.6, 3.0, .32, 1.3, .3, go, bev=.05) for s in (-1, 1)]; [crystal(x, 7.2, 5.5, h, .22, d, (0, x * 14), 5) for x, h in ((-1, 1.5), (-.5, 2), (0, 2.6), (.5, 2), (1, 1.5))]; ball(0, 6.85, 5.35, .32, M('#f0e4d0', .7)); [ball(s * .12, 6.56, 5.38, .08, M('#ff5a10', .5, 8, 0)) for s in (-1, 1)]
    for s in (-1, 1):
        for i in range(3): x, y = s * 3.9, 0 + i * 4.2; box(x, y, .3, 1.3, 1.3, .7, m, bev=.08); cyl((x, y, .5), (x, y, 7.8), .45, M('#54303e', .8, var=.25), .38, 8, False); box(x, y, 7.9, 1.3, 1.3, .5, m, bev=.08); cyl((s * 3.05, y - 1.6, .1), (s * 3.05, y - 1.6, 1.25), .06, go); cyl((s * 3.05, y - 1.6, 1.25), (s * 3.05, y - 1.6, 1.5), .15, go, .34); fire(s * 3.05, y - 1.6, 1.35, .5, 110, False)
    [rock(random.choice((-1, 1)) * random.uniform(6, 13), random.uniform(3, 24), random.uniform(0, 3), random.uniform(1.4, 4), m) for _ in range(16)]; [stal(random.uniform(-7, 7), random.uniform(6, 16), 14, random.uniform(2, 5), .7, m) for _ in range(12)]; area((0, 14, 2), (0, 5, 5), 1500, '#ff6a1a', 7); area((0, -10, 8), (0, 3, 2), 420, '#ff9a7a', 4)
def bosque():
    world([(.38, '#4a78c0'), (.6, '#223a86'), (1, '#0e1648')], '#5a78d8', .5); fog('#3a62b0', 10, 34, .78); sun((40, -25, 0), 1.3, '#a8c0ff'); cam((0, -9.5, 2.6), (0, 4, 3.6), 27); random.seed(12); grid(-20, 20, -12, 40, 80, 80, lambda x, y: .25 * nz(x, y, 1, .4), M('#3f7a4a', .95, var=.25, sc_=1.6, bump=.25)); t, l1, l2 = M('#5a3c2e', .9), M('#2f7a5a', .9, var=.2), M('#276a62', .9, var=.2)
    for i in range(34): y = random.uniform(3, 26); x = random.uniform(-10, 10); x += (2.4 if x > 0 else -2.4) if y < 14 else 0; tree(x, y, -.1, random.uniform(5, 9), t, random.choice((l1, l2)), True)
    for s in (-1, 1): cyl((s * 4.1, 0, -.2), (s * 3.9, .1, 9), .5, t, .38, 12); [rock(s * (4.2 + random.uniform(-1, 1)), random.uniform(-.8, .8), 7.6 + random.uniform(0, 2), 1.3, l1, amp=.25) for _ in range(4)]
    fire(0, 2.2, .1, 1.35, 520); [cyl((s * 2.5 - .5, 1.6 + .5 * s, .25), (s * 2.5 + .6, 2.8 + .5 * s, .25), .28, M('#7a5236', .9)) for s in (-1, 1)]; ball(2.4, 50, 25, 2.3, M('#fff6d8', .8, 3.2, .08, .6, fog=0)); [ball(random.uniform(-26, 26), 60, random.uniform(18, 48), random.uniform(.05, .13), M('#ffffff', .5, 6, 0, fog=0), sub=1) for _ in range(120)]
    for i in range(16): ball(random.uniform(-4, 4), random.uniform(0, 7), random.uniform(.6, 4.5), .035, M('#d8ff7a', .5, 14, 0, fog=0), sub=1)
    for i in range(22): x = random.uniform(-4.2, 4.2); y = random.uniform(-6, 0); [cyl((x, y, 0), (x + random.uniform(-.2, .2), y, random.uniform(.2, .45)), .03, M('#4a9a55'), .004, 5) for _ in range(4)]
    for x, y in ((-2.8, -1), (3, -.5), (-3.4, 1)): cyl((x, y, 0), (x, y, .3), .07, M('#f4e8d0')); ball(x, y, .3, .22, M('#e8503a', .5, .2), (1, 1, .65))
def fabrica():
    world([(0, '#2a3a52'), (1, '#2a3a52')], '#8aa8d8', .5); fog('#6a90b8', 9, 34, .55); cam((0, -9.6, 2.9), (0, 4, 3.4), 26); random.seed(17); st, dk, ye = M('#8a94a4', .5, var=.2, metal=.4), M('#3a4456', .6, var=.2, metal=.3), M('#f0b030', .5, var=.12); grid(-10, 10, -11, 16, 2, 2, lambda x, y: 0, M('#6a7484', .55, var=.22, sc_=1, bump=.1))
    box(0, 15, 5, 20, .3, 10.4, M('#6a5a5e', .95, var=.2, sc_=2)); [box(s * 6.6, 2, 5, .3, 28, 10.4, M('#5e5a66', .95, var=.2, sc_=2)) for s in (-1, 1)]; [(box(x, 14.8, 7, 2.3, .1, 3.2, M('#ffe2a0', .4, 2.4, .1)), [box(x + k * .57, 14.7, 7, .09, .08, 3.2, dk) for k in range(-2, 3)], [box(x, 14.7, 5.9 + k * 1.05, 2.3, .08, .09, dk) for k in range(3)]) for x in (-4, 0, 4)]; [box(0, -4 + i * 4, 9, 13, .3, .5, dk) for i in range(5)]
    for s in (-1, 1):   # cintas transportadoras
        box(s * 3.2, 5, 1.05, 1.7, 13, .18, M('#2a3040', .8), bev=.05); [box(s * 3.2 + e * .92, 5, 1.05, .12, 13, .4, ye, bev=.03) for e in (-1, 1)]; [cyl((s * 3.2 + e * .7, y, 0), (s * 3.2 + e * .7, y, 1), .08, dk) for e in (-1, 1) for y in (-1, 2.5, 6, 9.5)]; [box(s * 3.2, .3 + i * 2.5, 1.55, .85, .85, .8, M('#c98a4e', .85), (0, 0, random.uniform(-14, 14)), .04) for i in range(4)]
        for y in (3.4, 8.6): p = [(s * 5.2, y, 0), (s * 5.2, y, 2.6), (s * 4.3, y - .2, 4.2), (s * 3.3, y - .3, 3.0)]; cyl(p[0], (p[0][0], y, .5), .6, dk); [cyl(p[i], p[i + 1], .2, ye, .15) for i in range(3)]; [ball(*q, .3, dk) for q in p[1:]]; [cyl(p[3], (p[3][0] + e * .22, y - .3, 2.5), .06, st, .03) for e in (-1, 1)]
    [cyl((-6.2, -8 + 0, 7.4 + i * .55), (-6.2, 15, 7.4 + i * .55), .17, M(c, .4, metal=.5)) for i, c in enumerate(('#c86a3a', '#4a9a8a'))]; box(0, 9, 1.0, 2.0, 1.6, 2.0, M('#a86a3a', .85, var=.12), bev=.05); [box(x, 8.16, 1, .16, .06, 2.0, M('#7a4a28')) for x in (-.8, .8)]; text('FIREBALL', 0, 8.12, 1.0, .36, M('#ffdf9a', .7, .5, 0))
    [(cyl((x, y, 9), (x, y, 6.9), .02, dk), cyl((x, y, 6.9), (x, y, 6.5), .1, st, .5), ball(x, y, 6.5, .22, M('#ffe8b8', .4, 10, 0, fog=0)), area((x, y, 6.4), (x, y, 0), 170, '#ffd898', .6)) for x, y in ((-1.7, 1), (1.7, 5), (-1.7, 9))]; area((0, 14, 7), (0, 0, .5), 900, '#ffdca0', 5); area((0, -10, 7), (0, 2, 2), 240, '#8ab8ff', 4)
    [cyl((x, y, 0), (x, y, 1.15), .42, M(c, .5, metal=.4)) for x, y, c in ((-1.5, 11.5, '#c8453a'), (1.7, 11.8, '#3a7ac8'))]; line([(-4, 3, 9), (-3.3, 3, 6.6), (-2.6, 3.4, 7.4), (-2, 3.6, 9)], .035, dk)
def patiofab():
    world([(.36, '#ff8a4a'), (.6, '#c02a30'), (1, '#3a0c2a')], '#d06a6a', .5); fog('#d04a30', 14, 60, .6); sun((58, 10, 160), 2.6, '#ff8a50'); area((0, -10, 9), (0, 3, 2), 700, '#ffb898', 5); cam((0, -10, 2.7), (0, 4, 3.6), 27); random.seed(8); grid(-20, 20, -12, 40, 60, 60, lambda x, y: .03 * nz(x, y, 1, 1), M('#7a6470', .95, var=.2, sc_=1.6, bump=.15)); wl = M('#ffe8d8', .8, var=.1); line([(2.4 * math.cos(a * .0535 + 0), 6 - 2.6 * math.sin(a * .0535), .05) for a in range(60)], .045, wl); w = M('#7a4a4e', .95, var=.2, sc_=2)
    box(0, 17, 3.6, 16, 5, 7.2, w); [mesh([(-1.4, 0, 0), (1.4, 0, 0), (1.4, 0, 1.6), (-1.4, 5, 0), (1.4, 5, 0), (1.4, 5, 1.6)], [(0, 1, 2), (3, 5, 4), (0, 2, 5, 3), (1, 4, 5, 2)], M('#5a3840', .9), loc=(-5.6 + i * 2.8, 14.5, 7.2)) for i in range(5)]; [box(-6 + i * 2.4, 14.4, 4.6, 1.5, .1, 1.7, M('#ffb84a', .4, 1.6 if i % 2 else .1, .1)) for i in range(6)]; [(cyl((x, 19, 6), (x, 19, h), .85, M('#8a5450', .9, var=.15), .65), [cloud(x + .6 * k, 19, h + .9 + k * 1.1, .8 + k * .3, M('#5a3a4a', 1, .1, .05)) for k in range(3)]) for x, h in ((-4.6, 13.5), (4.9, 12))]
    box(0, 14.3, 1.7, 3.4, .2, 3.4, M('#4a5068', .6, var=.1, metal=.3)); [box(0, 14.15, .4 + i * .42, 3.3, .06, .05, M('#33384c')) for i in range(8)]; pl = M('#4a5068', .5, metal=.5)
    cyl((0, 9.2, 0), (0, 9.2, 4.6), .12, pl); cyl((0, 9.2, 4.6), (0, 8.4, 5.2), .1, pl); box(0, 8.3, 5.5, 2.5, .12, 1.7, M('#fff4e4', .6, var=.05), bev=.05); box(0, 8.2, 5.25, .9, .04, .65, M('#e8503a', .6, var=0)); box(0, 8.17, 5.25, .74, .05, .5, M('#fff4e4', .6, var=0)); line([(.42 * math.cos(a * .262), 7.7 + .42 * math.sin(a * .262), 4.75) for a in range(25)], .045, M('#ff6a2a', .4, .6, 0)); [line([(.42 * math.cos(a * .524), 7.7 + .42 * math.sin(a * .524), 4.72), (.25 * math.cos(a * .524 + .4), 7.7 + .25 * math.sin(a * .524 + .4), 4.05)], .013, wl) for a in range(12)]
    [box(x, y, z, 3, 1.6, 1.6, M(c, .7, var=.12, metal=.2), (0, 0, r), .05) for x, y, z, c, r in ((-5, 8, .8, '#3a7a9a', 12), (-5.2, 8.3, 2.4, '#c8803a', 5), (5.2, 8.4, .8, '#a83a3a', -14))]; [cyl((x, 4 + abs(x) * .3, 0), (x, 4 + abs(x) * .3, 1.1), .38, M('#c8803a', .5, metal=.4)) for x in (-4.1, 4.2)]; ball(1.6, 1.8, .27, .27, M('#ff8a2a', .6, var=.08)); fire(4.2, 5.27, 1.0, .55, 90, False)
ESC = {k: v for k, v in list(globals().items()) if callable(v) and k in 'cueva derrumbe campamento amatista playa playanoche salida aula patio zoo mapa tunel campjuego barrio gimnasio trono bosque fabrica patiofab'.split()}
def acabado(p, out, W, H, viv=1.22):   # brillo suave, color más vivo, viñeta y webp
    from PIL import Image, ImageFilter, ImageEnhance, ImageChops, ImageDraw
    im = Image.open(p).convert('RGB'); hi = im.point(lambda v: max(0, v - 175) * 3).filter(ImageFilter.GaussianBlur(W / 45)); im = ImageChops.screen(im, hi.point(lambda v: int(v * .4))); im = ImageEnhance.Color(im).enhance(viv); im = ImageEnhance.Contrast(im).enhance(1.06)
    if 'tunel' not in out: v = Image.new('L', (W, H), 0); ImageDraw.Draw(v).ellipse((-W * .35, -H * .22, W * 1.35, H * 1.22), fill=255); v = v.filter(ImageFilter.GaussianBlur(W / 6)); im = Image.composite(im, im.point(lambda a: int(a * .62)), v)
    im.save(out, quality=84, method=6)
if __name__ == '__main__':
    N, OUT = sys.argv[1:3]; P = int(sys.argv[3]) if len(sys.argv) > 3 else 100; MU = int(sys.argv[4]) if len(sys.argv) > 4 else 96
    if N == 'lista': print(*ESC); sys.exit()
    bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; random.seed(1); ESC[N]()
    sc.render.engine = 'CYCLES'; cy = sc.cycles; cy.samples = MU; cy.use_adaptive_sampling = True; cy.adaptive_threshold = .03; cy.max_bounces = 5; cy.diffuse_bounces = 3; cy.glossy_bounces = 2; cy.sample_clamp_indirect = 3; cy.caustics_reflective = cy.caustics_refractive = False
    try: cy.use_denoising = True; cy.denoiser = 'OPENIMAGEDENOISE'
    except Exception as e: print('sin limpieza', e)
    W, H = 744, 1200; sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = W, H, P; sc.view_settings.view_transform = 'Standard'; sc.render.image_settings.file_format = 'PNG'; t = f'{OUT}/{N}_crudo.png'; sc.render.filepath = t
    import time; a = time.time(); bpy.ops.render.render(write_still=True); acabado(t, f'{OUT}/{N}.webp', W * P // 100, H * P // 100); os.remove(t); print('SEG', N, round(time.time() - a, 1))
