# Esqueleto de Dionea (hada de las plantas carnívoras, «La Corte Silvestre»): flota, capucha enorme (va con la cabeza), bastón rígido en la mano derecha y falda de hojas. Altura 1. Montar con OX=.07 (el bastón descentra el modelo).
import numpy as np
ROOT = (0.0, 0.0, 0.0)
HOM = {'L': (.085, .375, .06), 'R': (-.085, .405, .075)}; COD = {'L': (.165, .335, .068), 'R': (-.175, .392, .085)}; MAN = {'L': (.25, .295, .078), 'R': (-.275, .38, .145)}
PIE = {'L': ((.045, .27, .07), (.015, 0, -.035)), 'R': ((-.065, .29, .1), (-.07, .06, -.01))}
BONES = {'hips': ((0, .28, .05), (0, .35, .05), None), 'chest': ((0, .35, .05), (0, .45, .05), 'hips'), 'head': ((0, .455, .05), (0, .95, .03), 'chest'), 'falda': ((0, .34, .03), (0, .1, .0), 'hips')}
for l in 'LR':
    BONES['leg.' + l] = (*PIE[l], 'hips'); BONES['arm.' + l] = (HOM[l], COD[l], 'chest'); BONES['hand.' + l] = (COD[l], MAN[l], 'arm.' + l)
PALO = [(-.21, .09, .105), (-.24, .22, .108), (-.258, .32, .115), (-.272, .39, .14), (-.297, .45, .16), (-.303, .5, .175), (-.35, .55, .185), (-.335, .69, .205), (-.36, .83, .22)]
def s(a, b, v): t = np.clip((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def seg(P, A, K): A, K = np.array(A), np.array(K); e = K - A; t = (P - A) @ e / (e @ e); return t, np.linalg.norm(P - (A + np.clip(t, 0, 1)[:, None] * e), axis=1)
def weights_c(P, C):
    n = list(BONES); I = n.index; x, y, z = P.T; r, g, b = np.asarray(C, float).T; W = np.zeros((len(P), len(n)))
    def mezcla(k, h): W[:] = W * (1 - k)[:, None]; W[:, I(h)] += k
    ver = g > r; piel = (r > 205) & (b > 140) & (r > g); marron = (r > g * 1.25) & (g < 125)
    dp = np.min([seg(P, a, k)[1] for a, k in zip(PALO, PALO[1:])], 0); anillo = (y > .59) & (y < .8)
    gema = (np.abs(x + .335) < .072) & (np.abs(y - .69) < .1) & (z > .13)
    palo = (dp < np.where(anillo, .098, .055)) & ~ver & (x < np.where(y > .43, -.225, -.1)) & (~piel | (y < .14)) | gema & (dp < .11) | ver & (dp < .13) & (x < np.where(y > .59, -.36, np.where(y > .5, -.262, -.29))) & (y > .43)
    palo |= (dp < .05) & (y < .3) & (x < -.17) & (z > .06) & ~(ver & (g > r * 1.12))
    W[:, I('hips')] = 1; mezcla(s(.32, .39, y), 'chest')
    pierna = np.zeros(len(P), bool)
    for l in 'LR':
        t, d = seg(P, *PIE[l]); q = (d < .062) & (y < .215) & ~(ver & (g > r * 1.25)) & ~palo & ((x > -.022) if l == 'L' else (x <= -.022)); pierna |= q; mezcla(q * (1 - s(.17, .235, y)), 'leg.' + l)
    mezcla((~pierna & ~palo) * (1 - s(.19, .32, y)) * .8, 'falda')
    brazos = np.zeros(len(P), bool)
    for l in 'LR':
        t, d = seg(P, HOM[l], MAN[l]); ax = np.abs(x)
        br = (d < np.where(t > .55, .068, .056)) & (~ver & (piel | marron) | (t > .56) & (d < .06) & (z > .05)) & (ax > .07) & ~palo
        if l == 'R': br &= (z < .148) | (x < -.225)
        else: br &= (z < .13)
        br &= (x > 0) if l == 'L' else (x < 0)
        brazos |= br; mezcla(br * s(.0, .28, t), 'arm.' + l); mezcla(br * s(.36, .56, t), 'hand.' + l)
    pelo = marron & (z > .135) & (y > .355) & (np.abs(x - .02) > .05) & ~brazos & ~palo
    mezcla(np.maximum(s(.435, .47, y), pelo) * ~palo * ~brazos, 'head'); mezcla(palo * 1., 'hand.R')
    return n, W
