# Animaciones de Báltor (rey en su trono que llevan 4 esqueletos). Ejes glTF: X = izquierda, Y = arriba, Z = delante.
# Los porteadores (sk.*) se balancean al andar; el rey apunta con el cetro (arm.R) y en el súper golpea el suelo con él.
import math
X, Y, Z = (1, 0, 0), (0, 1, 0), (0, 0, 1)
S = lambda t: math.sin(2 * math.pi * t)
C = lambda t: math.cos(2 * math.pi * t)
SK = ('sk.FL', 'sk.FR', 'sk.BL', 'sk.BR')
def k(throne=(), king=(), head=(), aL=(), aR=(), sk=None, loc=(0, 0, 0)):
    d = {'throne': list(throne) or [(X, 0)], 'king': list(king) or [(X, 0)], 'head': list(head) or [(X, 0)],
         'arm.L': list(aL) or [(X, 0)], 'arm.R': list(aR) or [(X, 0)], 'loc': loc}
    for i, n in enumerate(SK): d[n] = (sk[i] if sk else None) or [(X, 0)]
    return d
IDLE = [(3.0 * t, k(king=[(X, 1.5 * S(t))], head=[(Y, 8 * S(t)), (Z, 2 * C(t))], aL=[(Z, 4 * S(t))], aR=[(X, 2 * S(t))],
                   sk=[[(Y, 6 * S(t + i / 4))] for i in range(4)], loc=(0, 0.004 * S(2 * t), 0))) for t in (0, .25, .5, .75, 1)]
# andar: los porteadores dan pasitos (se mecen adelante y atrás, alternando por diagonales) y el trono se balancea
WALK = [(0.9 * t, k(throne=[(Z, 3 * S(t))], king=[(Z, -1.5 * S(t))],
                   sk=[[(X, (14 if i in (0, 3) else -14) * S(t)), (Z, 6 * C(t))] for i in range(4)],
                   loc=(0, 0.015 * abs(S(t)), 0))) for t in (0, .25, .5, .75, 1)]
CLIPS = {
 'idle': IDLE,
 'walk': WALK,
 # cetro de brasas: levanta el cetro y apunta hacia delante (la calavera sale a ~0,3 s)
 'attack': [
   (0.0, k()),
   (0.15, k(king=[(X, -4)], aR=[(X, -20)], head=[(X, -5)])),
   (0.3, k(king=[(X, 6)], aR=[(X, -50)], head=[(X, 4)])),
   (0.45, k(king=[(X, 3)], aR=[(X, -28)])),
   (0.75, k()),
 ],
 # puerta del infierno: alza el cetro con las dos manos y golpea el suelo (impacto ~0,55 s)
 'super': [
   (0.0, k()),
   (0.25, k(king=[(X, -10)], head=[(X, -12)], aR=[(X, -30), (Z, -8)], aL=[(Z, 35), (X, -20)], sk=[[(X, 5)]] * 4)),
   (0.45, k(king=[(X, -14)], head=[(X, -15)], aR=[(X, -38), (Z, -10)], aL=[(Z, 45), (X, -30)])),
   (0.55, k(throne=[(X, 5)], king=[(X, 12)], head=[(X, 10)], aR=[(X, 18)], aL=[(Z, -5)], sk=[[(X, -8)]] * 4, loc=(0, -0.02, 0))),
   (0.8, k(king=[(X, 6)], aR=[(X, -8)])),
   (1.1, k()),
 ],
 # celebración: el rey levanta el cetro y los porteadores lo zarandean
 'cheer': [
   (0.0, k()),
   (0.2, k(throne=[(Z, 6)], aR=[(X, -30), (Z, -6)], aL=[(Z, 40)], head=[(X, -10)], sk=[[(X, 10)], [(X, -10)], [(X, -10)], [(X, 10)]], loc=(0, 0.03, 0))),
   (0.4, k(throne=[(Z, -6)], aR=[(X, -36), (Z, -8)], aL=[(Z, 45)], head=[(Y, 15)], sk=[[(X, -10)], [(X, 10)], [(X, 10)], [(X, -10)]], loc=(0, 0.01, 0))),
   (0.6, k(throne=[(Z, 4)], aR=[(X, -30), (Z, -6)], aL=[(Z, 40)], head=[(Y, -15)], loc=(0, 0.03, 0))),
   (0.8, k()),
 ],
}
INTERP = {'walk': 'LINEAR'}
