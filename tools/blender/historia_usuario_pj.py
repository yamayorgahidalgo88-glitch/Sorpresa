# Quién es quién: figura del lote del usuario → personaje de la historia (y lo que se le añade). Modos: foto (webp del diálogo), glb (enemigo animado nv_*.glb), pieza (malla con color por vértice para los minijuegos)
import bpy, os, math, sys
import numpy as np
import __main__ as U
import nieves_modelos as nm
from nieves_modelos import *
h = nm.h; P = nm.P
# LOS PERSONAJES SON LAS FIGURAS DEL USUARIO TAL CUAL: nada de gorros, cascos, bigotes, armas ni piezas hechas en Blender (lo pidió el 25-12). Como mucho, un cambio de color.
F = lambda n, **k: (lambda: U.figura(n, **k))
# nombre: (cómo se monta, tipo de cuerpo: h=dos piernas, f=falda o pingüino, m=muñeco, t=arma)
QUIEN = {'furtivo': (F('forajido'), 'h'), 'furtivoG': (F('lenador'), 'h'), 'filib': (F('pirata'), 'h'), 'filibG': (F('bucanero'), 'f'), 'guardia': (F('caballero', tinte=U.matiz(.61, .985, .10, 1.0, .85, .5)), 'f'), 'fugado': (F('momia'), 'h'), 'fugadoG': (F('reyfantasma'), 'f'), 'jessviva': (F('piratesa'), 'h'), 'ciervo': (F('ciervo'), 'f'), 'arturo': (F('caballero'), 'f'),   # Los Sin Descanso (el mago es Ogul, el del juego)
 'pinche': (F('camarera'), 'h'), 'pincheG': (F('cocinero'), 'h'), 'gorron': (F('cascos'), 'h'), 'agente': (F('agente'), 'h'), 'cobrador': (F('galan'), 'h'), 'critica': (F('damanegra'), 'f'), 'clienta': (F('damaroja'), 'f'), 'cliente': (F('hawaiano'), 'h'), 'amigo': (F('crema'), 'h'),   # Fogón
 'enroque': (F('ajedrez'), 'h'), 'apeon': (F('bufon'), 'h'), 'acaballo': (F('vaquero'), 'h'), 'aalfil': (F('hechicero'), 'f'), 'atorre': (F('samurai'), 'f'), 'capataz': (F('obrero'), 'h'), 'carlh': (F('aviador'), 'h'), 'crupier': (F('croupier'), 'h'), 'colado': (F('vampiro'), 'f'), 'ladron': (F('caco'), 'h'), 'ganzua': (F('forzudo'), 'h'), 'donRuleta': (F('capo'), 'h'),   # casino
 'pinguJefe': (F('reyp'), 'f'), 'pingu': (F('criap', tinte=U.matiz(.55, .985, .07, 1.35, .95, .2, (.3, 1.06))), 'f'), 'cria': (F('criap'), 'f'), 'ninjaJefe': (F('maestro'), 'f'), 'ninjaV': (F('ninjaverde'), 'h'), 'ninja': (F('villano'), 'h'), 'ninjaK': (F('embozado'), 'f'), 'merc': (F('soldado'), 'h'), 'mercJefe': (F('sheriff'), 'h'), 'totem': (F('robot'), 'h'),   # nieves
 'profe': (F('cientifico'), 'h'), 'guia': (F('viajera'), 'h'), 'vecina': (F('verde'), 'h'), 'entrenador': (F('portero'), 'h'), 'nina': (F('kimono'), 'f'), 'maton': (F('gorra'), 'h'), 'matonA': (F('rojo'), 'h'), 'buscador': (F('minero'), 'h'),   # Paira y Profundidades
 'perrero': (F('obrero'), 'h'), 'bala': (F('astronauta'), 'h'), 'trape': (F('princesa'), 'f'), 'fuego': (F('inventor'), 'h'), 'dardos': (F('calavera'), 'h'), 'dardosG': (F('rosa'), 'h'), 'payaso': (F('bufon'), 'h'), 'fabuloso': (F('hechicero', tinte=U.matiz(.75, .40, .10, .9, .95, .3)), 'f'), 'abuela': (F('verde'), 'h'), 'barwinin': (F('rojo'), 'h'),   # El Gran Circo (a la abuela y a Barwinn de pequeño se les cambia el pelo en tools/circo_pelo.py)
 'guardiaC': (F('caballero', tinte=U.matiz(.61, .115, .10, 1.05, 1.25, .66)), 'f'), 'anciano': (F('maestro', tinte=U.matiz(.985, .60, .035, .9, 1.1, .6)), 'f'), 'damaC': (F('princesa', tinte=U.matiz(.61, .115, .10, .85, 1.2, .4)), 'f'), 'vecinoC': (F('crema'), 'h'), 'infra': (F('calavera', tinte=U.matiz(.75, .985, .10, 1.05, 1.1, .3)), 'h'), 'infraB': (F('bruja', tinte=U.matiz(.75, .985, .10, 1.05, 1.1, .3)), 'f'), 'infraG': (F('forzudo', tinte=U.matiz(.06, .99, .05, 1.35, .82, .2)), 'h'), 'cazaD': (F('forajido', tinte=U.matiz(.985, .77, .035, .85, .9, .6)), 'h'), 'cazaG': (F('lenador', tinte=U.matiz(.985, .77, .035, .85, .9, .55)), 'h'),   # Los Celestiales
 'muneco': (F('muneco'), 'm'), 'ballesta': (F('ballesta'), 't'), 'cristal': (F('cristales'), 't'), 'lanzabolas': (F('canon'), 't')}
