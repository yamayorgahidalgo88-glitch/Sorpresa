# Animaciones del esqueleto porteador de Báltor: anda a pasitos y da golpes con el palo del trono.
import math
X, Y, Z = (1, 0, 0), (0, 1, 0), (0, 0, 1)
S = lambda t: math.sin(2 * math.pi * t)
def k(body=(), head=(), aL=(), aR=(), lL=(), lR=(), loc=(0, 0, 0)):
    return {'body': list(body) or [(X, 0)], 'head': list(head) or [(X, 0)], 'arm.L': list(aL) or [(X, 0)], 'arm.R': list(aR) or [(X, 0)],
            'leg.L': list(lL) or [(X, 0)], 'leg.R': list(lR) or [(X, 0)], 'loc': loc}
CLIPS = {
 'idle': [(1.6 * t, k(body=[(Z, 3 * S(t))], head=[(Z, -5 * S(t)), (Y, 6 * S(t))], aL=[(X, 5 * S(t))], aR=[(X, -5 * S(t))], loc=(0, .01 * S(2 * t), 0))) for t in (0, .25, .5, .75, 1)],
 'walk': [(0.5 * t, k(body=[(Z, 6 * S(t)), (X, 6)], lL=[(X, 28 * S(t))], lR=[(X, -28 * S(t))], aL=[(X, -10 * S(t))], aR=[(X, 10 * S(t))],
                     loc=(0, .03 * abs(S(t)), 0))) for t in (0, .25, .5, .75, 1)],
 'attack': [(0.0, k()), (0.12, k(body=[(X, -10)], aL=[(X, -45)], aR=[(X, -45)], head=[(X, -8)])),
            (0.22, k(body=[(X, 16)], aL=[(X, 55)], aR=[(X, 55)], head=[(X, 10)], loc=(0, 0, .05))), (0.4, k(body=[(X, 6)], aL=[(X, 20)], aR=[(X, 20)])), (0.55, k())],
 'super': [(0.0, k()), (0.3, k(aL=[(Z, 40)], aR=[(Z, -40)], loc=(0, .08, 0))), (0.6, k())],
 'cheer': [(0.0, k()), (0.15, k(aL=[(Z, 50)], aR=[(Z, -50)], loc=(0, .1, 0))), (0.3, k(loc=(0, 0, 0))), (0.45, k(aL=[(Z, 50)], aR=[(Z, -50)], loc=(0, .1, 0))), (0.6, k())],
}
INTERP = {'walk': 'LINEAR'}
