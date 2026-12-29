# Esqueleto de Terrer (gigante de madera, «Los Elementales»): máscara de madera por delante del pecho, ramas por detrás, puños de pinchos y piernas de raíces. Altura 1.
import numpy as np
ROOT = (0.0, 0.0, 0.0)
HOM = {'L': (.215, .525, -.01), 'R': (-.215, .525, -.01)}; COD = {'L': (.31, .345, -.01), 'R': (-.31, .345, -.01)}; MAN = {'L': (.33, .14, 0), 'R': (-.33, .14, 0)}
BONES = {'hips': ((0, .22, .02), (0, .33, .02), None), 'chest': ((0, .33, .02), (0, .58, .02), 'hips'), 'head': ((0, .59, .05), (0, .8, .05), 'chest'), 'pelo': ((0, .72, -.06), (0, .98, -.15), 'head'),
  'leg.L': ((.1, .23, .01), (.17, 0, .02), 'hips'), 'leg.R': ((-.1, .23, .01), (-.17, 0, .02), 'hips')}
for l in 'LR': BONES['arm.' + l] = (HOM[l], COD[l], 'chest'); BONES['hand.' + l] = (COD[l], MAN[l], 'arm.' + l)
HY = np.arange(.09, .38, .02); HX = {'L': (.29, .25, .24, .229, .208, .202, .194, .2, .224, .216, .195, .2, .2, .19, .2), 'R': (.285, .238, .226, .215, .193, .186, .182, .19, .21, .207, .182, .186, .18, .185, .183)}
def s(a, b, v): t = np.clip((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def weights(P):
    n = list(BONES); I = n.index; x, y, z = P.T; W = np.zeros((len(P), len(n)))
    def mezcla(k, h): W[:] = W * (1 - k)[:, None]; W[:, I(h)] += k
    W[:, I('hips')] = 1; mezcla(s(.30, .37, y), 'chest')
    cab = np.maximum(s(.585, .62, y), (y > .478) & (z > .142) & (np.abs(x) < .17) & (y > .478 + (z < .165) * .05))   # la máscara cuelga por delante del pecho
    for q, l in ((1, 'L'), (-1, 'R')):
        ax = x * q; dentro = np.interp(y, HY, HX[l])                       # hueco entre el puño y el cinturón / las raíces (medido)
        br = np.where(y < .36, (ax > dentro).astype(float), s(.165, .25, ax)) * (y < .66) * (y > .055) * (1 - (cab > .5) * (ax < .2))
        br = np.where((y > .60) & (z < -.02) & (cab > .3), 0, br)
        mezcla(br, 'arm.' + l); mezcla(br * (1 - s(.30, .385, y)), 'hand.' + l)
        mezcla((ax > 0) * (1 - s(.15, .25, y)) * (br < .01), 'leg.' + l)
    mezcla(cab * (1 - np.clip(W[:, [I('arm.L'), I('arm.R')]].sum(1), 0, 1) * (y < .6)), 'head')
    mezcla(s(.70, .84, y + np.clip(np.abs(x) - .15, 0, .2) * .9) * s(.02, .08, -z) * (cab > .5), 'pelo')
    return n, W
