# Mapa del mundo de GREVOS (imagen SOLO para el usuario). uso: python3.11 tools/imagenes/mapa.py salida.png puntos.json [ancho] [muestras]
import bpy, sys, math, json, random
from mathutils import Vector, noise, Euler
from bpy_extras.object_utils import world_to_camera_view
A = sys.argv; OUT, PTS = A[1], A[2]; WID = int(A[3]) if len(A) > 3 else 700; SMP = int(A[4]) if len(A) > 4 else 24
bpy.ops.wm.read_factory_settings(use_empty=True); random.seed(7); R = random.uniform; pi = math.pi; col = bpy.context.collection
M = {}
def mat(c, e=0, ro=.65, me=0, al=1):
    k = (c, e, ro, me, al)
    if k in M: return M[k]
    m = bpy.data.materials.new('m'); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']; h = c.lstrip('#'); v = [(int(h[i:i + 2], 16) / 255) ** 2.2 for i in (0, 2, 4)] + [1]
    b.inputs['Base Color'].default_value = v; b.inputs['Roughness'].default_value = ro; b.inputs['Metallic'].default_value = me; b.inputs['Alpha'].default_value = al
    if e: b.inputs['Emission Color'].default_value = v; b.inputs['Emission Strength'].default_value = e
    M[k] = m; return m
import bmesh
ULT = [None]
def pieza(f, **k):   # crea la malla directa (con bpy.ops, 800 piezas tardaban minutos)
    b = bmesh.new(); f(b, **k); me = bpy.data.meshes.new('p'); b.to_mesh(me); b.free(); o = bpy.data.objects.new('p', me); col.objects.link(o); ULT[0] = o
def toro(b, R1, r1, n=40, m=12):
    V = [[b.verts.new(((R1 + r1 * math.cos(j / m * 2 * pi)) * math.cos(i / n * 2 * pi), (R1 + r1 * math.cos(j / m * 2 * pi)) * math.sin(i / n * 2 * pi), r1 * math.sin(j / m * 2 * pi))) for j in range(m)] for i in range(n)]
    for i in range(n):
        for j in range(m): b.faces.new((V[i][j], V[(i + 1) % n][j], V[(i + 1) % n][(j + 1) % m], V[i][(j + 1) % m]))
O = [0, 0, 0, 1]   # origen y escala del sitio que se está construyendo
def fin(c, x, y, z, r=(0, 0, 0), s=(1, 1, 1), bev=0, suave=True, **k):
    o = ULT[0]; f = O[3]; o.location = (O[0] + x * f, O[1] + y * f, O[2] + z * f); o.rotation_euler = r; o.scale = tuple(q * f for q in s); o.data.materials.append(c if not isinstance(c, str) else mat(c, **k))
    if bev: b = o.modifiers.new('b', 'BEVEL'); b.width = bev; b.segments = 3
    if suave: o.data.polygons.foreach_set('use_smooth', [True] * len(o.data.polygons)); w = o.modifiers.new('n', 'WEIGHTED_NORMAL') if bev else None
    return o
def caja(c, x, y, z, a, b, h, r=(0, 0, 0), bev=.06, **k): pieza(bmesh.ops.create_cube, size=1); return fin(c, x, y, z + h / 2, r, (a, b, h), 0, False, **k) if not bev else _bisel(c, x, y, z + h / 2, a, b, h, r, bev, **k)
def _bisel(c, x, y, z, a, b, h, r, bev, **k):
    o = ULT[0]
    for v in o.data.vertices: v.co = (v.co.x * a, v.co.y * b, v.co.z * h)
    return fin(c, x, y, z, r, (1, 1, 1), min(bev, a * .3, b * .3, h * .3), True, **k)
def cil(c, x, y, z, r1, h, r2=None, n=28, r=(0, 0, 0), sm=True, **k):
    pieza(bmesh.ops.create_cone, cap_ends=True, segments=n, radius1=r1, radius2=max(r1 if r2 is None else r2, .001), depth=h); o = fin(c, x, y, z + h / 2, r, (1, 1, 1), 0, False, **k)
    if sm and n > 8:
        for p in o.data.polygons: p.use_smooth = abs(p.normal.z) < .95
    return o
