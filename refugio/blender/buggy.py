"""Buggy anfibio de Bruna. Modelado a mano por piezas con biseles, color + sombra + rugosidad horneados con Cycles.
blender -b -P buggy.py -- carpeta_trabajo salida.glb"""
import bpy, bmesh, sys, math, numpy as np
from mathutils import Vector, Matrix
W, OUT = sys.argv[sys.argv.index('--') + 1:][:2]; bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.samples = 24; sc.cycles.device = 'CPU'
hx = lambda h: tuple(((int(h[i:i + 2], 16) / 255 + .055) / 1.055) ** 2.4 for i in (1, 3, 5)) + (1,)
MATS = {}
# nombre: color, rugosidad, desgaste en los cantos, suciedad
DEF = dict(chapa=('#1b8f92', .38, .75, .5), crema=('#f3e4c2', .42, .5, .55), naranja=('#ea6a34', .55, .35, .5), goma=('#26272a', .92, .1, .8), metal=('#8d949b', .34, .6, .35), oscuro=('#33383f', .5, .5, .4), cuero=('#8a5433', .68, .45, .3), faro=('#fff3c4', .12, 0, 0), luz=('#d8402f', .2, 0, 0), panel=('#1c2f5c', .14, .1, .1), lona=('#c5ac74', .88, .2, .5), madera=('#9a6b3e', .75, .5, .4), cuerda=('#d6bd88', .9, .2, .3), llanta=('#f0b23a', .45, .7, .6))
def mat(n):
    if n in MATS: return MATS[n]
    c, ro, wear, dirt = DEF[n]; m = bpy.data.materials.new(n); m.use_nodes = True; N, L = m.node_tree.nodes, m.node_tree.links; N.clear(); new = lambda t, **k: (lambda x: ([setattr(x, a, b) for a, b in k.items()], x)[1])(N.new(t))
    out = new('ShaderNodeOutputMaterial'); em = new('ShaderNodeEmission'); em.name = 'em'; L.new(em.outputs[0], out.inputs[0]); tc = new('ShaderNodeTexCoord'); geo = new('ShaderNodeNewGeometry'); n1 = new('ShaderNodeTexNoise'); n1.inputs['Scale'].default_value = 9; n1.inputs['Detail'].default_value = 8; L.new(tc.outputs['Object'], n1.inputs[0]); n2 = new('ShaderNodeTexNoise'); n2.inputs['Scale'].default_value = 46; n2.inputs['Detail'].default_value = 5; L.new(tc.outputs['Object'], n2.inputs[0])
    def math_(op, a, b, clamp=True):
        x = new('ShaderNodeMath', operation=op, use_clamp=clamp)
        for i, v in enumerate((a, b)): (L.new(v, x.inputs[i]) if hasattr(v, 'links') else setattr(x.inputs[i], 'default_value', v))
        return x.outputs[0]
    def mix(f, a, b):
        x = new('ShaderNodeMix', data_type='RGBA'); L.new(f, x.inputs[0])
        for i, v in ((6, a), (7, b)): (L.new(v, x.inputs[i]) if hasattr(v, 'links') else setattr(x.inputs[i], 'default_value', v))
        return x.outputs[2]
    bev = new('ShaderNodeBevel', samples=6); bev.inputs[0].default_value = .018; dot = new('ShaderNodeVectorMath', operation='DOT_PRODUCT'); L.new(bev.outputs[0], dot.inputs[0]); L.new(geo.outputs['Normal'], dot.inputs[1]); edge = math_('MULTIPLY', math_('SUBTRACT', 1, dot.outputs['Value']), 9); worn = math_('MULTIPLY', math_('MULTIPLY', edge, math_('MULTIPLY', math_('SUBTRACT', n2.outputs[0], .38), 5)), wear)
    sep = new('ShaderNodeSeparateXYZ'); L.new(tc.outputs['Object'], sep.inputs[0]); low = math_('MULTIPLY', math_('SUBTRACT', .62, sep.outputs[2]), 1.7); mud = math_('MULTIPLY', math_('MULTIPLY', low, math_('MULTIPLY', math_('SUBTRACT', n1.outputs[0], .4), 4)), dirt)
    base = hx(c); tone = mix(n1.outputs[0], tuple(x * .8 for x in base[:3]) + (1,), tuple(min(1, x * 1.16) for x in base[:3]) + (1,)); col = mix(mud, mix(worn, tone, hx('#cfd2cf') if n in ('chapa', 'metal', 'oscuro', 'llanta', 'crema') else tuple(min(1, x * 1.9) for x in base[:3]) + (1,)), hx('#8d7350'))
    rough = math_('ADD', math_('MULTIPLY', mud, .5), math_('ADD', ro - .06, math_('MULTIPLY', n2.outputs[0], .12))); comb = new('ShaderNodeCombineColor'); comb.inputs[0].default_value = 1; L.new(rough, comb.inputs[1]); m['col'] = col.node.name; m['rou'] = comb.name; L.new(col, em.inputs[0]); m.diffuse_color = base; MATS[n] = m; return m