for n in 'mochila cascos ciber futbol monos coleta bruja reina animadora tenis pirata gorrolana agente voley rojo reportera princesa aviador minero inventor lenador camarera soldado'.split(): QUIEN['g_' + n] = (F(n), 'h')
def pesos(co, tipo, B):   # suaves y con ángulos pequeños: nada se estira
    x, y, z = co.T; W = np.zeros((len(co), len(B))); I = B.index; s = lambda a, b, v: (lambda t: t * t * (3 - 2 * t))(np.clip((v - a) / (b - a), 0, 1))
    if tipo == 't': W[:, I('chest')] = 1; return W
    c = s(.20, .42, z); W[:, 0] = 1 - c; W[:, I('chest')] = c
    if tipo == 'm': return W
    if tipo == 'h':
        for sg, b in ((-1, 'leg.R'), (1, 'leg.L')): k = (1 - s(.10, .23, z)) * s(-.012, .012, x * sg); W *= (1 - k)[:, None]; W[:, I(b)] += k
    if 'head' in B: k = s(.53, .62, z); W *= (1 - k)[:, None]; W[:, I('head')] += k
    return W
def clips(n, tipo):
    X, Y, Z = nm.X, nm.Y, nm.Z
    if tipo == 't':
        q = [(0, P()), (.9, P(chest=[(Y, 4)])), (1.8, P(chest=[(Y, -4)])), (2.4, P())]; return {'idle': q, 'walk': q, 'cheer': q, 'attack': [(0, P()), (.08, P(0, -.05, chest=[(X, -12)])), (.2, P(0, -.03, chest=[(X, -5)])), (.45, P())]}
    if tipo == 'm': c = nm.tor('muneco'); c['attack'] = [(0, P()), (.15, P(0, -.03, chest=[(Y, -14), (X, -6)])), (.27, P(0, .06, root=[(X, 10)], chest=[(Y, 14), (X, 8)])), (.4, P(0, .05, root=[(X, 7)], chest=[(Y, 8)])), (.6, P())]; return c
    d = tipo == 'f'; lg = lambda a: {} if d else dict(leg_R=[(X, -a)], leg_L=[(X, a)]); t = 7 if d else 4
    c = {'idle': [(0, P()), (.8, P(-.004, chest=[(X, 1.5)], head=[(X, 2.5)])), (1.6, P())], 'walk': [(0, P(root=[(Z, t)], **lg(24))), (.15, P(.035)), (.3, P(root=[(Z, -t)], **lg(-24))), (.45, P(.035)), (.6, P(root=[(Z, t)], **lg(24)))],
         'attack': [(0, P()), (.13, P(0, -.03, chest=[(Y, -18), (X, -5)], head=[(Y, 10)])), (.23, P(0, .07, root=[(X, 10)], chest=[(Y, 18), (X, 6)], head=[(Y, -10)])), (.35, P(0, .05, root=[(X, 7)], chest=[(Y, 10)])), (.55, P())],
         'cheer': [(0, P()), (.2, P(.11, chest=[(X, -5)], head=[(X, -6)])), (.42, P()), (.62, P(.09, root=[(Z, 5)], head=[(X, -6)])), (.86, P())]}
    return c
