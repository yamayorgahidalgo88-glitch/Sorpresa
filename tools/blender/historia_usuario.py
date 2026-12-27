# Personajes y piezas de la historia sacados de los TRES lotes de modelos del usuario («Chibi Character Lineup», «Winter Heist Collection» y el del 25-12 con caballero, piratas…).
# Los lotes están pintados solo por delante: en los diálogos y los juegos se ven SIEMPRE de frente.
#   python3 -I historia_usuario.py <carpeta del lote> <salida> <trozos|foto|glb|pieza> nombre…     (trozos: separa cada lote en figuras .npz; ver parte.py en el propio archivo: separa())
import bpy, sys, os, math, json
import numpy as np
AQ = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, AQ)
from mathutils import Vector, Quaternion, Matrix
LOTE, OUT, MODO = sys.argv[1:4]; NOM = sys.argv[4:]
FILAS = {   # lote: [(z mín, z máx, nombres de izquierda a derecha)]
 'l1': [(.0, .9, 'rojo ninjaverde voley maestro ajedrez cascos sheriff ciber cientifico futbol'), (-.9, .0, 'monos kimono coleta bruja reina animadora ninjablanca verde tenis pirata')],
 'l2': [(.21, .9, 'mochila gorra viajera gorrolana crema croupier damaroja galan damanegra'), (-.068, .21, 'muneco ballesta canon bola fuerte diana criap reyp'), (-.403, -.068, 'caco capo forzudo encapuchado hawaiano portero agente calavera rosa villano'), (-.9, -.403, 'pedestal pino farol cartel estandarte cajan rocas cristales tocon barril')],
 'l3': [(.19, .9, 'caballero soldado cocinero bucanero piratesa hechicero fantasma reyfantasma'), (-.19, .19, 'robot minero reportera camarera forajido lenador princesa embozado aviador'), (-.9, -.19, 'samurai momia vampiro inventor bufon astronauta obrero vaquero india')]}   # lote del 25-12 («modelos para el modo historia»)
# l1: las figuras están pegadas unas a otras, así que el corte no es una recta: cada uno es una línea quebrada [(altura, x)…] de arriba abajo, medida en la vista de frente (1051 px por unidad), que rodea sombreros, coletas, capas y manos
CORTE = {'l1': {0: [[(0, 199)], [(0, 402), (122, 402), (128, 425), (232, 425), (238, 412)], [(0, 625), (236, 627), (246, 632), (256, 639), (274, 639), (284, 637), (287, 616), (292, 611), (300, 609), (310, 611), (320, 600)], [(0, 811), (322, 811), (326, 800)], [(0, 999), (288, 999), (290, 1009), (330, 1021), (350, 1030), (386, 1038), (392, 1020)], [(0, 1182), (140, 1182), (146, 1203)], [(0, 1396)], [(0, 1597)], [(0, 1791)]],
 1: [[(0, 218), (604, 218), (612, 210)], [(0, 397)], [(0, 609), (598, 609), (604, 596), (700, 596), (712, 594)], [(0, 832), (670, 832), (680, 814), (770, 814), (780, 826)], [(0, 1010), (742, 1010), (748, 995)], [(0, 1211)], [(0, 1397)], [(0, 1601)], [(0, 1791)]]}}
