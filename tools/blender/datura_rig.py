# Esqueleto de Datura (hada de las sombras, «La Corte Silvestre»): flota, capucha de pétalos (va con la cabeza), llama en la mano derecha y cuatro manos de sombra a la espalda (som.LU/LD/RU/RD = lado y arriba/abajo). Altura 1. Modelo: Drive 1i1ZhTC9sr2za5hsN27NKYgycYbdcFSyV
import numpy as np
ROOT = (0.0, 0.0, 0.0)
BR = {'R': ((-.07, .345, .03), (-.155, .345, .07), (-.27, .31, .15)), 'L': ((.07, .345, .0), (.145, .275, .02), (.235, .245, .045))}
PIE = {'L': ((.012, .23, .11), (.0, .03, -.01)), 'R': ((-.045, .23, .12), (-.082, .06, .06))}
SOM = {'RU': ((-.05, .405, -.06), (-.17, .425, -.085), (-.3, .415, -.09), (-.37, .47, -.09), (-.32, .57, -.07)), 'RD': ((-.05, .305, -.075), (-.16, .255, -.09), (-.29, .255, -.095), (-.35, .22, -.09), (-.29, .17, -.08)),
       'LU': ((.05, .4, -.07), (.14, .385, -.1), (.24, .395, -.13), (.31, .43, -.14), (.345, .38, -.15)), 'LD': ((.02, .345, -.09), (.1, .3, -.125), (.19, .255, -.15), (.235, .2, -.15), (.24, .14, -.15))}
BONES = {'hips': ((0, .24, .04), (0, .32, .03), None), 'chest': ((0, .32, .03), (0, .43, .02), 'hips'), 'head': ((0, .44, .03), (0, .95, .02), 'chest'), 'falda': ((0, .27, .04), (0, .05, .04), 'hips')}
for l in 'LR':
    BONES['leg.' + l] = (*PIE[l], 'hips'); BONES['arm.' + l] = (BR[l][0], BR[l][1], 'chest'); BONES['hand.' + l] = (BR[l][1], BR[l][2], 'arm.' + l)
for q, p in SOM.items(): BONES['som.' + q] = (p[0], p[1], 'chest'); BONES['garra.' + q] = (p[1], p[3], 'som.' + q)
def s(a, b, v): t = np.clip((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def seg(P, A, K): A, K = np.array(A), np.array(K); e = K - A; t = np.clip((P - A) @ e / (e @ e), 0, 1); return t, np.linalg.norm(P - (A + t[:, None] * e), axis=1)
def linea(P, L):   # distancia a una línea de puntos y por qué tramo va (0 → n)
    Q = [seg(P, a, b) for a, b in zip(L, L[1:])]; D = np.array([d for _, d in Q]); i = D.argmin(0); T = np.array([t for t, _ in Q]); return i + T[i, np.arange(len(P))], D.min(0)
def weights_c(P, C):
    n = list(BONES); I = n.index; x, y, z = P.T; C = np.asarray(C, float); C = C / (255. if C.max() > 1.5 else 1.); r, g, b = C.T; ax = np.abs(x); W = np.zeros((len(P), len(n)))
    def mezcla(k, h): k = np.clip(k * 1., 0, 1); W[:] = W * (1 - k)[:, None]; W[:, I(h)] += k
    piel = (r > .6) & (g > .45) & (r > b * .93)
    DS = {q: linea(P, p) for q, p in SOM.items()}; mejor = np.array([DS[q][1] for q in SOM]); cual = mejor.argmin(0)
    sombra = np.zeros(len(P), bool); parte = {}
    for i, q in enumerate(SOM):
        t, d = DS[q]; m = (cual == i) & (d < np.where(t > 2, .085, .05)) & ~piel & (z < np.where(ax > .16, -.02, -.045)) & ((x > 0) == (q[0] == 'L'))
        if q == 'RU': m &= ((x < -.255) | (y < .455)) & (y < .615)
        if q == 'LU': m &= (y < .455) | (ax > .27)
        if q == 'RD': m &= (ax > .1)
        if q == 'LD': m &= (ax > .06)
        parte[q] = m; sombra |= m
    W[:, I('hips')] = 1; mezcla(s(.27, .34, y), 'chest')
    llama = (x < -.225) & (y < .437) & (y > .33) & (z > .08); brazos = llama & ~sombra
    B = {}
    for l in 'LR':
        t, d = linea(P, BR[l]); m = ((x > .06) if l == 'L' else (x < -.06)) & ~sombra & (y > .19) & (y < .4)
        m &= (d < .075) & (piel & (z > -.04) | (t > 1.02) & (d < (.07 if l == 'L' else .08)) & (z > -.035)) & ~((l == 'R') & (y > .37) & (x > -.2)) & ~((l == 'L') & (y > .325) & ~piel)
        if l == 'R': m |= (llama | (x < -.2) & (z > .03) & (y > .235) & (y < .4)) & ~sombra
        else: m |= (x > .17) & (z > -.03) & (y > .2) & (y < .32) & ~sombra
        B[l] = (m, np.where(llama, 2, t)); brazos |= m
    pierna = np.zeros(len(P), bool)
    for l in 'LR':
        t, d = seg(P, *PIE[l]); m = (d < .048) & (y < .19) & ((x > -.04) if l == 'L' else (x <= -.04)) & ~sombra; pierna |= m; mezcla(m * (1 - s(.12, .2, y)), 'leg.' + l)
    mezcla((~pierna & ~sombra & ~brazos) * (1 - s(.13, .28, y)) * .85, 'falda')
    pelo = (ax > .085) & (y > .35) & (z > .085) | (ax > .15) & (y > .395) & (z > .03)
    mezcla(np.maximum(s(.435, .47, y), pelo) * ~sombra * ~brazos, 'head')
    for l in 'LR': m, t = B[l]; mezcla(m, 'chest'); mezcla(m * s(.0, .35, t), 'arm.' + l); mezcla(m * s(.75, 1.2, t), 'hand.' + l)
    for q in SOM: m, t = parte[q], DS[q][0]; mezcla(m, 'chest'); mezcla(m * s(.0, .7, t), 'som.' + q); mezcla(m * s(.8, 1.6, t), 'garra.' + q)
    return n, W
