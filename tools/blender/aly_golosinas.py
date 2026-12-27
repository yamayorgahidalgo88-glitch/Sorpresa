# Golosinas sueltas para el golpe y el súper de la skin «Aly Monstruo de chuches» (colores en los vértices, sin textura).
# Uso: blender -b -P aly_golosinas.py -- carpeta   → aly_d_caramelo.glb, aly_d_galleta.glb, aly_d_piruleta.glb, aly_d_gomita.glb
import bpy, math, sys, os, json, struct, random
from mathutils import Vector
OUT = sys.argv[-1]; random.seed(4)
def lin(c): return c / 12.92 if c <= .04045 else ((c + .055) / 1.055) ** 2.4
def hx(h): h = h.lstrip('#'); return [lin(int(h[i:i + 2], 16) / 255) for i in (0, 2, 4)]
def mx(a, b, t): return [a[i] + (b[i] - a[i]) * t for i in range(3)]
LUZ = Vector((-.4, .5, .77)).normalized()
def lit(c, n, amb=.66, k=.5):
    s = amb + k * max(0, n.normalized().dot(LUZ)); return [min(1, x * s) for x in c] + [1]
CREAM, RED, PINK, CACAO, CACAO2, BLUE = hx('#fff4e6'), hx('#f0203c'), hx('#ff6fc0'), hx('#2a1210'), hx('#4a2620'), hx('#35b8ff')
class M:
    def __init__(s): s.V, s.F, s.C = [], [], []
    def grid(s, fn, nu, nv, col):   # superficie u,v cerrada en u; fn -> (punto, normal)
        b = len(s.V); N = []
        for j in range(nv + 1):
            for i in range(nu):
                p, n = fn(i / nu, j / nv); N.append(Vector(n)); s.V.append(tuple(p)); s.C.append(lit(col(i / nu, j / nv), n))
        for j in range(nv):
            for i in range(nu):   # cada cara mira hacia donde dice su normal
                q = (b + j * nu + i, b + j * nu + (i + 1) % nu, b + (j + 1) * nu + (i + 1) % nu, b + (j + 1) * nu + i); w = [Vector(s.V[k]) for k in q]
                s.F.append(q if (w[2] - w[0]).cross(w[3] - w[1]).dot(sum((N[k - b] for k in q), Vector())) >= 0 else q[::-1])
    def ball(s, c, r, col, nu=20, nv=12):
        c = Vector(c); r = Vector(r)
        def fn(u, v):
            a, p = 2 * math.pi * u, math.pi * (v - .5); n = Vector((math.cos(p) * math.cos(a), math.cos(p) * math.sin(a), math.sin(p))); return c + Vector((n.x * r.x, n.y * r.y, n.z * r.z)), n
        s.grid(fn, nu, nv, col)
    def lathe(s, prof, col, nu=36):  # perfil [(r, z)] girado alrededor de Z
        def fn(u, v):
            i = min(len(prof) - 1, round(v * (len(prof) - 1))); r, z = prof[i]; q = prof[min(i + 1, len(prof) - 1)]; o = prof[max(i - 1, 0)]
            a = 2 * math.pi * u; d = Vector((q[0] - o[0], q[1] - o[1])); n = Vector((d.y * math.cos(a), d.y * math.sin(a), -d.x)); return Vector((r * math.cos(a), r * math.sin(a), z)), n if n.length else Vector((0, 0, 1))
        s.grid(fn, nu, len(prof) - 1, col)
    def save(s, name):
        bpy.ops.wm.read_factory_settings(use_empty=True)
        me = bpy.data.meshes.new(name); me.from_pydata(s.V, [], s.F); me.update(); at = me.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT')
        for i, c in enumerate(s.C): at.data[i].color = c
        me.color_attributes.active_color = at; ob = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(ob); ob.select_set(True); p = os.path.join(OUT, name + '.glb')
        bpy.ops.export_scene.gltf(filepath=p, export_format='GLB', use_selection=True, export_yup=False, export_normals=False, export_materials='NONE', export_vertex_color='ACTIVE')
        print(name, os.path.getsize(p) // 1024, 'KB')
# caramelo envuelto a rayas
m = M(); m.ball((0, 0, 0), (.3, .3, .3), lambda u, v: RED if math.sin(6 * math.tau * u + 9 * v) > 0 else CREAM, 36, 18)
for s in (-1, 1):
    def fn(u, v, s=s):
        a = math.tau * u; r = (.05 + .2 * v) * (1 + .22 * math.cos(8 * a) * v); return Vector((s * (.27 + .23 * v), r * math.cos(a), r * math.sin(a))), Vector((-.4 * s, math.cos(a), math.sin(a)))
    m.grid(fn, 32, 5, lambda u, v: mx(RED, CREAM, .5 + .5 * math.cos(8 * math.tau * u)))
m.save('aly_d_caramelo')
# galleta de chocolate con nata, mordida por los bordes
m = M(); dent = lambda a: 1 + .025 * math.cos(24 * a)
for z0, sg in ((.075, 1), (-.075, -1)):
    prof = [(.001, sg * .1), (.12, sg * .1), (.3, sg * .1), (.36, sg * .085), (.4, sg * .05), (.39, 0), (.001, 0)]
    def fn(u, v, prof=prof, z0=z0, sg=sg):
        i = round(v * (len(prof) - 1)); r, z = prof[i]; a = math.tau * u; r *= dent(a) if r > .3 else 1; return Vector((r * math.cos(a), r * math.sin(a), z0 + z)), Vector((math.cos(a) * (r > .33), math.sin(a) * (r > .33), sg * (1 if r < .37 else .3)))
    m.grid(fn, 72, 6, lambda u, v: CACAO2 if (v < .4 and math.cos(12 * math.tau * u) > .2) or v < .2 else CACAO)
m.lathe([(.001, .07), (.34, .07), (.37, .035), (.37, -.035), (.34, -.07), (.001, -.07)], lambda u, v: CREAM)
m.save('aly_d_galleta')
# piruleta de remolino con palo
m = M(); 
def disc(z, sg):
    def fn(u, v): a = math.tau * u; r = .36 * v; h = .09 * math.sqrt(max(0, 1 - v ** 3)); return Vector((r * math.cos(a), r * math.sin(a), sg * h)), Vector((math.cos(a) * v ** 4, math.sin(a) * v ** 4, sg))
    m.grid(fn, 90, 26, lambda u, v: mx(PINK, CREAM, 1 / (1 + math.exp(-14 * math.sin(3 * math.tau * u + 13 * v)))))
disc(0, 1); disc(0, -1)
def palo(u, v): a = math.tau * u; return Vector((.03 * math.cos(a), -.33 - .5 * v, .03 * math.sin(a))), Vector((math.cos(a), 0, math.sin(a)))
m.grid(palo, 10, 1, lambda u, v: CREAM); m.save('aly_d_piruleta')
# gominola de azúcar (osito no: gota con azúcar por encima)
m = M(); m.lathe([(.001, -.18), (.24, -.18), (.28, -.13), (.27, 0), (.22, .13), (.13, .21), (.001, .24)], lambda u, v: mx(BLUE, CREAM, .55 if random.random() < .3 else 0), 28); m.save('aly_d_gomita')
