"""4) Blender: esqueleto, pesos y animaciones con cinemática inversa (los pies no patinan). Exporta GLB."""
import bpy, sys, json, numpy as np, math
from mathutils import Quaternion, Vector, Matrix
W, sp, OUT = sys.argv[sys.argv.index('--') + 1:]; bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; sc.render.fps = 30
D = np.load(f'{W}/{sp}_rig.npz'); SC = float(D['scale']); BL = np.array([1, -1, 1]); V = lambda q: Vector((np.asarray(q, float) * BL).tolist())
names = [str(n) for n in D['bn']]; H = {n: D['bh'][i] for i, n in enumerate(names)}; T = {n: D['bt'][i] for i, n in enumerate(names)}; PAR = {n: str(D['bp'][i]) or None for i, n in enumerate(names)}
# ---- esqueleto ----
arm = bpy.data.armatures.new('esq'); ao = bpy.data.objects.new(sp, arm); sc.collection.objects.link(ao); bpy.context.view_layer.objects.active = ao; bpy.ops.object.mode_set(mode='EDIT')
for n in names: e = arm.edit_bones.new(n); e.head, e.tail = V(H[n]) * SC, V(T[n]) * SC
for n in names:
    if PAR[n]: arm.edit_bones[n].parent = arm.edit_bones[PAR[n]]
bpy.ops.object.mode_set(mode='OBJECT'); REST = {n: arm.bones[n].matrix_local.to_quaternion() for n in names}
# ---- materiales ----
def image(n, cs): i = bpy.data.images.load(f'{W}/{sp}_{n}.png'); i.colorspace_settings.name = cs; return i
m = bpy.data.materials.new('piel'); m.use_nodes = True; nt = m.node_tree; p = nt.nodes['Principled BSDF']; p.inputs['Roughness'].default_value = .82; p.inputs['Metallic'].default_value = 0; a = nt.nodes.new('ShaderNodeTexImage'); a.image = image('color', 'sRGB'); nt.links.new(a.outputs[0], p.inputs[0]); b = nt.nodes.new('ShaderNodeTexImage'); b.image = image('normal', 'Non-Color'); nm = nt.nodes.new('ShaderNodeNormalMap'); nt.links.new(b.outputs[0], nm.inputs[1]); nt.links.new(nm.outputs[0], p.inputs['Normal'])
em = bpy.data.materials.new('ojo'); em.use_nodes = True; ep = em.node_tree.nodes['Principled BSDF']; ep.inputs['Roughness'].default_value = .12; vc = em.node_tree.nodes.new('ShaderNodeVertexColor'); vc.layer_name = 'c'; em.node_tree.links.new(vc.outputs[0], ep.inputs[0])
wn = [str(n) for n in D['wn']]
def body(q):
    L = np.load(f'{W}/{sp}_{q}.npz'); me = bpy.data.meshes.new(q); me.from_pydata((L['v'] * BL * SC).tolist(), [], L['f'].tolist()); uv = me.uv_layers.new(name='uv'); uv.data.foreach_set('uv', L['uv'].ravel()); me.polygons.foreach_set('use_smooth', [True] * len(L['f'])); me.normals_split_custom_set_from_vertices((D['n_' + q] * BL).tolist()); me.materials.append(m); o = bpy.data.objects.new(q, me); sc.collection.objects.link(o); M = D['w_' + q].copy(); top = np.argsort(-M, 1)[:, 4:]; np.put_along_axis(M, top, 0, 1); M[M < .02] = 0; M /= M.sum(1, keepdims=True)
    for i, n in enumerate(wn):
        g = o.vertex_groups.new(name=n); nz = np.nonzero(M[:, i])[0]
        for j in nz: g.add([int(j)], float(M[j, i]), 'REPLACE')
    o.parent = ao; o.modifiers.new('a', 'ARMATURE').object = ao; return o