def baja(n, caras, TEX):   # malla ligera + textura horneada de la figura (y de lo añadido); devuelve el objeto y qué trozos son de cada hueso
    dg = bpy.context.evaluated_depsgraph_get(); lo, hi = limites(); al = hi[2] - lo[2]; [setattr(q, 'default_value', q.default_value / al) for q in U.ZN]; esc = Matrix.Scale(1 / al, 4) @ Matrix.Translation((0, 0, -lo[2])); alta = []; b_ = []
    for o, b in PARTES: me = bpy.data.meshes.new_from_object(o.evaluated_get(dg)); me.transform(esc @ o.matrix_world); (o.matrix_world.determinant() < 0) and me.flip_normals(); q = bpy.data.objects.new('p', me); h.sc.collection.objects.link(q); q['hueso'] = b; q['lote'] = o.get('lote', 0); alta.append(q)
    for o, _ in PARTES: bpy.data.objects.remove(o)
    def sel(L): bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in L]; bpy.context.view_layer.objects.active = L[0]
    im = bpy.data.images.new('tex', TEX, TEX); obs = []; ex = sum(sum(len(p.vertices) - 2 for p in q.data.polygons) for q in alta if not q['lote'])
    for q in alta:
        l = q.copy(); l.data = q.data.copy(); h.sc.collection.objects.link(l); t = len(l.data.polygons); meta = caras if q['lote'] else t * min(1, 3500 / max(ex, 1))
        if t > meta: d = l.modifiers.new('d', 'DECIMATE'); d.ratio = meta / t; sel([l]); bpy.ops.object.modifier_apply(modifier='d')
        while l.data.uv_layers: l.data.uv_layers.remove(l.data.uv_layers[0])
        l.data.uv_layers.new(name='uv'); vg = l.vertex_groups; g = vg.new(name=q['hueso']); g.add(list(range(len(l.data.vertices))), 1, 'REPLACE'); obs.append(l)
    for q in obs:
        m = bpy.data.materials.new('h'); m.use_nodes = True; t = m.node_tree.nodes.new('ShaderNodeTexImage'); t.image = im; m.node_tree.nodes.active = t; q.data.materials.clear(); q.data.materials.append(m); [setattr(p, 'material_index', 0) for p in q.data.polygons]
    sel(obs); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=R(60), island_margin=.008, area_weight=0); bpy.ops.object.mode_set(mode='OBJECT'); cic(10); s = h.sc; s.render.bake.use_clear = False; s.render.bake.margin = 2; s.cycles.use_denoising = False
    for a, l in zip(alta, obs):   # del lote solo el color (la luz ya viene pintada); de lo añadido, color y luz
        for o in alta + obs: o.hide_render = o not in (a, l)
        sel([l]); a.select_set(True)
        if a['lote']: bpy.ops.object.bake(type='DIFFUSE', pass_filter={'COLOR'}, use_selected_to_active=True, cage_extrusion=.02, max_ray_distance=.05, margin=5, use_clear=False)
        else: s.cycles.samples = 40; bpy.ops.object.bake(type='COMBINED', use_selected_to_active=True, cage_extrusion=.01, max_ray_distance=.03, margin=5, use_clear=False); s.cycles.samples = 10
    for o in alta: bpy.data.objects.remove(o)
    from PIL import Image; T_ = f'{U.OUT}/{n}_t'; im.filepath_raw = T_ + '.png'; im.file_format = 'PNG'; im.save(); Image.open(T_ + '.png').convert('RGB').save(T_ + '.jpg', quality=90); j = bpy.data.images.load(T_ + '.jpg'); fm = bpy.data.materials.new('Material_0'); fm.use_nodes = True; t = fm.node_tree.nodes.new('ShaderNodeTexImage'); t.image = j; fm.node_tree.links.new(t.outputs[0], fm.node_tree.nodes['Principled BSDF'].inputs['Base Color'])
    for q in obs: q.hide_render = False; q.data.materials.clear(); q.data.materials.append(fm); q.data.polygons.foreach_set('use_smooth', [True] * len(q.data.polygons))
    sel(obs); (len(obs) > 1 and bpy.ops.object.join()); ob = bpy.context.view_layer.objects.active; ob.name = 'geometry_0'; return ob, esc, sel
