# Efectos de la colección de Superhéroes (Paira, Bushi y Peipo), renderizados en Blender (Cycles) como hojas de fotogramas con fondo transparente y contorno de cómic.
# Uso: python3 heroes_vfx.py <fuente.ttf> <carpeta> <efecto> [...]   efectos: ver TODO (al final). Salen <efecto>.webp en tira horizontal (fotogramas cuadrados).
import bpy, sys, math, os, numpy as np
from PIL import Image
TTF, OUT = sys.argv[1:3]; TAU = 2 * math.pi
lin = lambda h: tuple(((c / 12.92) if c <= .04045 else ((c + .055) / 1.055) ** 2.4) for c in (int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)))
PAL = {'paira': dict(osc='#4a14a8', col='#8a3cff', luz='#c99bff', am='#ffd21f', bl='#ffffff'), 'bushi': dict(osc='#7a0c34', col='#e01f5c', luz='#ff8fc4', am='#ffb84a', bl='#fff4ec'), 'peipo': dict(osc='#5a0a4a', col='#ff2f9a', luz='#ffa3dc', am='#ffc23a', bl='#ffffff'), 'artur': dict(osc='#0b5a2a', col='#2fe05a', luz='#b6ff8a', am='#ffb03a', bl='#ffffff')}
TINTA = '#17102a'
MATS = {}
def mat(h, luz=.62):   # color de cómic: mitad luz propia, mitad sombreado suave
    if (h, luz) in MATS: return MATS[h, luz]
    m = bpy.data.materials.new('m'); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); o = nt.nodes.new('ShaderNodeOutputMaterial'); a = nt.nodes.new('ShaderNodeAddShader')
    e = nt.nodes.new('ShaderNodeEmission'); d = nt.nodes.new('ShaderNodeBsdfDiffuse'); c = (*lin(h), 1); e.inputs[0].default_value = c; e.inputs[1].default_value = luz; d.inputs[0].default_value = c
    nt.links.new(e.outputs[0], a.inputs[0]); nt.links.new(d.outputs[0], a.inputs[1]); nt.links.new((e if luz >= 1 else a).outputs[0], o.inputs[0]); MATS[h, luz] = m; return m
def tinta():   # contorno: solo se ven las caras de atrás de una copia un poco más grande
    if 'tinta' in MATS: return MATS['tinta']
    m = bpy.data.materials.new('t'); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); o = nt.nodes.new('ShaderNodeOutputMaterial'); x = nt.nodes.new('ShaderNodeMixShader'); g = nt.nodes.new('ShaderNodeNewGeometry')
    e = nt.nodes.new('ShaderNodeEmission'); e.inputs[0].default_value = (*lin(TINTA), 1); t = nt.nodes.new('ShaderNodeBsdfTransparent'); nt.links.new(g.outputs['Backfacing'], x.inputs[0]); nt.links.new(t.outputs[0], x.inputs[1]); nt.links.new(e.outputs[0], x.inputs[2]); nt.links.new(x.outputs[0], o.inputs[0]); MATS['tinta'] = m; return m
def nuevo(el=90, esc=2.4, px=256, muestras=12):
    bpy.ops.wm.read_factory_settings(use_empty=True); MATS.clear(); s = bpy.context.scene; s.render.engine = 'CYCLES'; s.cycles.samples = muestras; s.cycles.use_denoising = False; s.cycles.max_bounces = 2; s.cycles.transparent_max_bounces = 24
    s.render.film_transparent = True; s.render.resolution_x = s.render.resolution_y = px; s.view_settings.view_transform = 'Standard'; s.render.threads_mode = 'FIXED'; s.render.threads = 2
    w = bpy.data.worlds.new('w'); s.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.12, .12, .14, 1)
    l = bpy.data.objects.new('l', bpy.data.lights.new('l', 'SUN')); l.data.energy = 1.5; l.data.angle = .3; l.rotation_euler = (math.radians(38), math.radians(-28), 0); s.collection.objects.link(l)
    c = bpy.data.cameras.new('c'); c.type = 'ORTHO'; c.ortho_scale = esc; o = bpy.data.objects.new('c', c); s.collection.objects.link(o); s.camera = o; a = math.radians(el); o.rotation_euler = (math.pi / 2 - a, 0, 0); o.location = (0, -8 * math.cos(a), 8 * math.sin(a)); return s
