# Corto Kairo contra Paira hecho entero aquí (Blender Cycles), sin IA de pago.
#   python3 corto.py PLANO carpeta_salida [f1,f2,... | todo] [muestras] [escala%]
# Cada plano es una función en PLANOS: (duración en fotogramas, montaje). Luego corto_montaje.py pone brillo, sonido y texto.
import bpy, sys, math, random, os
import numpy as np
from mathutils import Vector, Euler, Matrix, Quaternion
import addon_utils; bpy.ops.wm.read_factory_settings(use_empty=True); addon_utils.enable('cycles')
RAIZ = os.path.dirname(os.path.abspath(__file__)) + '/../..'
M = RAIZ + '/bestiario/assets/models/'
S = bpy.context.scene; S.render.fps = 24
plano, sal = sys.argv[1], sys.argv[2]
cuales = sys.argv[3] if len(sys.argv) > 3 else 'todo'
R = random.Random(7); N = np.random.default_rng(7)
lerp = lambda a, b, t: a + (b - a) * t
def cl(t): return max(0., min(1., t))
def suave(t): t = cl(t); return t * t * (3 - 2 * t)
def sal3(t): return 1 - (1 - cl(t)) ** 3
def V(*a): return Vector(a)

# ---------- materiales ----------
def mat(n, col=(1, 1, 1), rug=.7, emi=None, fuerza=0, metal=0):
    m = bpy.data.materials.new(n); m.use_nodes = True; b = next(x for x in m.node_tree.nodes if x.type == 'BSDF_PRINCIPLED')
    b.inputs['Base Color'].default_value = (*col, 1); b.inputs['Roughness'].default_value = rug; b.inputs['Metallic'].default_value = metal
    if emi: b.inputs['Emission Color'].default_value = (*emi, 1); b.inputs['Emission Strength'].default_value = fuerza
    return m, m.node_tree, b
def ruido(nt, b, c1, c2, esc=4, bump=.4, det=8):   # color y relieve de piedra / madera
    co = nt.nodes.new('ShaderNodeTexCoord'); n = nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = esc; n.inputs['Detail'].default_value = det
    r = nt.nodes.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position = .3; r.color_ramp.elements[1].position = .72
    r.color_ramp.elements[0].color = (*c1, 1); r.color_ramp.elements[1].color = (*c2, 1); bu = nt.nodes.new('ShaderNodeBump'); bu.inputs['Strength'].default_value = bump; bu.inputs['Distance'].default_value = .05
    L = nt.links; L.new(co.outputs['Object'], n.inputs['Vector']); L.new(n.outputs[0], r.inputs[0]); L.new(r.outputs[0], b.inputs['Base Color']); L.new(n.outputs[0], bu.inputs['Height']); L.new(bu.outputs[0], b.inputs['Normal'])
    return n, r, bu, co
def brillo(n, col, f, alfa=None):   # luz pura; con alfa por objeto (color del objeto) para poder apagarla
    m = bpy.data.materials.new(n); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear()
    o = nt.nodes.new('ShaderNodeOutputMaterial'); e = nt.nodes.new('ShaderNodeEmission'); e.inputs[0].default_value = (*col, 1); e.inputs[1].default_value = f
    t = nt.nodes.new('ShaderNodeBsdfTransparent'); mx = nt.nodes.new('ShaderNodeMixShader'); oi = nt.nodes.new('ShaderNodeObjectInfo')
    L = nt.links; L.new(t.outputs[0], mx.inputs[1]); L.new(e.outputs[0], mx.inputs[2]); L.new(mx.outputs[0], o.inputs[0])
    if alfa is None: L.new(oi.outputs['Alpha'], mx.inputs[0])
    else:
        im = bpy.data.images.new(n, alfa.shape[1], alfa.shape[0], alpha=True, float_buffer=True, is_data=True); px = np.ones((*alfa.shape, 4), 'f'); px[..., :3] = alfa[..., None]; im.pixels.foreach_set(px.ravel()); im.update(); im.pack()
        ti = nt.nodes.new('ShaderNodeTexImage'); ti.image = im; mu = nt.nodes.new('ShaderNodeMath'); mu.operation = 'MULTIPLY'
        L.new(ti.outputs[0], mu.inputs[0]); L.new(oi.outputs['Alpha'], mu.inputs[1]); L.new(mu.outputs[0], mx.inputs[0])
    return m
def malla(n, v, f, m=None, liso=False, uv=None):
    me = bpy.data.meshes.new(n); me.from_pydata([tuple(map(float, x)) for x in v], [], [tuple(map(int, x)) for x in f]); me.update()
    if uv is not None:
        l = me.uv_layers.new(); l.data.foreach_set('uv', np.asarray(uv, 'f').ravel())
    o = bpy.data.objects.new(n, me); S.collection.objects.link(o)
    if m: me.materials.append(m)
    if liso: me.polygons.foreach_set('use_smooth', [True] * len(me.polygons))
    return o
def prim(op, m, loc=(0, 0, 0), rot=(0, 0, 0), esc=(1, 1, 1), liso=False, bisel=0, **k):
    getattr(bpy.ops.mesh, 'primitive_%s_add' % op)(location=loc, rotation=rot, **k); o = bpy.context.object; o.scale = esc
    if m: o.data.materials.append(m)
    if liso: bpy.ops.object.shade_smooth()
    if bisel:
        b = o.modifiers.new('b', 'BEVEL'); b.width = bisel; b.segments = 2; b.limit_method = 'ANGLE'
    return o

