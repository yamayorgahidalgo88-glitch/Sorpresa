# Esqueleto de Gabriel (oso de peluche remendado): cabeza, brazos y piernas son piezas rígidas cosidas al cuerpo, como un peluche articulado, con bolas de tela marrón en las juntas.
# La flecha de la cabeza es otra pieza (hueso «flecha», sin padre): gabriel_flecha.py le añade el palo y la punta de corazón, que van escondidos dentro de la cabeza. Altura 1.
# Orden: retexturar.py → gabriel_centrar (OX) → piezas.py → gabriel_flecha.py → PIEZAS=… OX=-0.023 UNIR=0 animar.py
import os, numpy as np
ROOT = (0.0, 0.0, 0.0)
HOM = (.165, .465, .0); COD = (.235, .36, .01); MAN = (.262, .27, .02)
FLE = (.262, .836, -.106); EJE = (-.902, .0, .432)   # por donde la flecha entra en la cabeza y hacia dónde apunta
BONES = {'hips': ((0, .2, 0), (0, .34, 0), None), 'chest': ((0, .34, 0), (0, .5, 0), 'hips'), 'head': ((0, .53, .0), (0, .95, 0), 'chest'), 'flecha': (FLE, (FLE[0] + .1, FLE[1], FLE[2]), None)}
for n, k in (('L', 1), ('R', -1)):
    m = lambda p: (p[0] * k, p[1], p[2])
    BONES['arm.' + n] = (m(HOM), m(COD), 'chest'); BONES['hand.' + n] = (m(COD), m(MAN), 'arm.' + n); BONES['leg.' + n] = ((.12 * k, .225, 0), (.135 * k, 0, .02), 'hips')
OSCURO = (0.05, .8, -.19); ALISAR = 0; ENCOGER = 4e-4   # si dos piezas comparten punto en el corte, se quedan pegadas al moverse
BOLAS = [('chest', (0, .37, .0), (.15, .13, .125)), ('hips', (0, .25, -.01), (.165, .07, .11)), ('chest', (.15, .45, .0), (.075, .075, .075)), ('chest', (-.15, .45, .0), (.075, .075, .075)), ('leg.L', (.115, .19, -.01), .085), ('leg.R', (-.115, .19, -.01), .085), ('head', (0, .555, .0), (.12, .06, .09))]
def semillas(C, K):
    x, y, z = C.T; ax = np.abs(x); P = []
    fl = (x > .3) & (y > .74) & (y < .92) | (x > .254) & (np.linalg.norm(np.cross(C - FLE, EJE), axis=1) < .02); P.append(('flecha', fl, (x < .245) | (y < .7)))
    P.append(('head', (y > .6) & (x < .245), (y < .5) | fl))
    for n, k in (('L', 1), ('R', -1)):
        q = x * k; P.append(('arm.' + n, (q > .24) & (y > .26) & (y < .47), (q < .13) | (y < .2) | (y > .56)))
        P.append(('leg.' + n, (q > .05) & (y < .13), (q < -.01) | (y > .3)))
    return P, 'hips'
def s(a, b, v): t = np.clip((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def weights(P):
    x, y, z = P.T; n = list(BONES); W = np.zeros((len(P), len(n))); I = n.index
    f = os.environ.get('PIEZAS')
    if not f: W[:, 0] = 1; return n, W
    from scipy.spatial import cKDTree
    d = np.load(f); L = d['L'][cKDTree(d['P']).query(P)[1]]; W[np.arange(len(P)), L] = 1
    cu = (L == I('hips')) | (L == I('chest')); k = s(.28, .44, y); W[cu] = 0; W[cu, I('chest')] = k[cu]; W[cu, I('hips')] = 1 - k[cu]   # la barriga se aplasta y se estira
    e = np.array(MAN) - HOM; D = np.linalg.norm(e); e = e / D
    for b, sg in (('L', 1), ('R', -1)):   # el brazo es una salchicha de trapo: se dobla suave a la mitad
        a = L == I('arm.' + b); t = ((P * [sg, 1, 1] - HOM) @ e) / D; h = s(.35, .75, t); W[a] = 0; W[a, I('arm.' + b)] = 1 - h[a]; W[a, I('hand.' + b)] = h[a]
    return n, W
