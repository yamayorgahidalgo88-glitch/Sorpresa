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
 # se mueve solo levitando: el mismo flotar suave, sin inclinarse ni mover nada
 'walk': [
   (0.0, {'loc': (0, 0.08, 0)}),
   (0.6, {'loc': (0, 0.11, 0)}),
   (1.2, {'loc': (0, 0.08, 0)}),
 ],
 # el básico sale del suelo, bajo él: Kairo no hace nada (sigue flotando)
 'attack': [
   (0.0, {'loc': (0, 0.08, 0)}),
   (0.6, {'loc': (0, 0.09, 0)}),
 ],
 # súper: solo abre los ojos (en el juego se cambia al modelo con los ojos abiertos) y sale el aura; apenas sube un poco
 'super': [
   (0.0, {'loc': (0, 0.08, 0)}),
   (0.3, {'loc': (0, 0.13, 0), 'head': [(X, -5)]}),
   (0.8, {'loc': (0, 0.13, 0), 'head': [(X, -5)]}),
   (1.0, {'loc': (0, 0.08, 0)}),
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
