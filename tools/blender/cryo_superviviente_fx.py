# Efectos de Cryo Superviviente. Uso: python3.11 tools/blender/cryo_superviviente_fx.py bestiario/assets/models
#  sup_bala.glb (createProp, punta a +Z) · fx/fx_sup_{cartucho,fogonazo,estaca,alambre}.glb (createFx, colores sRGB + alfa en los vértices)
import bpy, bmesh, sys, math, random, os
from mathutils import Vector as V
OUT = sys.argv[1]; random.seed(4); pi = math.pi; LUZ = V((.35, .75, .55)).normalized(); T = []   # T: (puntos glTF, color RGBA)
def tri(ps, c, luz=True):
    n = (ps[1] - ps[0]).cross(ps[2] - ps[0])
    if n.length < 1e-9: return
    k = .62 + .5 * max(0, n.normalized().dot(LUZ)) if luz else 1; T.append((ps, tuple(min(1, q * k) for q in c[:3]) + (c[3] if len(c) > 3 else 1,)))
def quad(a, b, c, d, col, luz=True): tri((a, b, c), col, luz); tri((a, c, d), col, luz)
def tubo(P, r, col, n=8, puntas=True):   # P: lista de puntos; r y col: valor o función de (i)
    R = []; f = lambda q, i: q(i) if callable(q) else q
    for i, p in enumerate(P):
        d = (P[min(i + 1, len(P) - 1)] - P[max(i - 1, 0)]).normalized(); a = d.cross(V((0, 1, 0)) if abs(d.y) < .9 else V((1, 0, 0))).normalized(); b = d.cross(a)
        R.append([p + (a * math.cos(2 * pi * k / n) + b * math.sin(2 * pi * k / n)) * f(r, i) for k in range(n)])
    for i in range(len(P) - 1):
        for k in range(n): j = (k + 1) % n; quad(R[i][k], R[i][j], R[i + 1][j], R[i + 1][k], f(col, i))
    if puntas:
        for k in range(n): j = (k + 1) % n; tri((P[0], R[0][j], R[0][k]), f(col, 0)); tri((P[-1], R[-1][k], R[-1][j]), f(col, len(P) - 2))
def torno(prof, col, n=14): tubo([V((0, 0, z)) for z, _ in prof], lambda i: prof[i][1], col, n)
def guarda(name, lineal=False):
    bpy.ops.wm.read_factory_settings(use_empty=True); me = bpy.data.meshes.new(name); me.from_pydata([(p.x, -p.z, p.y) for ps, _ in T for p in ps], [], [(i * 3, i * 3 + 1, i * 3 + 2) for i in range(len(T))])
    L = lambda v: v / 12.92 if v <= .04045 else ((v + .055) / 1.055) ** 2.4; at = me.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT')
    for i, (ps, c) in enumerate(T):
        for k in range(3): q = c[k] if isinstance(c[0], tuple) else c; at.data[i * 3 + k].color = (*(map(L, q[:3]) if lineal else q[:3]), q[3])
    o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o); m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; vc = nt.nodes.new('ShaderNodeVertexColor'); vc.layer_name = 'Col'; bs = nt.nodes['Principled BSDF']
    nt.links.new(vc.outputs[0], bs.inputs['Base Color']); 
    if not lineal: nt.links.new(vc.outputs[1], bs.inputs['Alpha'])
    me.materials.append(m); o.select_set(True); bpy.context.view_layer.objects.active = o
    kw = dict(filepath=os.path.join(OUT, name + '.glb' if lineal else 'fx/' + name + '.glb'), export_format='GLB', export_yup=True)
    try: bpy.ops.export_scene.gltf(**kw, export_vertex_color='ACTIVE')
    except TypeError: bpy.ops.export_scene.gltf(**kw)
    print('OK', name, len(T)); T.clear()
