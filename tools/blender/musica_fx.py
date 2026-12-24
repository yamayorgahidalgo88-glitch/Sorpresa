# Colección musical: efectos de Kairo productor y Treason jeque, y llave PROVISIONAL (el usuario pasará la suya).
# Uso: python3 musica_fx.py bestiario/assets → models/fx/fx_vinilo_{negra,roja,oro}.glb, models/fx/fx_nota.glb, models/kairo_altavoz.glb, models/llave_musica.glb, fx/disco_musica.webp, fx/aura_musica.webp
import bpy, sys, math, numpy as np
from mathutils import Matrix, Vector, Euler
OUT = sys.argv[1]; TAU = math.tau
NEGRO, GRIS, MOR, MOR2, ROSA, ORO, ORO2, BLANCO = (.10, .09, .15), (.2, .18, .28), (.45, .16, .9), (.25, .1, .5), (1, .3, 1), (1, .76, .2), (.8, .5, .1), (1, 1, 1)
piezas = []
def limpia(): global piezas; bpy.ops.wm.read_factory_settings(use_empty=True); piezas = []
def lin(c): c = np.asarray(c, float); return np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)
def pon(me, col, luz=1, M=Matrix()): piezas.append((me, np.array(col, float), luz, M))
def forma(pts, col, grueso=.05, bisel=.012, M=Matrix(), huecos=(), luz=1):   # silueta en XY con grosor (en Z) y canto redondeado
    cu = bpy.data.curves.new('c', 'CURVE'); cu.dimensions = '2D'; cu.fill_mode = 'BOTH'; cu.extrude = max(0, grueso / 2 - bisel); cu.bevel_depth = bisel; cu.bevel_resolution = 1; cu.offset = -bisel
    for q in [pts, *huecos]:
        sp = cu.splines.new('POLY'); sp.points.add(len(q) - 1); sp.use_cyclic_u = True
        for p, (x, y) in zip(sp.points, q): p.co = (x, y, 0, 1)
    ob = bpy.data.objects.new('c', cu); bpy.context.scene.collection.objects.link(ob); pon(bpy.data.meshes.new_from_object(ob.evaluated_get(bpy.context.evaluated_depsgraph_get())), col, luz, M)
def circ(r, n=40, x=0, y=0, ry=None): return [(x + r * math.cos(i / n * TAU), y + (ry or r) * math.sin(i / n * TAU)) for i in range(n)]
def rect(x0, y0, x1, y1, r=.02):
    r = min(r, abs(x1 - x0) / 2, abs(y1 - y0) / 2); return [(cx + r * math.cos(a), cy + r * math.sin(a)) for cx, cy, k in ((x1 - r, y1 - r, 0), (x0 + r, y1 - r, 1), (x0 + r, y0 + r, 2), (x1 - r, y0 + r, 3)) for a in [(k + j / 4) * math.pi / 2 for j in range(5)]]
def T(x=0, y=0, z=0, s=1, rx=0): return Matrix.Translation((x, y, z)) @ Matrix.Rotation(rx, 4, 'X') @ Matrix.Scale(s, 4)
def nota(col, g, M, luz=1):   # doble corchea, ancho ~.8, alto ~1, centrada
    a = .42; e = lambda x, y: [(x + .17 * math.cos(t) * math.cos(a) - .125 * math.sin(t) * math.sin(a), y + .17 * math.cos(t) * math.sin(a) + .125 * math.sin(t) * math.cos(a)) for t in [i / 20 * TAU for i in range(20)]]
    b = min(.015, g * .25)
    for q in (e(-.27, -.36), e(.25, -.26), rect(-.185, -.36, -.11, .4, .01), rect(.335, -.26, .41, .5, .01), [(-.185, .2), (.41, .3), (.41, .5), (-.185, .4)]): forma(q, col, g, b, M, luz=luz)
