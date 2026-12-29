# Esqueleto de Pyro (elemental de fuego con traje, «Los Elementales»): brazos separados del cuerpo hasta y .35, pelo aparte y llamitas de los hombros con hueso propio. Altura 1.
import numpy as np
ROOT = (0.0, 0.0, 0.0)
HOM = {'L': (.18, .435, -.02), 'R': (-.18, .435, -.02)}; COD = {'L': (.27, .335, -.015), 'R': (-.27, .335, -.015)}; MAN = {'L': (.295, .21, .0), 'R': (-.295, .21, .0)}
BONES = {'hips': ((0, .22, 0), (0, .33, 0), None), 'chest': ((0, .33, 0), (0, .5, 0), 'hips'), 'head': ((0, .51, 0), (0, .72, 0), 'chest'), 'pelo': ((0, .74, -.02), (0, .98, -.04), 'head'),
  'leg.L': ((.075, .23, 0), (.12, 0, .02), 'hips'), 'leg.R': ((-.075, .23, 0), (-.12, 0, .02), 'hips')}
for l in 'LR': BONES['arm.' + l] = (HOM[l], COD[l], 'chest'); BONES['hand.' + l] = (COD[l], MAN[l], 'arm.' + l); q = 1 if l == 'L' else -1; BONES['fuego.' + l] = ((.225 * q, .485, 0), (.27 * q, .6, 0), 'chest')
HY = (.15, .17, .19, .21, .23, .25, .27, .29, .31, .33, .35); HX = (.225, .215, .2, .191, .2, .197, .191, .184, .174, .165, .150)   # hueco medido entre brazo y chaqueta
def s(a, b, v): t = np.clip((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def weights(P):
    n = list(BONES); I = n.index; x, y, z = P.T; W = np.zeros((len(P), len(n)))
    def mezcla(k, h): W[:] = W * (1 - k)[:, None]; W[:, I(h)] += k
    W[:, I('hips')] = 1; mezcla(s(.29, .37, y), 'chest')
    for q, l in ((1, 'L'), (-1, 'R')):
        ax = x * q; bajo = (y < .352) & (y > .13)
        br = np.where(bajo, (ax > np.interp(y, HY, HX)).astype(float), s(.135, .215, ax) * (y >= .352)) * (y < .54)
        mezcla(br, 'arm.' + l); mezcla(br * (1 - s(.285, .375, y)) , 'hand.' + l)
        mezcla((ax > 0) * (1 - s(.17, .255, y)) * (br < .01), 'leg.' + l)
    ax = np.abs(x); cab = s(.495, .525, y) * (1 - s(.15, .19, ax) * (y < .56)); mezcla(cab, 'head')
    mezcla(s(.74, .93, y + np.clip(ax - .16, 0, .2) * .6 + np.clip(-z - .1, 0, .15) * .5) * (y > .5), 'pelo')
    for q, l in ((1, 'L'), (-1, 'R')):
        ax = x * q; k = np.maximum((ax > .235) & (y > .52) & (y < .68), s(.462, .50, y) * s(.165, .185, ax) * (y < .57)); mezcla(k.astype(float), 'fuego.' + l)
    return n, W
