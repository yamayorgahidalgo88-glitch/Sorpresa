# Umbra Caballero (armadura de cristal morado). Malla fundida: brazo en 2 tramos, mano con guantelete rígida, cola en 3 y 3 cristales sueltos junto a la cabeza.
import numpy as np
ROOT = (0.0, 0.0, 0.0)
BONES = {'hips': ((0, .34, 0), (0, .4, 0), None), 'chest': ((0, .4, 0), (0, .555, 0), 'hips'), 'head': ((0, .56, 0), (0, 1, 0), 'chest'),
 'tail1': ((0, .34, 0), (0, .22, 0), 'hips'), 'tail2': ((0, .22, 0), (0, .11, 0), 'tail1'), 'tail3': ((0, .11, 0), (0, 0, 0), 'tail2'),
 'shard0': ((.16, .8, -.07), (.16, .85, -.07), 'head'), 'shard1': ((-.165, .8, -.07), (-.165, .85, -.07), 'head'), 'shard2': ((-.05, .9, .045), (-.05, .94, .045), 'head')}
for sd, g in (('L', 1), ('R', -1)):
    BONES['arm.' + sd] = ((g * .095, .505, 0), (g * .15, .415, 0), 'chest'); BONES['fore.' + sd] = ((g * .15, .415, 0), (g * .2, .35, 0), 'arm.' + sd); BONES['hand.' + sd] = ((g * .2, .35, 0), (g * .21, .25, 0), 'fore.' + sd)
def s(a, b, v): t = np.clip((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def weights(P):
    n = list(BONES); I = n.index; x, y, z = P.T; ax = np.abs(x); W = np.zeros((len(P), len(n)))
    hd = s(.552, .572, y); ch = s(.36, .43, y); t1 = 1 - s(.27, .38, y); t2 = 1 - s(.16, .25, y); t3 = 1 - s(.06, .14, y)
    # a lo largo del brazo: distancia al hombro sobre la línea hombro → mano
    d = np.array([.72, -.69]); u = (ax - .095) * d[0] + (y - .505) * d[1]
    br = np.maximum(s(.0, .055, u), s(.13, .155, ax)) * (1 - hd) * (ax > .06 + .06 * (1 - s(.38, .44, y)) ) * (y > .18)
    br = br * np.where(y < .43, s(.105, .135, ax), 1)                                            # la faldilla de cristal no va con el brazo
    fo = s(.055, .1, u); ha = s(.13, .17, u) * 0                                                  # guantelete y mano: una pieza con el antebrazo
    body = (1 - br) * (1 - hd)
    W[:, I('head')] = hd; W[:, I('chest')] = body * ch; r = body * (1 - ch); W[:, I('hips')] = r * (1 - t1); W[:, I('tail1')] = r * t1 * (1 - t2); W[:, I('tail2')] = r * t2 * (1 - t3); W[:, I('tail3')] = r * t3
    for sd, g in (('L', 1), ('R', -1)):
        k = br * (x * g > 0); W[:, I('arm.' + sd)] = k * (1 - fo); W[:, I('fore.' + sd)] = k * fo * (1 - ha); W[:, I('hand.' + sd)] = k * fo * ha
    for i, m in enumerate([(x > .128) & (y > .75) & (z < -.045) & (x + (y - .75) * .1 > .13), (x < -.135) & (y > .74) & (z < -.045), (x < -.025) & (y > .865) & (z > .025)]): W[m] = 0; W[m, I('shard%d' % i)] = 1
    W /= W.sum(1, keepdims=True); return n, W