def glb(n, tipo, caras=6500, TEX=768):
    ob, esc, sel = baja(n, caras, TEX); B = ['root', 'chest'] + ([] if tipo in 'tm' else ['head']) + (['leg.L', 'leg.R'] if tipo == 'h' else []); JO = {'chest': (0, 0, .24), 'head': (0, 0, .56), 'leg.L': (.09, 0, .2), 'leg.R': (-.09, 0, .2)}
    co = np.zeros(len(ob.data.vertices) * 3); ob.data.vertices.foreach_get('co', co); co = co.reshape(-1, 3); W = pesos(co, tipo, B); rig_ = {}
    gi = {g.index: g.name for g in ob.vertex_groups}; de = [gi[v.groups[0].group] for v in ob.data.vertices]; ob.vertex_groups.clear(); extra = [b for b in J if b in de]
    for i, b in enumerate(de):
        if b != 'fig': W[i] = 0; b in B and W[i].__setitem__(B.index(b), 1)
    for k, b in enumerate(B):
        g = ob.vertex_groups.new(name=b); [g.add([int(i)], float(W[i, k]), 'REPLACE') for i in np.nonzero(W[:, k] > .001)[0]]
    for b in extra: g = ob.vertex_groups.new(name=b); g.add([i for i, q in enumerate(de) if q == b], 1, 'REPLACE'); JO[b] = tuple(esc @ Vector(J[b])); B.append(b)
    ad = bpy.data.armatures.new('rig'); arm = bpy.data.objects.new('rig', ad); h.sc.collection.objects.link(arm); sel([arm]); bpy.ops.object.mode_set(mode='EDIT')
    for b in B: e = ad.edit_bones.new(b); e.head = JO.get(b, (0, 0, 0)); e.tail = e.head + Vector((0, 0, .08))
    for b in B[1:]: ad.edit_bones[b].parent = ad.edit_bones['head' if b in extra else 'chest' if b == 'head' else 'root']
    bpy.ops.object.mode_set(mode='OBJECT'); ob.parent = arm; md = ob.modifiers.new('a', 'ARMATURE'); md.object = arm; arm.animation_data_create(); CL = clips(n, tipo); CL['super'] = CL['attack']; fps = h.sc.render.fps = 60; V = lambda g: Vector((g[0], -g[2], g[1]))
    for c, ks in CL.items():
        ac = bpy.data.actions.new(c); arm.animation_data.action = ac
        for t, k in ks:
            for pb in arm.pose.bones:
                pb.rotation_mode = 'QUATERNION'; q = Quaternion()
                for eje, g in k.get(pb.name, []): q = q @ Quaternion(V(eje), R(g))
                m = pb.bone.matrix_local.to_quaternion(); pb.rotation_quaternion = m.inverted() @ q @ m; pb.keyframe_insert('rotation_quaternion', frame=t * fps)
                if pb.name == 'root': pb.location = m.inverted() @ V(k.get('loc', (0, 0, 0))); pb.keyframe_insert('location', frame=t * fps)
        tr = arm.animation_data.nla_tracks.new(); tr.name = c; tr.strips.new(c, 0, ac); arm.animation_data.action = None; tr.mute = True
    sel([ob, arm]); f = nm.A + f'models/nv_{n}.glb'; bpy.ops.export_scene.gltf(filepath=f, export_format='GLB', use_selection=True, export_animations=True, export_animation_mode='NLA_TRACKS', export_image_format='JPEG', export_jpeg_quality=88, export_force_sampling=True, export_frame_step=2); print(n, os.path.getsize(f) // 1024, 'KB', len(ob.data.polygons), 'caras')
GIRO = {n: 0 for n in 'arturo guardia jessviva filibG furtivo furtivoG fugado fugadoG buscador pinche pincheG capataz carlh colado merc totem perrero bala trape fuego dardos dardosG payaso fabuloso abuela barwinin guardiaC anciano damaC vecinoC infra infraB infraG cazaD cazaG'.split()}   # el lote nuevo, de frente del todo: la pintura sale más limpia
def haz(modo, L):   # una figura por proceso (los materiales se guardan en caché)
    for n in L[:1]:
        bpy.ops.wm.read_factory_settings(use_empty=True); h.sc = bpy.context.scene; h.FOG = None; PARTES.clear(); J.clear(); random.seed(3); f, t = QUIEN[n]; f(); U.luz()
        if modo == 'foto': U.retrato(n, os.environ.get('SALE', nm.A + 'historia/') + f'{n}.webp', 640, 40, float(os.environ.get('GIRO', GIRO.get(n, 0 if n.startswith('g_') else -12))))
        else: glb(n, t)
# ---------------------------------------------------------------- piezas de nieve de los minijuegos: hist_nevado.glb (geometrías con UV) + hist_nevado.webp (una sola textura para todas)
PIEZAS = {'bola': (1.0, 900), 'diana': (1.45, 1800), 'criap': (1.3, 2200), 'reyp': (1.6, 2600), 'fuerte': (1.1, 2400), 'rocas': (.95, 1400), 'tocon': (.95, 1200), 'cajan': (1.1, 1500), 'barril': (1.1, 1600), 'pino': (2.0, 1700), 'farol': (1.8, 1800), 'cartel': (1.4, 1400), 'estandarte': (1.7, 1700), 'pedestal': (1.2, 1500), 'cristales': (1.5, 1200), 'canon': (1.3, 2600), 'ballesta': (1.0, 2200)}
def nevado(TEX=2048):
    import bmesh
    from PIL import Image
    bpy.ops.wm.read_factory_settings(use_empty=True); h.sc = bpy.context.scene; h.FOG = None; alta = []; obs = []
    def sel(L): bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in L]; bpy.context.view_layer.objects.active = L[0]
    for i, (n, (al, c)) in enumerate(PIEZAS.items()):
        o = U.figura(n, al)
        if n == 'bola':   # la bola que se lanza va sin el montoncito del suelo
            V = np.array([v.co for v in o.data.vertices]); q = V[V[:, 2] > al * .45]; ce = np.linalg.lstsq(np.c_[2 * q, np.ones(len(q))], (q ** 2).sum(1), rcond=None)[0]; r = math.sqrt(ce[3] + (ce[:3] ** 2).sum()); b = bmesh.new(); b.from_mesh(o.data); bmesh.ops.delete(b, geom=[v for v in b.verts if (v.co - Vector(ce[:3])).length > r * 1.05], context='VERTS'); bmesh.ops.translate(b, verts=b.verts, vec=-Vector(ce[:3])); bmesh.ops.scale(b, verts=b.verts, vec=(.5 / r,) * 3); b.to_mesh(o.data); b.free()
        l = o.copy(); l.data = o.data.copy(); h.sc.collection.objects.link(l); d = l.modifiers.new('d', 'DECIMATE'); d.ratio = c / len(l.data.polygons); sel([l]); bpy.ops.object.modifier_apply(modifier='d'); l.data.uv_layers.remove(l.data.uv_layers[0]); l.data.uv_layers.new(name='uv'); l.name = l.data.name = 'n_' + n; o.location.x = l.location.x = i * 5; alta.append(o); obs.append(l)
    im = bpy.data.images.new('tex', TEX, TEX)
    for q in obs: m = bpy.data.materials.new('h'); m.use_nodes = True; t = m.node_tree.nodes.new('ShaderNodeTexImage'); t.image = im; m.node_tree.nodes.active = t; q.data.materials.clear(); q.data.materials.append(m)
    sel(obs); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=R(60), island_margin=.0015, area_weight=0); bpy.ops.object.mode_set(mode='OBJECT'); cic(6); h.sc.cycles.use_denoising = False
    for a, l in zip(alta, obs): sel([l]); a.select_set(True); bpy.ops.object.bake(type='DIFFUSE', pass_filter={'COLOR'}, use_selected_to_active=True, cage_extrusion=.03, max_ray_distance=.08, margin=4, use_clear=False); a.hide_render = True
    f = f'{U.OUT}/nevado.png'; im.filepath_raw = f; im.file_format = 'PNG'; im.save(); Image.open(f).convert('RGB').resize((1024, 1024), Image.LANCZOS).save(nm.A + 'models/hist_nevado.webp', quality=88, method=6)
    for q in obs: q.location.x = 0; q.data.materials.clear(); q.data.polygons.foreach_set('use_smooth', [True] * len(q.data.polygons)); q.name = q.name.split('.')[0]
    sel(obs); bpy.ops.export_scene.gltf(filepath=nm.A + 'models/hist_nevado.glb', export_format='GLB', use_selection=True, export_animations=False); print('nevado', os.path.getsize(nm.A + 'models/hist_nevado.glb') // 1024, 'KB')
