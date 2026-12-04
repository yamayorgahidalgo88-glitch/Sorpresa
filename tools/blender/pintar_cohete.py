# Pinta el cohete de Fix (modelo blanco sin UV) con colores en los vértices: rojo con rayas amarillas, azul con estrellas
# amarillas y morado con rayas lilas. Sombreado suave horneado (el juego lo pinta sin luces).
# uso: blender -b -P pintar_cohete.py -- cohete.glb carpeta_salida
import bpy, sys, math, numpy as np
src, outdir = sys.argv[sys.argv.index('--') + 1:][:2]
H = lambda h: np.array([int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)])
STYLES = {
 'rojo':    dict(cone='#f2392b', body='#e3302a', deco='#ffc93a', pat='stripe'),
 'azul':    dict(cone='#3a6cf0', body='#2f50d6', deco='#ffc93a', pat='star'),
 'morado':  dict(cone='#9b4ff0', body='#8a3fe0', deco='#e0b4ff', pat='stripe'),
}
BASE, STICK = H('#e39a35'), H('#8b5a3a')
def star(px, py, r):   # distancia "dentro de estrella de 5 puntas" (True si dentro)
    a = np.arctan2(py, px); d = np.hypot(px, py); k = np.cos(np.pi / 5) / np.cos((a % (2 * np.pi / 5)) - np.pi / 5)
    return d < r * (0.45 + 0.55 * (k - np.cos(np.pi / 5)) / (1 - np.cos(np.pi / 5)))
for name, S in STYLES.items():
    bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=src)
    ob = [o for o in bpy.context.scene.objects if o.type == 'MESH'][0]
    bpy.context.view_layer.objects.active = ob; ob.select_set(True)
    bpy.ops.object.parent_clear(type='CLEAR_KEEP_TRANSFORM'); bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    md = ob.modifiers.new('d', 'DECIMATE'); md.ratio = 16000 / len(ob.data.polygons); bpy.ops.object.modifier_apply(modifier='d')
    me = ob.data; nf = len(me.polygons)
    cen = np.zeros(nf * 3); me.polygons.foreach_get('center', cen); cen = cen.reshape(-1, 3)
    nrm = np.zeros(nf * 3); me.polygons.foreach_get('normal', nrm); nrm = nrm.reshape(-1, 3)
    x, y, z = cen.T; th = np.arctan2(y, x); u = (th / (2 * np.pi)) % 1
    col = np.zeros((nf, 3))
    cone = z > 0.46; body = (z <= 0.46) & (z > -0.37); base = (z <= -0.37) & (z > -0.53); stick = z <= -0.53
    col[cone] = H(S['cone']); col[base] = BASE; col[stick] = STICK
    deco = np.zeros(nf, bool)
    if S['pat'] == 'stripe': deco = ((u * 2 + z * 1.5) % 1) < 0.4
    else:
        C = 2 * np.pi * 0.2
        for i in range(4):
            for j, zz in enumerate((-0.2, 0.05, 0.3)):
                uc = (i + 0.5 * (j % 2)) / 4; du = ((u - uc + 0.5) % 1 - 0.5) * C
                deco |= star(du, z - zz, 0.12)
    col[body] = np.where(deco[body, None], H(S['deco']), H(S['body']))
    L = np.array([-0.4, -0.5, 0.75]); L /= np.linalg.norm(L)
    sh = 0.72 + 0.4 * np.clip(nrm @ L, 0, 1) + 0.1 * np.clip(nrm[:, 2], 0, 1)
    col = np.clip(col * sh[:, None], 0, 1)
    ca = me.color_attributes.new('Col', 'BYTE_COLOR', 'CORNER')
    li = np.zeros(len(me.loops), int)
    for p in me.polygons: li[p.loop_start:p.loop_start + p.loop_total] = p.index
    rgba = np.c_[col[li], np.ones(len(li))]
    ca.data.foreach_set('color', rgba.ravel())   # BYTE_COLOR en espacio sRGB
    mat = me.materials[0]; mat.blend_method = 'OPAQUE'; nt = mat.node_tree; bs = next(n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED')
    vc = nt.nodes.new('ShaderNodeVertexColor'); vc.layer_name = 'Col'; nt.links.new(vc.outputs['Color'], bs.inputs['Base Color'])
    kw = dict(filepath=f'{outdir}/fix_cohete_{name}.glb', export_format='GLB', use_selection=True)
    try: bpy.ops.export_scene.gltf(**kw, export_vertex_color='MATERIAL')
    except TypeError: bpy.ops.export_scene.gltf(**kw, export_colors=True)
    print('OK', name, nf)