def malla(P, F, h, lin_=0, luz=.62, suave=True):
    me = bpy.data.meshes.new('m'); me.from_pydata([tuple(p) for p in P], [], F); me.update(); me.materials.append(mat(h, luz)); o = bpy.data.objects.new('m', me); bpy.context.scene.collection.objects.link(o)
    if suave: me.polygons.foreach_set('use_smooth', [True] * len(me.polygons))
    if lin_: contorno(o, lin_)
    return o
def contorno(o, g):
    q = o.copy(); q.data = o.data.copy(); bpy.context.scene.collection.objects.link(q); q.data.materials.clear(); q.data.materials.append(tinta()); d = q.modifiers.new('d', 'DISPLACE'); d.strength = g; d.mid_level = 0; return q
def rejilla(P):   # superficie cerrada a partir de una rejilla (n, m, 3) con la m en bucle y puntas cosidas
    n, m = P.shape[:2]; F = [(i * m + j, i * m + (j + 1) % m, (i + 1) * m + (j + 1) % m, (i + 1) * m + j) for i in range(n - 1) for j in range(m)]; return P.reshape(-1, 3), F + [tuple(range(m))[::-1], tuple((n - 1) * m + j for j in range(m))]
def cinta(centro, ancho, lado, grueso, h, lin_=0, luz=.62):   # cinta con sección de lente: centro (n,3), ancho (n), lado (n,3) unitario
    n = len(centro); T = np.gradient(centro, axis=0); T /= np.linalg.norm(T, axis=1)[:, None] + 1e-9; N = np.cross(T, lado); a = np.linspace(0, TAU, 12, endpoint=False)
    P = centro[:, None] + lado[:, None] * (np.cos(a)[None, :, None] * ancho[:, None, None]) + N[:, None] * (np.sin(a)[None, :, None] * (np.minimum(grueso, ancho * .7))[:, None, None]); return malla(*rejilla(P), h, lin_, luz)
def media_luna(a0, a1, R, W, pal, z=0, lin_=.035):   # tajo: tres capas (oscura, color, filo blanco) que se afinan en la cola
    t = np.linspace(0, 1, 40); an = a0 + (a1 - a0) * t; pf = np.sin(np.clip(t, 0, 1) ** 1.5 * math.pi) ** .75 * .98 + .02; rad = np.stack([np.cos(an), np.sin(an), 0 * an], 1)
    for f, d, h, g, zz, l in ((1, 0, pal['osc'], .05, 0, lin_), (.74, .16, pal['col'], .06, .05, 0), (.42, .44, pal['luz'], .06, .1, 0), (.17, .72, pal['bl'], .05, .15, 0)):
        c = rad * (R + W * pf * d)[:, None]; c[:, 2] += z + zz; cinta(c, np.maximum(W * pf * f, .003), rad, np.full(40, g), h, l, 1 if h == pal['bl'] else .62)
def bola(p, r, h, lin_=.03, seg=2, hondo=.9):
    if r < .012: return
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=seg + 1, radius=r, location=p); o = bpy.context.object; o.data.materials.append(mat(h, .4)); o.data.polygons.foreach_set('use_smooth', [True] * len(o.data.polygons)); c = contorno(o, lin_); e = bpy.context.scene.camera.rotation_euler[0]; c.location.y += hondo * math.sin(e); c.location.z -= hondo * math.cos(e)   # hondo > 0: el contorno solo se ve por fuera del grupo (una sola nube)
def esquirla(p, a, l, h, lin_=.025, plano=0):   # trozo puntiagudo que sale despedido
    if l < .02: return
    d = np.array([math.cos(a), math.sin(a), .0]); n = np.array([-d[1], d[0], 0]); z = np.array([0, 0, 1.]); p = np.array(p); V = [p + d * l, p + n * l * .3, p + z * l * .2, p - n * l * .3, p - z * l * .2, p - d * l * .55]; o = malla(V, [(0, 1, 2), (0, 2, 3), (0, 3, 4), (0, 4, 1), (5, 2, 1), (5, 3, 2), (5, 4, 3), (5, 1, 4)], h, lin_, suave=False)
