# Animaciones de Torvo: pesado, pasos cortos; los cañones retroceden al disparar y en el súper se mete entero en el caparazón 3 s. Ejes glTF: X = izquierda del personaje, Y = arriba, Z = delante.
import math
X, Y, Z = (1, 0, 0), (0, 1, 0), (0, 0, 1)
S = lambda t: math.sin(2 * math.pi * t)
def k(y=0, z=0, x=0, cad=0, giro=0, lado=0, pecho=0, tor=0, cab=0, cy=0, cz=0, mete=0, bL=0, bR=0, fL=0, fR=0, pL=0, pR=0, sL=0, sR=0, cL=0, cR=0, uL=0, uR=0, rL=0, rR=0, b1=0, b2=0):
    # b = subir la aleta; f = adelante; p = pata adelante; s = pata arriba; c = cañón hacia delante; u = cañón arriba; r = retroceso; mete = 0..1 dentro del caparazón
    i = mete; return {'loc': (x, y - .095 * i, z), 'hips': [(X, cad), (Y, giro), (Z, lado)], 'chest': [(X, pecho), (Y, tor)], 'head': [(X, cab + 10 * i), (Y, cy), (Z, cz)], 'loc:head': (0, -.075 * i, -.17 * i),
        'arm.L': [(Z, bL - 22 * i), (Y, -fL)], 'arm.R': [(Z, -bR + 22 * i), (Y, fR)], 'loc:arm.L': (-.17 * i, .07 * i, -.03 * i), 'loc:arm.R': (.17 * i, .07 * i, -.08 * i),
        'leg.L': [(X, -pL)], 'leg.R': [(X, -pR)], 'loc:leg.L': (-.05 * i, sL + .15 * i, -.05 * i), 'loc:leg.R': (.05 * i, sR + .15 * i, -.05 * i),
        'can.L': [(Y, -cL), (X, -uL)], 'can.R': [(Y, cR), (X, -uR)], 'loc:can.L': (-.5 * rL, 0, -rL), 'loc:can.R': (.5 * rR, 0, -rR), 'ban1': [(Y, b1)], 'ban2': [(Y, b2)]}
def ban(t): return dict(b1=9 * S(t), b2=15 * S(t - .22))
N = 8
IDLE = [(3.0 * i / N, k(pecho=1.2 * S(i / N), cab=2 * S(i / N - .15), cy=3 * S(i / N), bL=5 + 4 * S(i / N - .1), bR=5 + 4 * S(i / N - .1), cL=2 * S(i / N), cR=2 * S(i / N), **ban(2 * i / N))) for i in range(N + 1)]
def paso(t): return max(0, S(t))
WALK = [(.9 * i / N, k(y=.012 * abs(S(i / N)), lado=4 * S(i / N), cad=4, cab=-3, cz=-3 * S(i / N), cy=4 * S(i / N), pL=16 * S(i / N - .25), pR=-16 * S(i / N - .25), sL=.035 * paso(i / N), sR=.035 * paso(i / N + .5), fL=10 * S(i / N), fR=-10 * S(i / N), bL=8, bR=8, **ban(i / N))) for i in range(N + 1)]
FIN = dict(bL=5, bR=5)
def tiro(l):   # el cuerpo gira para apuntar con ese cañón, retroceso a los 0,26 s
    q = 1 if l == 'L' else -1; c, u, r = 'c' + l, 'u' + l, 'r' + l; gr = lambda g, cy: dict(tor=-q * g, cy=q * cy)
    return [(0, k(**FIN)), (.15, k(y=-.015, cad=3, bL=10, bR=10, **gr(20, 14), **{c: 32, u: 2})), (.26, k(y=-.02, z=-.02, cad=-4, pecho=-4, bL=18, bR=18, b1=-12, b2=-14, **gr(22, 14), **{c: 34, u: 5, r: .035})),
            (.36, k(z=-.012, cad=-2, pecho=-2, bL=14, bR=14, b1=8, b2=12, **gr(16, 10), **{c: 26, u: 2, r: .015})), (.66, k(**FIN))]
CLIPS = {
 'idle': IDLE, 'walk': WALK, 'attack': tiro('L'), 'attack2': tiro('R'),
 # súper: se agacha y se mete en el caparazón (0,3 s), aguanta 3 s con un temblor suave y sale abriendo las aletas
 'super': [(0, k(**FIN)), (.14, k(y=.035, cad=-3, bL=22, bR=22, cab=-5)), (.3, k(mete=1, y=-.01)), (.38, k(mete=1, y=.008)), (.48, k(mete=1))] + [(.48 + .28 * i, k(mete=1, lado=1.2 * (-1) ** i, cL=6 * (-1) ** i, cR=6 * (-1) ** i, **ban(i * .3))) for i in range(1, 10)] + [(3.3, k(mete=1, y=-.012)), (3.46, k(y=.05, cad=-4, bL=34, bR=34, cab=-7)), (3.85, k(**FIN))],
 'cheer': [(0, k(**FIN)), (.15, k(y=-.02, cad=4, bL=0, bR=0)), (.35, k(y=.07, cad=-5, bL=38, bR=38, cab=-8, uL=8, uR=8, pL=8, pR=-8, b1=12, b2=14)), (.55, k(y=0, cad=2, bL=12, bR=12, b1=-10, b2=-14)), (.75, k(y=.06, cad=-5, bL=38, bR=38, cab=-8, lado=4, uL=8, uR=8, pL=-8, pR=8, b1=10, b2=14)), (.95, k(cad=2, bL=12, bR=12, b1=-8, b2=-10)), (1.25, k(**FIN))],
}
INTERP = {}
