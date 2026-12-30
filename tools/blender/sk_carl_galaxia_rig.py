# Esqueleto de Carl Galáctico (skin). El cuerpo viene en una sola pieza: los dos aros se recortan (SPLITS) y van rígidos; mangas con dado, manos, cabeza y dados, también rígidos. Altura 1. El centro del cuerpo está en x = CX.
import numpy as np
CX = .025; ROOT = (CX, 0.0, 0.0); q_ = lambda x: x + CX
BONES = {'hips': ((q_(0), .4, 0), (q_(0), .46, 0), None), 'chest': ((q_(0), .46, 0), (q_(0), .64, 0), 'hips'), 'head': ((q_(0), .655, 0), (q_(0), 1, 0), 'chest'),
 'arm.R': ((q_(-.125), .6, 0), (q_(-.205), .475, 0), 'chest'), 'hand.R': ((q_(-.205), .475, 0), (q_(-.29), .3, 0), 'arm.R'), 'arm.L': ((q_(.125), .6, 0), (q_(.2), .475, 0), 'chest'), 'hand.L': ((q_(.2), .475, 0), (q_(.265), .29, 0), 'arm.L'),
 'orbA': ((q_(0), .56, 0), (q_(0), .62, 0), 'chest'), 'orbB': ((q_(.23), .4, .02), (q_(.23), .46, .02), 'hand.L'), 'dadoA': ((-.295, .70, -.03), (-.295, .76, -.03), 'chest'), 'dadoB': ((.335, .55, -.05), (.335, .61, -.05), 'chest'),
 'leg.R': ((q_(-.09), .38, 0), (q_(-.13), .05, 0), 'hips'), 'leg.L': ((q_(.09), .38, 0), (q_(.13), .05, 0), 'hips')}
def s(a, b, v): t = np.clip((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def cian(C, rgb):   # el aro es celeste; el resto claro del modelo es lila
    r, g, b = np.asarray(rgb, float).T; x, y, z = C.T; return (g > r + 12) & (b > 130) & (g > 105) & (y > .33) & (y < .63) & ~((np.abs(x - CX) < .06) & (z > .05))
def aro(C, rgb):
    from scipy.spatial import cKDTree
    k = cian(C, rgb); S = C[k]; t = cKDTree(S); n = np.array([len(v) for v in t.query_ball_point(S, .02)]); S = S[n > 14]; return cKDTree(S).query(C)[0] < .012
def dadoB(C): return np.linalg.norm(C - [.335, .55, -.05], axis=1) < .052
def aroA(C, lum, rgb): x, y, z = C.T; return aro(C, rgb) & ~dadoB(C) & ((x < CX) | (y > .515) & (z < -.09))
def aroB(C, lum, rgb): x, y, z = C.T; return aro(C, rgb) & ~dadoB(C) & (x > .12) & ~((y > .515) & (z < -.09))
aroA.rgb = aroB.rgb = True
SPLITS = [('orbA', 'chest', aroA), ('orbB', 'hand.L', aroB)]
def weights(P):
    n = list(BONES); I = n.index; x, y, z = P.T; X = x - CX; W = np.zeros((len(P), len(n)))
    def mezcla(k, h): k = np.clip(k * 1., 0, 1); W[:] = W * (1 - k)[:, None]; W[:, I(h)] += k
    W[:, I('hips')] = 1; mezcla(s(.41, .47, y), 'chest')
    for l, q in (('L', 1), ('R', -1)):
        lin = X * q - np.interp(y, [.2, .25, .3, .35, .4, .5, .56, .6, .635], [.2, .184, .167, .154, .144, .13, .118, .122, .13]); m = (y > .22) & (y < .635)
        br = np.where(y < .47, s(-.004, .004, lin), s(-.014, .02, lin)) * m; mezcla(br * (np.abs(X) > .09), 'arm.' + l); mezcla(br * (1 - s(.465, .485, y - .25 * (np.abs(X) - .2))), 'hand.' + l)
    lado = s(-.03, .03, X); pi = (1 - s(.27, .4, y)) * (W[:, I('arm.L')] + W[:, I('hand.L')] + W[:, I('arm.R')] + W[:, I('hand.R')] < .5); mezcla(pi * (1 - lado), 'leg.R'); mezcla((pi > 0) * pi * lado, 'leg.L')
    dA = np.linalg.norm(P - [-.27, .555, -.02], axis=1) < .085; mezcla(dA & (X < -.2) & (y > .485), 'arm.R')   # dado pegado a la manga derecha
    dF = np.linalg.norm(P - [.25, .43, .06], axis=1) < .085; mezcla(dF & (z > .02), 'hand.L')   # dado del puño izquierdo
    mezcla((y > .655) & (np.abs(X) < .2), 'head'); mezcla(np.linalg.norm(P - [-.295, .70, -.03], axis=1) < .1 * ((x < -.22) & (y > .63)), 'dadoA'); mezcla(dadoB(P) | (np.linalg.norm(P - [.335, .55, -.05], axis=1) < .075) & (y > .497) & (x > .272) , 'dadoB')
    return n, W
