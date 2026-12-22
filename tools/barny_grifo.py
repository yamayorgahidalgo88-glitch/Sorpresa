# Grifo de la skin "Barny Guardagrifos" (hace de murciélago): igual que barny_murcielago.py, en 'body', 'wingR', 'wingL' para aletear,
# con los colores en los vértices (así el juego lo tiñe por nivel). Centrado, mirando a +z, 1 = envergadura.
# Uso: python3 tools/barny_grifo.py grifo_reducido.glb salida.glb
import sys, numpy as np, trimesh
src, dst = sys.argv[1], sys.argv[2]
m = trimesh.load(src, force='mesh'); m = m.subdivide() if len(m.faces) < 20000 else m
V = np.asarray(m.vertices); F = m.faces
uv = np.asarray(m.visual.uv); tex = np.asarray(m.visual.material.baseColorTexture.convert('RGB')).astype(np.float32); H, W = tex.shape[:2]
col = tex[np.clip(((1 - uv[:, 1] % 1) * (H - 1)).astype(int), 0, H - 1), np.clip((uv[:, 0] % 1 * (W - 1)).astype(int), 0, W - 1)]
c = V[F].mean(1); x, y, z = c[:, 0], c[:, 1], c[:, 2]
head = (np.abs(x) < 0.25) & (y > 0.55) & (z > -0.02)
wing = (np.abs(x) > 0.21) & (y > 0.3) & (z < 0.1) & ~head
cen = np.array([0.0, 0.5, 0.0]); sc = trimesh.Scene()
for nm, sel in (('wingR', wing & (x < 0)), ('wingL', wing & (x > 0)), ('body', ~wing)):
    fs = F[sel]; ids, inv = np.unique(fs, return_inverse=True)
    lin = (np.clip(col[ids], 0, 255) / 255) ** 2.2 * 255             # los colores de vértice del glTF van en lineal
    mesh = trimesh.Trimesh((V[ids] - cen) / 0.98, inv.reshape(-1, 3), vertex_colors=np.c_[lin, np.full(len(ids), 255)].round().astype(np.uint8), process=False)
    sc.add_geometry(mesh, node_name=nm, geom_name=nm); print(nm, len(fs), 'caras')
sc.export(dst)