def exporta(ruta, fx):   # fx: colores tal cual (createFx los pasa a lineal); objeto (createProp): ya en lineal. La luz va pintada: en el juego no hay sombras
    L = Vector((-.35, .75, .6)).normalized(); vs, fs, cs, n0 = [], [], [], 0
    for me, col, luz, M in piezas:
        me.transform(M); me.update(); me.calc_loop_triangles(); vs += [tuple(v.co) for v in me.vertices]
        for t in me.loop_triangles:
            n = t.normal; fs.append([n0 + i for i in t.vertices])
            for i in t.vertices:
                nn = (Vector(n) * .6 + me.vertices[i].normal * .4).normalized() if luz else n; k = 1 if not luz else .66 + .42 * max(0, nn.dot(L)); c = np.clip(col * k + (.35 * max(0, nn.dot(L)) ** 14 if luz else 0), 0, 1); cs.append((*(c if fx else lin(c)), 1))
        n0 += len(me.vertices)
    m = bpy.data.meshes.new('m'); m.from_pydata([(x, -z, y) for x, y, z in vs], [], fs); m.update(); at = m.color_attributes.new('Col', 'FLOAT_COLOR', 'CORNER')
    for i, c in enumerate(cs): at.data[i].color = c
    mat = bpy.data.materials.new('m'); mat.use_nodes = True; nt = mat.node_tree; vc = nt.nodes.new('ShaderNodeVertexColor'); vc.layer_name = 'Col'; nt.links.new(vc.outputs['Color'], nt.nodes['Principled BSDF'].inputs['Base Color']); m.materials.append(mat)
    ob = bpy.data.objects.new('m', m); 
    for o in list(bpy.data.objects):
        if o is not ob: bpy.data.objects.remove(o)
    bpy.context.scene.collection.objects.link(ob); bpy.ops.export_scene.gltf(filepath=f'{OUT}/{ruta}', export_format='GLB', export_vertex_color='ACTIVE', export_all_vertex_colors=True, export_normals=False); print('OK', ruta, len(fs))
def aro(r0, r1, col, z=0, n=48, luz=1, g=.01, M=Matrix()): forma(circ(r1, n), col, g, .002, M @ T(z=z), [circ(r0, n)], luz)
def vinilo(base, surco, sello, tinta, z=.045, M=Matrix(), R=.5):   # de cara a +Z y -Z
    base = np.array(base); forma(circ(R, 48), base * .8, z, z * .3, M)
    for s in (1, -1):
        Q = M @ (Matrix() if s > 0 else Matrix.Rotation(math.pi, 4, 'Y'))
        for i in range(5):   # surcos con dos brillos opuestos
            r1 = R * (.93 - i * .115); r0 = r1 - R * .085; me = bpy.data.meshes.new('s'); n = 48; me.from_pydata([(r * math.cos(k / n * TAU), r * math.sin(k / n * TAU), z / 2 + .003) for r in (r0, r1) for k in range(n)], [], [])
            for lado in range(12):
                q = bpy.data.meshes.new('q'); ks = range(lado * 4, lado * 4 + 5); V = [(r * math.cos(k / n * TAU), r * math.sin(k / n * TAU), z / 2 + .003) for r in (r0, r1) for k in ks]; q.from_pydata(V, [], [(j, j + 5, j + 6, j + 1) for j in range(4)])
                b = max(0, math.cos((lado * 30 + 15 - 55) / 180 * math.pi * 2)) ** 3; pon(q, np.array(surco) * (.75 + .1 * (i % 2)) + b * .3, 0, Q)
        forma(circ(R * .36, 32), sello, .012, .003, Q @ T(z=z / 2 + .004)); nota(tinta, .02, Q @ T(z=z / 2 + .012, s=R * .42))
if len(sys.argv) < 3 or 'fx' in sys.argv[2]:
    for n, b, s, l, t in (('negra', NEGRO, (.24, .2, .34), ORO, NEGRO), ('roja', (.8, .1, .3), (.95, .2, .42), (1, .85, .9), (.75, .08, .28)), ('oro', (.95, .65, .12), (1, .78, .25), NEGRO, ORO)):
        limpia(); vinilo(b, s, l, t); exporta(f'models/fx/fx_vinilo_{n}.glb', True)
    limpia(); nota((.94, .94, .94), .16, Matrix()); exporta('models/fx/fx_nota.glb', True)
    # altavoz gigante sobre un disco de neón (la base mide 1,02 de ancho = 2 casillas, como el puño)
    limpia(); X = Matrix.Rotation(-math.pi / 2, 4, 'X')
    forma(circ(.51, 56), NEGRO, .03, .008, T(y=.015) @ X)
    for r, c in ((.47, MOR), (.4, MOR2), (.33, ROSA)): aro(r - .03, r, c, .017, luz=0, M=T(y=.015) @ X)
    P = T(0, .5, 0)
    forma(rect(-.29, -.47, .29, .47, .07), NEGRO, .36, .03, P); forma(rect(-.255, -.435, .255, .435, .05), GRIS, .02, .006, P @ T(z=.185))
    for y, r in ((-.17, .23), (.25, .125)):
        Q = P @ T(0, y, .2); aro(r * .86, r, ROSA, 0, luz=0, g=.03, M=Q); forma(circ(r * .86, 40), MOR2, .012, .003, Q); forma(circ(r * .66, 40), NEGRO, .03, .01, Q); aro(r * .4, r * .46, MOR, .02, luz=0, g=.01, M=Q); forma(circ(r * .32, 28), MOR, .07, .03, Q)
    for sx in (-1, 1): forma(rect(-.012, -.4, .012, .4, .01), ROSA, .02, .004, P @ T(sx * .272, 0, .19), luz=0)
    for sx in (-1, 1): nota(ORO, .06, P @ T(sx * .37, .28 * sx - .05, .08, .2))
    exporta('models/kairo_altavoz.glb', False)
