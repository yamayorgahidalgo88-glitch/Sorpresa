# Esqueleto de Cali (hada support, «Las Hijas del Rocío»): flota, melena larga por detrás, flor enorme en la cabeza y falda de pétalos. Altura 1.
# Brazos finos con brazalete: van de una pieza (arm.*) y la mano con el brazalete en hand.*. La melena de abajo (pelo) se balancea; nunca sigue a los brazos.
import os, numpy as np
ROOT = (0.0, 0.0, 0.0)
HOM = {'L': (.10, .425, .07), 'R': (-.10, .425, .07)}; COD = {'L': (.18, .375, .05), 'R': (-.17, .375, .06)}; MAN = {'L': (.31, .32, .04), 'R': (-.29, .325, .08)}
BONES = {'hips': ((0, .3, .08), (0, .38, .08), None), 'chest': ((0, .38, .08), (0, .5, .06), 'hips'), 'head': ((0, .5, .05), (0, .98, 0), 'chest'), 'pelo': ((0, .62, -.08), (0, .3, -.14), 'head'),
  'leg.L': ((.05, .24, .08), (.03, .0, .03), 'hips'), 'leg.R': ((-.06, .24, .08), (-.045, .07, .02), 'hips')}
for l in 'LR': BONES['arm.' + l] = (HOM[l], COD[l], 'chest'); BONES['hand.' + l] = (COD[l], MAN[l], 'arm.' + l)
def s(a, b, v): t = np.clip((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def weights_c(P, C):
    n = list(BONES); I = n.index; x, y, z = P.T; r, g, b = np.asarray(C, float).T; W = np.zeros((len(P), len(n)))
    def mezcla(k, h): W[:] = W * (1 - k)[:, None]; W[:, I(h)] += k
    pelo = (y > .27) & ((g - b > 7) & (r > 200) & (b > 118) | (z < -.03) & (b > 112) & (r > 170))                                  # melocotón; la piel es rosa (g = b) y la ropa naranja (b bajo)
    W[:, I('hips')] = 1; mezcla(s(.36, .43, y) * (z > -.08), 'chest')
    def brazo(l): A, K = np.array(HOM[l]), np.array(MAN[l]); e = K - A; D = np.linalg.norm(e); t = np.clip((P - A) @ e / D ** 2, 0, 1.35); return t, np.linalg.norm(P - (A + t[:, None] * e), axis=1)
    pelo |= (np.abs(x) > .12) & (z < .06) & (y > .29) & (b > 95) & (brazo('L')[1] > .06) & (brazo('R')[1] > .06)
    for q, l in ((1, 'L'), (-1, 'R')):
        t, d = brazo(l)
        br = (d < .066 + .024 * (t > .4)) & (~pelo | (t > .5) & (d < .062)) & (x * q > .1) & (y > np.where(np.abs(x) < .24, .288, .262)) & (y < .47) | (x * q > .25) & (y > .262) & (y < .4) & (z > -.04) & (~((g - b > 14) & (b > 118)) | (z > -.01) & (y < .385))
        mezcla(br * s(.02, .3, t), 'arm.' + l); mezcla(br * s(.36, .5, t), 'hand.' + l)
        q0 = BONES['leg.' + l][0][0]; eje = np.hypot(x - q0, (z - .03 - .25 * np.clip(y - .05, 0, .2)) * .8)
        hoja = (r > 190) & (r - b > 95) & (y > .125) & ~((x < 0) & (x > -.1) & (y < .17) & (z < .11)) | (np.abs(x) > .118) | (z > .18) | (z < -.036)      # las hojas de la falda no siguen a las piernas
        mezcla(((x + .006 * (y < .105)) * q > 0) * (1 - s(.18, .245, y)) * (eje < .12) * ~hoja, 'leg.' + l)
    pelo &= W[:, [I('hand.L'), I('hand.R'), I('arm.L'), I('arm.R')]].sum(1) < .3
    ca = np.maximum(s(.475, .51, y), pelo & ((y > .4) | (z < 0)) & (y > .27)); mezcla(ca.astype(float), 'head')
    mezcla((pelo & (z < .06) & (np.abs(x) < .4)) * (1 - s(.36, .62, y)) * .999, 'pelo')
    return n, W