LATON, COBRE, ROJO = (.98, .74, .22), (.86, .44, .2), (.9, .16, .14)
# bala gorda de latón con la punta de cobre
torno([(-.5, .2), (-.42, .24), (-.36, .19), (-.3, .23), (.12, .23), (.16, .2), (.34, .16), (.48, .08), (.54, .01)], lambda i: (.7, .48, .12) if i in (1, 2) else LATON if i < 5 else COBRE); guarda('sup_bala', True)
# cartucho de escopeta: culote de latón y vaina roja con rayas
torno([(-.5, .27), (-.42, .27), (-.42, .22), (-.18, .22), (-.18, .21), (.46, .21), (.5, .16), (.44, .06)], lambda i: LATON if i < 4 else ROJO if i < 6 else (.6, .08, .08)); guarda('fx_sup_cartucho')
# fogonazo: tres llamas en cruz hacia +Z y una estrella alrededor de la boca
def llama(w, l, giro, col0, col1, al):
    ca, sa = math.cos(giro), math.sin(giro); pts = [(0, .12), (.18, .62), (.4, 1), (.62, .62), (.8, .5), (1, 0)]; q = lambda x, z: V((x * ca, x * sa, z))
    for (z0, w0), (z1, w1) in zip(pts, pts[1:]):
        C = lambda z, borde: tuple(col0[i] * (1 - z) + col1[i] * z for i in range(3)) + ((0 if borde else al) * (1 - z ** 3),)
        for s in (-1, 1): a, b, c, d = q(0, z0 * l), q(s * w0 * w, z0 * l), q(s * w1 * w, z1 * l), q(0, z1 * l); T.append(((a, b, c), (C(z0, 0), C(z0, 1), C(z1, 1)))); T.append(((a, c, d), (C(z0, 0), C(z1, 1), C(z1, 0))))
for k in range(4): llama(.42, 1, k * pi / 4, (1, .72, .16), (1, .26, .04), .95); llama(.2, .7, k * pi / 4 + .3, (1, 1, .86), (1, .85, .3), 1)
for k in range(10):
    a = 2 * pi * k / 10; r = .62 if k % 2 else .36; d = V((math.cos(a), math.sin(a), .25)); n = V((-math.sin(a), math.cos(a), 0)) * .09; T.append(((V((0, 0, .02)) + n, V((0, 0, .02)) - n, d * r), ((1, .95, .6, 1), (1, .95, .6, 1), (1, .4, .05, 0))))
guarda('fx_sup_fogonazo')
# estaca: tronco afilado (de 0 a 1 de alto) con dos vueltas de alambre de espino
def espino(P, r, cada, largo, pua=(.86, .88, .93)):
    tubo(P, r, (.6, .62, .68), 5, False)
    for i in range(cada // 2, len(P) - 1, cada):
        d = (P[i + 1] - P[i]).normalized(); a = d.cross(V((0, 1, 0))).normalized(); b = d.cross(a)
        for g in range(3): t = 2 * pi * g / 3 + i; e = (a * math.cos(t) + b * math.sin(t) + d * random.uniform(-.4, .4)).normalized(); tubo([P[i] - e * largo * .15, P[i] + e * largo], lambda j: r * 1.25 if j == 0 else .001, pua, 4, False)
MAD, CLARA = [(.56, .35, .18), (.48, .29, .14)], (.87, .66, .4)
R0 = .15; N = 8; an = lambda h, k: V((math.cos(2 * pi * k / N) * R0 * (1.05 - h * .1), h, math.sin(2 * pi * k / N) * R0 * (1.05 - h * .1)))
for k in range(N):
    for h0, h1 in ((0, .36), (.36, .7)): quad(an(h0, k), an(h1, k), an(h1, k + 1), an(h0, k + 1), MAD[k % 2])
    tri((an(.7, k), V((.01, 1, 0)), an(.7, k + 1)), CLARA)
espino([V((math.cos(t) * (R0 + .025), .24 + .3 * t / (4 * pi), math.sin(t) * (R0 + .025))) for t in [4 * pi * i / 44 for i in range(45)]], .014, 6, .1); guarda('fx_sup_estaca')
# rollo de alambre de espino alrededor de alguien (radio 1, plano del suelo)
espino([V((math.cos(t) * (1 + .13 * math.cos(t * 6.5)), .13 * math.sin(t * 6.5) + .05, math.sin(t) * (1 + .13 * math.cos(t * 6.5)))) for t in [4 * pi * i / 150 for i in range(151)]], .03, 7, .2); guarda('fx_sup_alambre')