# y donde dos piezas se cruzan (el ala del sombrero de la bruja con la oreja de al lado…) decide el color: (fila, x0, x1, y0, y1, «morado» o «rosa», de quién es, y de quién si no)
CRUCE = [(1, 566, 612, 598, 708, 'morado', 3, 2), (1, 806, 842, 596, 700, 'morado', 3, 4), (1, 984, 1012, 742, 848, 'rosa', 5, 4)]
COLOR = {'morado': lambda c: (c[:, 2] > c[:, 1] * 1.35) & (c[:, 2] > c[:, 0] * 1.12), 'rosa': lambda c: (c[:, 0] > c[:, 1] * 1.7) & (c[:, 2] > c[:, 1] * 1.25)}
def separa(l):
    d = np.load(f'{LOTE}/{l}_malla.npz'); P, F, uv, fl = d['P'], d['F'], d['uv'], d['fl']; T = P[F]; c = T.mean(1); k = fl.max() + 1; cn = np.bincount(fl, minlength=k); cen = np.stack([np.bincount(fl, c[:, i], k) / np.maximum(cn, 1) for i in range(3)], 1)
    lo = np.full((k, 3), 9.); hi = np.full((k, 3), -9.); np.minimum.at(lo, fl, T.min(1)); np.maximum.at(hi, fl, T.max(1)); mid = (lo + hi) / 2
    for f, (z0, z1, N) in enumerate(FILAS[l]):
        N = N.split(); q = (mid[:, 2] > z0) & (mid[:, 2] <= z1)
        if l in CORTE:
            X, Y = (c[:, 0] - P[:, 0].min()) * 1050.9, (P[:, 2].max() - c[:, 2]) * 1050.9; cual = sum((X > np.interp(Y, *zip(*K))).astype(int) for K in CORTE[l][f]); dentro = q[fl]
            from PIL import Image; tx = np.asarray(Image.open(f'{LOTE}/{l}_tex.png').convert('RGB')).astype(float); u = uv.mean(1); co = tx[np.clip(((1 - u[:, 1]) * tx.shape[0]).astype(int), 0, tx.shape[0] - 1), np.clip((u[:, 0] * tx.shape[1]).astype(int), 0, tx.shape[1] - 1)]
            for ff, x0, x1, y0, y1, k, si, no in CRUCE:
                if ff == f:
                    z = (X > x0) & (X < x1) & (Y > y0) & (Y < y1); s = COLOR[k](co)
                    if k == 'morado': from scipy.spatial import cKDTree; i = np.nonzero(z)[0]; s[i] = s[i][cKDTree(c[i]).query(c[i], k=min(150, len(i)))[1]].mean(1) > .5
                    cual[z & s] = si; cual[z & ~s] = no
            if f == 0: cual[(cual == 3) & (X < 645) & ((Y > 280) & (Y < 293) & (X < 631) | (Y >= 293) & (Y < 330) & (np.hypot(X - 645, (Y - 304) * .95) > 21))] = -1   # mano del maestro, redondeada: la malla la fundió con la del balón
        else:
            gr = [i for i in np.nonzero(q)[0]]; gr = sorted(sorted(gr, key=lambda i: -cn[i])[:len(N)], key=lambda i: mid[i, 0]); a = np.zeros(k, int)
            for i in np.nonzero(q)[0]: a[i] = gr.index(i) if i in gr else min(range(len(gr)), key=lambda j: max(lo[gr[j], 0] - mid[i, 0], mid[i, 0] - hi[gr[j], 0], 0) * 9 + abs(mid[i, 0] - mid[gr[j], 0]))
            cual = a[fl]; dentro = q[fl]
        for j, n in enumerate(N):
            m = dentro & (cual == j)
            if n == 'maestro': m |= q[fl] & (Y > 236) & (Y < 290) & (X > 627 + (Y - 236) * .1) & (X < 645)   # el trozo de manga que comparte con el brazo de al lado (repintar_figuras.py lo pinta de rojo)
            if l in CORTE:   # al cortar por el hueco quedan trocitos del vecino: solo se guarda la pieza grande
                from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components
                G = F[m]; _, w = np.unique(np.round(P[G.ravel()] * 20000).astype(np.int64), axis=0, return_inverse=True); G = w.reshape(-1, 3); lab = connected_components(coo_matrix((np.ones(len(G) * 2), (np.r_[G[:, 0], G[:, 1]], np.r_[G[:, 1], G[:, 2]])), shape=(w.max() + 1,) * 2), directed=False)[1][G[:, 0]]; m[np.nonzero(m)[0][lab != np.bincount(lab).argmax()]] = False
            G = F[m]; u, inv = np.unique(G.ravel(), return_inverse=True); V = P[u]; print(n, m.sum(), V.min(0).round(3), V.max(0).round(3)); np.savez(f'{LOTE}/f_{n}.npz', V=V, F=inv.reshape(-1, 3).astype(np.int32), uv=uv[m], l=l)
