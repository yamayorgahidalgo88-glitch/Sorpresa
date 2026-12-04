# Esqueleto de Fix (inventor anciano con mochila de cohetes). glTF: y arriba, frente +z, altura 1.
# Brazos abiertos hacia abajo con puños grandes; barba blanca sobre el pecho (va con la cabeza); mochila rígida con el pecho.
import numpy as np
ROOT = (0.0, 0.0, 0.0)
BONES = {
 'hips':   ((0.0, 0.17, 0.0), (0.0, 0.30, 0.0), None),
 'chest':  ((0.0, 0.30, 0.0), (0.0, 0.44, 0.0), 'hips'),
 'head':   ((0.0, 0.44, 0.02), (0.0, 0.98, 0.02), 'chest'),
 'arm.R':  ((-0.19, 0.42, 0.03), (-0.275, 0.345, 0.05), 'chest'),
 'hand.R': ((-0.275, 0.345, 0.05), (-0.37, 0.24, 0.07), 'arm.R'),
 'arm.L':  ((0.19, 0.42, 0.03), (0.275, 0.345, 0.05), 'chest'),
 'hand.L': ((0.275, 0.345, 0.05), (0.37, 0.24, 0.07), 'arm.L'),
 'leg.R':  ((-0.10, 0.18, 0.02), (-0.10, 0.09, 0.03), 'hips'),
 'shin.R': ((-0.10, 0.09, 0.03), (-0.10, 0.01, 0.06), 'leg.R'),
 'leg.L':  ((0.10, 0.18, 0.02), (0.10, 0.09, 0.03), 'hips'),
 'shin.L': ((0.10, 0.09, 0.03), (0.10, 0.01, 0.06), 'leg.L'),
}
def seg(P, a, b):
    a = np.array(a); b = np.array(b); d = b - a; t = np.clip(((P - a) @ d) / (d @ d), 0, 1); return np.linalg.norm(P - (a + t[:, None] * d), axis=1)
def regions(P, C):
    x, y, z = P[:, 0], P[:, 1], P[:, 2]; ax = np.abs(x); r, g, b = C[:, 0], C[:, 1], C[:, 2]
    white = (np.minimum(np.minimum(r, g), b) > 175); skin = (r > 200) & (g > 130) & (b > 100) & (r - b > 40)
    pack = ((z < -0.12) & (y > 0.28) | ((x > 0.17) & (y > 0.5) & (z < 0.05) & (x < 0.36))) & ~white & ~skin   # mochila, cohetes y antena (el pelo blanco y las orejas, no)
    arm = ~pack & ((ax > 0.255) | ((ax > 0.235) & (y > 0.3)) | ((ax > 0.19) & (y > 0.355))) & (y > 0.16) & (y < 0.47) & ~((ax < 0.252) & (y < 0.21))
    head = ~pack & ~arm & ((y > 0.445) | ((y > 0.37) & (ax < 0.17) & (z > 0.06)))
    legs = (y < 0.165) & ~arm
    hipz = ~pack & ~arm & ~head & ~legs & (y < 0.3)
    chest = ~(pack | arm | head | legs | hipz)
    return dict(pack=pack, arm=arm, head=head, legs=legs, hipz=hipz, chest=chest)
def weights_c(P, C):
    names = list(BONES); I = names.index; x = P[:, 0]
    D = np.stack([seg(P, *BONES[n][:2]) for n in names], 1); W = np.zeros_like(D); Rg = regions(P, C)
    def put(m, bones, s=0.03):
        j = [I(n) for n in bones]; Dm = D[np.ix_(m, j)]; W[np.ix_(m, j)] = np.exp(-((Dm - Dm.min(1, keepdims=True)) / s) ** 2)
    put(Rg['head'], ['head']); put(Rg['pack'], ['chest'])
    put(Rg['chest'], ['chest', 'hips', 'head'])
    put(Rg['arm'] & (x < 0), ['arm.R', 'hand.R', 'chest']); put(Rg['arm'] & (x >= 0), ['arm.L', 'hand.L', 'chest'])
    put(Rg['hipz'], ['hips', 'chest'])
    put(Rg['legs'] & (x < 0), ['leg.R', 'shin.R', 'hips']); put(Rg['legs'] & (x >= 0), ['leg.L', 'shin.L', 'hips'])
    W /= W.sum(1, keepdims=True)
    return names, W