def bola(c, x, y, z, r, s=(1, 1, 1), det=3, **k): pieza(bmesh.ops.create_icosphere, subdivisions=det, radius=r); return fin(c, x, y, z, (0, 0, 0), s, 0, det > 1, **k)
def aro(c, x, y, z, R1, r1, r=(0, 0, 0), **k): pieza(toro, R1=R1, r1=r1); return fin(c, x, y, z, r, **k)
def tubo(c, P, g, **k):
    cu = bpy.data.curves.new('t', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = g; cu.bevel_resolution = 3; s = cu.splines.new('BEZIER'); s.bezier_points.add(len(P) - 1)
    for b, q in zip(s.bezier_points, P): b.co = q; b.handle_left_type = b.handle_right_type = 'AUTO'
    o = bpy.data.objects.new('t', cu); col.objects.link(o); cu.materials.append(mat(c, **k)); return o
def pino(x, y, z=0, s=1, c='#2f8f5a', nieve=False):
    cil('#6b4326', x, y, z, .1 * s, .3 * s)
    for i in range(3): cil('#eaf6ff' if nieve and i == 2 else c, x, y, z + (.22 + i * .34) * s, (.46 - i * .1) * s, .55 * s, .02, 14)
def arbol(x, y, z=0, s=1, c='#5cb84a'):
    cil('#7a4c2a', x, y, z, .1 * s, .5 * s, .07 * s)
    for a, b, d, r in ((0, 0, .8, .42), (.25, .1, .62, .3), (-.24, -.08, .66, .3)): bola(c, x + a * s, y + b * s, z + d * s, r * s, det=2)
def piedra(x, y, z, r, c='#8b8f9c'): o = bola(c, x, y, z, r, (1, R(.8, 1.2), R(.7, 1)), 1); o.rotation_euler = (R(0, 3), R(0, 3), R(0, 3)); return o
def bandera(c, x, y, z, h=1): cil('#d8c9a0', x, y, z, .035, h); o = cil(c, x + .24, y, z + h - .36, .2, .46, 0, 3, (0, pi / 2, 0)); o.location.z = O[2] + (z + h - .18) * O[3]
def cristal(c, x, y, z, h, inc=.3, e=1.2): a = R(0, 6.28); o = cil(c, x, y, z, h * .2, h * .75, h * .2, 6, (inc * math.cos(a), inc * math.sin(a), 0), False, e=e, ro=.2); p = cil(c, x, y, z, h * .2, h * .3, 0, 6, o.rotation_euler, False, e=e, ro=.2); p.location = o.location + o.rotation_euler.to_matrix() @ Vector((0, 0, h * .525 * O[3]))
# ---------- sitios ----------
SIT = {}
def en(k, x, y, z=None, s=1): s *= 1.22; O[:] = [x, y, alto(x, y) if z is None else z, s]; SIT[k] = (x, y, O[2])
LUG = {'nieves': (0, 9.2, '#f2f8ff', 3.6), 'piedra': (-8.6, 6.6, '#a9a78f', 2.6), 'engranajes': (8.7, 6.8, '#b98a5c', 2.6), 'loto': (-12.4, 1.4, '#f0a8c4', 2.4), 'circuito': (12.3, 2.6, '#5b63a8', 2.6), 'selva': (-6, 2.7, '#3f9c45', 2.5), 'minuto': (5.6, 3, '#7fc25a', 2.3), 'plaza': (0, .6, '#d9c7a4', 1.9),
       'casino': (6.4, -2.6, '#a58bd8', 2.3), 'manada': (-11.2, -5.2, '#d9b562', 2.6), 'circo': (-4.9, -4.9, '#e2c07a', 2.4), 'fogon': (0.4, -5.6, '#c9d077', 2.2), 'juguetes': (11.3, -6, '#8fd0f0', 2.6), 'sindescanso': (-6.4, -11.9, '#5f7a70', 2.6), 'ecos': (6, -11.4, '#3c3b63', 2.7)}
RX, RY = 15.8, 14.8
def alto(x, y):
    d = math.hypot(x / RX, y / RY); z = .18 * noise.noise(Vector((x * .4, y * .4, 0))); g = lambda a, b, h, r: h * math.exp(-((x - a) ** 2 + (y - b) ** 2) / r)
    z += g(-3.2, 11, 4.6, 3.2) + g(3.3, 11.2, 5.2, 3.4) + g(0, 12.2, 3.4, 5) + g(0, 9, 1.2, 5) - max(0, d - .93) * 1.2
    return z
def color(x, y):
    t = [0, 0, 0]; w0 = .22; b = (.17, .47, .09)
    for i in range(3): t[i] = b[i] * w0
    W = w0
    for k, (a, e, c, r) in LUG.items():
        d = math.hypot(x - a, y - e) + .5 * noise.noise(Vector((x * .8, y * .8, 3))); w = max(0, 1 - d / (r * 1.35)) ** 1.3 * 2.4; h = c.lstrip('#')
        for i in range(3): t[i] += (int(h[i * 2:i * 2 + 2], 16) / 255) ** 2.2 * w
        W += w
    if y > 6 and alto(x, y) > 1: k = min(1, (alto(x, y) - 1)); return [t[i] / W * (1 - k) + .9 * k for i in range(3)]
    return [t[i] / W for i in range(3)]
def disco(cx, cy, cz, rx, ry, hf, cf, prof, roca, n=150, m=60, punta=1.15):
    V, F, C = [], [], []
    for j in range(m + 1):
        q = j / m
        for i in range(n):
            a = i / n * 2 * pi; w = 1 + .05 * math.sin(a * 5 + 1) + .035 * math.sin(a * 9); x, y = rx * q * w * math.cos(a), ry * q * w * math.sin(a); V.append((cx + x, cy + y, cz + hf(x, y))); C.append(cf(x, y))
    L = 26; h = [(int(roca[i:i + 2], 16) / 255) ** 2.2 for i in (1, 3, 5)]
    for j in range(1, L + 1):
        q = j / L; r = (1 - q ** punta) ** .62 * .985
        for i in range(n):
            a = i / n * 2 * pi; w = 1 + .05 * math.sin(a * 5 + 1) + .035 * math.sin(a * 9); no = noise.noise(Vector((math.cos(a) * 4, math.sin(a) * 4, q * 5 + cz))); r2 = max(0, r * (1 + .16 * no * min(1, q * 4))); zc = -q * prof * (1 + .3 * noise.noise(Vector((math.cos(a) * 2.4, math.sin(a) * 2.4, 9 + cz))))
            V.append((cx + rx * r2 * w * math.cos(a), cy + ry * r2 * w * math.sin(a), cz + zc - .2)); f = (.75 + .5 * no) * (1 - .35 * q) * (1.12 if j % 5 < 2 else .92); C.append([min(1, u * f) for u in h])
    for j in range(m + L):
        for i in range(n): a, b = j * n + i, j * n + (i + 1) % n; F.append((a, b, b + n, a + n))
    me = bpy.data.meshes.new('d'); me.from_pydata(V, [], F); ca = me.color_attributes.new('c', 'FLOAT_COLOR', 'POINT'); ca.data.foreach_set('color', [u for c in C for u in (*c, 1)]); me.polygons.foreach_set('use_smooth', [True] * len(F)); me.update()
    o = bpy.data.objects.new('d', me); col.objects.link(o); k = bpy.data.materials.new('v'); k.use_nodes = True; nt = k.node_tree; at = nt.nodes.new('ShaderNodeVertexColor'); at.layer_name = 'c'; b = nt.nodes['Principled BSDF']; b.inputs['Roughness'].default_value = .85; nt.links.new(at.outputs[0], b.inputs['Base Color']); me.materials.append(k)
    import bmesh; bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free(); return o
disco(0, 0, 0, RX, RY, alto, color, 9.5, '#8a6a55')
def nube(x, y, z, s, c='#f4f7ff', e=.06):
    for i in range(7): bola(c, x + R(-1, 1) * s, y + R(-.4, .4) * s, z + R(-.15, .3) * s, R(.42, .75) * s, (1.1, 1, .8), 2, e=e, ro=1)
# caminos desde la plaza
O[:] = [0, 0, 0, 1]
for k, (x, y, c, r) in LUG.items():
    if k == 'plaza': continue
    P = []; px, py = LUG['plaza'][:2]; d = math.hypot(x - px, y - py); nx, ny = -(y - py) / d, (x - px) / d; b = R(-.7, .7)
    for i in range(9): t = i / 8 * (1 - 1.3 / d); q = math.sin(t * pi) * b; a, e = px + (x - px) * t + nx * q, py + (y - py) * t + ny * q; P.append((a, e, alto(a, e) - .1))
    tubo('#efdcae', P, .2, ro=.9)
# río y cascada
P = [(1.2, 8.4), (2.6, 6.3), (2.4, 4), (3, 1.6), (3.4, -1), (3.3, -4), (2.4, -7.4), (.8, -10.6), (.2, -13.6)]; tubo('#46b4f0', [(a, b, alto(a, b) - .13) for a, b in P] + [(.15, -15.1, -.6), (.1, -15.4, -3.4), (.1, -15.4, -6)], .3, ro=.15, e=.12)
# plaza: fuente y castillo del clan
en('plaza', 0, .6, s=.95); cil('#cfc3b0', 0, 0, 0, 1.55, .12); cil('#a59bb5', 0, -.35, .1, .75, .3); cil('#4cc3ff', 0, -.35, .3, .62, .14, e=.4, ro=.1); cil('#b8aecb', 0, -.35, .3, .2, .6); cil('#ffc93d', 0, -.35, .9, .26, .24, .34, me=.6, ro=.3)
caja('#8d86a8', 0, 1.1, 0, 1.5, .9, 1.3); cil('#5a3fb8', 0, 1.1, 1.3, 1.05, .7, .1, 4, (0, 0, pi / 4), False); caja('#ffb347', 0, .62, .1, .45, .1, .7, e=2)
for i in (-1, 1): cil('#9d96b8', i * .9, .95, 0, .32, 1.7); cil('#5a3fb8', i * .9, .95, 1.7, .42, .65, .02)
bandera('#ffc93d', 0, 1.1, 1.9, .9); caja('#e25a4a', 1.6, -.4, 0, .7, .6, .6); cil('#8a2a2a', 1.6, -.4, .6, .6, .4, .1, 4, (0, 0, pi / 4), False)
# nieves: fortaleza
en('nieves', 0, 8.6, s=1.25); caja('#bcd8f2', 0, 0, 0, 2, 1, 1.1); caja('#5b83b8', 0, -.5, .05, .5, .1, .75)
for x, h in ((-1.1, 1.7), (1.1, 1.7), (0, 2.3)): cil('#cfe6fa', x, .1, 0, .36, h); cil('#6fa8e8', x, .1, h, .48, .75, .02, ro=.3); bandera('#4aa8ff', x, .1, h + .55, .55)
for x, y in ((-2.3, -.5), (2.2, -.8), (-1.7, -1.2), (1.9, .5), (-2.7, .4)): pino(x, y, 0, .9, '#5fa0a0', True)
for x in (-.6, .75): bola('#ffffff', x, -1.1, .15, .22); bola('#ffffff', x, -1.1, .46, .15)
# piedra: templo en ruinas
en('piedra', -8.6, 6.6, s=1.15); caja('#a9a69a', 0, .2, 0, 2.7, 1.7, .25); caja('#bdb9aa', 0, .2, .25, 2.4, 1.4, .18)
for i, h in enumerate((1.2, 1.2, .7, 1.2, 1.2)): cil('#d2cdbd', -1 + i * .5, -.3, .43, .13, h); cil('#d2cdbd', -1 + i * .5, .75, .43, .13, 1.2)
caja('#c2bcaa', -.55, .2, 1.63, 1.3, 1.4, .2); caja('#c2bcaa', .8, .2, 1.63, .7, 1.4, .2); piedra(1.5, -.9, .1, .3); piedra(-1.6, -.8, .1, .25); piedra(.2, -1.1, .1, .2); caja('#45f5cf', 0, .2, .45, .3, .3, .5, e=2); arbol(-2, .6, 0, 1, '#7aa84a'); arbol(1.9, .8, 0, 1.1, '#7aa84a')
# engranajes: fábrica
en('engranajes', 8.7, 6.8, s=1.15); caja('#a8653a', 0, .3, 0, 2.3, 1.3, 1.1); caja('#6b4a3a', 0, .3, 1.1, 2.45, 1.45, .14)
for x, h in ((-.7, 1.5), (-.15, 1.9), (.4, 1.4)): cil('#7d5a48', x, .5, 1.1, .19, h, .15); nube(O[0] * 0 + x, .5, 1.3 + h, .35, '#e8ddd2', 0)
def engr(x, y, z, r, c, t=0):
    aro(c, x, y, z, r * .72, r * .17, (pi / 2, 0, 0), me=.6, ro=.35); cil(c, x, y, z - .09, r * .3, .18, r=(pi / 2, 0, 0), me=.6, ro=.35)
    for i in range(8): a = i * pi / 4 + t; caja(c, x + r * .92 * math.cos(a), y, z + r * .92 * math.sin(a) - r * .1, r * .24, .18, r * .24, (0, -a, 0), .02, me=.6, ro=.35)
engr(-.5, -.42, .75, .62, '#ffb52e'); engr(.5, -.42, .5, .42, '#d98a3a', .3); engr(1.75, -.2, .75, .7, '#c9762e', .2)
# loto: pagoda y cerezos
en('loto', -12.4, 1.4, s=1.1); caja('#8a5a45', 0, .3, 0, 1.6, 1.4, .2)
for i in range(3): s = 1 - i * .24; caja('#f3e2cf', 0, .3, .2 + i * .72, 1.05 * s, .95 * s, .5); cil('#d23a4e', 0, .3, .68 + i * .72, 1.15 * s, .34, .45 * s, 4, (0, 0, pi / 4), False)
cil('#ffc93d', 0, .3, 2.45, .05, .5); 
for x in (-.5, .5): cil('#e0432e', x, -1.05, 0, .08, 1.15)
caja('#e0432e', 0, -1.05, 1.08, 1.5, .16, .14); caja('#e0432e', 0, -1.05, .82, 1.15, .1, .09)
for x, y in ((-1.5, .7), (1.4, -.2), (-1.3, -.7), (1.2, 1.1)): arbol(x, y, 0, 1, '#ff9ecb')
# circuito: ciudad de neón y pista
en('circuito', 12.3, 2.6, s=1.1)
for i, (x, y, h, c) in enumerate(((-.9, .8, 1.9, '#22d8f8'), (-.2, 1, 2.7, '#ff4fd0'), (.55, .8, 2.1, '#22d8f8'), (1.1, .5, 1.4, '#ffd23a'), (-1.4, .2, 1.1, '#ff4fd0'))):
    caja('#28285a', x, y, 0, .55, .5, h, ro=.3)
    for j in range(int(h / .4)): caja(c, x, y - .25, .2 + j * .4, .42, .03, .1, bev=0, e=3.5)
aro('#33335e', 0, -.6, .05, .9, .2); aro('#22d8f8', 0, -.6, .13, 1.1, .035, e=4); caja('#ff3b3b', .75, -1.05, .2, .42, .22, .16, (0, 0, .7))
# selva
en('selva', -6, 2.7, s=1.05)
for x, y, s in ((-1.4, .8, 1.5), (-.6, 1.2, 1.8), (.4, 1, 1.5), (1.3, .7, 1.3), (-1.7, -.2, 1.2), (1.5, -.3, 1.1)):
    tubo('#8a5a30', [(O[0] + x, O[1] + y, O[2]), (O[0] + x + .12, O[1] + y, O[2] + s * .6), (O[0] + x + .05 * s, O[1] + y, O[2] + s * 1.15)], .08)
    for i in range(7): a = i * .9; o = bola('#2fa84a' if i % 2 else '#4fc25a', x + .05 * s + math.cos(a) * .38, y + math.sin(a) * .38, s * 1.12, .42, (1, .3, .12), 2); o.rotation_euler = (0, .45, a)
for i in range(3): caja('#7d8f6a', 0, .1, i * .34, 1.7 - i * .5, 1.3 - i * .4, .34)
caja('#2c3a2a', 0, -.5, .35, .3, .1, .34); cil('#ff7a2e', -.9, -.8, 0, .45, .5, .16); cil('#ff5a1e', -.9, -.8, .45, .15, .1, e=4)
# último minuto: estadio
en('minuto', 5.6, 3, s=1.1); cil('#4d6fc0', 0, 0, 0, 1.5, .75, 1.7); cil('#7fa3ea', 0, 0, .74, 1.7, .06); cil('#48b54a', 0, 0, .72, 1.25, .14); aro('#ffffff', 0, 0, .87, .35, .025); caja('#ffffff', 0, 0, .86, .04, 2, .02, bev=0)
for a in range(4): t = pi / 4 + a * pi / 2; x, y = 1.65 * math.cos(t), 1.65 * math.sin(t); cil('#d8dcea', x, y, .5, .05, 1.35); caja('#fff6c8', x, y, 1.8, .45, .12, .3, (0, 0, t + pi / 2), e=4)
bola('#ff8a2a', .5, -.4, 1, .16)
# casino
en('casino', 6.4, -2.6, s=1.15); caja('#4a2a86', 0, .2, 0, 1.9, 1.1, 1.2); caja('#ffc93d', 0, .2, 1.2, 2.05, 1.2, .12, me=.5, ro=.3); cil('#6a3fc0', 0, .2, 1.3, .55, .5); bola('#ffc93d', 0, .2, 1.8, .55, (1, 1, .8), me=.5, ro=.3); caja('#ffb347', 0, -.38, 0, .5, .08, .7, e=2.5)
for i in range(7): bola('#fff2a0', -.9 + i * .3, -.42, 1.2, .06, det=1, e=6)
caja('#ffffff', -1.35, -.8, .05, .5, .5, .5, (.2, .3, .5), .08); caja('#e23b3b', 1.4, -.75, .05, .45, .45, .45, (.4, .1, .2), .08); aro('#e23b3b', .6, -1.1, .1, .28, .1); aro('#2f8f5a', .6, -1.1, .27, .28, .1)
for x, y in ((-1.35, -1.06), (-1.2, -.95)): bola('#1c1740', x, y, .42, .05, det=1)
# manada
en('manada', -11.2, -5.2, s=1.1)
for x, y, r in ((-.7, .5, .7), (.7, .7, .6)): cil('#c98a4a', x, y, 0, r, 1.5, .06, 8, sm=False); cil('#5a3320', x, y - r * .72, 0, r * .3, .6, 0, 8)
for i in range(6): a = i * pi / 3; caja('#7a4a28', .1 + .22 * math.cos(a), -.6 + .22 * math.sin(a), 0, .1, .3, .1, (0, 0, a))
cil('#ff9a2e', .1, -.6, .08, .2, .5, 0, e=6)
for x, y in ((-1.7, -.5), (-1.5, -1), (1.6, -.7), (1.8, .1), (-1.9, .3)): cil('#a8794a', x, y, 0, .09, .8, .03)
for i in (-1, 1): tubo('#f4ead2', [(O[0] + i * .35, O[1] - 1.4, O[2]), (O[0] + i * .75, O[1] - 1.4, O[2] + .6), (O[0] + i * .35, O[1] - 1.4, O[2] + 1.15)], .09)
arbol(2, 1.2, 0, 1.2, '#b8b03a')
# circo
def carpa(x, y, r, h, a, b):
    n = 16; V = [(r * math.cos(i / n * 2 * pi), r * math.sin(i / n * 2 * pi), 0) for i in range(n)] + [(r * math.cos(i / n * 2 * pi), r * math.sin(i / n * 2 * pi), h * .42) for i in range(n)] + [(r * .4 * math.cos(i / n * 2 * pi), r * .4 * math.sin(i / n * 2 * pi), h * .74) for i in range(n)] + [(0, 0, h)]
    F = [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(2) for i in range(n)] + [(2 * n + i, 2 * n + (i + 1) % n, 3 * n) for i in range(n)]
    me = bpy.data.meshes.new('c'); me.from_pydata(V, [], F); me.materials.append(mat(a)); me.materials.append(mat(b)); o = bpy.data.objects.new('c', me); col.objects.link(o); o.location = (O[0] + x * O[3], O[1] + y * O[3], O[2]); o.scale = [O[3]] * 3
    for i, p in enumerate(me.polygons): p.material_index = i % 2
en('circo', -4.9, -4.9, s=1.15); carpa(0, .1, 1.25, 2.1, '#e23b32', '#fff3e0'); bandera('#ffc93d', 0, .1, 2, .7); caja('#5a1420', 0, -1.13, 0, .55, .12, .7); carpa(1.7, .5, .55, 1.1, '#3a7be0', '#fff3e0'); bandera('#e23b32', 1.7, .5, 1.05, .45); carpa(-1.65, .4, .5, 1, '#ffc93d', '#fff3e0')
for i in range(9): bola('#fff2a0', -1.6 + i * .4, -1.1, 1.05 - .28 * math.sin(i / 8 * pi), .06, det=1, e=6)
# fogón
en('fogon', 0.4, -5.6, s=1.1); caja('#f0d9b0', 0, .3, 0, 1.6, 1.1, .95); o = cil('#d9632e', 0, .3, .95, 1.25, .75, .35, 4, (0, 0, pi / 4), False); caja('#8a5a3a', .55, .5, 1.2, .24, .24, .8); nube(.55, .5, 2.2, .28, '#ffffff', 0); caja('#7a3a20', 0, -.27, 0, .36, .08, .62); caja('#ffd98a', -.5, -.27, .32, .3, .06, .3, e=2); caja('#ffd98a', .5, -.27, .32, .3, .06, .3, e=2)
cil('#3a3a46', -1.35, -.5, .1, .42, .5, .5, me=.4); cil('#e8542e', -1.35, -.5, .56, .43, .06, e=.8); cil('#ffffff', 0, -.3, 1.02, .2, .22); bola('#ffffff', 0, -.3, 1.36, .28)
# juguetes
en('juguetes', 11.3, -6, s=1.15)
for x, y, z, c in ((-.9, .6, 0, '#e23b3b'), (-.2, .6, 0, '#ffc93d'), (.5, .6, 0, '#3a7be0'), (-.55, .6, .6, '#4fc25a'), (.15, .6, .6, '#ff7ac0'), (-.2, .6, 1.2, '#8e5cd9')): caja(c, x, y, z, .62, .62, .58, (0, 0, R(-.15, .15)), .08)
bola('#a8703a', 1.4, -.1, .42, .42); bola('#a8703a', 1.4, -.12, 1, .33); bola('#a8703a', 1.17, -.1, 1.27, .13); bola('#a8703a', 1.63, -.1, 1.27, .13); bola('#e8c79a', 1.4, -.4, .93, .14); bola('#1c1430', 1.28, -.4, 1.08, .045, det=1); bola('#1c1430', 1.52, -.4, 1.08, .045, det=1); bola('#1c1430', 1.4, -.54, .97, .045, det=1)
for i, c in enumerate(('#e23b3b', '#3a7be0', '#4fc25a')): caja(c, -1.2 + i * .62, -.8, .12, .5, .36, .34); [cil('#2a2a3a', -1.35 + i * .62 + j * .3, -1, .02, .11, .08, r=(pi / 2, 0, 0)) for j in (0, 1)]
cil('#ffc93d', -1.3, -.8, .45, .08, .25); aro('#8a5a3a', -.55, -.8, .02, 1.25, .03)
# sin descanso: cementerio, luna y barco pirata
en('sindescanso', -6.4, -11.9, s=1.1)
for x, y in ((-1.2, -.4), (-.5, -.8), (.3, -.5), (-.8, .3), (1.1, -.9)): caja('#8f9bab', x, y, 0, .32, .12, .42, (0, R(-.12, .12), 0)); cil('#8f9bab', x, y, .3, .16, .12, r=(pi / 2, 0, 0))
caja('#4a5268', .5, .7, 0, 1.1, .8, .9); cil('#2f3548', .5, .7, .9, .85, .6, .05, 4, (0, 0, pi / 4), False); caja('#6fffe0', .5, .28, .1, .3, .06, .5, e=2.5)
for q in ((-1.6, .6), (1.8, .3)):
    x, y = q; tubo('#3a2c3c', [(O[0] + x, O[1] + y, O[2]), (O[0] + x + .1, O[1] + y, O[2] + .8), (O[0] + x - .2, O[1] + y, O[2] + 1.6)], .09); [tubo('#3a2c3c', [(O[0] + x + .05, O[1] + y, O[2] + .8), (O[0] + x + i * .35, O[1] + y, O[2] + 1.15), (O[0] + x + i * .5, O[1] + y, O[2] + 1.5)], .05) for i in (-1, 1)]
for x, y in ((-.2, -.1), (.9, -.3)): bola('#7fffe8', x, y, .9, .15, (1, 1, 1.3), e=4)
# ecos: bosque oscuro con sombras y esferas
en('ecos', 6, -11.4, s=1.1)
for x, y, s in ((-1.4, .5, 1.5), (-.7, .9, 1.9), (.6, .9, 1.7), (1.4, .4, 1.4), (1.8, -.3, 1), (-1.8, -.3, 1.1)): pino(x, y, 0, s, '#2b2950')
aro('#8f7bff', 0, .1, .95, .72, .12, (pi / 2, 0, 0), e=3); cil('#0d0a24', 0, .12, .92, .7, .04, r=(pi / 2, 0, 0)); 
for x, y, z in ((-1, -.7, .7), (1, -.8, .9), (.2, -1, .4)): bola('#1a1636', x, y, z, .22); bola('#ffffff', x - .07, y - .19, z + .04, .04, det=1, e=5); bola('#ffffff', x + .07, y - .19, z + .04, .04, det=1, e=5)
# árboles sueltos
O[:] = [0, 0, 0, 1]; n = 0
while n < 46:
    x, y = R(-14, 14), R(-13, 9)
    if (x / RX) ** 2 + (y / RY) ** 2 > .8 or any(math.hypot(x - a, y - b) < r * 1.02 for a, b, c, r in LUG.values()) or min(math.hypot(x - a, y - b) for a, b in P) < .8: continue
    (arbol if R(0, 1) < .6 else pino)(x, y, alto(x, y), R(.6, .95)); n += 1
# ---------- cuevas de las Profundidades, en la roca ----------
CX, CY, CZ = 6.4, -14, -5.8; O[:] = [CX, CY, CZ, 1]; SIT['profundidades'] = (CX, CY - 1.2, CZ)
aro('#6f5344', 0, -.2, .9, 2.3, .6, (pi / 2, 0, 0)); cil('#150a30', 0, .25, .9, 2.3, .2, r=(pi / 2, 0, 0)); o = cil('#6b4a86', 0, -.9, -1.55, 2.6, .7, 2.9, 24); o.scale.y = .55
for x, y, h in ((-1.6, -.6, 1.7), (-1.1, -.3, 2.3), (1.5, -.5, 2), (1.9, -.8, 1.2), (.9, -.2, 1.5), (-2, -1.1, .9), (.1, -.1, 1.3)): cristal(('#b45cff', '#8e5cff', '#e07aff')[int(h * 7) % 3], x, y, -.8, h, .25, 1.4)
for x in (-.7, .1): caja('#a8a8b8', x * .5 + .1, -1.4, -.83, .05, 1.6, .05, bev=0)
for i in range(4): caja('#6b4326', -.12 , -.8 - i * .35, -.86, .7, .12, .06, bev=0)
bola('#ffd98a', -.6, -1.5, -.6, .13, e=8)
# ---------- cielo ----------
SX, SY, SZ = -4, 13, 11.6; O[:] = [SX, SY, SZ, 1]; SIT['celestiales'] = (SX, SY - 1, SZ + .5); random.seed(3)
for i in range(38): a = R(0, 6.28); q = R(.2, 1); bola('#ffffff', 5.4 * q * math.cos(a), 2.9 * q * math.sin(a), -.5 + R(-.3, .15), R(.8, 1.35), (1.2, 1, .7), 3, e=.07, ro=1)
for i in (-1, 1):
    cil('#fff6e2', i * 1.25, .3, .2, .34, 3.3); cil('#ffc93d', i * 1.25, .3, 3.5, .5, .3, me=.7, ro=.25); cil('#ffc93d', i * 1.25, .3, .2, .5, .3, me=.7, ro=.25); cil('#fff6e2', i * 3.1, .7, .2, .55, 2.4); cil('#ffc93d', i * 3.1, .7, 2.6, .75, 1.1, .02, me=.7, ro=.25)
    for j in range(4): cil('#ffd86b', i * (.22 + j * .26), .3, .3, .05, 2.6 - j * .22, me=.7, ro=.25)
aro('#ffc93d', 0, .3, 3.5, 1.25, .16, (pi / 2, 0, 0), me=.7, ro=.25); bola('#fff2a0', 0, .3, 5.05, .34, det=1, e=6); cil('#fffbe0', 0, .75, .3, 1.1, 3.1, e=.9, al=.35)
for i in range(7): caja('#fffaf0', 0, -.7 - i * .42, .15 - i * .16, 1.9 + i * .1, .42, .2)
# nubes sueltas y rayo de luz que baja a la isla
O[:] = [0, 0, 0, 1]
for x, y, z, s in ((-12, 12, 8, 1.4), (3.6, 15, 9, .8), (-14, 13, 13.5, 1), (15, -4, -5.5, 1.5), (-15.5, -6, -6.5, 1.6), (-14.6, -14, -11, 1.1), (.1, -15.6, -6.2, .8), (14.3, 13, 8.2, .8)): nube(x, y, z, s)
# ---------- visitantes: platillo y planeta ----------
VX, VY, VZ = 9.4, 13, 11.6; O[:] = [VX, VY, VZ, 1]; SIT['visitantes'] = (VX, VY - 1, VZ - .6)
bola('#b8c4d8', 0, 0, .3, 2, (1, 1, .28), me=.7, ro=.25); bola('#5a6a8a', 0, 0, .05, 1.3, (1, 1, .4), me=.6, ro=.3); bola('#8dff5a', 0, 0, .65, .95, (1, 1, .85), e=.7, ro=.1); cil('#b6ff6a', 0, 0, -3.4, 1.7, 3.3, .7, e=1.2, al=.22)
for i in range(12): a = i * pi / 6; bola('#c8ff6a', 1.75 * math.cos(a), 1.75 * math.sin(a), .3, .11, det=1, e=8)
bola('#8e5cd9', 3.6, 2, 4.2, .95); aro('#ffc2f0', 3.6, 2, 4.2, 1.5, .09, (.5, .3, 0), e=.5)
# ---------- infierno ----------
HX, HY, HZ = -1, -6, -19.6; random.seed(5)
def hz(x, y): q = abs(y + 1.6 + .5 * math.sin(x * .6)); return .2 * noise.noise(Vector((x * .5, y * .5, 5))) - .55 * math.exp(-q * q * 2.2)
def hc(x, y): v = noise.noise(Vector((x * .8, y * .8, 2))); g = max(0, 1 - abs(v) * 9); return (.075 + .75 * g, .02 + .13 * g, .035 + .01 * g)
disco(HX, HY, HZ, 11.5, 6.6, hz, hc, 5.5, '#7a2a30', 120, 50); O[:] = [HX, HY, HZ, 1]; SIT['condenados'] = (HX, HY, HZ)
tubo('#ff4a0a', [(O[0] + x, O[1] - 1.6 - .5 * math.sin(x * .6), O[2] - .5) for x in range(-11, 12)], .62, e=1.7); tubo('#ff4a0a', [(O[0] + 10.9, O[1] - 1.5, O[2] - .5), (O[0] + 11.9, O[1] - 1.7, O[2] - 1.4), (O[0] + 12, O[1] - 1.8, O[2] - 5)], .5, e=1.7)
caja('#4a1c2a', 0, 1.9, 0, 4.2, 1.3, 2); bola('#e8d8c0', 0, 1.35, 2.1, 1.25, (1, .8, 1)); caja('#e8d8c0', 0, 1, .75, 1.35, .7, .7, bev=.12)
for i in (-1, 1): bola('#ff5a1a', i * .47, .42, 2.15, .33, (1, .5, 1.1), e=6); tubo('#d8b890', [(HX + i * .9, HY + 1.6, HZ + 2.9), (HX + i * 2, HY + 1.6, HZ + 3.3), (HX + i * 2.1, HY + 1.6, HZ + 4.4)], .24); cil('#3a1522', i * 2.6, 1.8, 0, .6, 3); cil('#b8323a', i * 2.6, 1.8, 3, .8, 1.3, .03); caja('#ff9a2e', i * 2.6, 1.18, 1.6, .24, .1, .5, e=5); cil('#ff9a2e', i * 1.45, .3, .5, .22, .6, 0, e=7); cil('#2a1018', i * 1.45, .3, 0, .16, .5)
bola('#1c0a14', 0, .45, 1.72, .12, (1, .6, 1.3)); caja('#160610', 0, .62, 0, .95, .1, .85)
for i in range(4): caja('#e8d8c0', -.36 + i * .24, .62, .78, .17, .16, .22)
o = cil('#5a3a2a', -4.6, -1.7, -.15, .85, .4, 1.05, 20); o.scale.y = .42; cil('#5a3a2a', -4.2, -1.7, .2, .04, 1.7, r=(0, .3, 0)); bola('#7fffe8', -5.5, -1.7, .75, .14, e=7); cil('#3a2a5a', -4.6, -1.7, .2, .3, .8, .1); bola('#3a2a5a', -4.6, -1.7, 1.02, .22)   # la barca de Caros
for x, y, h in ((-8, 1, 1.7), (-7.2, 2.4, 2.3), (7, 2.2, 2.4), (8.4, .7, 1.6), (6, 3.4, 1.8), (-5.6, 3.4, 1.6), (4.6, -4, .9), (-7, -3.6, 1), (8, -3.2, 1.1)): cil('#5a1f2c', x, y, -.1, h * .35, h, .02, 6, (R(-.12, .12), R(-.12, .12), 0), False)
# escalera de luz entre la isla y el infierno
for i in range(9): q = i / 8; O[:] = [0, 0, 0, 1]; piedra(-11.5 + 3.8 * q + 1.2 * math.sin(q * 5), -11 + 3 * q, -7.6 - 9.6 * q, .42 - .1 * q, '#8a5a50')
# ---------- luz, cámara y render ----------
sc = bpy.context.scene; w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; bg = w.node_tree.nodes['Background']; bg.inputs[0].default_value = (.5, .62, 1, 1); bg.inputs[1].default_value = .6
def sol(r, e, c, a): l = bpy.data.lights.new('s', 'SUN'); l.energy = e; l.color = c; l.angle = a; o = bpy.data.objects.new('s', l); col.objects.link(o); o.rotation_euler = r
sol((math.radians(42), math.radians(18), math.radians(28)), 2.7, (1, .92, .78), .08); sol((math.radians(70), 0, math.radians(-50)), .8, (.6, .7, 1), .5)
def punto(x, y, z, e, c, r=1.5): l = bpy.data.lights.new('p', 'POINT'); l.energy = e; l.color = c; l.shadow_soft_size = r; o = bpy.data.objects.new('p', l); col.objects.link(o); o.location = (x, y, z)
punto(HX, HY - 3, HZ + 3, 900, (1, .35, .12)); punto(HX - 6, HY - 1, HZ + 2, 350, (1, .4, .15)); punto(HX + 6, HY - 1, HZ + 2, 350, (1, .4, .15)); punto(CX, CY - 1.5, CZ + 1.5, 260, (.7, .35, 1)); punto(SX, SY - 3, SZ + 4, 300, (1, .85, .5))
cd = bpy.data.cameras.new('c'); cd.type = 'ORTHO'; cam = bpy.data.objects.new('c', cd); col.objects.link(cam); sc.camera = cam; p = math.radians(36); cam.rotation_euler = (pi / 2 - p, 0, 0); f = Vector((0, math.cos(p), -math.sin(p))); u = Vector((0, math.sin(p), math.cos(p))); cam.location = u * -1.5 - f * 80; cd.clip_end = 300
RAT = 1.5; cd.sensor_fit = 'HORIZONTAL'; cd.ortho_scale = 34.4; r = sc.render; r.resolution_x = WID; r.resolution_y = int(WID * RAT); 
bpy.ops.mesh.primitive_plane_add(size=1); fo = bpy.context.object; fo.scale = (80, 80, 1); fo.rotation_euler = cam.rotation_euler; fo.location = cam.location + f * 200; fm = bpy.data.materials.new('f'); fm.use_nodes = True; nt = fm.node_tree; nt.nodes.clear()   # fondo: cielo arriba, brasas abajo (solo lo ve la cámara)
tc = nt.nodes.new('ShaderNodeTexCoord'); sx = nt.nodes.new('ShaderNodeSeparateXYZ'); cr = nt.nodes.new('ShaderNodeValToRGB'); em = nt.nodes.new('ShaderNodeEmission'); so = nt.nodes.new('ShaderNodeOutputMaterial'); nt.links.new(tc.outputs['Window'], sx.inputs[0]); nt.links.new(sx.outputs[1], cr.inputs[0]); nt.links.new(cr.outputs[0], em.inputs[0]); nt.links.new(em.outputs[0], so.inputs[0]); e = cr.color_ramp.elements
e[0].position = 0; e[0].color = (.1, .008, .03, 1); e[1].position = 1; e[1].color = (.035, .03, .25, 1)
for q, c in ((.2, (.13, .015, .09, 1)), (.36, (.07, .04, .32, 1)), (.6, (.07, .27, .72, 1)), (.82, (.1, .2, .62, 1))): e.new(q).color = c
fo.data.materials.append(fm); fo.visible_diffuse = fo.visible_glossy = fo.visible_shadow = fo.visible_transmission = False
bpy.context.view_layer.update(); json.dump({k: [world_to_camera_view(sc, cam, Vector(v)).x, 1 - world_to_camera_view(sc, cam, Vector(v)).y] for k, v in SIT.items()}, open(PTS, 'w'))
r.engine = 'CYCLES'; sc.cycles.samples = SMP; sc.cycles.use_denoising = True; sc.cycles.max_bounces = 5; sc.cycles.transparent_max_bounces = 8; sc.view_settings.view_transform = 'Standard'; sc.view_settings.look = 'None'; r.image_settings.file_format = 'PNG'; r.image_settings.color_mode = 'RGBA'; r.filepath = OUT; bpy.ops.render.render(write_still=True); print('LISTO', len(bpy.data.objects))