import historia_fondos as h; sys.modules.setdefault("historia_usuario", sys.modules["__main__"])
import nieves_modelos as nm
from nieves_modelos import *
import nieves_modelos as nmod
P_ = nmod.P; ALT = 1.9
def textura(l):
    k = f'{l}_tex.png'; return bpy.data.images.get(k) or bpy.data.images.load(f'{LOTE}/{k}')
def figura(n, alto=ALT, tinte=None):   # carga una figura del lote: pies en z=0, mira a -Y
    d = np.load(f'{LOTE}/f_{n}.npz'); V = d['V'].astype(float); lo, hi = V.min(0), V.max(0); e = alto / (hi[2] - lo[2]); pie = V[V[:, 2] < lo[2] + (hi[2] - lo[2]) * .08]; cx = (pie[:, 0].min() + pie[:, 0].max()) / 2; cy = (pie[:, 1].min() + pie[:, 1].max()) / 2
    V = (V - (cx, cy, lo[2])) * e; me = bpy.data.meshes.new(n); F = d['F']; me.vertices.add(len(V)); me.vertices.foreach_set('co', V.ravel()); me.loops.add(F.size); me.loops.foreach_set('vertex_index', F.ravel()); me.polygons.add(len(F)); me.polygons.foreach_set('loop_start', np.arange(0, F.size, 3)); me.update(calc_edges=True); u = me.uv_layers.new(name='uv'); u.data.foreach_set('uv', d['uv'].ravel())
    lim = f'{LOTE}/f_{n}_lim.npz'; lim = np.load(lim) if os.path.exists(lim) and not os.environ.get('SINLIM') else None   # pintura limpia de costados y bordes (tools/limpiar_figuras.py)
    if lim: q = me.attributes.new('lim', 'FLOAT_COLOR', 'CORNER'); q.data.foreach_set('color', np.dstack([lim['col'], lim['mk']]).astype(np.float32).ravel())
    import bmesh
    b = bmesh.new(); b.from_mesh(me); bmesh.ops.remove_doubles(b, verts=b.verts, dist=alto * 1e-4); b.to_mesh(me); b.free(); me.polygons.foreach_set('use_smooth', [True] * len(me.polygons))
    m = bpy.data.materials.new('lote'); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); o = nt.nodes.new('ShaderNodeOutputMaterial'); t = nt.nodes.new('ShaderNodeTexImage'); t.image = textura(str(d['l'])); sale = t.outputs[0]
    if lim: at = nt.nodes.new('ShaderNodeAttribute'); at.attribute_name = 'lim'; mz = nt.nodes.new('ShaderNodeMix'); mz.data_type = 'RGBA'; nt.links.new(at.outputs['Alpha'], mz.inputs[0]); nt.links.new(sale, mz.inputs[6]); nt.links.new(at.outputs['Color'], mz.inputs[7]); sale = mz.outputs[2]
    if tinte: sale = tinte(nt, sale)
    df = nt.nodes.new('ShaderNodeBsdfDiffuse'); nt.links.new(sale, df.inputs[0]); nt.links.new(df.outputs[0], o.inputs[0]); m['sale'] = 1; me.materials.append(m); ob = bpy.data.objects.new(n, me); h.sc.collection.objects.link(ob); ob['lote'] = 1; PARTES.append((ob, 'fig')); return ob
