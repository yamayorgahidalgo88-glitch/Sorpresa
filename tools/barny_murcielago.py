# Murciélago de Barny (sus tandas de murciélagos): se saca la mascota del modelo de Barny ya aligerado (reducir_glb.py),
# en tres piezas para aletear en el juego: 'body', 'wingR', 'wingL'. Colores en los vértices (sacados de la textura),
# así el juego puede teñirlo (rojo, morado) sin otra textura. Centrado en el cuerpo, mirando a +z.
# Uso: python3 tools/barny_murcielago.py barny_reducido.glb salida.glb
import sys, numpy as np, trimesh
src, dst = sys.argv[1], sys.argv[2]
m = trimesh.load(src, force='mesh'); V = np.asarray(m.vertices); F = m.faces
uv = np.asarray(m.visual.uv); tex = np.asarray(m.visual.material.baseColorTexture.convert('RGB')).astype(np.float32); H, W = tex.shape[:2]
col = tex[np.clip(((1 - uv[:, 1] % 1) * (H - 1)).astype(int), 0, H - 1), np.clip((uv[:, 0] % 1 * (W - 1)).astype(int), 0, W - 1)]
c = V[F].mean(1); x, y = c[:, 0], c[:, 1]
pet = ((x > 0.16) | ((x > 0.12) & (y < 0.72))) & (y > 0.57) & (y < 0.88)
cen = np.array([0.335, 0.72, V[F[pet]].reshape(-1, 3)[:, 2].mean()])
sc = trimesh.Scene()
for nm, sel in (('wingR', pet & (x < 0.275)), ('wingL', pet & (x > 0.395)), ('body', pet & (x >= 0.275) & (x <= 0.395))):
    fs = F[sel]; ids, inv = np.unique(fs, return_inverse=True)
    v = (V[ids] - cen) / 0.42                                   # 1 = envergadura aproximada (de punta a punta de las alas)
    lin = (np.clip(col[ids], 0, 255) / 255) ** 2.2 * 255             # los colores de vértice del glTF van en lineal
    cc = np.c_[lin, np.full(len(ids), 255)].round().astype(np.uint8)
    mesh = trimesh.Trimesh(v, inv.reshape(-1, 3), vertex_colors=cc, process=False)
    sc.add_geometry(mesh, node_name=nm, geom_name=nm)
    print(nm, len(fs), 'caras')
sc.export(dst)