PARTS = []
def obj(bm, m, bevel=0, seg=2, sub=0, smooth=True):
    me = bpy.data.meshes.new('p'); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free(); o = bpy.data.objects.new('p', me); sc.collection.objects.link(o); me.materials.append(mat(m))
    if sub: s = o.modifiers.new('s', 'SUBSURF'); s.levels = s.render_levels = sub
    if bevel: b = o.modifiers.new('b', 'BEVEL'); b.width = bevel; b.segments = seg; b.limit_method = 'ANGLE'; b.angle_limit = .6; b.harden_normals = False
    for p in me.polygons: p.use_smooth = smooth
    PARTS.append(o); return o
def box(m, x, y, z, a, b, c, r=(0, 0, 0), bevel=.012, taper=None, seg=2):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1)
    for v in bm.verts:
        if taper and v.co.z > 0: v.co.x *= taper[0]; v.co.y *= taper[1]
    bm.transform(Matrix.Translation((x, y, z)) @ Matrix.Rotation(r[2], 4, 'Z') @ Matrix.Rotation(r[1], 4, 'Y') @ Matrix.Rotation(r[0], 4, 'X') @ Matrix.Diagonal((a, b, c, 1))); return obj(bm, m, bevel, seg)
def tube(m, pts, r, n=8, closed=False, res=3):
    cu = bpy.data.curves.new('c', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = r; cu.bevel_resolution = max(1, n // 4 - 0); cu.resolution_u = res; cu.use_fill_caps = True; s = cu.splines.new('BEZIER'); s.bezier_points.add(len(pts) - 1); s.use_cyclic_u = closed
    for p, c in zip(s.bezier_points, pts): p.co = c; p.handle_left_type = p.handle_right_type = 'AUTO' if closed else 'VECTOR'
    if not closed:                                                                    # codos redondeados: dos puntos por esquina
        P = [Vector(p) for p in pts]; Q = [P[0]]
        for i in range(1, len(P) - 1):
            a, b = (P[i - 1] - P[i]), (P[i + 1] - P[i]); k = min(.09, a.length * .4, b.length * .4); Q += [P[i] + a.normalized() * k, P[i] + (a.normalized() + b.normalized()) * k * .28, P[i] + b.normalized() * k]
        Q.append(P[-1]); cu.splines.clear(); s = cu.splines.new('POLY'); s.points.add(len(Q) - 1)
        for p, c in zip(s.points, Q): p.co = (*c, 1)
    o = bpy.data.objects.new('t', cu); sc.collection.objects.link(o); dg = bpy.context.evaluated_depsgraph_get(); me = bpy.data.meshes.new_from_object(o.evaluated_get(dg)); bpy.data.objects.remove(o); bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5); return obj(bm, m)
def lathe(m, prof, c, axis='X', n=28, bevel=0):                                       # prof: [(radio, avance)]
    bm = bmesh.new(); rings = [[bm.verts.new((h, r * math.cos(a), r * math.sin(a))) for a in [i / n * math.tau for i in range(n)]] if r > 1e-5 else [bm.verts.new((h, 0, 0))] for r, h in prof]
    for A, B in zip(rings, rings[1:]):
        for i in range(n):
            k = (i + 1) % n; f = [A[i % len(A)], A[k % len(A)], B[k % len(B)], B[i % len(B)]]; u = []; [u.append(v) for v in f if v not in u]; len(u) > 2 and bm.faces.new(u)
    R = {'X': Matrix(), 'Y': Matrix.Rotation(-math.pi / 2, 4, 'Z'), 'Z': Matrix.Rotation(-math.pi / 2, 4, 'Y')}[axis]; bm.transform(Matrix.Translation(c) @ R); return obj(bm, m, bevel)
def loft(m, secs, sub=1, shell=0, bevel=0):                                            # secs: [(y, [(x, z)...])] medio perfil, simétrico
    bm = bmesh.new(); R = []
    for y, p in secs: full = [(-x, z) for x, z in p if x > 1e-6][::-1]; full = [(x, z) for x, z in p] + full if p[0][0] > 1e-6 else p + full; R.append([bm.verts.new((x, y, z)) for x, z in full])
    n = len(R[0])
    for A, B in zip(R, R[1:]):
        for i in range(n): bm.faces.new((A[i], A[(i + 1) % n], B[(i + 1) % n], B[i]))
    bm.faces.new(R[0]); bm.faces.new(R[-1][::-1]); return obj(bm, m, bevel, 2, sub)
def finish(name, size, cage):
    global PARTS
    bpy.ops.object.select_all(action='DESELECT')
    for o in PARTS:
        o.select_set(True); bpy.context.view_layer.objects.active = o
    bpy.ops.object.convert(target='MESH'); bpy.ops.object.join(); o = bpy.context.object; o.name = o.data.name = name; PARTS = []
    bpy.ops.object.shade_smooth_by_angle(angle=.7); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.quads_convert_to_tris(); bpy.ops.uv.smart_project(angle_limit=1.1, island_margin=.004); bpy.ops.object.mode_set(mode='OBJECT'); print('OK', name, len(o.data.polygons), 'triángulos'); return o
# ---------- rueda (centro en el origen, eje X) ----------
R = .36; w = .15; lathe('goma', [(.2, -w * .8), (.27, -w), (.335, -w * .94), (R - .012, -w * .7), (R, -w * .3), (R, w * .3), (R - .012, w * .7), (.335, w * .94), (.27, w), (.2, w * .8)], (0, 0, 0), n=32)
for i in range(18):
    a = i / 18 * math.tau
    for s in (-1, 1):
        b = a + (.0 if s > 0 else math.pi / 18); bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1); bm.transform(Matrix.Rotation(b, 4, 'X') @ Matrix.Translation((s * .072, 0, R + .002)) @ Matrix.Rotation(s * .5, 4, 'Z') @ Matrix.Diagonal((.12, .046, .042, 1))); obj(bm, 'goma', .006, 1)
        bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1); bm.transform(Matrix.Rotation(b, 4, 'X') @ Matrix.Translation((s * (w - .012), 0, R - .035)) @ Matrix.Diagonal((.03, .05, .06, 1))); obj(bm, 'goma', .006, 1)
