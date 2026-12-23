# Esqueleto de Joki (caja sorpresa): caja, cuello en dos tramos + cabeza que se meten hacia abajo (el cuello «se encoge»), rastas de delante, llave de cuerda a la espalda y brazos de gorila. Altura 1.
import numpy as np
ROOT = (0.0, 0.0, 0.0)
HOM, MUN, PUN = (.225, .33, .0), (.355, .15, .02), (.44, .03, .14)   # hombro, muñeca y punta de la mano (lado izquierdo, +x)
LL = (0.0, .345 - .03, -.2)   # eje de la llave (gira sobre Z); se recalcula abajo
BONES = {'caja': ((0, 0, 0), (0, .3, 0), None), 'cuello1': ((0, .36, .01), (0, .42, .01), 'caja'), 'cuello2': ((0, .44, .01), (0, .5, .01), 'cuello1'), 'head': ((0, .53, .02), (0, .8, .02), 'cuello2'),
         'llave': ((0, .34, -.17), (0, .34, -.3), 'caja')}
for n, k in (('L', 1), ('R', -1)):
    m = lambda p: (p[0] * k, p[1], p[2])
    BONES['arm.' + n] = (m(HOM), m(MUN), 'caja'); BONES['hand.' + n] = (m(MUN), m(PUN), 'arm.' + n); BONES['rasta.' + n] = ((.24 * k, .62, .185), (.25 * k, .4, .185), 'head')
def s(a, b, v): t = np.clip((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def es_llave(c, lum=None): x, y, z = c.T; return (z < -.17) & (np.abs(x) < .1) & (y < .54) & ((y < .47) | (z < -.2))
SPLITS = [('llave', 'caja', es_llave)]
def weights(P):
    x, y, z = P.T; ax = np.abs(x); n = list(BONES); W = np.zeros((len(P), len(n))); I = n.index
    W[:, I('caja')] = 1
    def mezcla(k, b): k = np.asarray(k, float); W[:] = W * (1 - k)[:, None]; W[:, I(b)] += k
    cu = (ax < .15) & (z > -.13) & (z < .16)
    mezcla(cu * (y > .372), 'cuello1'); mezcla(cu * (y > .447), 'cuello2')
    mezcla((y > .526) & ~es_llave(P), 'head')
    rt = (np.hypot(ax - .245, z - .185) < .078) & (y > .352); mezcla(rt, 'head')
    lado = (ax > .28) & (y > .435); mezcla(lado, 'head')
    ta = rt
    for b, k in (('L', 1), ('R', -1)): mezcla(ta * (x * k > 0) * (1 - s(.56, .68, y)), 'rasta.' + b)
    br = (y < .435) & ~rt & ~es_llave(P)
    e = np.array(MUN) - HOM; L = np.linalg.norm(e); e = e / L
    for b, k in (('L', 1), ('R', -1)):
        q = P * [k, 1, 1]; a = br * (x * k > 0) * np.where(y < .27, (ax > .2015) * 1., np.where(s(.27, .3, y) < .5, (ax > .2015) * 1., s(.2, .226, ax))); mezcla(a, 'arm.' + b)
        t = ((q - HOM) @ e) / L; mezcla(a * s(.62, .74, t), 'hand.' + b)
    W /= W.sum(1, keepdims=True); return n, W