objs = [body('baja'), body('lejos')]
def extras():
    vs, fs, cs, gs = [], [], [], []
    def ball(c, r, iris, fwd):
        k = len(vs); z = Vector(fwd).normalized(); x = z.orthogonal().normalized(); y = z.cross(x); nl, ns = 9, 14
        for i in range(nl):
            th = math.pi * i / (nl - 1) * .72
            for j in range(ns): ph = 2 * math.pi * j / ns; vs.append(c + (z * math.cos(th) + (x * math.cos(ph) + y * math.sin(ph)) * math.sin(th)) * r); u = math.degrees(th); cs.append((.006, .005, .005) if u < 24 else tuple(np.array(iris) ** 2.2 * (1.25 if u < 40 else .8)) if u < 52 else (.03, .02, .016)); gs.append('head')
        for i in range(nl - 1):
            for j in range(ns): q = (j + 1) % ns; fs.append((k + i * ns + j, k + (i + 1) * ns + j, k + (i + 1) * ns + q, k + i * ns + q))
    for e in D['eyes']:
        for s in (-1, 1): ball(V((s * e[0], e[1], e[2])) * SC, e[3] * SC, e[4:7], V((s * .9, .42, .12)))
    if len(D['tusk']):
        from mathutils.geometry import interpolate_bezier as ib; P_ = D['tusk']
        for s in (-1, 1):
            pts = [x * SC for x in ib(*[V(q * [s, 1, 1]) for q in P_], 11)]; k = len(vs)
            for i, c in enumerate(pts):
                d = (pts[min(10, i + 1)] - pts[max(0, i - 1)]).normalized(); x = d.orthogonal().normalized(); y = d.cross(x); r = .062 * SC * (1 - (i / 10) ** 2.2) + .004 * SC
                for j in range(9): a_ = 2 * math.pi * j / 9; vs.append(c + (x * math.cos(a_) + y * math.sin(a_)) * r); t_ = i / 10; cs.append(tuple(np.array((.50, .38, .23)) * (1 - t_) + np.array((.80, .72, .56)) * t_)); gs.append('head')
            for i in range(10):
                for j in range(9): q = (j + 1) % 9; fs.append((k + i * 9 + j, k + (i + 1) * 9 + j, k + (i + 1) * 9 + q, k + i * 9 + q))
    me = bpy.data.meshes.new('ojos'); me.from_pydata([tuple(v) for v in vs], [], fs); import bmesh; bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); me.polygons.foreach_set('use_smooth', [True] * len(me.polygons)); c = me.color_attributes.new('c', 'FLOAT_COLOR', 'POINT')
    for i, q in enumerate(cs): c.data[i].color = (*q, 1)
    me.materials.append(em); o = bpy.data.objects.new('ojos', me); sc.collection.objects.link(o); g = o.vertex_groups.new(name='head'); g.add(list(range(len(vs))), 1, 'REPLACE'); o.parent = ao; o.modifiers.new('a', 'ARMATURE').object = ao; return o
objs.append(extras())
# ---- postura: giros en el plano lateral (ángulo + = levantar) y cinemática inversa de las patas ----
P2 = lambda q: np.array([q[1], q[2]], float); rot = lambda v, a: np.array([v[0] * math.cos(a) - v[1] * math.sin(a), v[0] * math.sin(a) + v[1] * math.cos(a)]); ang = lambda v: math.atan2(v[1], v[0]); qx = lambda a: Quaternion((1, 0, 0), -a); qz = lambda a: Quaternion((0, 0, 1), a); qy = lambda a: Quaternion((0, 1, 0), a)
biped = 'f1.L' not in H; LEGS = [l + s for l in (('h',) if biped else ('f', 'h')) for s in ('.L', '.R')]; legH = float(H['h1.L'][2]); birds = biped; turtle = sp == 'tortuga'; J = lambda l, i: P2(H[f'{l[0]}{i}{l[1:]}'] if i < 5 else T[f'{l[0]}4{l[1:]}'])
def two(a, c, l1, l2, side):
    d = c - a; L = max(1e-6, np.hypot(*d)); L = min(L, (l1 + l2) * .9995); L = max(L, abs(l1 - l2) * 1.001); k = math.acos(np.clip((l1 * l1 + L * L - l2 * l2) / (2 * l1 * L), -1, 1)); return a + rot(d / np.hypot(*d) * l1, k * side)