for s in (1, -1): lathe('llanta', [(.205, s * w * .84), (.19, s * w * .86), (.18, s * w * .6), (.1, s * w * .42), (.075, s * w * .5), (.06, s * w * .72), (.0, s * w * .74)], (0, 0, 0), n=24)
for i in range(6):
    a = i / 6 * math.tau
    for s in (1, -1): lathe('metal', [(.0, s * .088), (.013, s * .088), (.013, s * .06)], (0, .115 * math.cos(a), .115 * math.sin(a)), n=6); lathe('oscuro', [(0, s * .074), (.026, s * .074), (.026, s * .05)], (0, .15 * math.cos(a + .52), .15 * math.sin(a + .52)), n=8)
rueda = finish('rueda', 512, 0)
# ---------- cuerpo: delante = -Y ----------
S = lambda y, w1, w2, z0, z1, zk: (y, [(0, z0), (w1 * .8, z0), (w1, z0 + .05), (w2, zk), (w2 * .97, z1 - .03), (w2 * .86, z1), (0, z1)])
loft('chapa', [S(-1.3, .2, .26, .5, .62, .56), S(-1.22, .32, .4, .4, .7, .55), S(-.95, .4, .5, .33, .78, .56), S(-.6, .44, .55, .3, .84, .58), S(-.42, .44, .56, .3, .86, .58)], 2)   # morro
loft('chapa', [S(-.44, .44, .56, .3, .56, .5), S(.1, .46, .58, .3, .52, .46), S(.62, .46, .58, .3, .54, .48), S(1.1, .42, .55, .36, .62, .54), S(1.24, .36, .5, .44, .6, .54)], 1)     # casco
for s in (1, -1):
    box('chapa', s * .56, .1, .6, .07, 1.16, .2, bevel=.025, seg=3); box('crema', s * .6, .1, .6, .012, 1.0, .07, bevel=.004)                                                  # costado con franja
    f = bmesh.new(); pr = []                                                                                                                                                  # flotadores
    lathe('naranja', [(0, -.62), (.06, -.61), (.1, -.55), (.115, -.45), (.115, .45), (.1, .55), (.06, .61), (0, .62)], (s * .7, .1, .4), 'Y', 18)
    for y in (-.3, .1, .5): lathe('oscuro', [(.116, -.025), (.122, -.02), (.122, .02), (.116, .025)], (s * .7, y, .4), 'Y', 18); box('metal', s * .63, y, .5, .08, .05, .03, bevel=.006)
    for y0 in (-.86, .86):                                                                                                                                                    # guardabarros
        bm = bmesh.new(); ro = []
        for i in range(11): a = math.radians(8 + i * 16.4); ro.append([bm.verts.new((s * x, y0 - math.cos(a) * (.46 + q), .37 + math.sin(a) * (.46 + q))) for x, q in ((.47, .0), (.5, .028), (.86, .028), (.9, .0), (.9, -.05), (.88, -.05), (.86, .0), (.5, .0))])
        for A, B in zip(ro, ro[1:]): [bm.faces.new((A[i], A[(i + 1) % 8], B[(i + 1) % 8], B[i])) for i in range(8)]
        bm.faces.new(ro[0]); bm.faces.new(ro[-1]); obj(bm, 'crema', .006, 1); box('oscuro', s * .6, y0, .37, .32, .07, .06, bevel=.01); tube('metal', [(s * .47, y0 + .1, .37), (s * .72, y0 + .03, .37)], .022); tube('metal', [(s * .5, y0 - .1, .74), (s * .68, y0 - .03, .4)], .03); tube('naranja', [(s * .53, y0 - .085, .7), (s * .65, y0 - .04, .47)], .045)
    # faros redondos en aro, pilotos
    lathe('metal', [(.125, -.1), (.13, .02), (.118, .04), (.104, .03)], (s * .3, -1.17, .77), 'Y', 22); lathe('chapa', [(.0, -.2), (.07, -.18), (.118, -.08), (.12, .01)], (s * .3, -1.17, .77), 'Y', 18); lathe('faro', [(.106, .03), (.07, .048), (0, .056)], (s * .3, -1.17, .77), 'Y', 18)
    box('luz', s * .4, 1.245, .57, .1, .03, .06, bevel=.008); box('oscuro', s * .4, 1.235, .57, .125, .03, .085, bevel=.008)
    tube('oscuro', [(s * .5, -.5, .8), (s * .47, -.28, 1.5), (s * .47, .62, 1.52), (s * .5, 1.02, .6)], .028); tube('oscuro', [(s * .47, .62, 1.52), (s * .53, .52, .56)], .026); tube('oscuro', [(s * .5, -.47, .9), (s * .55, .5, .78)], .02)            # jaula
    box('metal', s * .2, -1.33, .56, .05, .1, .05, bevel=.008); lathe('oscuro', [(0, .0), (.06, .0), (.068, .03), (.05, .07), (0, .07)], (s * .62, -.42, 1.03), 'Y', 14); tube('oscuro', [(s * .5, -.45, .98), (s * .62, -.4, 1.03)], .01)
    # asiento delantero
    box('cuero', s * .25, .05, .62, .36, .36, .13, bevel=.045, seg=3); box('cuero', s * .25, .26, .86, .35, .11, .46, (-.2, 0, 0), .045, seg=3); box('cuero', s * .25, .315, 1.12, .2, .08, .12, (-.2, 0, 0), .03, seg=3); box('oscuro', s * .25, .05, .54, .32, .32, .06)
    for q in (-1, 1): box('crema', s * .25 + q * .1, .2, .86, .035, .012, .4, (-.2, 0, 0), .002)