# ---------- escenario: patio de un templo al atardecer ----------
def mundo():
    w = bpy.data.worlds.new('w'); S.world = w; w.use_nodes = True; nt = w.node_tree; L = nt.links; bg = next(x for x in nt.nodes if x.type == 'BACKGROUND')
    co = nt.nodes.new('ShaderNodeTexCoord'); sp = nt.nodes.new('ShaderNodeSeparateXYZ'); r = nt.nodes.new('ShaderNodeValToRGB'); e = r.color_ramp.elements
    e[0].position = 0; e[0].color = (.95, .36, .10, 1); e[1].position = .75; e[1].color = (.035, .05, .16, 1)
    for p, c in ((.1, (.85, .25, .12, 1)), (.26, (.38, .12, .22, 1)), (.45, (.11, .08, .24, 1))): x = e.new(p); x.color = c
    n = nt.nodes.new('ShaderNodeTexNoise'); mp = nt.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (1.4, 1.4, 7); n.inputs['Scale'].default_value = 2.2; n.inputs['Detail'].default_value = 9
    r2 = nt.nodes.new('ShaderNodeValToRGB'); r2.color_ramp.elements[0].position = .5; r2.color_ramp.elements[1].position = .72; r2.color_ramp.elements[0].color = (0, 0, 0, 1); r2.color_ramp.elements[1].color = (.75, .75, .75, 1)
    mx = nt.nodes.new('ShaderNodeMix'); mx.data_type = 'RGBA'; ent = [i for i in mx.inputs if i.type == 'RGBA']; ent[1].default_value = (1.25, .5, .28, 1)
    L.new(co.outputs['Generated'], sp.inputs[0]); L.new(sp.outputs['Z'], r.inputs[0]); L.new(co.outputs['Generated'], mp.inputs[0]); L.new(mp.outputs[0], n.inputs['Vector']); L.new(n.outputs[0], r2.inputs[0])
    L.new(r2.outputs[0], mx.inputs[0]); L.new(r.outputs[0], ent[0]); L.new([o for o in mx.outputs if o.type == 'RGBA'][0], bg.inputs[0]); bg.inputs[1].default_value = .8
def luz(tipo, loc, mira, ener, col, tam=1):
    d = bpy.data.lights.new('l', tipo); d.energy = ener; d.color = col
    if tipo == 'AREA': d.size = tam
    elif tipo == 'SUN': d.angle = .03
    else: d.shadow_soft_size = tam
    o = bpy.data.objects.new('l', d); S.collection.objects.link(o); o.location = loc; o.rotation_euler = (Vector(mira) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); return o
def linterna(x, y, piedra, fuego, e=1):
    for r, z, h in ((.26, .06, .12), (.09, .42, .62), (.2, .77, .08)): prim('cylinder', piedra, (x, y, z * e), (0, 0, .3), (e, e, e), vertices=6, radius=r, depth=h, bisel=.015)
    prim('cube', fuego, (x, y, .92 * e), esc=(e,) * 3, size=.2)
    for a, b in ((-1, -1), (1, -1), (-1, 1), (1, 1)): prim('cube', piedra, (x + a * .12 * e, y + b * .12 * e, .92 * e), esc=(.045 * e, .045 * e, .24 * e), size=1)
    prim('cone', piedra, (x, y, 1.13 * e), (0, 0, math.pi / 4), (e, e, e), vertices=4, radius1=.34, radius2=.06, depth=.2, bisel=.015); prim('uv_sphere', piedra, (x, y, 1.27 * e), radius=.06 * e, segments=10, ring_count=8)
    luz('POINT', (x, y - .3 * e, .95 * e), (x, y, 0), 14 * e, (1, .5, .16), .1)
def tejado(w, d, z, y, m, alto=.6):   # tejado curvo con las esquinas hacia arriba
    n = 24; v = []; f = []
    for j in range(n + 1):
        for i in range(n + 1):
            a, b = i / n * 2 - 1, j / n * 2 - 1; r = max(abs(a), abs(b)); h = alto * (1 - r) ** 1.35 + .26 * alto * (abs(a) * abs(b)) ** 2.2
            v.append((a * w / 2, y + b * d / 2, z + h + .012 * math.sin((a if abs(b) > abs(a) else b) * 60)))
    for j in range(n):
        for i in range(n): q = j * (n + 1) + i; f.append((q, q + 1, q + n + 2, q + n + 1))
    o = malla('tej', v, f, m, True); s = o.modifiers.new('s', 'SOLIDIFY'); s.thickness = .09; return o
def arbol(x, y, e, corteza, petalo, sem):
    r = random.Random(sem); v, f, pts = [], [], []
    def rama(p, d, l, g, nv):
        k = 7; ant = None
        for s in range(5):
            c = p + d * l * s / 4; gg = g * (1 - .35 * s / 4); q = d.to_track_quat('Z', 'Y'); b0 = len(v)
            for a in range(k): v.append(c + q @ V(math.cos(a / k * 6.283) * gg, math.sin(a / k * 6.283) * gg, 0))
            if ant is not None:
                for a in range(k): f.append((ant + a, ant + (a + 1) % k, b0 + (a + 1) % k, b0 + a))
            ant = b0; d = (d + V(r.uniform(-.12, .12), r.uniform(-.12, .12), .02)).normalized()
        fin = p + d * l
        if nv >= 2: pts.append((fin, .42))
        if nv < 4:
            for _ in range(3 if nv < 2 else 2):
                nd = (d + V(r.uniform(-.95, .95), r.uniform(-.95, .95), r.uniform(-.12, .45))).normalized(); rama(fin, nd, l * r.uniform(.62, .8), g * .6, nv + 1)
    rama(V(0, 0, 0), V(.08, 0, 1).normalized(), 1.15, .17, 0); o = malla('tronco', v, f, corteza, True); o.location = (x, y, 0); o.scale = (e,) * 3
    G = np.random.default_rng(sem); C = np.array([tuple(p) for p, _ in pts]); n = 26000; c = C[G.integers(0, len(C), n)]; dr = G.normal(size=(n, 3)); dr /= np.linalg.norm(dr, axis=1)[:, None]
    p = c + dr * (G.random((n, 1)) ** .45) * .46 * [1, 1, .72]; a = G.normal(size=(n, 3)); a /= np.linalg.norm(a, axis=1)[:, None]; b = np.cross(a, G.normal(size=(n, 3))); b /= np.linalg.norm(b, axis=1)[:, None]; t = G.uniform(.018, .036, (n, 1))
    vv = np.stack([p - a * t, p - b * t * .7, p + a * t, p + b * t * .7], 1).reshape(-1, 3); h = malla('flores', vv, np.arange(n * 4).reshape(-1, 4), petalo); h.location = (x, y, 0); h.scale = (e,) * 3
