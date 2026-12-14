# Blender (consola): SUAVIZA los pesos de un personaje ya animado (assets/models/<x>_anim.glb) sin tocar esqueleto ni animaciones.
# El paso de un hueso a otro se reparte en varias filas de vértices, así la malla no se estira ni se "pega" en las juntas.
#  - Los vértices partidos por las costuras de la textura se tratan como uno solo (si no, se abriría la malla).
#  - Solo se mezcla dentro de cada pieza conectada: las piezas sueltas (guantes, bomba, flor…) siguen rígidas.
#  - Huesos que no se tocan: GUARDA (p. ej. 'head') los deja sin suavizar, para que la cabeza no se deforme.
# uso: blender -b -P suavizar_pesos.py -- entrada_anim.glb salida.glb [iteraciones=8] [fuerza=0.5] [huesos_fijos=head]
import bpy, sys, numpy as np
argv = sys.argv[sys.argv.index('--') + 1:]
SRC, OUT = argv[:2]
IT = int(argv[2]) if len(argv) > 2 else 8
A = float(argv[3]) if len(argv) > 3 else 0.5
KEEP = set((argv[4] if len(argv) > 4 else '').split(',')) - {''}
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=SRC)
for ob in [o for o in bpy.context.scene.objects if o.type == 'MESH' and o.vertex_groups]:
    me = ob.data; nv = len(me.vertices); G = [g.name for g in ob.vertex_groups]; ng = len(G)
    W = np.zeros((nv, ng))
    for v in me.vertices:
        for e in v.groups: W[v.index, e.group] = e.weight
    co = np.zeros(nv * 3); me.vertices.foreach_get('co', co); co = co.reshape(-1, 3)
    # vértices con la misma posición = uno solo
    key = np.round(co / (np.ptp(co, 0).max() * 1e-5)).astype(np.int64)
    _, uid, inv = np.unique(key, axis=0, return_index=True, return_inverse=True); inv = inv.ravel(); nu = len(uid)
    Wu = np.zeros((nu, ng)); np.add.at(Wu, inv, W); cnt = np.bincount(inv, minlength=nu)[:, None]; Wu /= cnt
    ed = np.zeros(len(me.edges) * 2, dtype=np.int64); me.edges.foreach_get('vertices', ed); ed = inv[ed.reshape(-1, 2)]
    ed = ed[ed[:, 0] != ed[:, 1]]; ed = np.unique(np.sort(ed, 1), axis=0)
    deg = np.bincount(ed.ravel(), minlength=nu).astype(float)[:, None]
    fixed = np.zeros(nu, bool)
    for k in KEEP:
        if k in G: fixed |= Wu[:, G.index(k)] > 0.999   # zonas solo de ese hueso: no se tocan
    for _ in range(IT):
        S = np.zeros_like(Wu); np.add.at(S, ed[:, 0], Wu[ed[:, 1]]); np.add.at(S, ed[:, 1], Wu[ed[:, 0]])
        N = np.where(deg > 0, S / np.maximum(deg, 1), Wu)
        Wn = (1 - A) * Wu + A * N; Wn[fixed] = Wu[fixed]; Wu = Wn
    # máx. 4 huesos por vértice y normalizado
    idx = np.argsort(-Wu, 1)[:, 4:]; np.put_along_axis(Wu, idx, 0, 1); Wu[Wu < 0.01] = 0; Wu /= np.maximum(Wu.sum(1, keepdims=True), 1e-9)
    W2 = Wu[inv]
    for gi, g in enumerate(ob.vertex_groups):
        g.remove(list(range(nv)))
        nz = np.nonzero(W2[:, gi])[0]
        for vi in nz: g.add([int(vi)], float(W2[vi, gi]), 'REPLACE')
    print('suavizado', ob.name, nv, 'vértices', nu, 'únicos', ng, 'huesos')
for o in bpy.context.scene.objects: o.select_set(True)
bpy.ops.export_scene.gltf(filepath=OUT, export_format='GLB', use_selection=True, export_animations=True, export_animation_mode='ACTIONS',
    export_force_sampling=True, export_image_format='JPEG', export_jpeg_quality=88, export_apply=False, export_yup=True, export_morph=False, export_skins=True)
print('OK', OUT)