class Pose:
    def __init__(s): s.q, s.loc = {}, np.zeros(3); s.legs = {}; s.rloc = {}
    def r(s, n, pitch=0, yaw=0, roll=0):
        if n in H: s.q[n] = s.q.get(n, Quaternion()) @ (qz(yaw) @ qx(pitch) @ qy(roll))
        return s
    def solve(s):
        WQ, WP = {}, {}
        def world(n):
            if n in WQ: return
            par = PAR[n]
            if par is None: WQ[n] = s.q.get(n, Quaternion()); WP[n] = V(H[n]) + V(s.loc); return
            world(par); WQ[n] = WQ[par] @ s.q.get(n, Quaternion()); WP[n] = WP[par] + WQ[par] @ (V(H[n]) - V(H[par])) + WQ[par] @ V(s.rloc.get(n, (0, 0, 0)))
        out = {}
        for l, g in s.legs.items():
            L, S = l[0], l[1:]; root = f'{L}1{S}'; world(PAR[root]); par = PAR[root]; pw = WP[par] + WQ[par] @ (V(H[root]) - V(H[par])); hip = np.array([-pw.y, pw.z]); j = [J(l, i) for i in range(1, 6)]; toe = g['toe'] if 'toe' in g else j[4] + np.array([g.get('f', 0), g.get('u', 0)]); phi = g.get('phi', 0); fet = toe - rot(j[4] - j[3], phi); ln = [np.hypot(*(j[i + 1] - j[i])) for i in range(4)]
            if L == 'f':
                el = hip + rot(j[1] - j[0], g.get('sw', 0)); side = np.sign(np.cross(j[3] - j[1], j[2] - j[1])) or 1; kn = two(el, fet, ln[1], ln[2], side); pts = [hip, el, kn, fet]
                if np.hypot(*(fet - kn)) > ln[2] * 1.002: fet = kn + (fet - kn) / np.hypot(*(fet - kn)) * ln[2]
            else:
                hk = fet - rot(j[3] - j[2], g.get('can', 0)); side = np.sign(np.cross(j[2] - j[0], j[1] - j[0])) or 1; st = two(hip, hk, ln[0], ln[1], side); hk2 = st + (hk - st) / max(1e-6, np.hypot(*(hk - st))) * ln[1]; pts = [hip, st, hk2, fet]
            th = [ang(pts[i + 1] - pts[i]) - ang(j[i + 1] - j[i]) for i in range(3)] + [phi]; prev = WQ[par]
            for i in range(4): w = qx(th[i]); s.q[f'{L}{i + 1}{S}'] = prev.inverted() @ w; prev = w
        WQ.clear(); WP.clear(); [world(n) for n in names]
        for n in names: q = s.q.get(n, Quaternion()); out[n] = (REST[n].inverted() @ q @ REST[n], REST[n].inverted() @ (V(s.loc if PAR[n] is None else s.rloc.get(n, (0, 0, 0))) * SC))
        return out, WP, WQ
meta = {}; ao.animation_data_create()
def clip(name, frames, step, fn):
    act = bpy.data.actions.new(name); act.use_fake_user = True; ao.animation_data.action = act; last = {}
    for n in names: ao.pose.bones[n].rotation_mode = 'QUATERNION'
    for fr in range(0, frames + 1, step):
        po = Pose(); fn(po, (fr % frames) / frames); o, _, _ = po.solve()
        for n in names:
            q, l = o[n]; pb = ao.pose.bones[n]
            if n in last and last[n].dot(q) < 0: q = -q
            last[n] = q.copy(); pb.rotation_quaternion = q; pb.keyframe_insert('rotation_quaternion', frame=fr)
            if PAR[n] is None or (turtle and n == 'neck1'): pb.location = l; pb.keyframe_insert('location', frame=fr)
    for fc in act.fcurves:
        for k in fc.keyframe_points: k.interpolation = 'LINEAR'
    tr = ao.animation_data.nla_tracks.new(); tr.name = name; tr.strips.new(name, 0, act).name = name; ao.animation_data.action = None
sin = lambda t, k=1, o=0: math.sin(2 * math.pi * (k * t + o)); ease = lambda s: s * s * (3 - 2 * s); tails = [n for n in names if n.startswith('tail')]; necks = [n for n in names if n.startswith('neck')]; trunk = [n for n in names if n.startswith('trunk')]
def soft(po, t, tail=.16, ears=.1, k=1):
    for i, n in enumerate(tails): po.r(n, yaw=sin(t, k, -.13 * i) * tail * (1 + .5 * i))
    for s, e in ((1, 'ear.L'), (-1, 'ear.R')): po.r(e, yaw=s * (ears * sin(t, k, .2) + ears * .6 * max(0, sin(t, 3 * k, .1)) ** 6))
    for i, n in enumerate(trunk): po.r(n, pitch=sin(t, k, -.12 * i) * .07)