def neblina(m, col, d0, d1):   # las cosas lejanas se funden con la luz del horizonte
    nt = m.node_tree; o = next(x for x in nt.nodes if x.type == 'OUTPUT_MATERIAL'); s = o.inputs[0].links[0].from_socket; cd = nt.nodes.new('ShaderNodeCameraData'); mr = nt.nodes.new('ShaderNodeMapRange'); mr.inputs[1].default_value = d0; mr.inputs[2].default_value = d1; mr.inputs[4].default_value = .93
    e = nt.nodes.new('ShaderNodeEmission'); e.inputs[0].default_value = (*col, 1); x = nt.nodes.new('ShaderNodeMixShader'); L = nt.links; L.new(cd.outputs['View Distance'], mr.inputs[0]); L.new(mr.outputs[0], x.inputs[0]); L.new(s, x.inputs[1]); L.new(e.outputs[0], x.inputs[2]); L.new(x.outputs[0], o.inputs[0])
def escenario():
    mundo()
    suelo, nt, b = mat('suelo', rug=.35); n, r, bu, co = ruido(nt, b, (.055, .045, .05), (.17, .135, .12), 1.6, .25, 10)
    br = nt.nodes.new('ShaderNodeTexBrick'); br.inputs['Scale'].default_value = 1; br.inputs['Brick Width'].default_value = 1.1; br.inputs['Row Height'].default_value = .62; br.inputs['Mortar Size'].default_value = .018; br.inputs['Mortar Smooth'].default_value = .6
    br.inputs['Color1'].default_value = (1, 1, 1, 1); br.inputs['Color2'].default_value = (.62, .6, .66, 1); br.inputs['Mortar'].default_value = (.06, .06, .05, 1)
    mu = nt.nodes.new('ShaderNodeMix'); mu.data_type = 'RGBA'; mu.blend_type = 'MULTIPLY'; ent = [i for i in mu.inputs if i.type == 'RGBA']; mu.inputs[0].default_value = 1; L = nt.links
    L.new(co.outputs['Object'], br.inputs['Vector']); L.new(r.outputs[0], ent[0]); L.new(br.outputs[0], ent[1]); L.new([o for o in mu.outputs if o.type == 'RGBA'][0], b.inputs['Base Color'])
    b2 = nt.nodes.new('ShaderNodeBump'); b2.inputs['Strength'].default_value = .8; b2.inputs['Distance'].default_value = .03; b2.invert = True; L.new(br.outputs['Fac'] if 'Fac' in br.outputs else br.outputs[1], b2.inputs['Height']); L.new(bu.outputs[0], b2.inputs['Normal']); L.new(b2.outputs[0], b.inputs['Normal'])
    rr = nt.nodes.new('ShaderNodeMapRange'); rr.inputs[1].default_value = .35; rr.inputs[2].default_value = .65; rr.inputs[3].default_value = .12; rr.inputs[4].default_value = .62; L.new(n.outputs[0], rr.inputs[0]); L.new(rr.outputs[0], b.inputs['Roughness'])   # charcos: reflejan el atardecer
    prim('plane', suelo, (0, 2, 0), size=1, esc=(26, 24, 1)); bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    piedra, nt, b = mat('piedra', rug=.85); ruido(nt, b, (.13, .11, .11), (.33, .28, .25), 6, .5)
    rojo, nt, b = mat('rojo', rug=.42); ruido(nt, b, (.30, .018, .01), (.52, .045, .02), 5, .15)
    negro, nt, b = mat('negro', rug=.5); ruido(nt, b, (.012, .012, .02), (.045, .04, .06), 7, .3)
    fuego = brillo('fuego', (1, .40, .08), 3.2)
    # torii
    for x in (-2.15, 2.15): prim('cylinder', rojo, (x, 5.6, 2.1), (0, -math.copysign(.03, x), 0), radius=.23, depth=4.3, vertices=32, liso=True); prim('cylinder', negro, (x * 1.03, 5.6, .2), radius=.31, depth=.42, vertices=32, liso=True)
    prim('cube', rojo, (0, 5.6, 3.35), esc=(5.2, .2, .3), size=1, bisel=.02); prim('cube', rojo, (0, 5.6, 3.8), esc=(.42, .12, .62), size=1, bisel=.02)
    for m, w, z, h, d in ((rojo, 6.0, 4.2, .26, .36), (negro, 6.7, 4.44, .2, .5)):
        v = []; f = []; n = 30
        for i in range(n + 1):
            a = i / n * 2 - 1; zz = z + .34 * abs(a) ** 2.6
            for dy, dz in ((-d / 2, 0), (d / 2, 0), (d / 2, h), (-d / 2, h)): v.append((a * w / 2, 5.6 + dy, zz + dz))
        for i in range(n):
            for k in range(4): f.append((i * 4 + k, i * 4 + (k + 1) % 4, i * 4 + 4 + (k + 1) % 4, i * 4 + 4 + k))
        f += [(3, 2, 1, 0), tuple(n * 4 + k for k in range(4))]; malla('viga', v, f, m)
    # escaleras y pagoda
    for i in range(7): prim('cube', piedra, (0, 7.2 + i * .5, .1 + i * .2), esc=(5 - i * .12, .55, .2), size=1, bisel=.02)
    pared, nt, b = mat('pared', (.42, .30, .2), .8); hz = (.85, .30, .15)
    for i in range(4): w = 5.4 - i * .95; z = 1.4 + i * 1.75; prim('cube', rojo, (0, 14, z + .65), esc=(w * .66, w * .66, 1.35), size=1); prim('cube', fuego, (0, 14 - w * .331, z + .68), esc=(w * .16, .02, .62), size=1); tejado(w * 1.25, w * 1.25, z + 1.3, 14, negro, .75)
    prim('cone', negro, (0, 14, 9.4), radius1=.12, radius2=.01, depth=1.9)
    for x, y, e in ((-2.5, 2.6, 1.15), (2.5, 2.6, 1.15), (-3.1, 5.4, 1.2), (3.1, 5.4, 1.2), (-3.4, -1.2, 1.1), (3.5, -1.2, 1.1)): linterna(x, y, piedra, fuego, e)
    for x in (-1, 1): prim('cube', piedra, (x * 6.2, 3, .35), esc=(.35, 16, .7), size=1, bisel=.03); prim('cube', negro, (x * 6.2, 3, .75), esc=(.55, 16.1, .1), size=1, bisel=.02)
    # cerezos
    cor, nt, b = mat('corteza', rug=.9); ruido(nt, b, (.03, .018, .014), (.10, .06, .045), 9, .8)
    pet = bpy.data.materials.new('petalo'); pet.use_nodes = True; nt = pet.node_tree; nt.nodes.clear(); o = nt.nodes.new('ShaderNodeOutputMaterial'); d = nt.nodes.new('ShaderNodeBsdfDiffuse'); t = nt.nodes.new('ShaderNodeBsdfTranslucent'); x = nt.nodes.new('ShaderNodeMixShader')
    d.inputs[0].default_value = (.86, .33, .43, 1); t.inputs[0].default_value = (.95, .38, .42, 1); nt.links.new(d.outputs[0], x.inputs[1]); nt.links.new(t.outputs[0], x.inputs[2]); nt.links.new(x.outputs[0], o.inputs[0])
    for i, (x, y, e) in enumerate(((-4.4, 3.4, 1.35), (4.5, 3.8, 1.4), (-4.9, 7.4, 1.6), (5.0, 7.8, 1.6), (-5.3, -.6, 1.2), (5.5, -.8, 1.2))): arbol(x, y, e, cor, pet, 11 + i)
    n = 2600; p = np.stack([N.uniform(-6, 6, n), N.uniform(-5, 6, n), np.full(n, .006)], 1); a = N.uniform(0, 6.28, n); s = N.uniform(.018, .034, n); q = np.array([[-1, 0], [0, -.6], [1, 0], [0, .6]])
    v = np.repeat(p[:, None], 4, 1); v[..., 0] += (q[None, :, 0] * np.cos(a)[:, None] - q[None, :, 1] * np.sin(a)[:, None]) * s[:, None]; v[..., 1] += (q[None, :, 0] * np.sin(a)[:, None] + q[None, :, 1] * np.cos(a)[:, None]) * s[:, None]; v[..., 2] += N.uniform(0, .012, (n, 4)); malla('caidos', v.reshape(-1, 3), np.arange(n * 4).reshape(-1, 4), pet)
    # montañas con niebla
    mo, nt, b = mat('monte', (.10, .06, .10), .95); neblina(mo, (.75, .27, .17), 18, 95)
    for x, y, r, h in ((-26, 62, 22, 15), (-8, 82, 26, 20), (20, 70, 24, 17), (40, 60, 20, 12), (-46, 55, 20, 13)):
        k = 70; g = np.linspace(-1, 1, k); X, Y = np.meshgrid(g, g); rr = np.sqrt(X ** 2 + Y ** 2); H = np.clip(1 - rr, 0, 1) ** 1.25; an = np.arctan2(Y, X); H = H * (1 + .22 * np.sin(an * 7 + x) * rr + .13 * np.sin(an * 17 + y)) + .03 * np.sin(X * 23 + x) * np.sin(Y * 19) * (H > 0)
        v = np.stack([x + X * r, y + Y * r, H * h - 3], 2).reshape(-1, 3); f = [(j * k + i, j * k + i + 1, (j + 1) * k + i + 1, (j + 1) * k + i) for j in range(k - 1) for i in range(k - 1)]; malla('monte', v, f, mo, True)
    prim('uv_sphere', brillo('sol', (1, .55, .2), 14), (3.4, 110, 20), radius=6.5, segments=48, ring_count=24, liso=True)
    luz('SUN', (3.2, 20, 7.5), (0, 0, 0), 5.2, (1, .56, .27)); luz('AREA', (-3.5, -6, 4.5), (0, 0, .5), 210, (.62, .68, 1), 4); luz('AREA', (4, -4, 2.2), (0, 0, .5), 60, (1, .62, .42), 2.5)
    return pet

