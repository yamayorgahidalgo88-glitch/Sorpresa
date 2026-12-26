# Duno, inventor del fuego: separa la bola de fuego de su mano izquierda (se lanza en el básico), tapa los dos huecos y la guarda aparte con su textura (512 px).
# Uso: python3.11 -I duno_fuego_cortar.py modelo_normalizado.glb cuerpo.glb bola.glb
import bpy, bmesh, sys, numpy as np
from mathutils import Vector
SRC, OUT, OUTB = sys.argv[-3:]
bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=SRC)
ob = next(o for o in bpy.data.objects if o.type == 'MESH'); bpy.context.view_layer.objects.active = ob; ob.select_set(True); bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
img = next(n.image for n in ob.data.materials[0].node_tree.nodes if n.type == 'TEX_IMAGE'); w, h = img.size; px = np.array(img.pixels[:], dtype=np.float32).reshape(h, w, -1)[..., :3]
bm = bmesh.new(); bm.from_mesh(ob.data); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5); bmesh.ops.triangulate(bm, faces=bm.faces); bm.faces.ensure_lookup_table(); uvl = bm.loops.layers.uv.active
C = np.array([[v.co.to_tuple() for v in f.verts] for f in bm.faces]).mean(1); G = np.stack([C[:, 0], C[:, 2], -C[:, 1]], 1)
uv = np.array([np.mean([l[uvl].uv for l in f.loops], axis=0) for f in bm.faces]); K = px[np.clip((uv[:, 1] % 1 * (h - 1)).astype(int), 0, h - 1), np.clip((uv[:, 0] % 1 * (w - 1)).astype(int), 0, w - 1)]
r, g, b = K.T; zona = (np.abs(G[:, 0] - .265) < .125) & (G[:, 1] > .5) & (G[:, 1] < .84) & (G[:, 2] > -.05)
fuego = (r > .62) & (r - b > .28); blanco = (np.minimum(np.minimum(r, g), b) > .6) & (G[:, 1] > .54)
m = zona & (fuego | blanco)
nb = [[e2.index for e in f.edges for e2 in e.link_faces if e2 is not f] for f in bm.faces]
for _ in range(12): q = np.array([m[n].mean() if n else 0 for n in nb]); m = zona & (m & (q > .34) | (q > .6))
best = []; seen = np.zeros(len(m), bool)
for i in np.where(m)[0]:
    if seen[i]: continue
    st, comp = [i], []; seen[i] = True
    while st:
        k = st.pop(); comp.append(k)
        for j in nb[k]:
            if m[j] and not seen[j]: seen[j] = True; st.append(j)
    if len(comp) > len(best): best = comp
m[:] = False; m[best] = True; print('caras bola', m.sum(), 'caja', G[m].min(0).round(3), G[m].max(0).round(3), 'color medio', K[m].mean(0).round(2))
B0, B1 = G[m].min(0), G[m].max(0); ce = np.array([(B0[0] + B1[0]) / 2, B0[1] + .105, (B0[2] + B1[2]) / 2]); resto = m | (zona & ~m & (np.linalg.norm(G - ce, axis=1) < .118) & (G[:, 1] > .537))   # y las rebabas que quedan de pie en la palma
print('rebabas', resto.sum() - m.sum())
def busca(c): d = np.abs(px[::4, ::4] - np.array(c)).sum(2); y, x = np.unravel_index(d.argmin(), d.shape); return ((x * 4 + .5) / w, (y * 4 + .5) / h)
def saca(quita, color, nombre):
    b2 = bmesh.new(); b2.from_mesh(me0); b2.faces.ensure_lookup_table(); bmesh.ops.delete(b2, geom=[f for f in b2.faces if quita[f.index]], context='FACES'); u = b2.loops.layers.uv.active; n0 = set(b2.faces)
    for _ in range(3): bmesh.ops.smooth_vert(b2, verts=[v for v in b2.verts if v.is_boundary], factor=.5, use_axis_x=True, use_axis_y=True, use_axis_z=True)
    vis = set(); islas = []   # fuera los trocitos sueltos
    for f in b2.faces:
        if f in vis: continue
        st, co = [f], []; vis.add(f)
        while st:
            q = st.pop(); co.append(q)
            for e in q.edges:
                for g2 in e.link_faces:
                    if g2 not in vis: vis.add(g2); st.append(g2)
        islas.append(co)
    islas.sort(key=len); print('islas', [len(i) for i in islas][-6:]); bmesh.ops.delete(b2, geom=[f for i in islas[:-1] for f in i], context='FACES')
    bor = {e for e in b2.edges if e.is_boundary}   # cada hueco se cierra con un abanico desde su centro (holes_fill falla si el borde se toca a sí mismo)
    while bor:
        st = [bor.pop()]; co = []
        while st:
            e = st.pop(); co.append(e)
            for v in e.verts:
                for e2 in v.link_edges:
                    if e2 in bor: bor.discard(e2); st.append(e2)
        vs = {v for e in co for v in e.verts}; ct = b2.verts.new(sum((v.co for v in vs), Vector()) / len(vs))
        for e in co: b2.faces.new((e.verts[0], e.verts[1], ct))
    b2.normal_update(); nu = [f for f in b2.faces if f not in n0]; bmesh.ops.triangulate(b2, faces=nu); c = busca(color); k = 0
    for f in b2.faces:
        if f not in n0:
            k += 1
            for l in f.loops: l[u].uv = c
    bmesh.ops.recalc_face_normals(b2, faces=b2.faces); me = bpy.data.meshes.new(nombre); b2.to_mesh(me); b2.free(); me.materials.append(ob.data.materials[0]); o = bpy.data.objects.new(nombre, me); bpy.context.scene.collection.objects.link(o)
    for p in me.polygons: p.use_smooth = True
    print(nombre, len(me.polygons), 'tapa', k); return o