def petalo(p, a, l, giro, h, lin_=.02):   # pétalo de loto curvado
    if l < .03: return
    t = np.linspace(0, 1, 9); w = l * .36 * np.sin(np.clip(t * .97 + .02, 0, 1) * math.pi) ** .8 * (1.25 - .5 * t); c = np.stack([(t - .5) * l, 0 * t, .28 * l * (2 * t - 1) ** 2], 1); s = np.tile([0, 1., 0], (9, 1))
    ca, sa = math.cos(giro), math.sin(giro); X = np.array([[1, 0, 0], [0, ca, -sa], [0, sa, ca]]); ca, sa = math.cos(a), math.sin(a); Z = np.array([[ca, -sa, 0], [sa, ca, 0], [0, 0, 1]]); M = Z @ X; cinta(c @ M.T + np.array(p), w, s @ M.T, np.full(9, .025 * l / .2), h, lin_)
def estrella(R, n, dd, g, h, z, gr, rng, bis=.01, luz=.62):
    c = bpy.data.curves.new('e', 'CURVE'); c.dimensions = '2D'; c.fill_mode = 'BOTH'; c.extrude = gr; c.bevel_depth = bis; s = c.splines.new('POLY'); s.points.add(2 * n - 1)
    for i in range(2 * n): r = R * (dd if i % 2 else 1 + .16 * math.sin(i * 2.4 + 1)) ; a = g + i * math.pi / n; s.points[i].co = (r * 1.22 * math.cos(a), r * math.sin(a), 0, 1)
    s.use_cyclic_u = True; c.materials.append(mat(h, luz)); o = bpy.data.objects.new('e', c); o.location.z = z; bpy.context.scene.collection.objects.link(o); return o
def texto(t, tam, h, z, gr, off, luz=.62, y=0):
    c = bpy.data.curves.new('t', 'FONT'); c.font = bpy.data.fonts.load(TTF, check_existing=True); c.body = t; c.size = tam; c.space_character = 1.12; c.align_x = 'CENTER'; c.align_y = 'CENTER'; c.extrude = gr; c.bevel_depth = .012; c.bevel_resolution = 2; c.offset = off; c.materials.append(mat(h, luz)); o = bpy.data.objects.new('t', c); o.location = (0, y, z); bpy.context.scene.collection.objects.link(o); return o
def palabra(t, p, semilla=0):   # onomatopeya en 3D sobre un estallido de cómic
    P = PAL[p]; s = nuevo(90, 3.05, 384, 24); rng = np.random.default_rng(semilla); g = .15 + semilla * .13; estrella(1.03, 11, .68, g, TINTA, -.4, .02, rng, luz=1); estrella(.95, 11, .68, g, P['osc'], -.3, .05, rng, .03); estrella(.92, 11, .68, g, P['col'], -.2, .05, rng, .03); estrella(.7, 11, .72, g + .1, P['am'], -.08, .04, rng, .03)
    for i in range(26):   # puntos de trama de tebeo
        a = i * 2.4; r = .2 + .5 * (i / 26) ** .5; x, y = 1.15 * r * math.cos(a), r * math.sin(a) - .05
        if abs(y) > .2: bpy.ops.mesh.primitive_circle_add(vertices=16, radius=.018 + .03 * (r - .2), fill_type='NGON', location=(x, y, .0)); bpy.context.object.data.materials.append(mat('#ff9a1f' if p == 'paira' else '#ff7a5a', 1))
    k = min(.98, 4.1 / len(t)); gr = bpy.data.objects.new('g', None); s.collection.objects.link(gr)
    for o in (texto(t, k, TINTA, .02, .03, .035, 1), texto(t, k, P['osc'], .1, .05, .0), texto(t, k, P['bl'], .22, .04, -.022, .8)): o.parent = gr
    gr.rotation_euler = (math.radians(-14), math.radians(9), math.radians(7)); yield
def tajo(p):   # golpe: la media luna barre de un lado a otro (la barriga mira hacia abajo = hacia el rival)
    P = PAL[p]; N = 8
    for i in range(N):
        nuevo(75, 2.7); k = (i + 1) / N; cab = math.pi * (1.02 - 1.08 * min(1, k * 1.5)); cola = math.pi * (1.02 - 1.08 * max(0, (k - .42) / .62) ** 1.3); f = 1 - .75 * max(0, (k - .55) / .45)
        media_luna(-cola, -cab, .84, .26 * f, P); rng = np.random.default_rng(3)
        for j in range(9):
            q = j / 9; a = -(cola + (cab - cola) * q); v = max(0, k - .15 - q * .25); r = 1.02 + v * .3 * rng.random(); l = .13 * math.sin(min(1, v * 1.35) * math.pi) * (.6 + rng.random() * .7)
            (petalo((r * math.cos(a), r * math.sin(a), .2), a + 1.2 + k * 3, l * 2, k * 5 + j, P['luz'] if j % 2 else P['col']) if p == 'bushi' else esquirla((r * math.cos(a), r * math.sin(a), .2), a, l, P['am'] if j % 2 else P['luz']))
        yield