# ---------- personajes ----------
class Pj:
    def __init__(s, nombre, alto, ojos=0):
        antes = set(bpy.data.objects); aa = set(bpy.data.actions); bpy.ops.import_scene.gltf(filepath=M + nombre + '.glb'); nu = [o for o in bpy.data.objects if o not in antes]
        s.rig = next((o for o in nu if o.type == 'ARMATURE'), None); s.m = next(o for o in nu if o.type == 'MESH' and o.data.materials)
        for o in nu:
            if o.type == 'MESH' and not o.data.materials: o.hide_render = True
        s.ac = {a.name.split('.')[0]: a for a in bpy.data.actions if a not in aa}
        if s.rig:
            s.rig.animation_data_clear()
            for b in s.rig.pose.bones: b.custom_shape = None
        else: s.m.animation_data_clear()
        z = [(s.m.matrix_world @ Vector(c)).z for c in s.m.bound_box]; s.k = alto / (max(z) - min(z))
        s.e = bpy.data.objects.new(nombre + '_e', None); S.collection.objects.link(s.e); (s.rig or s.m).parent = s.e; s.e.rotation_mode = 'XYZ'
        for ma in s.m.data.materials:
            nt = ma.node_tree; b = next(x for x in nt.nodes if x.type == 'BSDF_PRINCIPLED'); b.inputs['Roughness'].default_value = .5; tx = next(x for x in nt.nodes if x.type == 'TEX_IMAGE')
            b.inputs['Subsurface Weight'].default_value = .06; b.inputs['Subsurface Radius'].default_value = (.06, .02, .01)
            if ojos:   # los ojos amarillos dan luz de verdad
                sc = nt.nodes.new('ShaderNodeSeparateColor'); g = nt.nodes.new('ShaderNodeMath'); g.operation = 'GREATER_THAN'; g.inputs[1].default_value = .62; h = nt.nodes.new('ShaderNodeMath'); h.operation = 'LESS_THAN'; h.inputs[1].default_value = .32; u = nt.nodes.new('ShaderNodeMath'); u.operation = 'MULTIPLY'; w = nt.nodes.new('ShaderNodeMath'); w.operation = 'MULTIPLY'; w.inputs[1].default_value = ojos
                L = nt.links; L.new(tx.outputs[0], sc.inputs[0]); L.new(sc.outputs[1], g.inputs[0]); L.new(sc.outputs[2], h.inputs[0]); L.new(g.outputs[0], u.inputs[0]); L.new(h.outputs[0], u.inputs[1]); L.new(u.outputs[0], w.inputs[0]); L.new(w.outputs[0], b.inputs['Emission Strength']); b.inputs['Emission Color'].default_value = (1, .55, .03, 1)
    def pon(s, f, loc, giro=0, clip=None, t=0, bucle=True, rot=(0, 0), esc=1, visto=True):
        e = s.e; e.location = loc; e.rotation_euler = (rot[0], rot[1], giro); k = s.k * (esc if visto else .0001); e.scale = (k, k, k)
        for p in ('location', 'rotation_euler', 'scale'): e.keyframe_insert(p, frame=f)
        if clip and s.rig:
            a = s.ac[clip]; f0, f1 = a.frame_range; d = f1 - f0; x = t * 24; x = x % d if bucle else min(x, d)
            s.rig.pose.apply_pose_from_action(a, evaluation_time=f0 + x)
            for b in s.rig.pose.bones:
                b.keyframe_insert('location', frame=f); b.keyframe_insert('rotation_quaternion' if b.rotation_mode == 'QUATERNION' else 'rotation_euler', frame=f); b.keyframe_insert('scale', frame=f)

