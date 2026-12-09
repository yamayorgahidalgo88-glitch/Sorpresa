# Esqueleto de Umbra v2 (sombra flotante: cabeza puntiaguda, dos brazos con garras, cola de humo y virutas sueltas).
# glTF: y arriba, frente +z, altura 1; +x = izquierda del personaje (.L), -x = derecha (.R).
# Brazo de 3 tramos (arm, fore, hand) y 5 garras de 2 huesos por mano (A interior … D exterior hacia abajo, E arriba hacia fuera),
# para zarpazos con las garras abriéndose y cerrándose y para lanzar la bola de sombra.
# Las piezas sueltas de la malla dentro de la silueta del brazo siguen al brazo (antes giraban como virutas).
# Cola = 3 huesos; las demás virutas cuelgan de 10 huesos de sector que orbitan el pecho. Necesita animar.py (weights_i).
import numpy as np
ROOT = (0.0, 0.0, 0.0)
NSH = 10
CX, CY = 0.0, 0.50
def _sh(k):
    a = (k + .5) / NSH * 2 * np.pi
    return ((CX, CY, 0.0), (CX + .2 * np.cos(a), CY + .2 * np.sin(a), 0.0), 'chest')
BONES = {
 'hips':   ((0.0, 0.28, 0.0), (0.0, 0.34, 0.0), None),
 'chest':  ((0.0, 0.34, 0.0), (0.0, 0.50, 0.0), 'hips'),
 'head':   ((0.0, 0.50, 0.0), (0.0, 1.00, 0.0), 'chest'),
 'tail1':  ((0.0, 0.32, 0.0), (0.0, 0.20, 0.0), 'hips'),
 'tail2':  ((0.0, 0.20, 0.0), (0.0, 0.10, 0.0), 'tail1'),
 'tail3':  ((0.0, 0.10, 0.0), (0.0, 0.00, 0.0), 'tail2'),
}
# lado izquierdo (+x); el derecho es su espejo
Z0 = -0.03
ARM = [  # nombre, cabeza, cola, padre
 ('arm',  (0.110, 0.425), (0.245, 0.345), 'chest'),
 ('fore', (0.245, 0.345), (0.325, 0.300), 'arm'),
 ('hand', (0.325, 0.300), (0.370, 0.280), 'fore'),
 ('clawA1', (0.290, 0.300), (0.270, 0.220), 'hand'), ('clawA2', (0.270, 0.220), (0.205, 0.168), 'clawA1'),
 ('clawB1', (0.335, 0.265), (0.330, 0.180), 'hand'), ('clawB2', (0.330, 0.180), (0.300, 0.095), 'clawB1'),
 ('clawC1', (0.370, 0.255), (0.368, 0.190), 'hand'), ('clawC2', (0.368, 0.190), (0.345, 0.130), 'clawC1'),
 ('clawD1', (0.410, 0.270), (0.428, 0.210), 'hand'), ('clawD2', (0.428, 0.210), (0.400, 0.150), 'clawD1'),
 ('clawE1', (0.355, 0.330), (0.400, 0.310), 'hand'), ('clawE2', (0.400, 0.310), (0.450, 0.280), 'clawE1'),
]
SIG = {'arm': .045, 'fore': .035, 'hand': .03}          # radio de influencia (las garras, finas: .016)
for sd, sx in (('L', 1), ('R', -1)):
    for nm, h, t, par in ARM:
        BONES['%s.%s' % (nm, sd)] = ((sx * h[0], h[1], Z0), (sx * t[0], t[1], Z0), par if par == 'chest' else '%s.%s' % (par, sd))
for _k in range(NSH): BONES['shard%d' % _k] = _sh(_k)
ARMB = [n for n in BONES if n.split('.')[0] in dict((a[0], 1) for a in ARM)]
def sig(x): return 1 / (1 + np.exp(-x))
def _segd(G, a, b):   # distancia de cada punto al segmento a-b (en x, y; el brazo es casi plano)
    a, b = np.array(a[:2]), np.array(b[:2]); p = G[:, :2]; ab = b - a
    t = np.clip(((p - a) @ ab) / (ab @ ab), 0, 1); return np.linalg.norm(p - (a + t[:, None] * ab), axis=1)
def arm_w(G, names):   # pesos de la cadena del brazo por distancia a cada hueso (suave en las articulaciones)
    W = np.zeros((len(G), len(names)))
    for n in ARMB:
        h, t, _ = BONES[n]; s = SIG.get(n.split('.')[0], .016)
        same = (np.sign(G[:, 0]) == np.sign(h[0]))
        W[:, names.index(n)] = np.exp(-(_segd(G, h, t) / s) ** 2) * same + 1e-12
    return W
def weights_i(G, lab):
    names = list(BONES); x, y, z = G[:, 0], G[:, 1], G[:, 2]; I = names.index
    W = np.zeros((len(G), len(names))) + 1e-9
    ax = np.abs(x)
    arm = sig((ax - 0.13) / 0.015) * sig((0.47 - y) / 0.015)          # brazos: fuera del tronco y por debajo de la cabeza
    AW = arm_w(G, names); AW /= AW.sum(1, keepdims=True)
    W += AW * arm[:, None]
    rest = 1 - arm
    head = sig((y - 0.50) / 0.02); tail = sig((0.32 - y) / 0.03)
    t = rest * (1 - head) * tail
    s1 = sig((0.20 - y) / 0.02); s2 = sig((0.10 - y) / 0.02)
    W[:, I('tail1')] += t * (1 - s1); W[:, I('tail2')] += t * s1 * (1 - s2); W[:, I('tail3')] += t * s1 * s2
    W[:, I('chest')] += rest * (1 - head) * (1 - tail)
    W[:, I('head')] += rest * head
    ids, inv, cnt = np.unique(lab, return_inverse=True, return_counts=True)
    body = np.argmax(cnt)
    for k in range(len(ids)):
        if k == body: continue
        m = inv == k; c = G[m].mean(0)
        if c[2] > 0.08: continue                                       # ojos: se quedan con la cabeza
        if abs(c[0]) > 0.17 and c[1] < 0.46:                           # piezas del brazo y garras: siguen la cadena del brazo
            AWm = arm_w(G[m], names); W[m] = AWm / AWm.sum(1, keepdims=True); continue
        W[m] = 0
        if abs(c[0]) < 0.16 and c[1] < 0.32:
            W[m, I('tail1' if c[1] > 0.20 else 'tail2' if c[1] > 0.10 else 'tail3')] = 1
        else:
            a = np.arctan2(c[1] - CY, c[0] - CX) % (2 * np.pi)
            W[m, I('shard%d' % (int(a / (2 * np.pi) * NSH) % NSH))] = 1
    W /= W.sum(1, keepdims=True)
    return names, W