me0 = bpy.data.meshes.new('t'); bm.to_mesh(me0); bm.free()
cuerpo = saca(resto, tuple(np.median(K[(np.abs(G[:, 0] - .3) < .07) & (G[:, 1] > .42) & (G[:, 1] < .54) & (G[:, 2] > .15) & (r < .5)], axis=0)), 'cuerpo'); bola = saca(~m, (.97, .66, .13), 'bola'); bpy.data.objects.remove(ob)
def solo(o):
    for x in bpy.data.objects: x.select_set(x is o)
    bpy.context.view_layer.objects.active = o
solo(cuerpo); bpy.ops.export_scene.gltf(filepath=OUT, use_selection=True, export_format='GLB', export_image_format='AUTO', export_normals=False)
# bola: centrada, de alto 1, con su propia textura
solo(bola); V = np.array([v.co for v in bola.data.vertices]); lo, hi = V.min(0), V.max(0); s = 1 / (hi[2] - lo[2])
for v in bola.data.vertices: v.co = [(v.co[i] - (lo[i] + hi[i]) / 2) * s for i in range(3)]
md = bola.modifiers.new('d', 'DECIMATE'); md.ratio = min(1, 3000 / len(bola.data.polygons)); bpy.ops.object.modifier_apply(modifier='d')
v0 = bola.data.uv_layers.active.name; nu = bola.data.uv_layers.new(name='N'); bola.data.uv_layers.active = nu; bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=1.15, island_margin=.012); bpy.ops.object.mode_set(mode='OBJECT')
mt = bpy.data.materials.new('b'); mt.use_nodes = True; nt = mt.node_tree; nt.nodes.clear(); sa = nt.nodes.new('ShaderNodeOutputMaterial'); em = nt.nodes.new('ShaderNodeEmission'); ti = nt.nodes.new('ShaderNodeTexImage'); ti.image = img; um = nt.nodes.new('ShaderNodeUVMap'); um.uv_map = v0
nt.links.new(um.outputs[0], ti.inputs[0]); nt.links.new(ti.outputs[0], em.inputs[0]); nt.links.new(em.outputs[0], sa.inputs[0]); T = bpy.data.images.new('bola', 512, 512); tt = nt.nodes.new('ShaderNodeTexImage'); tt.image = T; nt.nodes.active = tt; bola.data.materials.clear(); bola.data.materials.append(mt)
sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = 4; sc.view_settings.view_transform = 'Standard'; bpy.ops.object.bake(type='EMIT', margin=6)
a = np.array(T.pixels[:]).reshape(512, 512, 4); q = (a[..., 0] < .86) & (a[..., 3] > 0); a[q, :3] = (.96, .58, .09); T.pixels[:] = a.ravel()   # fuera las manchas oscuras de la junta
bola.data.uv_layers.remove(bola.data.uv_layers[v0]); nt.nodes.clear(); sa = nt.nodes.new('ShaderNodeOutputMaterial'); bs = nt.nodes.new('ShaderNodeBsdfPrincipled'); tt = nt.nodes.new('ShaderNodeTexImage'); tt.image = T; nt.links.new(tt.outputs[0], bs.inputs['Base Color']); nt.links.new(bs.outputs[0], sa.inputs[0]); bs.inputs['Roughness'].default_value = 1
T.pack(); bpy.ops.export_scene.gltf(filepath=OUTB, use_selection=True, export_format='GLB', export_image_format='JPEG', export_jpeg_quality=88)