# ---------- efectos ----------
def clave(o, f, loc=None, rot=None, esc=None, alfa=None):
    if loc is not None: o.location = loc; o.keyframe_insert('location', frame=f)
    if rot is not None: o.rotation_euler = rot; o.keyframe_insert('rotation_euler', frame=f)
    if esc is not None: o.scale = esc if hasattr(esc, '__len__') else (esc,) * 3; o.keyframe_insert('scale', frame=f)
    if alfa is not None: o.color = (1, 1, 1, alfa); o.keyframe_insert('color', frame=f)
def petalos(n, mp, dur, lento=lambda f: f / 24, viento=(-.55, .1)):
    ti = [lento(f) for f in range(dur + 2)]
    for i in range(n):
        c = V(R.uniform(-4, 4), R.uniform(-3.4, 5), R.uniform(0, 4)); fa = [R.uniform(0, 6.28) for _ in range(3)]; g = [R.uniform(1, 4) for _ in range(3)]; s = R.uniform(.022, .04); v = R.uniform(.25, .5)
        o = malla('p', [(-s, 0, 0), (0, -s * .62, .006), (s, 0, 0), (0, s * .62, .006)], [(0, 1, 2, 3)], mp)
        for f in range(0, dur + 2, 2):
            t = ti[f]; clave(o, f, ((c.x + viento[0] * t + .18 * math.sin(t * 1.7 + fa[0]) + 4) % 8 - 4, c.y + viento[1] * t, (c.z - v * t) % 4), [fa[k] + g[k] * t for k in range(3)])
def chispas(n, o0, f0, dur, mt, lento, vel=3, sube=1.5, tam=.012, cono=None):
    for i in range(n):
        d = V(R.gauss(0, 1), R.gauss(0, 1), R.gauss(0, 1) + sube).normalized() * vel * R.uniform(.35, 1.2)
        if cono: d = (d.normalized() * .55 + Vector(cono)).normalized() * vel * R.uniform(.4, 1.2)
        vida = R.uniform(.35, .95); o = prim('ico_sphere', mt, radius=tam * R.uniform(.5, 1.4), subdivisions=1)
        clave(o, f0 - 1, o0, esc=.0001)
        for f in range(f0, dur + 2):
            t = lento(f) - lento(f0); p = Vector(o0) + d * t * (1 - .35 * min(t, 1)) + V(0, 0, -2.2 * t * t); p.z = max(.01, p.z); ve = d + V(0, 0, -4.4 * t); q = max(.0001, 1 - t / vida); clave(o, f, p, ve.to_track_quat('Z', 'Y').to_euler(), (q * .6, q * .6, q * 6))
            if t > vida: break
def humo(n, o0, f0, dur, lento, radio=1.2, col=(.55, .36, .30), tam=.5, alfa=.35):   # polvo: nubes blandas de cara a la cámara
    g = np.linspace(-1, 1, 96); X, Y = np.meshgrid(g, g); al = np.clip(1 - np.sqrt(X * X + Y * Y), 0, 1) ** 1.6; ru = sum(np.sin(X * a + b) * np.sin(Y * c + d) / k for a, b, c, d, k in ((5, 1, 6, 2, 1), (11, 3, 9, 1, 2), (19, 2, 23, 4, 3))); al = np.clip(al * (1 + .45 * ru), 0, 1) * (al > .002)
    m = brillo('humo%d' % f0, col, .55, al)
    for i in range(n):
        an = R.uniform(0, 6.28); d = V(math.cos(an), math.sin(an) * .8, 0) * radio * R.uniform(.5, 1.1); o = prim('plane', m, size=2); c = o.constraints.new('TRACK_TO'); c.target = CAM; c.track_axis = 'TRACK_Z'; c.up_axis = 'UP_Y'; clave(o, f0 - 1, o0, esc=.0001, alfa=0); o.visible_shadow = False; z = R.uniform(.05, .3)
        for f in range(f0, dur + 2):
            t = lento(f) - lento(f0); k = sal3(t / .9); clave(o, f, Vector(o0) + d * k + V(0, 0, z + .3 * t), esc=tam * (.35 + .9 * k) * (1 + .3 * (i % 3)), alfa=alfa * cl(t * 14) * cl(1 - t / 1.5))
