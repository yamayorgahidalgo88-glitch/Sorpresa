# Clomny zombi: le falta el brazo izquierdo (muñón) y el derecho cuelga junto a la falda. Antebrazo derecho = pieza rígida cortada bajo el puño de la manga
# (así sube para los malabares sin estirar nada). Falda entera con la cadera, pelo entero con la cabeza.
import numpy as np
ROOT = (0.0, 0.0, 0.0)
BONES = {
 'hips':   ((0, .28, 0), (0, .47, 0), None), 'chest': ((0, .47, 0), (0, .615, 0), 'hips'), 'head': ((0, .615, 0), (0, 1, 0), 'chest'),
 'arm.R':  ((-.095, .565, 0), (-.135, .5, 0), 'chest'), 'hand.R': ((-.135, .5, 0), (-.235, .33, 0), 'arm.R'),
 'arm.L':  ((.095, .565, 0), (.13, .53, 0), 'chest'), 'hand.L': ((.13, .53, 0), (.16, .5, 0), 'arm.L'),
 'leg.R':  ((-.07, .28, 0), (-.095, .16, 0), 'hips'), 'shin.R': ((-.095, .16, 0), (-.12, .04, .03), 'leg.R'),
 'leg.L':  ((.07, .28, 0), (.095, .16, 0), 'hips'), 'shin.L': ((.095, .16, 0), (.12, .04, .03), 'leg.L') }
def s(a, b, v): t = np.clip((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def _ante(c, lum, rgb):   # manga rota de rayas y mano; de la falda se separa por la línea del borde y porque la mano es verdosa
    x, y = c[:, 0], c[:, 1]; r, g, b = rgb.T; borde = np.interp(y, [.28, .33, .36, .38, .4, .44, .48, .52], [-.2, -.2, -.186, -.176, -.165, -.128, -.115, -.105])
    piel = (g > r - 4) & (b < g + 14) & (b > 70) & (g < 215)
    return (x < borde) & (y > .28) & (y < .512) & ((y > .4) | piel | (x < -.203))
_ante.rgb = True
SPLITS = [('hand.R', 'arm.R', _ante)]; KEEP_LARGEST = False
def weights(P):
    n = list(BONES); I = n.index; x, y, z = P.T; W = np.zeros((len(P), len(n)))
    cab = np.maximum(s(.605, .625, y), s(.1, .13, np.abs(x)) * s(.585, .6, y)); pier = (1 - s(.23, .27, y)) * (np.hypot(np.abs(x) - .085, z) < .085); pier = np.maximum(pier, y < .2)
    pecho = s(.44, .5, y); aR = s(.07, .11, -x) * s(.44, .47, y); aL = s(.07, .11, x) * s(.44, .47, y); q = 1 - cab; aR, aL = aR * q, aL * q; cu = q - aR - aL
    esp = 1 - s(.13, .19, y)
    for l, m in (('R', x < 0), ('L', x >= 0)): W[:, I('leg.' + l)] = cu * pier * m * (1 - esp); W[:, I('shin.' + l)] = cu * pier * m * esp
    W[:, I('head')] = cab; W[:, I('hips')] = cu * (1 - pier) * (1 - pecho); W[:, I('chest')] = cu * (1 - pier) * pecho; W[:, I('arm.R')] = aR; W[:, I('arm.L')] = aL
    return n, W / np.maximum(W.sum(1, keepdims=True), 1e-9)