if len(sys.argv) < 3 or 'llave' in sys.argv[2]:
    limpia(); vinilo(NEGRO, (.24, .2, .34), MOR, ORO, .09, T(0, .73, 0), .235)
    forma(circ(.27, 48), ORO, .13, .02, T(0, .73, 0), [circ(.222, 48)])
    for a in range(0, 360, 60): forma(circ(.03, 16), MOR, .16, .02, T(.27 * math.sin(math.radians(a)), .73 + .27 * math.cos(math.radians(a)), 0))
    forma(rect(-.085, .4, .085, .475, .02), ORO, .17, .02); forma(rect(-.045, .02, .045, .43, .02), MOR, .1, .02); forma(rect(-.07, 0, .07, .05, .02), ORO, .13, .02); forma(rect(-.065, .3, .065, .345, .015), ORO, .13, .015)
    for x in (-.018, .018): forma(rect(x - .004, .06, x + .004, .29, .004), ROSA, .112, .002, luz=0)
    # los dientes son una corchea doble tumbada
    nota(ORO, .3, T(.155, .155, 0, .29)); forma(rect(.03, .05, .1, .085, .01), ORO, .08, .012); forma(rect(.03, .2, .11, .235, .01), ORO, .08, .012)
    exporta('models/llave_musica.glb', False)
if len(sys.argv) < 3 or 'img' in sys.argv[2]:
    from PIL import Image, ImageDraw, ImageFilter
    N = 1024; im = Image.new('RGBA', (N, N)); d = ImageDraw.Draw(im); c = N / 2
    def o(r, f, w=0): d.ellipse((c - r, c - r, c + r, c + r), None if w else f, f if w else None, w)
    h = Image.new('RGBA', (N, N)); dh = ImageDraw.Draw(h); dh.ellipse((60, 60, N - 60, N - 60), None, (190, 60, 255, 255), 60); h = h.filter(ImageFilter.GaussianBlur(26))
    o(430, (24, 18, 40, 255)); [o(r, (62, 44, 104, 255), 7) for r in range(200, 400, 32)]
    b = Image.new('RGBA', (N, N)); db = ImageDraw.Draw(b)
    for a in (20, 200): db.pieslice((c - 400, c - 400, c + 400, c + 400), a, a + 34, (190, 150, 255, 95))
    im = Image.alpha_composite(im, b.filter(ImageFilter.GaussianBlur(10))); d = ImageDraw.Draw(im); o(436, (178, 70, 255, 255), 30); o(424, (255, 150, 255, 255), 9); o(185, (176, 60, 255, 255)); o(185, (255, 160, 255, 255), 10)
    for x, y in ((-62, 66), (58, 44)): d.ellipse((c + x - 38, c + y - 28, c + x + 38, c + y + 28), (255, 225, 90, 255))
    for x, y0, y1 in ((-34, -80, 66), (86, -102, 44)): d.rectangle((c + x - 10, c + y0, c + x + 10, c + y1), (255, 225, 90, 255))
    d.polygon([(c - 44, c - 84), (c + 96, c - 108), (c + 96, c - 64), (c - 44, c - 40)], (255, 225, 90, 255))
    Image.alpha_composite(h, im).resize((256, 256), Image.LANCZOS).save(f'{OUT}/fx/disco_musica.webp', quality=92, method=6)
    a = np.array(Image.open(f'{OUT}/fx/aura.webp').convert('RGBA')).astype(float); l = a[..., :3].min(-1) / 255; m = a[..., :3].mean(-1) / 255   # la misma aura, en morado y rosa neón
    t = np.clip((m - .45) / .5, 0, 1)[..., None]; a[..., :3] = 255 * ((1 - t) * np.array([.42, .1, .95]) + t * np.array([1, .55, 1])) * (1 - .0 * l[..., None]); Image.fromarray(a.clip(0, 255).astype(np.uint8)).save(f'{OUT}/fx/aura_musica.webp', quality=90, method=6)