def gait(S, duty, ph, lift, bob, pitch=0, nod=.05, k=1, flexspine=0, flap=0):
    S_, lf = S * legH, lift * legH
    def fn(po, t):
        po.loc = np.array([0 if not birds else sin(t, 1, .25) * .02 * legH, 0, (-.022 + bob * sin(t, 2 if duty > .45 else 1, .1)) * legH]); po.r('root', pitch=pitch * sin(t, 1, .05))
        if flexspine: po.r('hips', pitch=-flexspine * sin(t, 1, .3)); po.r('chest', pitch=flexspine * sin(t, 1, .3))
        else: po.r('hips', yaw=.035 * sin(t), roll=.02 * sin(t, 1, .2)); po.r('chest', yaw=-.03 * sin(t), roll=-.02 * sin(t, 1, .2))
        for i, n in enumerate(necks): po.r(n, pitch=(nod * sin(t, 2 if duty > .45 else 1, .3) - pitch * .5 * sin(t, 1, .05)) * (1 if not birds else .3 * (-1) ** i))
        po.r('head', pitch=-nod * 1.2 * sin(t, 2 if duty > .45 else 1, .3)); soft(po, t, .1, .06)
        if birds and sp == 'pinguino': po.r('root', roll=.14 * sin(t, 1, .0)); [po.r('wing' + s, roll=-m_ * (.28 + .1 * sin(t, 2))) for s, m_ in (('.L', 1), ('.R', -1))]
        if flap: [po.r('wing' + s, roll=-m_ * (flap + flap * .8 * sin(t, 3))) for s, m_ in (('.L', 1), ('.R', -1))]
        for l in LEGS:
            q = (t + ph[l]) % 1
            if q < duty: a = q / duty; x = S_ * (.5 - a); e = max(0, (a - .78) / .22); g = dict(f=x, u=0, phi=-e * .5 * (0 if turtle or sp in ('elefante', 'mamutclara', 'pinguino') else 1), can=-.10 * (.5 - a) * 2 - e * .15)
            else: a = (q - duty) / (1 - duty); x = S_ * (-.5 + ease(a)); g = dict(f=x, u=lf * math.sin(math.pi * min(1, a * 1.02)) ** 1.0, phi=-(1.15 if not turtle and sp not in ('elefante', 'mamutclara', 'pinguino') else .3) * math.sin(math.pi * a) ** .8 - .5 * (1 - a) ** 3 * (0 if turtle or sp in ('elefante', 'mamutclara', 'pinguino') else 1), can=-.55 * math.sin(math.pi * a * .9) + .1 * (1 - 2 * a))
            g['sw'] = x / legH * .55; po.legs[l] = g
    return fn, S_ / duty * SC
lat = {'h.L': 0, 'f.L': .75, 'h.R': .5, 'f.R': .25}
if sp == 'jirafa': lat = {'h.L': 0, 'f.L': .88, 'h.R': .5, 'f.R': .38}
gal = {'h.L': 0, 'h.R': .9, 'f.L': .55, 'f.R': .43}; tro = {'h.L': 0, 'f.R': 0, 'h.R': .5, 'f.L': .5}
CF = dict(cebra=((.62, .64), (1.15, .30, gal, .24, .07, .07)), jirafa=((.50, .66), (.80, .36, gal, .2, .05, .06)), elefante=((.42, .70), (.62, .52, lat, .12, .02, 0)), oso=((.70, .66), (1.1, .36, gal, .24, .07, .11)), zorro=((.80, .60), (1.55, .28, gal, .3, .1, .1)), capibara=((.75, .66), (1.3, .36, gal, .26, .07, .09)), tortuga=((.62, .74), (.7, .66, lat, .16, .015, 0)), flamenco=((.42, .62), (.6, .45, tro, .2, .03, 0)), pinguino=((.85, .60), (1.1, .52, tro, .2, .03, 0)), plumabara=((.75, .66), (1.3, .36, gal, .26, .07, .09)), musgon=((.72, .66), (1.15, .35, gal, .25, .07, .11)), cuellosol=((.58, .64), (1.05, .31, gal, .24, .06, .07)), hipomora=((.5, .7), (.7, .5, tro, .14, .02, 0)), rinobab=((.5, .68), (.8, .46, tro, .15, .03, 0)), ciervobrasa=((.6, .64), (1.1, .3, gal, .24, .07, .07)), mamutclara=((.42, .70), (.62, .52, lat, .12, .02, 0)))[sp]
fn, st = gait(CF[0][0], CF[0][1], lat if not birds else tro, .13 if sp not in ('elefante', 'mamutclara') else .09, .008, 0, .035); clip('walk', 30, 2, fn); meta['walk'] = st
c = CF[1]; fn, st = gait(c[0], c[1], c[2], c[3], c[4], c[5], .06, flexspine=.13 if sp in ('zorro', 'oso', 'capibara', 'musgon', 'plumabara') else 0, flap=.9 if sp == 'flamenco' else .7 if sp == 'pinguino' else 0); clip('run', 20, 1, fn); meta['run'] = st
stand = lambda po, **k: po.legs.update({l: dict(k.get(l, {})) for l in LEGS})
def idle(po, t):
    po.loc = np.array([0, 0, legH * (-.006 + .004 * sin(t, 2))]); stand(po); look = .30 * (ease(min(1, max(0, t * 5 - .6))) - ease(min(1, max(0, t * 5 - 2)))) - .24 * (ease(min(1, max(0, t * 5 - 2.6))) - ease(min(1, max(0, t * 5 - 4))))
    for n in necks: po.r(n, yaw=look * (1.6 / len(necks)), pitch=.012 * sin(t, 2))
    po.r('head', yaw=look * .7, pitch=.05 * sin(t, 1, .3)); soft(po, t, .28, .16, 2); po.r('chest', pitch=.006 * sin(t, 2)); [po.r('wing' + s, roll=-m_ * (.06 + .03 * sin(t, 2))) for s, m_ in (('.L', 1), ('.R', -1))]
