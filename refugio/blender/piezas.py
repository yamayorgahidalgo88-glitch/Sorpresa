"""Piezas comunes de superficie dura: cajas, tubos, tornos y perfiles con biseles, y materiales que se hornean (veta, desgaste, suciedad)."""
import bpy, bmesh, sys, math, random, numpy as np
from mathutils import Vector, Matrix
W, OUT = sys.argv[sys.argv.index('--') + 1:][:2]; bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.samples = 24; sc.cycles.device = 'CPU'
hx = lambda h: tuple(((int(h[i:i + 2], 16) / 255 + .055) / 1.055) ** 2.4 for i in (1, 3, 5)) + (1,)
MATS = {}
# nombre: color, rugosidad, desgaste en los cantos, suciedad
DEF = dict(chapa=('#1b8f92', .38, .75, .5), crema=('#f3e4c2', .42, .5, .55), naranja=('#ea6a34', .55, .35, .5), goma=('#26272a', .92, .1, .8), metal=('#8d949b', .34, .6, .35), oscuro=('#33383f', .5, .5, .4), cuero=('#8a5433', .68, .45, .3), faro=('#fff3c4', .12, 0, 0), luz=('#d8402f', .2, 0, 0), panel=('#1c2f5c', .14, .1, .1), lona=('#c5ac74', .88, .2, .5), madera=('#9a6b3e', .75, .5, .4), cuerda=('#d6bd88', .9, .2, .3), llanta=('#f0b23a', .45, .7, .6))
def mat(n):
    if n in MATS: return MATS[n]
    c, ro, wear, dirt, *kind = DEF[n]; kind = kind[0] if kind else ''; m = bpy.data.materials.new(n); m.use_nodes = True; N, L = m.node_tree.nodes, m.node_tree.links; N.clear(); new = lambda t, **k: (lambda x: ([setattr(x, a, b) for a, b in k.items()], x)[1])(N.new(t))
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
    if kind:                                                                          # acabado de obra: cada pieza con su tono y, si es madera, la veta a lo largo
        at = new('ShaderNodeAttribute', attribute_name='tono'); ax = new('ShaderNodeAttribute', attribute_name='eje')
        def vm(op, a, b):
            x = new('ShaderNodeVectorMath', operation=op)
            for i, v in enumerate((a, b)): (L.new(v, x.inputs[i]) if hasattr(v, 'links') else setattr(x.inputs[i], 'default_value', v))
            return x.outputs[0]
        dark = lambda k: tuple(x * k for x in base[:3]) + (1,)
        if kind == 'madera':
            g = new('ShaderNodeTexNoise'); g.inputs['Scale'].default_value = 1; g.inputs['Detail'].default_value = 4; g.inputs['Distortion'].default_value = .6; off = new('ShaderNodeCombineXYZ')
            for i in range(3): L.new(math_('MULTIPLY', at.outputs['Fac'], 77 + 31 * i, False), off.inputs[i])
            L.new(vm('ADD', vm('MULTIPLY', tc.outputs['Object'], vm('SUBTRACT', (34, 34, 34), vm('MULTIPLY', ax.outputs['Color'], (31.5, 31.5, 31.5)))), off.outputs[0]), g.inputs[0]); col = mix(math_('MULTIPLY', math_('SUBTRACT', 1, math_('MULTIPLY', math_('SUBTRACT', g.outputs[0], .36), 3.2)), .5), col, dark(.38))
        if kind.startswith('cima'):                                                     # musgo o nieve en lo que mira hacia arriba, con el borde roto por el ruido
            sn = new('ShaderNodeSeparateXYZ'); L.new(geo.outputs['Normal'], sn.inputs[0]); col = mix(math_('MULTIPLY', math_('SUBTRACT', math_('ADD', sn.outputs[2], math_('MULTIPLY', math_('SUBTRACT', n1.outputs[0], .5), 2.2, False), False), float(kind[4:7])), 5), col, mix(n2.outputs[0], tuple(x * .6 for x in hx(kind[7:])[:3]) + (1,), tuple(min(1, x * 1.25) for x in hx(kind[7:])[:3]) + (1,)))
        if kind == 'yeso': st = new('ShaderNodeTexNoise'); st.inputs['Scale'].default_value = 1; st.inputs['Detail'].default_value = 5; L.new(vm('MULTIPLY', tc.outputs['Object'], (16, 16, 1.6)), st.inputs[0]); col = mix(math_('MULTIPLY', math_('SUBTRACT', st.outputs[0], .5), 1.1), col, dark(.6))
        if kind == 'vidrio': w = math_('PINGPONG', math_('ADD', math_('MULTIPLY', sep.outputs[2], 2.2, False), math_('MULTIPLY', sep.outputs[0], 2.6, False), False), .5, False); col = mix(math_('MULTIPLY', math_('SUBTRACT', w, .34), 6), tone, hx('#dff3f6'))
        if kind == 'tela': tw = new('ShaderNodeTexNoise'); tw.inputs['Scale'].default_value = 120; L.new(tc.outputs['Object'], tw.inputs[0]); col = mix(math_('MULTIPLY', tw.outputs[0], .35), col, dark(.55))
        gr = new('ShaderNodeCombineColor'); tn = new('ShaderNodeMix', data_type='RGBA', blend_type='MULTIPLY', clamp_result=False); tn.inputs[0].default_value = 1; L.new(col, tn.inputs[6]); L.new(gr.outputs[0], tn.inputs[7])
        for i in range(3): L.new(at.outputs['Fac'], gr.inputs[i])
        col = tn.outputs[2]
    rough = math_('ADD', math_('MULTIPLY', mud, .5), math_('ADD', ro - .06, math_('MULTIPLY', n2.outputs[0], .12))); comb = new('ShaderNodeCombineColor'); comb.inputs[0].default_value = 1; L.new(rough, comb.inputs[1]); m['col'] = col.node.name; m['rou'] = comb.name; L.new(col, em.inputs[0]); m.diffuse_color = base; MATS[n] = m; return m
PARTS = []; RND = random.Random(7); GIRA = [False]
def obj(bm, m, bevel=0, seg=2, sub=0, smooth=True):
    me = bpy.data.meshes.new('p'); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free(); o = bpy.data.objects.new('p', me); sc.collection.objects.link(o); me.materials.append(mat(m))
    if sub: s = o.modifiers.new('s', 'SUBSURF'); s.levels = s.render_levels = sub
    if bevel: b = o.modifiers.new('b', 'BEVEL'); b.width = bevel; b.segments = seg; b.limit_method = 'ANGLE'; b.angle_limit = .6; b.harden_normals = False
    for p in me.polygons: p.use_smooth = smooth
    if len(DEF[m]) > 4:                                                                # tono propio de la pieza, dirección de la veta y si gira
        d = [max(v.co[i] for v in me.vertices) - min(v.co[i] for v in me.vertices) for i in range(3)]; e = [0, 0, 0, 1]; e[d.index(max(d))] = 1; j = .1 if DEF[m][4] in ('madera', 'teja') else .025; n = len(me.vertices)
        t = me.attributes.new('tono', 'FLOAT', 'POINT'); t.data.foreach_set('value', [RND.uniform(1 - j * 1.6, 1 + j)] * n); a = me.attributes.new('eje', 'FLOAT_COLOR', 'POINT'); a.data.foreach_set('color', e * n); g = me.attributes.new('gira', 'INT', 'FACE'); g.data.foreach_set('value', [int(GIRA[0])] * len(me.polygons))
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
