# Piezas 3D de Egis. Uso: python3 egis_fx.py bestiario/assets/models
#  - fx/fx_egis_escudo.glb : escudo sagrado de pie (alto 1, mira a +Z): marco de oro, panel de luz translúcido, rombo y alitas.
#  - fx/fx_egis_luz.glb    : estallido de luz que sale hacia +Z (halo y rayos), para detrás del enemigo golpeado.
import bpy, sys, math, numpy as np
OUT = sys.argv[1]
ORO, ORO_L, ORO_D, BLANCO, LUZ = map(np.array, ((.98, .70, .16), (1., .92, .55), (.72, .42, .06), (1., 1., .97), (1., .95, .74)))
class M:
    def __init__(s): s.v, s.f, s.c = [], [], []
    def malla(s, P, C, wrap=False):   # rejilla de puntos (n, m, 3) con color (n, m, 4)
        n, m = P.shape[:2]; b = len(s.v); s.v += [tuple(p) for p in P.reshape(-1, 3)]; s.c += [tuple(c) for c in C.reshape(-1, 4)]
        for i in range(n - 1):
            for j in range(m if wrap else m - 1): k = (j + 1) % m; s.f.append((b + i * m + j, b + i * m + k, b + (i + 1) * m + k, b + (i + 1) * m + j))
    def export(s, path):
        bpy.ops.wm.read_factory_settings(use_empty=True); me = bpy.data.meshes.new('m'); me.from_pydata([(x, -z, y) for x, y, z in s.v], [], s.f); me.update()
        ob = bpy.data.objects.new('m', me); bpy.context.scene.collection.objects.link(ob); at = me.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT')
        for i, c in enumerate(s.c): at.data[i].color = c
        mat = bpy.data.materials.new('m'); mat.use_nodes = True; nt = mat.node_tree; bs = nt.nodes['Principled BSDF']; vc = nt.nodes.new('ShaderNodeVertexColor'); vc.layer_name = 'Col'
        nt.links.new(vc.outputs['Color'], bs.inputs['Base Color']); nt.links.new(vc.outputs['Alpha'], bs.inputs['Alpha']); mat.blend_method = 'BLEND'; me.materials.append(mat)
        bpy.ops.export_scene.gltf(filepath=f'{OUT}/{path}', export_format='GLB', export_vertex_color='ACTIVE', export_all_vertex_colors=True); print('OK', path, len(s.v))
def ancho(y):   # silueta de escudo: punta abajo, hombros arriba
    return .43 * np.where(y < .55, np.sin(np.clip(y / .55, 0, 1) * math.pi / 2) ** .62, 1 - .06 * (y - .55) / .45)