def golpe(p):   # impacto: fogonazo, nubes de humo de cómic que se abren y trozos despedidos
    P = PAL[p]; N = 10
    for i in range(N):
        nuevo(60, 2.6); k = (i + .6) / N; rng = np.random.default_rng(8)
        if k < .4: q = k / .4; e = 1 - max(0, q - .55) / .45; [estrella(r * (.35 + .65 * min(1, q * 1.9)), 9, .5, .2 + q * .3, h, z, .03, rng, .02, 1) for r, h, z in ((1.02 * e, TINTA, .8), (.92 * e, P['am'], .9), (.55 * e, P['bl'], 1.0)) if r > .03]
        for j in range(20):
            a = j * 2.4 + rng.random() * .4; v = (.45 if j % 3 == 0 else .8) + rng.random() * .25; d = .92 * v * (1 - (1 - min(1, k * 1.15)) ** 2.4); r = .3 * (.6 + .6 * rng.random()) * math.sin(min(1, .2 + k * .84) * math.pi) ** .8
            bola((d * math.cos(a), d * math.sin(a), .1 + (.25 if j % 3 else -.1)), r, P['luz'] if j % 3 == 0 else P['bl'] if j % 5 == 0 else P['col'])
        for j in range(11):
            a = j * TAU / 11 + .2; d = .25 + 1.0 * (1 - (1 - k) ** 2) * (.7 + .3 * rng.random()); l = .2 * math.sin(min(1, .25 + k * .75) * math.pi); f = (d * math.cos(a), d * math.sin(a), .45)
            petalo(f, a + k * 4, l * 1.7, k * 6 + j, P['luz' if j % 2 else 'col']) if p == 'bushi' and j % 2 == 0 else esquirla(f, a, l, P['am' if j % 2 else 'luz'])
        yield
def nube(p):   # nubecilla de la carrera / deslizada
    P = PAL[p]; N = 8
    for i in range(N):
        nuevo(50, 2.2, 160); k = (i + .5) / N; rng = np.random.default_rng(4)
        for j in range(9): a = j * 2.4; d = (.15 + .06 * j) * (.5 + k); r = .32 * (.55 + .7 * rng.random()) * math.sin(min(1, .3 + k * .72) * math.pi) ** .8; bola((d * math.cos(a), d * math.sin(a) * .7, .1 + .5 * k * rng.random()), r, P['bl'] if j % 3 else P['luz'], .045)
        for j in range(4): a = j * TAU / 4 + .5; d = .3 + .65 * k; esquirla((d * math.cos(a), d * math.sin(a), .5), a, .17 * math.sin(min(1, .2 + k * .8) * math.pi), P['am'])
        yield