for a, b in (((-.47, -.28, 1.5), (.47, -.28, 1.5)), ((-.47, .62, 1.52), (.47, .62, 1.52)), ((-.49, -.42, 1.05), (.49, -.42, 1.05))): tube('oscuro', [a, b], .026)
tube('metal', [(-.34, -1.24, .44), (-.36, -1.4, .5), (-.3, -1.42, .72), (.3, -1.42, .72), (.36, -1.4, .5), (.34, -1.24, .44)], .026); tube('metal', [(-.36, -1.41, .55), (.36, -1.41, .55)], .022)
lathe('oscuro', [(0, -.13), (.05, -.13), (.05, -.1), (.032, -.095), (.032, .095), (.05, .1), (.05, .13), (0, .13)], (0, -1.3, .6), 'X', 14); lathe('cuerda', [(.032, -.09), (.045, -.085), (.045, .085), (.032, .09)], (0, -1.3, .6), 'X', 14)       # cabrestante
for i in range(6): box('oscuro', (i - 2.5) * .066, -1.262, .68, .03, .05, .1, (.35, 0, 0), .006)
box('crema', 0, -.86, .806, .16, .62, .03, (.16, 0, 0), .012); box('oscuro', 0, -.46, .87, 1.0, .12, .12, (-.3, 0, 0), .03, seg=3)                                                                        # franja y salpicadero
for x in (-.34, -.25, -.16): lathe('metal', [(.036, .01), (.036, -.008), (.03, -.01)], (x, -.395, .895), 'Y', 12); lathe('crema', [(.03, -.006), (0, -.007)], (x, -.395, .895), 'Y', 12)
tube('oscuro', [(.25, -.42, .84), (.25, -.24, .95)], .018); n = 14; tube('goma', [(.25 + .125 * math.cos(i / n * math.tau), -.23 + .06 * math.sin(i / n * math.tau), .96 + .11 * math.sin(i / n * math.tau)) for i in range(n)], .017, closed=True, res=2); box('metal', .25, -.235, .955, .22, .012, .03, (-.5, 0, 0), .004); box('metal', .25, -.235, .955, .03, .012, .2, (-.5, 0, 0), .004)
# techo con panel solar, caja trasera con carga, rueda de repuesto, antena, hélice
box('crema', 0, .17, 1.56, 1.06, .98, .035, bevel=.015, seg=3); box('oscuro', 0, .17, 1.585, .92, .84, .02, bevel=.005)
for i in range(4):
    for k in range(4): box('panel', (i - 1.5) * .222, .17 + (k - 1.5) * .202, 1.597, .21, .19, .012, bevel=.003, seg=1)