def col(c, a, sh): return np.concatenate([np.clip(c * sh[..., None], 0, 1), a[..., None]], -1)
def escudo():
    m = M(); ys = np.linspace(0, 1, 60); us = np.linspace(-1, 1, 45); Y, U = np.meshgrid(ys, us, indexing='ij'); W = ancho(Y)
    techo = 1 - .07 * np.abs(U) ** 1.5 + .05 * np.exp(-(U / .3) ** 2); X = U * W; YY = Y * techo * .92 + .02; Z = .13 * (1 - (X / .43) ** 2)
    borde = np.minimum(W * (1 - np.abs(U)), np.minimum((1 - Y) * .9, 1)); rim = borde < .055; romb = np.abs(X) / .13 + np.abs(YY - .56) / .2; cruz = (np.abs(X) < .012) | (np.abs(YY - .56) < .012)
    c = np.where(rim[..., None], ORO, LUZ); a = np.where(rim, 1, .34 + .22 * np.exp(-((X / .25) ** 2 + ((YY - .56) / .3) ** 2)))
    c = np.where((cruz & ~rim)[..., None], ORO_L, c); a = np.where(cruz & ~rim, .8, a); g = romb < 1; c = np.where(g[..., None], np.where((romb < .55)[..., None], BLANCO, ORO), c); a = np.where(g, 1, a)
    c = np.where((rim & (borde > .036))[..., None], ORO_L, c); c = np.where((rim & (borde < .014))[..., None], ORO_D, c)
    sh = .84 + .28 * YY - .10 * U; Z = Z + np.where(rim, .03, 0) + np.where(g, .035, 0); m.malla(np.stack([X, YY, Z], -1), col(c, a, sh))
    th = np.linspace(0, 2 * math.pi, 7)   # canto del marco
    for s in (-1, 1):   # alitas arriba a los lados
        for k in range(3):
            L = .24 - k * .045; an = math.radians(62 - k * 26); o = np.array([s * .36, .86 - k * .085, .05]); d = np.array([s * math.cos(an), math.sin(an), -.25]); n = np.array([-d[1] * s, abs(d[0]), 0]) * s
            t = np.linspace(0, 1, 8); w = .05 * np.sin(np.clip(t * .9 + .1, 0, 1) * math.pi) ** .6; q = np.linspace(-1, 1, 5); P = o + d * (t[:, None, None] * L) + n * (w[:, None, None] * q[None, :, None]); P[..., 2] += .02 * (1 - q ** 2)
            C = np.where((np.abs(q) > .9)[None, :, None], ORO_L, BLANCO) * np.ones((8, 5, 1)); m.malla(P, col(C, np.ones((8, 5)), .9 + .1 * t[:, None] * np.ones((1, 5))))
    m.export('fx/fx_egis_escudo.glb')
def luz():
    m = M(); rng = np.random.default_rng(5)
    for r0, r1, z, a0 in ((.30, .40, .16, .95), (.17, .22, .08, .7)):   # halos de pie
        th = np.linspace(0, 2 * math.pi, 41)[:-1]; R = np.array([r0 - .05, r0, r1, r1 + .07]); P = np.stack([R[:, None] * np.cos(th), .42 + R[:, None] * np.sin(th), np.full((4, 40), z)], -1)
        m.malla(P, col(np.stack([ORO, BLANCO, LUZ, ORO])[:, None] * np.ones((1, 40, 1)), np.array([0, a0, a0, 0])[:, None] * np.ones((1, 40)), np.ones((4, 40))), True)
    for i in range(20):   # rayos en abanico hacia delante
        yaw = math.radians(-52 + 104 * ((i * 7) % 20) / 19); el = math.radians(rng.uniform(-14, 40)); L = rng.uniform(.62, 1.05); d = np.array([math.sin(yaw) * math.cos(el), math.sin(el), math.cos(yaw) * math.cos(el)]); w = rng.uniform(.03, .065)
        for n in (np.cross(d, [0, 1, 0]), np.cross(d, np.cross(d, [0, 1, 0]))):
            n = n / np.linalg.norm(n); t = np.array([0, .25, .7, 1]); q = np.array([-1, 0, 1]); wd = w * np.array([.35, 1, .8, .1]); P = np.array([0, .42, .05]) + d * (t[:, None, None] * L) + n * (wd[:, None, None] * q[None, :, None])
            A = np.array([.9, .95, .5, 0])[:, None] * np.array([0, 1, 0]); m.malla(P, col(np.array([ORO, BLANCO, ORO])[None] * np.ones((4, 1, 1)), A, np.ones((4, 3))))
    t = np.linspace(0, 1, 6); th = np.radians(np.linspace(-55, 55, 24)); P = np.stack([t[:, None] * np.sin(th), np.full((6, 24), .03), t[:, None] * np.cos(th)], -1)   # abanico en el suelo
    m.malla(P, col(np.broadcast_to(LUZ, (6, 24, 3)), (.6 * (1 - t) ** .8)[:, None] * np.cos(np.linspace(-1.5, 1.5, 24))[None], np.ones((6, 24)))); m.export('fx/fx_egis_luz.glb')
escudo(); luz()