clip('idle', 150, 5, idle)
def reach(target, spread):                                                 # cuánto doblar el cuello para llegar con la boca a esa altura
    best = (9, 0)
    for a in np.linspace(0, -2.6, 141):                                    # la primera inclinación que llega: cuello hacia delante, no enrollado
        po = Pose(); [po.r(n, pitch=a * k) for n, k in zip(necks, spread)]; po.r('head', pitch=-a * (sum(spread) - .62)); stand(po); _, WP, WQ = po.solve(); z = (WP['head'] + WQ['head'] @ (V(T['head']) - V(H['head']))).z; best = min(best, (max(0, z - target), -a))
    return -best[1]
spread = {'flamenco': (1.0, .5, .1, -.25, -.1)}.get(sp, (1, .45, .2, .1, 0)[:len(necks)]); foodU = {'jirafa': 3.25, 'cuellosol': 1.7, 'flamenco': .07, 'elefante': 2.0, 'mamutclara': 2.0, 'ciervobrasa': 1.1, 'pinguino': .42}.get(sp, .20 / SC * .9); A = reach(foodU, spread)
def eat(po, t):
    if sp == 'pinguino':                                                   # se inclina entero: tiene el cuello corto
        g = .5 - .5 * math.cos(4 * math.pi * t); stand(po); po.r('hips', pitch=-.22 - .1 * g); po.r('chest', pitch=-.25 - .1 * g); po.r('neck1', pitch=-.25 - .15 * g); po.r('head', pitch=-.25 - .2 * g); return
    d = 1 + .05 * sin(t, 2); stand(po); po.loc = np.array([0, 0, -.01 * legH]); [po.r(n, pitch=A * k * d) for n, k in zip(necks, spread)]; po.r('head', pitch=-A * (sum(spread) - .62) * d + .07 * sin(t, 6), yaw=.05 * sin(t, 3)); soft(po, t, .25, .15, 2)
    if trunk:
        g = .5 - .5 * math.cos(2 * math.pi * t); lo, hi = (.05, .0, -.05, .1, .35), (-.35, -.55, -.95, -1.15, -1.0)
        for n, x, y in zip(trunk, lo, hi): po.r(n, pitch=x * (1 - g) + y * g)
