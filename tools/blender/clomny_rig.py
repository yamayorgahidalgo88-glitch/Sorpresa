# Esqueleto de Clomny (la payasa malabarista). glTF: y arriba, frente +z, altura 1.
# Brazo derecho (x negativa) cae junto a la falda; la mano izquierda (x positiva) está en la cadera. La falda de volantes va con la cadera.
import numpy as np
ROOT = (0.0, 0.0, 0.0)
BONES = {
 'hips':   ((0.0, 0.25, 0.0), (0.0, 0.40, 0.0), None),
 'chest':  ((0.0, 0.40, 0.0), (0.0, 0.57, 0.0), 'hips'),
 'head':   ((0.0, 0.57, 0.0), (0.0, 1.0, 0.0), 'chest'),
 'arm.R':  ((-0.10, 0.51, 0.0), (-0.155, 0.41, 0.01), 'chest'),
 'hand.R': ((-0.155, 0.41, 0.01), (-0.205, 0.30, 0.03), 'arm.R'),
 'arm.L':  ((0.11, 0.51, 0.0), (0.235, 0.47, -0.01), 'chest'),
 'hand.L': ((0.235, 0.47, -0.01), (0.165, 0.415, 0.03), 'arm.L'),
 'leg.R':  ((-0.035, 0.27, 0.0), (-0.04, 0.15, 0.0), 'hips'),
 'shin.R': ((-0.04, 0.15, 0.0), (-0.045, 0.04, 0.03), 'leg.R'),
 'leg.L':  ((0.075, 0.27, 0.0), (0.105, 0.15, 0.0), 'hips'),
 'shin.L': ((0.105, 0.15, 0.0), (0.135, 0.04, 0.03), 'leg.L'),
}
def seg(P, a, b):
    a = np.array(a); b = np.array(b); d = b - a; t = np.clip(((P - a) @ d) / (d @ d), 0, 1); return np.linalg.norm(P - (a + t[:, None] * d), axis=1)
def skirt(P):
    x, y, z = P[:, 0], P[:, 1], P[:, 2]
    dR = np.hypot(x + 0.205, y - 0.31); dL = np.hypot(x - 0.17, y - 0.42)
    return (y > 0.215) & (y < 0.405) & (dR > 0.07) & (dL > 0.055) & ~((y < 0.27) & (np.abs(x - 0.02) < 0.13) & (np.abs(z) < 0.07))
def weights(P):
    names = list(BONES); I = names.index; x, y, z = P[:, 0], P[:, 1], P[:, 2]
    W = np.exp(-(np.stack([seg(P, *BONES[n][:2]) for n in names], 1) / 0.05) ** 2) + 1e-9
    head = y > 0.585; W[head] = 0; W[head, I('head')] = 1
    sk = skirt(P); W[sk] = 0; W[sk, I('hips')] = 1
    legs = (y < 0.25) & ~sk
    for n in names:
        if not (n.startswith('leg') or n.startswith('shin') or n == 'hips'): W[legs, I(n)] = 0
    W[legs & (x > 0.02), I('leg.R')] = 0; W[legs & (x > 0.02), I('shin.R')] = 0; W[legs & (x <= 0.02), I('leg.L')] = 0; W[legs & (x <= 0.02), I('shin.L')] = 0
    W /= W.sum(1, keepdims=True)
    return names, W