ZN = []   # límites de zona de los tintes: al hornear la figura se escala a 1 de alto y hay que escalarlos igual
def matiz(de, a, ancho=.08, sat=1, val=1, smin=.25, zona=None):   # cambia un color (tono «de» 0-1) por otro; zona = (z mín, z máx, y máx) en la figura
    def f(nt, s):
        N = nt.nodes.new; L = nt.links.new; sp = N('ShaderNodeSeparateColor'); sp.mode = 'HSV'; L(s, sp.inputs[0]); r = N('ShaderNodeMath'); r.operation = 'COMPARE'; L(sp.outputs[0], r.inputs[0]); r.inputs[1].default_value = de; r.inputs[2].default_value = ancho; g = N('ShaderNodeMath'); g.operation = 'GREATER_THAN'; L(sp.outputs[1], g.inputs[0]); g.inputs[1].default_value = smin; k = N('ShaderNodeMath'); k.operation = 'MULTIPLY'; L(r.outputs[0], k.inputs[0]); L(g.outputs[0], k.inputs[1]); k = k.outputs[0]
        if zona:
            gm = N('ShaderNodeNewGeometry'); xz = N('ShaderNodeSeparateXYZ'); L(gm.outputs['Position'], xz.inputs[0])
            for i, op, v in ((2, 'GREATER_THAN', zona[0]), (2, 'LESS_THAN', zona[1])): q = N('ShaderNodeMath'); q.operation = op; L(xz.outputs[i], q.inputs[0]); q.inputs[1].default_value = v; ZN.append(q.inputs[1]); w = N('ShaderNodeMath'); w.operation = 'MULTIPLY'; L(k, w.inputs[0]); L(q.outputs[0], w.inputs[1]); k = w.outputs[0]
        cb = N('ShaderNodeCombineColor'); cb.mode = 'HSV'; cb.inputs[0].default_value = a
        for i, v in ((1, sat), (2, val)): q = N('ShaderNodeMath'); q.operation = 'MULTIPLY'; q.use_clamp = True; L(sp.outputs[i], q.inputs[0]); q.inputs[1].default_value = v; L(q.outputs[0], cb.inputs[i])
        mx = N('ShaderNodeMix'); mx.data_type = 'RGBA'; L(k, mx.inputs[0]); L(s, mx.inputs[6]); L(cb.outputs[0], mx.inputs[7]); return mx.outputs[2]
    return f
def luz():
    w = bpy.data.worlds.new('w'); w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (1, 1, 1, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .92; h.sc.world = w; h.sun((40, 0, -30), .55, '#fff4e0', 25)
def rejilla(L):   # hoja de control con las figuras tal cual
    for n in L:
        bpy.ops.wm.read_factory_settings(use_empty=True); h.sc = bpy.context.scene; PARTES.clear(); figura(n); luz(); retrato(n, f'{OUT}/{n}.png', 360, 8)
def retrato(n, f, px=640, mu=32, giro=0):
    from PIL import Image
    if giro:   # un poco de lado, mirando a la izquierda (el que habla enfrente)
        e = bpy.data.objects.new('e', None); h.sc.collection.objects.link(e)
        for o, _ in PARTES: o.parent = e
        e.rotation_euler = (0, 0, math.radians(giro))
    bpy.context.view_layer.update(); lo, hi = limites(); c = bpy.data.cameras.new('c'); c.type = 'ORTHO'; c.ortho_scale = max(hi[2] - lo[2], hi[0] - lo[0]) * 1.04; k = bpy.data.objects.new('c', c); k.location = ((lo[0] + hi[0]) / 2, -10, (lo[2] + hi[2]) / 2); k.rotation_euler = (math.pi / 2, 0, 0); h.sc.collection.objects.link(k); h.sc.camera = k
    s = h.sc; cic(mu); s.render.film_transparent = True; s.render.resolution_x = s.render.resolution_y = px; s.render.filepath = f'{OUT}/_{n}.png'; bpy.ops.render.render(write_still=True); im = Image.open(s.render.filepath); im = im.crop(im.getchannel('A').point(lambda v: 255 if v > 30 else 0).getbbox()); im.save(f, **({'quality': 90, 'method': 6} if f.endswith('webp') else {})); os.remove(s.render.filepath); print(n, im.size)
if __name__ == '__main__':
    if MODO == 'trozos': [separa(l) for l in NOM]
    elif MODO == 'hoja': rejilla(NOM)
    else: import historia_usuario_pj as pj; pj.nevado() if MODO == 'piezas' else pj.haz(MODO, NOM)