def anillo(m, o0, f0, dur, lento, rot=(0, 0, 0), rmax=2.4, vida=.55, grueso=.007):
    bpy.ops.mesh.primitive_torus_add(major_radius=1, minor_radius=grueso, major_segments=96, minor_segments=8); o = bpy.context.object; o.data.materials.append(m); o.visible_shadow = False; clave(o, f0 - 1, o0, rot, .0001, 0)
    for f in range(f0, dur + 2):
        t = lento(f) - lento(f0); clave(o, f, esc=max(.0001, rmax * sal3(t / vida)) if t < vida else .0001, alfa=cl(1 - t / vida))
def runas(tam=768):   # círculo sagrado dibujado: aros, triángulos y signos
    from PIL import Image, ImageDraw
    im = Image.new('L', (tam, tam)); d = ImageDraw.Draw(im); c = tam / 2; r = random.Random(5)
    def aro(q, w): d.ellipse([c - q * c, c - q * c, c + q * c, c + q * c], outline=255, width=w)
    for q, w in ((.97, 9), (.9, 4), (.68, 6), (.62, 3), (.3, 5)): aro(q, w)
    for g in (0, 1): P = [(c + .62 * c * math.cos(a * 2.0944 + g * math.pi - math.pi / 2), c + .62 * c * math.sin(a * 2.0944 + g * math.pi - math.pi / 2)) for a in range(3)]; d.line(P + [P[0]], fill=255, width=6)
    for i in range(16):
        a = i / 16 * 6.283; ca, sa = math.cos(a), math.sin(a); g = lambda x, y: (c + (.79 + y * .075) * c * ca - x * .075 * c * sa, c + (.79 + y * .075) * c * sa + x * .075 * c * ca)
        for _ in range(4): p = [(r.choice((-1, 0, 1)), r.choice((-1, 0, 1))) for _ in range(3)]; d.line([g(*q) for q in p], fill=255, width=7)
    a = np.asarray(im, 'f') / 255; return a
def circulo(m, loc, rot=(0, 0, 0)):
    o = prim('plane', m, loc, rot, size=2); o.visible_shadow = False; return o

# ---------- cámara ----------
cd = bpy.data.cameras.new('cam'); CAM = bpy.data.objects.new('cam', cd); S.collection.objects.link(CAM); S.camera = CAM; cd.sensor_fit = 'VERTICAL'; cd.sensor_height = 36; cd.clip_end = 400
def cam(f, p, mira, lente=40, foco=None, apert=2.0, temb=0, giro=0):
    p, mira = Vector(p), Vector(mira)
    if temb: r = random.Random(f * 31 + 5); p = p + V(r.gauss(0, 1), 0, r.gauss(0, 1)) * temb; mira = mira + V(r.gauss(0, 1), 0, r.gauss(0, 1)) * temb
    CAM.location = p; CAM.rotation_mode = 'QUATERNION'; q = (mira - p).to_track_quat('-Z', 'Y') @ Quaternion((0, 0, 1), giro)
    if getattr(cam, 'q', None) and cam.q.dot(q) < 0: q.negate()
    cam.q = q; CAM.rotation_quaternion = q; cd.lens = lente; cd.dof.use_dof = True; cd.dof.focus_distance = (Vector(foco or mira) - p).length; cd.dof.aperture_fstop = apert / 5
    CAM.keyframe_insert('location', frame=f); CAM.keyframe_insert('rotation_quaternion', frame=f); cd.keyframe_insert('lens', frame=f); cd.dof.keyframe_insert('focus_distance', frame=f)
def mezcla(a, b, t): return Vector(a).lerp(Vector(b), t)

ORO = (1, .36, .025); KP = V(-.95, 0, .26); DER, IZQ = math.pi / 2, -math.pi / 2
real = lambda f: f / 24
def luzclave(o, f, e, loc=None):
    o.data.energy = e; o.data.keyframe_insert('energy', frame=f)
    if loc is not None: clave(o, f, loc)
def flota(f): return V(0, 0, .035 * math.sin(f / 24 * 2.4))

def p1(n, pet):   # el templo: la cámara baja hasta Kairo, que medita
    k = Pj('kairo_anim', 1.0); petalos(150, pet, n)
    for f in range(n + 1): k.pon(f, V(0, 0, .26) + flota(f), .0, 'idle', f / 24); t = suave(f / n); cam(f, mezcla((.5, -7.2, 3.3), (.12, -3.9, .85), t), mezcla((0, 5, 3.2), (0, 0, 1.0), t), lerp(27, 34, t), KP, 5)
def p2(n, pet):   # Paira cae del cielo y se levanta con el bate
    p = Pj('paira_anim', 1.12, 2.2); petalos(90, pet, n); fi = 9; humo(26, (0, 0, .02), fi, n, real, 1.5, tam=.55); ch = brillo('ch', (1, .36, .04), 9); chispas(34, (0, 0, .05), fi, n, ch, real, 3, .8); anillo(brillo('an', (1, .16, .04), 3), (0, 0, .03), fi, n, real, rmax=2.6)
    for f in range(n + 1):
        z = max(0, 3.4 * (1 - f / fi)) if f < fi else 0; q = cl((f - fi) / 5); r = suave((f - fi - 5) / 12)
        p.pon(f, (0, 0, z), .25, 'attack' if f < fi + 3 else 'idle', .16 if f < fi + 3 else f / 24, rot=(.42 * (1 - r) if f >= fi else .25, 0)); t = suave((f - fi) / (n - fi)); tb = .05 * max(0, 1 - (f - fi) / 9) if f >= fi else 0
        cam(f, mezcla((-.55, -2.5, .16), (-.2, -1.75, .62), t), mezcla((0, 0, .72), (0, 0, .86), t), lerp(30, 42, t), (0, -.2, .8), 3.4, tb, .06 * (1 - t))
def p3(n, pet):   # cara de Kairo: ojos cerrados
    k = Pj('kairo_anim', 1.0); petalos(90, pet, n, viento=(-1.6, .1))
    for f in range(n + 1): k.pon(f, V(0, 0, .26) + flota(f), .32, 'idle', f / 24); t = f / n; cam(f, mezcla((.62, -1.35, 1.03), (.5, -1.12, 1.03), t), (0, 0, .97), 50, (.05, -.25, 1.0), 2.6)