box('cuero', 0, .66, .64, .78, .26, .12, bevel=.045, seg=3); box('cuero', 0, .8, .82, .78, .09, .34, (-.15, 0, 0), .04, seg=3)
box('madera', -.22, 1.03, .76, .4, .28, .26, bevel=.012)
for z in (.68, .76, .84): box('madera', -.22, 1.03, z, .42, .3, .055, bevel=.008)
for x in (-.39, -.05): box('oscuro', x, 1.03, .76, .035, .315, .275, bevel=.006)
box('luz', .2, 1.06, .76, .2, .13, .27, bevel=.03, seg=3); box('luz', .2, 1.06, .91, .09, .05, .04, bevel=.012); lathe('cuerda', [(.075, -.05), (.12, -.045), (.13, 0), (.12, .045), (.075, .05), (.066, 0)], (.02, .98, .95), 'Z', 18)
lathe('lona', [(0, -.34), (.07, -.33), (.085, -.3), (.085, .3), (.07, .33), (0, .34)], (0, 1.0, 1.0), 'X', 14)
for x in (-.18, .18): lathe('cuero', [(.086, -.02), (.091, -.015), (.091, .015), (.086, .02)], (x, 1.0, 1.0), 'X', 14)
tube('metal', [(-.46, .84, .98), (-.46, 1.24, .98), (.46, 1.24, .98), (.46, .84, .98)], .018); [tube('metal', [(x, 1.24, .6), (x, 1.24, .98)], .016) for x in (-.46, .46)]
tube('oscuro', [(-.45, 1.2, .9), (-.47, 1.25, 2.15)], .008); box('naranja', -.47, 1.36, 2.06, .01, .24, .15, bevel=.003)
lathe('oscuro', [(0, -.08), (.05, -.07), (.05, .07), (0, .08)], (0, 1.32, .42), 'Y', 12); tube('metal', [(0, 1.15, .44), (0, 1.34, .42)], .02)
for i in range(3): a = i * 2.09; box('metal', .09 * math.cos(a), 1.37, .42 + .09 * math.sin(a), .14, .015, .07, (.0, -a, 0), .006)
cuerpo = finish('cuerpo', 1024, 1)
# ---------- horneado ----------
rueda.location.x = 50
def bake(o, S):
    res = {}; im = bpy.data.images.new(o.name + '_b', S, S, float_buffer=True); im.colorspace_settings.name = 'Non-Color'; bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o; sc.render.bake.margin = 6
    for m in o.data.materials: n = m.node_tree.nodes.new('ShaderNodeTexImage'); n.image = im; m.node_tree.nodes.active = n
    for k in ('col', 'rou', 'ao'):
        for m in o.data.materials:
            if k != 'ao': nd = m.node_tree.nodes[m[k]]; m.node_tree.links.new(nd.outputs[2] if k == 'col' else nd.outputs[0], m.node_tree.nodes['em'].inputs[0])
        sc.cycles.samples = 48 if k == 'ao' else 8; bpy.ops.object.bake(type='AO' if k == 'ao' else 'EMIT'); a = np.empty(S * S * 4, 'f4'); im.pixels.foreach_get(a); res[k] = a.reshape(S, S, 4)[..., :3].copy()
    return res
