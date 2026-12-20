# Cerbi: trota, muerde con cada cabeza por turnos (attack = central, attack2 = izquierda, attack3 = derecha), súper: salto + aullido triple.
import math
X, Y, Z = (1, 0, 0), (0, 1, 0), (0, 0, 1)
S = lambda t: math.sin(2 * math.pi * t)
N = ['body', 'head.C', 'head.L', 'head.R', 'tail1', 'tail2', 'leg.FL', 'leg.FR', 'leg.BL', 'leg.BR']
def k(loc=(0, 0, 0), **p):
    d = {n: [(X, 0)] for n in N}; d['loc'] = loc
    for key, v in p.items(): d[key.replace('_', '.')] = list(v)
    return d
CLIPS = {
 'idle': [(1.4 * t, k(loc=(0, .008 * S(t), 0), body=[(X, 1.2 * S(t))], head_C=[(X, 4 * S(t + .1)), (Y, 6 * S(t))], head_L=[(X, 5 * S(t + .3)), (Y, -8 * S(t))],
                      head_R=[(X, 5 * S(t + .6)), (Y, 8 * S(t))], tail1=[(Y, 14 * S(t))], tail2=[(Y, 20 * S(t + .2))])) for t in (0, .25, .5, .75, 1)],
 'walk': [(0.42 * t, k(loc=(0, .03 * abs(S(t)), 0), body=[(Z, 3 * S(t))], head_C=[(X, 5 * S(2 * t))], head_L=[(X, -6 * S(2 * t + .2))], head_R=[(X, -6 * S(2 * t + .5))],
                     tail1=[(Y, 16 * S(t))], tail2=[(Y, 24 * S(t + .15))],
                     leg_FL=[(X, 32 * S(t))], leg_BR=[(X, 32 * S(t))], leg_FR=[(X, -32 * S(t))], leg_BL=[(X, -32 * S(t))])) for t in (0, .25, .5, .75, 1)],
 'cheer': [(0.0, k()), (0.15, k(loc=(0, .14, 0), head_C=[(X, -22)], head_L=[(X, -22), (Y, 12)], head_R=[(X, -22), (Y, -12)], tail1=[(Y, 25)], tail2=[(Y, -25)])),
           (0.3, k(head_C=[(X, 5)])), (0.45, k(loc=(0, .14, 0), head_C=[(X, -22)], head_L=[(X, -22), (Y, 12)], head_R=[(X, -22), (Y, -12)], tail1=[(Y, -25)], tail2=[(Y, 25)])), (0.65, k())],
}
def bite(h, other):   # una cabeza se estira hacia delante y muerde; el cuerpo se echa encima
    return [(0.0, k()), (0.1, k(loc=(0, 0, -.03), body=[(X, -4)], **{h: [(X, -26)]})),
            (0.2, k(loc=(0, 0, .12), body=[(X, 5)], **{h: [(X, 30)]})), (0.32, k(loc=(0, 0, .04), **{h: [(X, 12)]})), (0.5, k())]
CLIPS['attack'] = bite('head_C', None)
CLIPS['attack2'] = bite('head_L', None)
CLIPS['attack3'] = bite('head_R', None)
CLIPS['super'] = [(0.0, k()),
    (0.25, k(loc=(0, -.06, 0), body=[(X, -10)], leg_FL=[(X, -18)], leg_FR=[(X, -18)], leg_BL=[(X, 25)], leg_BR=[(X, 25)], head_C=[(X, -10)], head_L=[(X, -10)], head_R=[(X, -10)], tail1=[(X, 20)])),
    (0.5, k(loc=(0, .3, .15), body=[(X, 8)], leg_FL=[(X, 40)], leg_FR=[(X, 40)], leg_BL=[(X, -35)], leg_BR=[(X, -35)], head_C=[(X, 14)], head_L=[(X, 14)], head_R=[(X, 14)])),
    (0.7, k(loc=(0, -.04, .1), body=[(X, 6)], head_C=[(X, -34), (Y, 0)], head_L=[(X, -34), (Y, 14)], head_R=[(X, -34), (Y, -14)])),
    (1.2, k(loc=(0, 0, .1), head_C=[(X, -38)], head_L=[(X, -38), (Y, 16)], head_R=[(X, -38), (Y, -16)], tail1=[(Y, 20)], tail2=[(Y, -20)])),
    (1.5, k())]
INTERP = {'walk': 'LINEAR'}
