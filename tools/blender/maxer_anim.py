# Animaciones de Maxer 2.0. Ejes glTF: X = izquierda del personaje, Y = arriba, Z = delante. Brazos colgando: (X, -n) lleva el brazo adelante.
# Brazo derecho: (Z, -n) lo separa hacia fuera; izquierdo: (Z, +n). Barrido horizontal: el brazo sube de lado y gira en Y.
import math
X, Y, Z = (1, 0, 0), (0, 1, 0), (0, 0, 1)
SW = 1   # signo del giro en Y del barrido (comprobado con capturas)
def throw(s):   # s = 'R' o 'L'
    k = -1 if s == 'R' else 1; o = 'L' if s == 'R' else 'R'; A, H = 'arm.' + s, 'hand.' + s
    return [
      (0.0, {}),
      (0.1, {A: [(Z, 70 * k), (Y, 55 * k * SW)], H: [(X, -35)], 'chest': [(Y, 22 * k * SW)], 'arm.' + o: [(X, -10)], 'loc': (0, -0.01, 0)}),
      (0.2, {A: [(Z, 78 * k), (Y, -60 * k * SW)], H: [(X, -10)], 'chest': [(Y, -24 * k * SW)], 'head': [(Y, 8 * k * SW)], 'arm.' + o: [(X, 12)], 'loc': (0, 0, 0.02)}),
      (0.34, {A: [(Z, 45 * k), (Y, -70 * k * SW)], H: [(X, -20)], 'chest': [(Y, -14 * k * SW)], 'loc': (0, 0, 0.01)}),
      (0.55, {}),
    ]
WALK = []
for i in range(5):
    t = i / 4; a = math.sin(2 * math.pi * t)
    WALK.append((0.64 * t, {'leg.R': [(X, -26 * a)], 'leg.L': [(X, 26 * a)], 'shin.R': [(X, 14 * max(0, a))], 'shin.L': [(X, 14 * max(0, -a))],
      'arm.R': [(X, 18 * a), (Z, -6)], 'arm.L': [(X, -18 * a), (Z, 6)], 'hand.R': [(X, -18)], 'hand.L': [(X, -18)], 'hips': [(Y, 5 * a)], 'chest': [(Y, -4 * a)],
      'loc': (0, 0.02 * abs(math.cos(2 * math.pi * t)), 0)}))
IDLE = []
for i in range(9):
    t = i / 8; w = 2 * math.pi * t; b = math.sin(w)
    IDLE.append((1.6 * t, {'arm.R': [(Z, -6 + 2 * b), (X, -4 + 3 * math.sin(w + .6))], 'arm.L': [(Z, 6 - 2 * math.sin(w + 1)), (X, -4 + 3 * math.sin(w + 1.6))],
      'hand.R': [(X, -14 + 4 * math.sin(w + 1))], 'hand.L': [(X, -14 + 4 * math.sin(w + 2))], 'chest': [(X, 2 + 1.5 * b)], 'head': [(Y, 6 * math.sin(w * .5 * 2)), (X, -1.5 * b)],
      'loc': (0, 0.006 * b, 0)}))
CLIPS = {
 'idle': IDLE,
 'walk': WALK,
 'attack': throw('R'),
 'attack2': throw('L'),
 # súper: se agacha y salta como si fuera a desmontarse (en el juego el robot se cambia por el coche que se monta)
 'super': [
   (0.0, {}),
   (0.12, {'leg.R': [(X, -30)], 'leg.L': [(X, -30)], 'shin.R': [(X, 50)], 'shin.L': [(X, 50)], 'arm.R': [(Z, -40), (X, 20)], 'arm.L': [(Z, 40), (X, 20)], 'chest': [(X, 18)], 'loc': (0, -0.07, 0)}),
   (0.28, {'arm.R': [(Z, -100)], 'arm.L': [(Z, 100)], 'head': [(X, -12)], 'loc': (0, 0.1, 0)}),
   (0.5, {}),
 ],
 'cheer': [
   (0.0, {}),
   (0.2, {'arm.R': [(Z, -150)], 'arm.L': [(Z, 150)], 'hand.R': [(X, -20)], 'hand.L': [(X, -20)], 'head': [(X, -10)], 'loc': (0, 0.09, 0)}),
   (0.45, {'arm.R': [(Z, -130), (X, -20)], 'arm.L': [(Z, 130), (X, -20)], 'loc': (0, 0, 0)}),
   (0.8, {}),
 ],
}
INTERP = {}
