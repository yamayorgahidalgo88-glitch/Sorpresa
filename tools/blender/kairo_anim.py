# Animaciones de Kairo. LEVITA siempre: nunca toca el suelo y no mueve las piernas (sentado con las piernas cruzadas).
# Ejes glTF: X = izquierda del personaje, Y = arriba, Z = delante. Brazo: -X lo lleva hacia delante; Z negativo en el derecho (x<0) lo abre.
X, Y, Z = (1, 0, 0), (0, 1, 0), (0, 0, 1)
CLIPS = {
 # flota subiendo y bajando despacio, meciéndose un poco
 'idle': [
   (0.0, {'loc': (0, 0.07, 0), 'hips': [(Z, 1.5)], 'head': [(X, 2)]}),
   (1.2, {'loc': (0, 0.11, 0), 'hips': [(Z, -1.5)], 'head': [(X, -1)]}),
   (2.4, {'loc': (0, 0.07, 0), 'hips': [(Z, 1.5)], 'head': [(X, 2)]}),
 ],
 # se desliza por el aire: se inclina hacia delante y ondula, sin pasos
 'walk': [
   (0.0, {'loc': (0, 0.09, 0), 'hips': [(X, 9), (Z, 2)], 'head': [(X, -5)]}),
   (0.3, {'loc': (0, 0.12, 0.01), 'hips': [(X, 11), (Z, -2)], 'head': [(X, -6)]}),
   (0.6, {'loc': (0, 0.09, 0), 'hips': [(X, 9), (Z, 2)], 'head': [(X, -5)]}),
 ],
 # lanza el disco con la mano derecha: la echa atrás girando el pecho y la suelta hacia delante
 'attack': [
   (0.0,  {'loc': (0, 0.08, 0)}),
   (0.12, {'loc': (0, 0.09, -0.01), 'chest': [(Y, -22)], 'arm.R': [(X, 15), (Z, -22)], 'hand.R': [(Y, -30)], 'head': [(Y, 8)]}),
   (0.24, {'loc': (0, 0.08, 0.02), 'chest': [(Y, 18)], 'arm.R': [(X, -45), (Z, -8)], 'hand.R': [(Y, 20)], 'head': [(Y, -6)]}),
   (0.4,  {'loc': (0, 0.08, 0.01), 'chest': [(Y, 8)], 'arm.R': [(X, -28)], 'hand.R': [(Y, 8)]}),
   (0.6,  {'loc': (0, 0.08, 0)}),
 ],
 # abre los ojos (en el juego se cambia al modelo con los ojos abiertos), sube, abre los brazos y golpea el aire hacia abajo
 'super': [
   (0.0,  {'loc': (0, 0.08, 0)}),
   (0.25, {'loc': (0, 0.19, 0), 'arm.R': [(Z, -28), (X, -10)], 'arm.L': [(Z, 28), (X, -10)], 'hand.R': [(Y, -22)], 'hand.L': [(Y, 22)], 'head': [(X, -12)], 'chest': [(X, -5)]}),
   (0.5,  {'loc': (0, 0.23, 0), 'arm.R': [(Z, -36), (X, -14)], 'arm.L': [(Z, 36), (X, -14)], 'hand.R': [(Y, -28)], 'hand.L': [(Y, 28)], 'head': [(X, -16)], 'chest': [(X, -7)]}),
   (0.65, {'loc': (0, 0.1, 0.03), 'arm.R': [(X, -35)], 'arm.L': [(X, -35)], 'head': [(X, 10)], 'chest': [(X, 8)]}),
   (1.0,  {'loc': (0, 0.08, 0)}),
 ],
 # celebra dando una vuelta entera en el aire (gira todo el cuerpo) con los brazos abiertos
 'cheer': [
   (0.0, {'loc': (0, 0.08, 0)}),
   (0.3, {'loc': (0, 0.2, 0), 'root': [(Y, 120)], 'arm.R': [(Z, -30)], 'arm.L': [(Z, 30)], 'hand.R': [(Y, -25)], 'hand.L': [(Y, 25)], 'head': [(X, -10)]}),
   (0.6, {'loc': (0, 0.24, 0), 'root': [(Y, 240)], 'arm.R': [(Z, -35)], 'arm.L': [(Z, 35)], 'hand.R': [(Y, -25)], 'hand.L': [(Y, 25)], 'head': [(X, -10)]}),
   (0.9, {'loc': (0, 0.12, 0), 'root': [(Y, 360)], 'arm.R': [(Z, -15)], 'arm.L': [(Z, 15)]}),
   (1.2, {'loc': (0, 0.08, 0)}),
 ],
}
INTERP = {}