# Pesos por zonas con el color de la textura (C: RGB 0-255 por vértice): el pelo rojo que cae junto a los hombros va con la cabeza,
# la falda de volantes solo con la cadera, la mano derecha (piel + muñequera roja) se separa de la falda en la que se apoya.
BONES['arm.R'] = ((-0.09, 0.50, 0.0), (-0.135, 0.43, 0.01), 'chest')
BONES['hand.R'] = ((-0.135, 0.43, 0.01), (-0.205, 0.30, 0.03), 'arm.R')
def regions(P, C):
    x, y, z = P[:, 0], P[:, 1], P[:, 2]; r, g, b = C[:, 0], C[:, 1], C[:, 2]
    red = (r > 150) & (g < 60) & (b < 32); skin = (r > 225) & (g > 140) & (b > 120)
    head = (y > 0.585) | ((y > 0.535) & red & (np.abs(x) > 0.06))
    handR = ~head & (x < -0.105) & (y > 0.24) & (y < 0.44) & (skin | (red & (np.hypot(x + 0.17, y - 0.36) < 0.04)) | (y > 0.405))
    handL = ~head & (x > 0.105) & (x < 0.25) & (y > 0.396) & (y < 0.478) & (seg(P, *BONES['hand.L'][:2]) < 0.045) & (skin | red)
    armR = ~head & ~handR & (x < -0.075) & (y > 0.405) & (y < 0.545)
    armL = ~head & ~handL & (x > 0.115) & (y > 0.43) & (y < 0.56)
    legs = (y < 0.235) & ~handR
    hipz = ~head & ~handR & ~handL & ~legs & (y < 0.405)
    chest = ~(head | handR | handL | armR | armL | legs | hipz)
    return dict(head=head, handR=handR, handL=handL, armR=armR, armL=armL, legs=legs, hipz=hipz, chest=chest)
def weights_c(P, C):
    names = list(BONES); I = names.index; x = P[:, 0]
    D = np.stack([seg(P, *BONES[n][:2]) for n in names], 1); Gs = np.exp(-(D / 0.035) ** 2) + 1e-6
    W = np.zeros_like(D); Rg = regions(P, C)
    def put(m, bones):   # dentro de la zona: el hueso más cercano manda; los demás pesan según lo cerca que estén (transición suave en codos y rodillas)
        j = [I(n) for n in bones]; Dm = D[np.ix_(m, j)]; W[np.ix_(m, j)] = np.exp(-((Dm - Dm.min(1, keepdims=True)) / 0.03) ** 2)
    put(Rg['head'], ['head'])
    put(Rg['chest'], ['chest', 'hips', 'head'])
    put(Rg['armR'], ['arm.R', 'chest']); put(Rg['handR'], ['hand.R', 'arm.R'])
    put(Rg['armL'], ['arm.L', 'chest']); put(Rg['handL'], ['hand.L', 'arm.L'])
    put(Rg['hipz'], ['hips'])
    put(Rg['legs'] & (x <= 0.02), ['leg.R', 'shin.R', 'hips']); put(Rg['legs'] & (x > 0.02), ['leg.L', 'shin.L', 'hips'])
    W /= W.sum(1, keepdims=True)
    return names, W
# Antebrazos como piezas rígidas (se cortan de la malla bajo la manga): al girarlos para los malabares no estiran la falda ni el cuerpo.
def _forearmR(cen, lum, rgb):
    x, y = cen[:, 0], cen[:, 1]; r, g, b = rgb[:, 0], rgb[:, 1], rgb[:, 2]
    red = (r > 150) & (g < 60) & (b < 32); skin = (r > 225) & (g > 140) & (b > 120)
    return (x < -0.105) & (y > 0.24) & (y < 0.44) & (skin | (red & (np.hypot(x + 0.17, y - 0.36) < 0.04)) | (y > 0.405))
def _forearmL(cen, lum, rgb):
    x, y = cen[:, 0], cen[:, 1]; r, g, b = rgb[:, 0], rgb[:, 1], rgb[:, 2]
    red = (r > 150) & (g < 60) & (b < 32); skin = (r > 225) & (g > 140) & (b > 120)
    return (x > 0.105) & (x < 0.25) & (y > 0.396) & (y < 0.478) & (seg(cen, *BONES['hand.L'][:2]) < 0.045) & (skin | red)
_forearmR.rgb = _forearmL.rgb = True
SPLITS = [('hand.R', 'arm.R', _forearmR), ('hand.L', 'arm.L', _forearmL)]
KEEP_LARGEST = False
