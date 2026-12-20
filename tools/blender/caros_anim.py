# Animaciones de Caros (parca que flota). Ejes glTF: X = izquierda, Y = arriba, Z = delante.
# (Y, +) en arm.R lleva la guadaña de su derecha hacia delante (barrido); (X, -) levanta un brazo hacia delante.
import math
X, Y, Z = (1, 0, 0), (0, 1, 0), (0, 0, 1)
H = 0.07   # siempre flota
S = lambda t: math.sin(2 * math.pi * t)
C = lambda t: math.cos(2 * math.pi * t)
def k(body=(), head=(), hem=(), aL=(), aR=(), loc=(0, 0, 0), up=0.0):
    return {'body': list(body) or [(X, 0)], 'head': list(head) or [(X, 0)], 'hem': list(hem) or [(X, 0)],
            'arm.L': list(aL) or [(X, 0)], 'arm.R': list(aR) or [(X, 0)],
            'loc': (loc[0], H + up + loc[1], loc[2])}
IDLE = [(2.6 * t, k(body=[(Z, 2 * S(t))], head=[(Z, -3 * S(t)), (X, 2 * C(t))], hem=[(X, 7 * S(t)), (Z, 5 * C(t))],
                   aL=[(Z, 4 * S(t))], aR=[(Z, -3 * S(t))], loc=(0, 0.025 * S(t), 0))) for t in (0, .25, .5, .75, 1)]
WALK = [(0.8 * t, k(body=[(X, 9), (Z, 3 * S(t))], head=[(X, -5)], hem=[(X, -16 + 4 * S(2 * t))],
                   aL=[(X, 10)], aR=[(X, 6)], loc=(0, 0.02 * S(2 * t), 0))) for t in (0, .25, .5, .75, 1)]
CLIPS = {
 'idle': IDLE,
 'walk': WALK,
 # guadañazo en barrido: echa la guadaña atrás por su derecha y la pasa por delante (impacto ~0,22 s)
 'attack': [
   (0.0, k()),
   (0.12, k(body=[(Y, -28)], aR=[(Y, -35), (Z, -10)], head=[(Y, 10)], hem=[(Y, 10)])),
   (0.22, k(body=[(Y, 22)], aR=[(Y, 85), (Z, 8)], head=[(Y, -6)], hem=[(Y, -14)], loc=(0, 0, 0.03))),
   (0.36, k(body=[(Y, 30)], aR=[(Y, 95)], hem=[(Y, -20)], loc=(0, 0, 0.02))),
   (0.6, k()),
 ],
 # súper: alza la guadaña, la mano izquierda carga la bola y la lanza hacia delante (sale a ~0,5 s)
 'super': [
   (0.0, k()),
   (0.25, k(body=[(X, -10)], head=[(X, -8)], aL=[(Z, 35), (X, -20)], aR=[(Z, -25)], hem=[(X, 12)], up=0.05)),
   (0.42, k(body=[(X, -14)], aL=[(Z, 45), (X, -40)], aR=[(Z, -30)], up=0.08)),
   (0.52, k(body=[(X, 12)], head=[(X, 8)], aL=[(Z, 5), (X, -85)], aR=[(Z, -10)], hem=[(X, -18)], up=0.04, loc=(0, 0, 0.04))),
   (0.75, k(body=[(X, 6)], aL=[(X, -40)], up=0.02)),
   (1.0, k()),
 ],
 # celebración: vuelta completa con la guadaña en alto
 'cheer': [
   (0.0, k()),
   (0.2, k(body=[(Y, 120)], aR=[(Z, -40)], aL=[(Z, 30)], hem=[(Y, -20)], up=0.08)),
   (0.4, k(body=[(Y, 240)], aR=[(Z, -45)], aL=[(Z, 35)], hem=[(Y, -20)], up=0.1)),
   (0.6, k(body=[(Y, 360)], aR=[(Z, -20)], hem=[(Y, -8)], up=0.04)),
   (0.8, k(body=[(Y, 360)])),
 ],
}
INTERP = {'walk': 'LINEAR'}