tex = {o.name: bake(o, S) for o, S in ((cuerpo, 1024), (rueda, 512))}; sheet = np.zeros((1024, 1536, 3), 'f4'); rough = np.full((1024, 1536, 3), .8, 'f4')
for n, x in (('cuerpo', 0), ('rueda', 1024)):
    t = tex[n]; s = t['col'].shape[0]; sheet[:s, x:x + s] = t['col'] * (t['ao'] ** 1.1 * .86 + .14); rough[:s, x:x + s] = t['rou']
rough = (rough[::2, ::2] + rough[1::2, ::2] + rough[::2, 1::2] + rough[1::2, 1::2]) / 4
for o, kx, ky, x in ((cuerpo, 1024 / 1536, 1, 0), (rueda, 512 / 1536, .5, 1024 / 1536)):
    uv = o.data.uv_layers[0].data; a = np.empty(len(uv) * 2, 'f4'); uv.foreach_get('uv', a); a = a.reshape(-1, 2) * [kx, ky] + [x, 0]; uv.foreach_set('uv', a.ravel().astype('f4'))
def image(nm, a, srgb):
    a = np.clip(a, 0, 1); a = np.where(a < .0031308, a * 12.92, 1.055 * a ** (1 / 2.4) - .055) if srgb else a; i = bpy.data.images.new(nm, a.shape[1], a.shape[0]); i.colorspace_settings.name = 'sRGB' if srgb else 'Non-Color'; i.pixels.foreach_set(np.concatenate([a, np.ones_like(a[..., :1])], -1).astype('f4').ravel()); i.filepath_raw = f'{W}/{nm}.png'; i.file_format = 'PNG'; i.save(); i.pack(); return i
ci, ri = image('buggy_color', sheet, True), image('buggy_rough', rough, False)
m = bpy.data.materials.new('buggy'); m.use_nodes = True; N, L = m.node_tree.nodes, m.node_tree.links; p = N['Principled BSDF']; a = N.new('ShaderNodeTexImage'); a.image = ci; L.new(a.outputs[0], p.inputs['Base Color']); b = N.new('ShaderNodeTexImage'); b.image = ri; s = N.new('ShaderNodeSeparateColor'); L.new(b.outputs[0], s.inputs[0]); L.new(s.outputs[1], p.inputs['Roughness'])
for o in (cuerpo, rueda): o.data.materials.clear(); o.data.materials.append(m); [setattr(q, 'material_index', 0) for q in o.data.polygons]
rueda.location.x = 0; bpy.ops.object.select_all(action='SELECT'); bpy.ops.export_scene.gltf(filepath=OUT, export_format='GLB', export_image_format='JPEG', export_jpeg_quality=88, use_selection=True, export_animations=False, export_yup=True)
# ---------- foto de prueba ----------
for x in (-.72, .72):
    for y in (-.86, .86): r = rueda.copy(); r.location = (x, y, .36); sc.collection.objects.link(r)
rueda.hide_render = True; w_ = bpy.data.worlds.new('w'); w_.use_nodes = True; w_.node_tree.nodes['Background'].inputs[0].default_value = (.75, .85, 1, 1); w_.node_tree.nodes['Background'].inputs[1].default_value = .8; sc.world = w_; l = bpy.data.lights.new('s', 'SUN'); l.energy = 3.2; l.angle = .05; lo = bpy.data.objects.new('s', l); lo.rotation_euler = (.7, .3, -.5); sc.collection.objects.link(lo); bpy.ops.mesh.primitive_plane_add(size=30); c = bpy.data.cameras.new('c'); c.lens = 60; co = bpy.data.objects.new('c', c); sc.collection.objects.link(co); sc.camera = co; sc.render.resolution_x, sc.render.resolution_y = 900, 640; sc.cycles.samples = 32; sc.view_settings.view_transform = 'Standard'
for n, pos in (('delante', (-3.6, -5.2, 2.9)), ('detras', (4, 5, 3.6))): co.location = pos; co.rotation_euler = (Vector((0, 0, .8)) - Vector(pos)).to_track_quat('-Z', 'Y').to_euler(); sc.render.filepath = f'{W}/buggy_{n}.png'; bpy.ops.render.render(write_still=True)