def p4(n, pet):   # carrera: la cámara va con Paira
    p = Pj('paira_anim', 1.12, 2.2); petalos(110, pet, n, viento=(.9, .1)); ch = brillo('ch', (1, .36, .04), 9)
    X = lambda f: lerp(3.6, -.5, (f / n) ** 1.15)
    for f in range(n + 1): x = X(f); p.pon(f, (x, 0, .05 * abs(math.sin(f * .65))), IZQ, 'walk', f / 24 * 1.75, rot=(.36, 0)); cam(f, (x - 1.25 + .5 * f / n, -2.35, .5), (x - .28, 0, .66), 34, (x, -.1, .7), 3.6, .014, -.07)
    for i in range(4, n, 3): chispas(5, (X(i) + .3, -.05, .03), i, n, ch, real, 2, .4, .009, (1.3, 0, .5)); humo(2, (X(i) + .25, 0, .02), i, n, real, .35, tam=.28, alfa=.28)
def p5(n, pet):   # batazo: el escudo sagrado lo para en seco (cámara lenta)
    k = Pj('kairo_anim', 1.0); p = Pj('paira_anim', 1.12, 2.2); im = 13
    lento = lambda f: f / 24 if f <= im else im / 24 + (f - im) / 24 * .3
    petalos(140, pet, n, lento); me = brillo('escudo', ORO, 3, runas()); e = circulo(me, (0, 0, 0)); ch = brillo('ch', (1, .36, .04), 9); c = V(-.08, -.12, .82); chispas(90, c, im, n, ch, lento, 3.6, .3, .011); w = brillo('onda', ORO, 3); anillo(w, c, im, n, lento, (0, DER, -.85), 1.5, .5); anillo(w, (c.x, 0, .03), im, n, lento, rmax=3, vida=.6); humo(18, (c.x, 0, 0), im, n, lento, 1.6, tam=.5, alfa=.25)
    l = luz('POINT', c, (0, 0, 0), 0, (1, .6, .2), .1)
    for f in range(n + 1):
        t = lento(f); u = cl(f / im); k.pon(f, V(-.62, 0, .26) + flota(f), DER - .35, 'idle', t)
        if f <= im: x, z, a = lerp(1.7, .52, u), .75 * math.sin(math.pi * min(1, u * 1.02)) + .03, lerp(0, .27, u ** 2.2)
        else: q = sal3((f - im) / (n - im)); x, z, a = .52 + .12 * q, .03 + .16 * math.sin(q * 2.2), .27 + .05 * q
        p.pon(f, (x, 0, z), IZQ, 'attack', a, False, rot=(.30 * u - .34 * sal3((f - im) / 14) * (f > im), 0))
        b = (f - im); clave(e, f, c + V(-.05, 0, -.02), (0, DER, -.85), .0001 if b < -1 else .74 * sal3((b + 2) / 4), 0 if b < -1 else lerp(1, .5, cl(b / 26))); luzclave(l, f, 0 if b < 0 else 55 * math.exp(-b / 8) + 8)
        g = suave(f / n); cam(f, mezcla((.45, -3.7, .5), (.02, -3.0, .66), g), mezcla((.25, 0, .85), (.07, 0, .82), min(1, g * 1.5)), 36, (-.1, -.12, .8), 6, .055 * math.exp(-b / 5) if b >= 0 else 0, .05 * (1 - g))
def p6(n, pet):   # Kairo abre los ojos
    a = Pj('kairo_anim', 1.0); b = Pj('kairo_ojos_anim', 1.0, 3.5); fo = 11; lento = lambda f: f / 24 * .5; petalos(100, pet, n, lento, (.2, .1)); w = brillo('onda', ORO, 3); anillo(w, (0, .35, .9), fo, n, real, (DER, 0, 0), 2.2, .5, .012); ch = brillo('ch', (1, .36, .04), 9)
    for i in range(46):   # brasas doradas que suben
        o = prim('ico_sphere', ch, radius=R.uniform(.004, .011), subdivisions=1); x, y, z, v, q = R.uniform(-1, 1), R.uniform(-.5, 1), R.uniform(-.6, 1.4), R.uniform(.7, 1.9), R.uniform(0, 6)
        for f in range(n + 2): tt = max(0, f - fo) / 24; clave(o, f, (x + .06 * math.sin(q + tt * 5), y, z + v * tt), esc=1 if f >= fo else .0001)
    l = luz('POINT', (0, -.55, .62), (0, 0, 0), 0, (1, .55, .12), .15); l2 = luz('POINT', (0, .7, 1.1), (0, 0, 0), 0, (1, .5, .1), .3)
    for f in range(n + 1):
        v = f >= fo; a.pon(f, V(0, 0, .26), .06, 'idle', .2, visto=not v); b.pon(f, V(0, 0, .26), .06, 'idle', .2, visto=v); q = sal3((f - fo) / 5) if v else 0; luzclave(l, f, 2.2 * q); luzclave(l2, f, 45 * q); t = f / n
        cam(f, mezcla((.1, -1.4, 1.0), (.04, -1.12, 1.02), suave(t)), (0, 0, .99), 50, (0, -.2, 1.02), 6, .012 * math.exp(-(f - fo) / 5) if v else 0)
