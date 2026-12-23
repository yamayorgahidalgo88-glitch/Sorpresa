# Básico de Sevora: planta carnívora (mandíbulas aparte, para morder) y raíz trenzada que sale de su mano. Colores ya sombreados en los vértices.
# uso: python3 tools/blender/sevora_planta.py salida.glb   (glTF: +Z = hacia delante, +Y = arriba)
import bpy, sys, math, random
import numpy as np
from mathutils import Vector as V, noise
OUT = sys.argv[-1]; bpy.ops.wm.read_factory_settings(use_empty=True); random.seed(4)
CREMA, MORADO, MORADO2, NEGRO, OJO, DIENTE, HOJA, HOJA2, RAIZ, RAIZ2 = [(.87, .66, .47), (.27, .02, .27), (.42, .05, .4), (.012, .01, .016), (.62, 1, .08), (1, .86, .76), (.33, .52, .07), (.52, .68, .16), (.24, .38, .06), (.42, .33, .13)]
LUZ = V((.35, -.55, .8)).normalized()   # en Blender: -Y = delante
def srgb(c): return tuple(12.92 * x if x <= .0031308 else 1.055 * x ** (1 / 2.4) - .055 for x in c)
class G:   # acumulador de malla con color por vértice
    def __init__(s): s.v, s.f, s.c, s.lum = [], [], [], []
    def add(s, v, f, c, luz=True): o = len(s.v); s.v += [V(p) for p in v]; s.f += [tuple(i + o for i in q) for q in f]; s.c += list(c); s.lum += [luz] * len(v)
    def obj(s, name, piv=(0, 0, 0)):
        me = bpy.data.meshes.new(name); me.from_pydata([p - V(piv) for p in s.v], [], s.f); me.update(); me.shade_smooth(); ob = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(ob); ob.location = piv
        a = me.color_attributes.new('Color', 'FLOAT_COLOR', 'POINT')
        for i, v in enumerate(me.vertices):
            k = .56 + .5 * max(0, v.normal.dot(LUZ) * .5 + .5) ** 1.3 if s.lum[i] else 1
            a.data[i].color = (*[min(1, x ** 1.55 * k) for x in s.c[i]], 1)
        return ob
def rejilla(n, m, fn, cierra=True):
    vs = [fn(i / (n - 1), j / m) for i in range(n) for j in range(m)]; f = []
    for i in range(n - 1):
        for j in range(m if cierra else m - 1): a, b = i * m + j, i * m + (j + 1) % m; f.append((a, b, b + m, a + m))
    return vs, f
MANCHAS = [(V((0, -.45, .9)).normalized(), .36), (V((.75, -.25, .6)).normalized(), .3), (V((-.75, -.2, .62)).normalized(), .32), (V((.35, .5, .8)).normalized(), .3), (V((-.4, .55, .75)).normalized(), .28), (V((.5, -.8, .38)).normalized(), .17), (V((-.5, -.8, .4)).normalized(), .16)]
def piel(p):
    d = p.normalized()
    for c, r in MANCHAS:
        if math.acos(max(-1, min(1, d.dot(c)))) < r * (1 + .22 * noise.noise(d * 4 + c * 7)): return MORADO
    return tuple(x * (1 + .1 * noise.noise(d * 5)) for x in CREMA)
def concha(g, sup):   # media cáscara con grosor: fuera piel, dentro morado
    s = 1 if sup else -1; alto = .92 if sup else .52
    def fuera(u, w): t = u * math.pi / 2; a = w * 2 * math.pi; r = math.cos(t); return V((r * math.cos(a) * 1.02, r * math.sin(a) * (1.06 if math.sin(a) < 0 else .92), s * alto * math.sin(t)))
    v, f = rejilla(44, 150, fuera); f = f if sup else [q[::-1] for q in f]
    g.add(v, f, [piel(p) if sup else (MORADO if noise.noise(p * 3.1) > .12 and p.z < -.12 else CREMA) for p in v])
    v2, f2 = rejilla(14, 48, lambda u, w: fuera(u, w) * .88); f2 = [q[::-1] for q in f2] if sup else f2; g.add(v2, f2, [MORADO2 if not sup else NEGRO] * len(v2))
    # labio
    def labio(u, w): a = u * 2 * math.pi; b = w * 2 * math.pi; c = fuera(0, u); n = V((math.cos(a), math.sin(a), 0)); return c * .955 + n * (.085 * math.cos(b)) + V((0, 0, s * .01 + .07 * math.sin(b)))
    v, f = rejilla(65, 12, labio); g.add(v, [q[::-1] for q in f], [(.95, .74, .55)] * len(v))
    # dientes en el frente
    n = 9 if sup else 7
    for i in range(n):
        a = -math.pi / 2 + (i - (n - 1) / 2) * (2.5 / n); c = V((math.cos(a) * .97, math.sin(a) * 1.02, 0)); L = (.3 if i % 2 == 0 else .2) * (1 if sup else .85); r = .085
        v, f = rejilla(7, 10, lambda u, w: c + V((math.cos(w * 6.2832) * r * (1 - u) ** .8 * 1.0, math.sin(w * 6.2832) * r * (1 - u) ** .8, -s * (u * L + .02) )) + V((-math.cos(a), -math.sin(a), 0)) * (.05 * u))
        g.add(v, f if not sup else [q[::-1] for q in f], [DIENTE] * len(v))