clip('eat', 90, 3, eat)
belly = float(D['belly'])
def sleep(po, t):
    br = .006 * legH * sin(t)
    if sp == 'pinguino': stand(po); po.loc = np.array([0, 0, br]); po.r('neck1', pitch=-.35 + .02 * sin(t)); po.r('head', pitch=-.55); return
    if sp == 'flamenco':
        po.loc = np.array([-.0, 0, br * .5]); po.legs = {'h.L': {}, 'h.R': dict(f=-.02, u=.42, phi=-1.2, can=-1.35)}; [po.r(n, pitch=x, yaw=y) for n, x, y in zip(necks, (.5, .55, .6, 1.0, .9), (.15, .2, .2, 0, 0))]; po.r('head', pitch=.5); return
    if turtle: po.loc = np.array([0, 0, -belly * .8 + br * .4]); po.rloc['neck1'] = (0, -.20, .0); po.r('neck1', pitch=-.05); po.r('neck2', pitch=-.35); stand(po); [po.legs[l].update(f=-.05 if l[0] == 'f' else .05) for l in LEGS]; return
    drop = belly * .93; po.loc = np.array([0, 0, -drop + br]); R = float(H['f3.L'][2] - H['f4.L'][2])
    for l in LEGS:
        j = [J(l, i) for i in range(1, 6)]; gr = .07 * legH
        if l[0] == 'f': el = j[1] - [0, drop]; L2, L3 = np.hypot(*(j[2] - j[1])), np.hypot(*(j[3] - j[2])); kx = el[0] + math.sqrt(max(0, L2 ** 2 - max(0, el[1] - gr) ** 2)); fet = np.array([kx - L3 * .985, gr * .8]); ph = -math.pi * .5 - (ang(j[4] - j[3]) + math.pi / 2); ph = math.pi - ang(j[4] - j[3]) - 2 * math.pi; po.legs[l] = dict(toe=fet + rot(j[4] - j[3], ph), phi=ph, sw=0)
        else: L3 = np.hypot(*(j[3] - j[2])); hk = np.array([j[0][0] - .10 * legH, gr]); fet = hk + [L3, -.01]; ph = .08 - ang(j[4] - j[3]); po.legs[l] = dict(toe=fet + rot(j[4] - j[3], ph), phi=ph, can=-ang(j[3] - j[2]))
    low = {'jirafa': (0, -.12), 'elefante': (-.1, -.05), 'mamutclara': (-.1, -.05)}.get(sp, (-.35, -.25)); [po.r(n, pitch=x + .015 * sin(t), yaw=.18) for n, x in zip(necks, low)]; po.r('head', pitch=.1 + .02 * sin(t)); soft(po, t, .05, .05)
clip('sleep', 120, 10, sleep)
def play(po, t):
    b1 = max(0, math.sin(2 * math.pi * t * 2)) ** 1.0; stand(po); soft(po, t, .5, .3, 4)
    if sp in ('elefante', 'mamutclara'): [po.r(n, pitch=x * ease(min(1, 4 * min(t, 1 - t)))) for n, x in zip(trunk, (1.0, .9, .5, .3, .2))]; po.r('head', pitch=.25 * ease(min(1, 4 * min(t, 1 - t))), yaw=.12 * sin(t, 2)); [po.r(e, yaw=s * -.5 * (.5 + .5 * sin(t, 3))) for s, e in ((1, 'ear.L'), (-1, 'ear.R'))]; return
    if turtle: [po.r(n, pitch=.28 * (.5 - .5 * math.cos(4 * math.pi * t))) for n in necks]; return
    if birds:
        po.loc = np.array([0, 0, .0]); [po.r('wing' + s, roll=-m_ * (1.3 + .55 * sin(t, 5))) for s, m_ in (('.L', 1), ('.R', -1))]; [po.r(n, pitch=.1 * sin(t, 2) * (-1) ** i) for i, n in enumerate(necks)]; po.r('head', yaw=.35 * sin(t, 2)); [po.legs[l].update(u=.10 * legH * max(0, sin(t, 2, o))) for l, o in (('h.L', 0), ('h.R', .5))]; return
    th = (.42 if sp != 'jirafa' else .10) * b1; piv = P2(H['h1.L']); d = piv - rot(piv, th); po.r('root', pitch=th); po.loc = np.array([0, d[0], d[1]])
    for l in LEGS:
        if l[0] == 'f': j = J(l, 5); q = rot(j, th) + d; po.legs[l] = dict(toe=q + np.array([.10, .16 if l[2] == 'L' else .09]) * legH * b1, phi=-.9 * b1, sw=.35 * b1)
    [po.r(n, pitch=.18 * b1 - .2 * (1 - b1), yaw=.2 * sin(t, 1)) for n in necks]; po.r('head', yaw=.2 * sin(t, 2), pitch=.1 - .2 * b1)
clip('play', 60, 2, play)
ao.select_set(True); [o.select_set(True) for o in objs]; sc.frame_end = 150
bpy.ops.export_scene.gltf(filepath=f'{OUT}/{sp}.glb', export_format='GLB', use_selection=True, export_animations=True, export_animation_mode='NLA_TRACKS', export_force_sampling=False, export_image_format='WEBP', export_image_quality=80, export_skins=True, export_influence_nb=4, export_yup=True, export_optimize_animation_size=False, export_vertex_color='MATERIAL')
json.dump(meta, open(f'{W}/{sp}_meta.json', 'w')); bpy.ops.wm.save_as_mainfile(filepath=f'{W}/{sp}.blend'); print('OK', sp)