def p7(n, pet):   # Puño del templo
    k = Pj('kairo_ojos_anim', 1.0, 3.5); p = Pj('paira_anim', 1.12, 2.2); fz = 15; im = fz + 3; Q = V(.4, .1, 0)
    lento = lambda f: f / 24 if f <= im + 1 else (im + 1) / 24 + (f - im - 1) / 24 * .42
    petalos(140, pet, n, lento, (.2, .1)); me = brillo('runa', ORO, 3, runas()); r1 = circulo(me, Q + V(0, 0, .015)); pu = Pj('kairo_puno', 1.95)
    for m in pu.m.data.materials: b = next(x for x in m.node_tree.nodes if x.type == 'BSDF_PRINCIPLED'); tx = next(x for x in m.node_tree.nodes if x.type == 'TEX_IMAGE'); m.node_tree.links.new(tx.outputs[0], b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = .12
    ch = brillo('ch', (1, .36, .04), 9); chispas(120, Q + V(0, 0, .2), fz, n, ch, lento, 4.6, 1.7, .014); humo(30, Q, fz, n, lento, 1.9, (.7, .38, .22), .62, .32); w = brillo('onda', ORO, 3); anillo(w, Q + V(0, 0, .04), fz, n, lento, rmax=3.6, vida=.6); anillo(w, Q + V(0, 0, 1.5), im, n, lento, rmax=1.9, vida=.5)
    pi, nt, b = mat('trozo', rug=.85); ruido(nt, b, (.08, .065, .065), (.24, .2, .18), 6, .5)
    for i in range(38):   # losas que saltan
        o = prim('ico_sphere', pi, radius=R.uniform(.04, .13), subdivisions=1); o.data.vertices.foreach_set('co', (np.array([v.co[:] for v in o.data.vertices]) * N.uniform(.6, 1.2, (len(o.data.vertices), 3))).astype('f').ravel()); a = R.uniform(0, 6.28); vv = V(math.cos(a) * R.uniform(.6, 2.2), math.sin(a) * R.uniform(.5, 1.8), R.uniform(2, 5.2)); g = [R.uniform(-9, 9) for _ in range(3)]; o0 = Q + V(math.cos(a) * .4, math.sin(a) * .4, -.15)
        clave(o, fz - 1, o0, esc=.0001)
        for f in range(fz, n + 2): t = lento(f) - lento(fz); q = o0 + vv * t + V(0, 0, -4.9 * t * t); q.z = max(.03, q.z) if t > .15 else q.z; clave(o, f, q, [x * t for x in g], 1)
    l = luz('POINT', Q + V(-.75, -1.3, .7), (0, 0, 0), 0, (1, .5, .1), .2)
    for f in range(n + 1):
        t = lento(f); k.pon(f, V(-.72, -.25, .26) + flota(f), DER * .65, 'super', t, False); c = suave(f / 9); clave(r1, f, rot=(0, 0, t * 1.4), esc=max(.0001, 1.12 * c), alfa=c)
        u = sal3((f - fz) / 6); pu.pon(f, Q + V(0, .0, lerp(-2.5, 0, u)), 2.6)
        if f < im: p.pon(f, Q + V(0, 0, .0), IZQ, 'idle', .3, rot=(-.18 * cl(f / 8), 0))
        else: q = lento(f) - lento(im); p.pon(f, Q + V(-.1 * q, -.1, 1.45 + 1.7 * q - 1.0 * q * q), IZQ - .5 * q, 'attack', .05, False, rot=(-.5 - 1.7 * q, .3 * q))
        luzclave(l, f, 10 * c + (70 * math.exp(-(f - fz) / 9) if f >= fz else 0)); h = suave((f - fz) / (n - fz)); b = f - fz
        cam(f, mezcla((-.3, -3.9, .5), (-.45, -5.2, .3), h), mezcla((-.1, 0, .85), (-.03, 0, 1.45), sal3((f - fz) / 12)), lerp(36, 33, h), (.4, -.2, .9), 5, .075 * math.exp(-b / 6) if b >= 0 else 0, -.04)
def p8(n, pet):   # final: Kairo en calma, el rival en el suelo detrás; arriba va el logo
    k = Pj('kairo_anim', 1.0); p = Pj('paira_anim', 1.12, 0); petalos(150, pet, n); fi = 7; Q = V(.95, 1.5, 0); humo(20, Q, fi, n, real, 1.1, tam=.45)
    for f in range(n + 1):
        k.pon(f, V(-.12, 0, .26) + flota(f), .18, 'idle', f / 24); u = cl(f / fi); p.pon(f, Q + V(0, 0, lerp(3.2, .16, u * u) if f < fi else .16 + .18 * abs(math.sin(cl((f - fi) / 9) * math.pi))), .9, 'idle', .3, rot=(-1.5, 0)); t = suave(f / n)
        cam(f, mezcla((.35, -3.5, .55), (.1, -3.0, .72), t), mezcla((.05, 0, 1.35), (0, 0, 1.25), t), 32, KP + V(.8, -.2, .5), 4, .03 * math.exp(-(f - fi) / 5) if f >= fi else 0)
PLANOS = {'p1': (54, p1), 'p2': (48, p2), 'p3': (26, p3), 'p4': (30, p4), 'p5': (46, p5), 'p6': (34, p6), 'p7': (62, p7), 'p8': (72, p8)}

if __name__ == '__main__':
    n, fn = PLANOS[plano]; pet = escenario(); fn(n, pet)
    r = S.render; r.engine = 'CYCLES'; c = S.cycles; c.samples = int(sys.argv[4]) if len(sys.argv) > 4 else 20; c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'; c.max_bounces = 3; c.transparent_max_bounces = 16; c.caustics_reflective = c.caustics_refractive = False; c.sample_clamp_indirect = 4
    r.use_persistent_data = True; r.resolution_x = 720; r.resolution_y = 1280; r.resolution_percentage = int(sys.argv[5]) if len(sys.argv) > 5 else 100; r.use_motion_blur = True; r.motion_blur_shutter = .45
    S.view_settings.view_transform = 'AgX'; S.view_settings.look = 'AgX - Medium High Contrast'; S.view_settings.exposure = .55; r.image_settings.file_format = 'PNG'
    os.makedirs(sal, exist_ok=True)
    c.use_adaptive_sampling = True; c.adaptive_threshold = float(os.environ.get('UMBRAL', '.04')); c.denoising_quality = os.environ.get('CALIDAD', 'BALANCED'); import time
    for f in (range(n) if cuales == 'todo' else range(0, n, 2) if cuales == 'pares' else map(int, cuales.split(','))):
        q = f'{sal}/{plano}_{f:03d}.png'
        if cuales in ('todo', 'pares') and os.path.exists(q): continue
        t0 = time.time(); S.frame_set(f); r.filepath = q; bpy.ops.render.render(write_still=True); print('SEG', f, round(time.time() - t0, 1), flush=True)