def giro(p):   # súper de Bushi: torbellino de energía con pétalos de loto
    P = PAL[p]; N = 14
    for i in range(N):
        nuevo(38, 3.3, 320); bpy.context.scene.camera.location.z += .5; k = (i + .5) / N; gr = min(1, k / .22); gr = 1 - (1 - gr) ** 2; fin = min(1, (1 - k) / .28); fi = -k * 11; t = np.linspace(0, 1, 60); rng = np.random.default_rng(2)
        for j in range(3):   # cintas que suben girando
            a = fi + j * TAU / 3 + t * 3.4; R = (1.05 - .42 * t) * gr; c = np.stack([R * np.cos(a), R * np.sin(a), t * 1.5 * gr + .05], 1); w = .23 * np.sin(np.clip(t * .96 + .02, 0, 1) * math.pi) ** .7 * fin + .003; up = np.tile([0, 0, 1.], (60, 1)); ex = np.stack([np.cos(a), np.sin(a), 0 * a], 1)
            cinta(c, w, up, np.full(60, .02), P['osc'], .022); cinta(c + ex * .012, w * .74, up, np.full(60, .022), P['col']); cinta(c + ex * .02 + up * (w * .2)[:, None], w * .36, up, np.full(60, .026), P['luz']); cinta(c + ex * .03 + up * (w * .35)[:, None], w * .13, up, np.full(60, .03), P['bl'], 0, 1)
        for j in range(2):   # filos a ras de suelo
            a = fi * 1.15 + j * math.pi; media_luna(a + 2.3, a, 1.12 * gr, .17 * fin * gr + .002, P, .04, .028)
        for j in range(16):   # pétalos
            q = (j * .618 + k * .9) % 1; a = fi * .8 + j * 2.4; R = (1.25 - .45 * q + .12 * math.sin(j)) * gr * (1 + .3 * (1 - fin)); petalo((R * math.cos(a), R * math.sin(a), .1 + q * 1.5), a + 1.6, .27 * fin * gr * (.7 + .5 * rng.random()), k * 9 + j, (P['luz'], P['col'], P['bl'], P['am'])[j % 4])
        yield
def onda(p):   # corte a distancia (habilidad de nivel 3): media luna con llamas y pétalos detrás. Bucle
    P = PAL[p]; N = 6
    for i in range(N):
        nuevo(60, 2.7, 320); k = i / N; media_luna(-math.pi * 1.0, 0, .72, .3, P, .1); rng = np.random.default_rng(6)
        media_luna(-math.pi * .93, -math.pi * .07, .52, .13, P, .02, .025)
        for j in range(13):   # lenguas de energía que quedan atrás
            a = -math.pi * (.06 + .88 * j / 12); f = .5 + .5 * math.sin(k * TAU + j * 2.1); x, y = .74 * math.cos(a), .74 * math.sin(a); L = (.5 + .45 * f) * math.sin(math.pi * (.12 + .76 * j / 12)); t = np.linspace(0, 1, 10)
            for w, h, z, l in ((.1, P['col'], .12, .022), (.05, P['luz'], .2, 0)): cinta(np.stack([x + .05 * np.sin(t * 5 + k * TAU + j) * t, y + t * L * (1 if l else .75), 0 * t + z], 1), w * (1 - t) ** .8 + .002, np.tile([1., 0, 0], (10, 1)), np.full(10, .03), h, l)
        for j in range(8): q = (j / 8 + k) % 1; x = (rng.random() - .5) * 1.5; petalo((x, -.35 + q * 1.2, .3), j + k * TAU, .24 * math.sin(q * math.pi), k * TAU + j, (P['luz'], P['am'], P['bl'])[j % 3])
        yield
TODO = {'h_clanc': lambda: palabra('¡CLANC!', 'artur', 0), 'h_crac': lambda: palabra('¡CRAC!', 'artur', 1), 'h_fuosh': lambda: palabra('¡FUOSH!', 'artur', 2), 'h_zas': lambda: palabra('¡ZAS!', 'paira', 0), 'h_pum': lambda: palabra('¡PUM!', 'paira', 1), 'h_bum': lambda: palabra('¡BUUM!', 'paira', 2), 'h_chas': lambda: palabra('¡CHAS!', 'bushi', 0), 'h_tajo': lambda: palabra('¡TAJO!', 'bushi', 1), 'h_chac': lambda: palabra('¡CHAC!', 'peipo', 0), 'h_zis': lambda: palabra('¡ZIS!', 'peipo', 1), 'h_boom': lambda: palabra('¡BOOM!', 'peipo', 2), 'h_fium': lambda: palabra('¡FIUUM!', 'bushi', 2),
        **{f'h_{f.__name__}_{p}': (lambda f=f, p=p: f(p)) for p in PAL for f in (tajo, golpe, nube, giro, onda)}}
for n in sys.argv[3:]:
    im = []; f = f'{OUT}/_{n}.png'
    for _ in TODO[n](): bpy.context.scene.render.filepath = f; bpy.ops.render.render(write_still=True); im.append(Image.open(f).convert('RGBA').copy())
    z = im[0].width; o = Image.new('RGBA', (z * len(im), z)); [o.paste(q, (i * z, 0)) for i, q in enumerate(im)]; o.save(f'{OUT}/{n}.webp', quality=88, method=6); os.remove(f); print('OK', n, len(im), z)