def hoja(g, base, dire, arriba, L, A, curva=.35, col=None):
    d = V(dire).normalized(); up = V(arriba); lado = d.cross(up).normalized(); up = lado.cross(d).normalized(); n, m = 9, 5; v, c = [], []
    for i in range(n):
        u = i / (n - 1); w = A * math.sin(math.pi * u ** .75) * (1 - u * .15); eje = V(base) + d * (L * u) + up * (curva * L * math.sin(u * 2.2) - .25 * L * u * u)
        for j in range(m): q = j / (m - 1) * 2 - 1; v.append(eje + lado * (w * q) + up * (abs(q) * w * .35)); k = 1 - abs(q) * .6; a = col or HOJA; c.append(tuple(a[x] * (1 - k * .5) + HOJA2[x] * k * .5 for x in range(3)))
    f = [(i * m + j, i * m + j + 1, (i + 1) * m + j + 1, (i + 1) * m + j) for i in range(n - 1) for j in range(m - 1)]
    g.add(v, f, c); g.add([p - up * .012 for p in v], [q[::-1] for q in f], [tuple(x * .75 for x in k) for k in c])
# --- cabeza: bisagra atrás (y = +.75)
BIS = (0, .72, 0); up, lo = G(), G(); concha(up, True); concha(lo, False)
v, f = rejilla(18, 32, lambda u, w: V((math.sin(u * math.pi) * math.cos(w * 6.2832) * .84, math.sin(u * math.pi) * math.sin(w * 6.2832) * .82 + .05, math.cos(u * math.pi) * .8 * (1 if u < .5 else .42) + .02))); up.add(v, [q[::-1] for q in f], [NEGRO] * len(v), False)
for x in (-.34, .34):   # ojos verdes que brillan dentro de la boca
    v, f = rejilla(9, 16, lambda u, w: V((x + math.sin(u * math.pi) * math.cos(w * 6.2832) * .17, -.62 + math.cos(u * math.pi) * .1, -.13 + math.sin(u * math.pi) * math.sin(w * 6.2832) * .19))); up.add(v, f, [OJO] * len(v), False)
for i in range(7): a = (i - 3) * .42; hoja(up, (math.sin(a) * .5, .55, .35 + math.cos(a) * .4), (math.sin(a) * .9, .55, math.cos(a) * .9), (0, .8, .2) if abs(a) < .1 else (0, 1, .3), .62, .2)
# cuello con collar de hojas (se queda con la mandíbula de abajo)
v, f = rejilla(8, 16, lambda u, w: V((math.cos(w * 6.2832) * (.34 - .12 * u), .72 + u * .5, math.sin(w * 6.2832) * (.34 - .12 * u) - .02))); lo.add(v, f, [RAIZ] * len(v))
for i in range(8): a = i / 8 * 6.2832; hoja(lo, (math.cos(a) * .24, .92, math.sin(a) * .24), (math.cos(a) * .8, -.35, math.sin(a) * .8), (0, -1, 0), .5, .16, .2, HOJA2 if i % 2 else HOJA)
def fijar(ob): return ob
A, B = up.obj('arriba', BIS), lo.obj('abajo', BIS)
# --- raíz: eje +Y de Blender (= -Z glTF) de 0 (cuello) a 14; radio ~ .2; el juego la dobla y solo enseña lo que ha salido
r = G(); LARGO = 20
for k in range(3):
    fase = k * 2.094
    def tr(u, w, k=k, fase=fase): y = u * LARGO; a = y * 1.25 + fase; R = .115 + .02 * math.sin(y * 2.1 + k); gr = (.125 if k else .15) * (1 + .13 * noise.noise(V((y * 1.7, k * 9, 0)))); b = w * 6.2832; n = V((math.cos(a), 0, math.sin(a))); return V((0, y, 0)) + n * R + n * (math.cos(b) * gr) + V((-math.sin(a), 0, math.cos(a))) * (math.sin(b) * gr)
    v, f = rejilla(170, 9, tr); r.add(v, f, [tuple(c * (1 + .25 * noise.noise(p * 3)) for c in ((RAIZ, RAIZ2, HOJA)[k])) for p in v])
y = .9
while y < LARGO - .4:
    a = random.random() * 6.2832; n = V((math.cos(a), 0, math.sin(a)))
    if random.random() < .5: hoja(r, V((0, y, 0)) + n * .18, n + V((0, -.7, 0)), (0, -1, 0), .62, .2, .2, HOJA2 if random.random() < .5 else HOJA)
    else:
        t = V((0, -1, 0)).cross(n); v, f = rejilla(5, 7, lambda u, w: V((0, y, 0)) + n * (.16 + u * .24) + V((0, -.1 * u * u, 0)) + (t * math.cos(w * 6.2832) + V((0, 1, 0)) * math.sin(w * 6.2832)) * (.07 * (1 - u))); r.add(v, [q[::-1] for q in f], [MORADO2] * len(v))
    y += random.uniform(.45, .8)
C = r.obj('raiz')
# normales hacia fuera
for ob in (A, B, C):
    m = bpy.data.materials.new('m_' + ob.name); m.use_nodes = True; n = m.node_tree.nodes; at = n.new('ShaderNodeVertexColor'); at.layer_name = 'Color'; m.node_tree.links.new(at.outputs[0], n['Principled BSDF'].inputs['Base Color']); ob.data.materials.append(m)
bpy.ops.export_scene.gltf(filepath=OUT, export_format='GLB', export_animations=False, export_yup=True, export_normals=False, export_texcoords=False, export_vertex_color='ACTIVE', export_all_vertex_colors=False)
print('OK', [(o.name, len(o.data.vertices)) for o in (A, B, C)])
