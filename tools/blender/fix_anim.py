# Animaciones de Fix. Ejes glTF: X = izquierda del personaje, Y = arriba, Z = delante.
# El brazo derecho (x negativa) lanza los cohetes. -Z en el brazo derecho (y +Z en el izquierdo) lo sube hacia fuera; -X lleva hacia delante lo que cuelga.
X, Y, Z = (1, 0, 0), (0, 1, 0), (0, 0, 1)
CLIPS = {
 'idle': [
   (0.0, {'chest': [(X, 1)], 'head': [(X, -1), (Z, 1.5)], 'arm.R': [(Z, 3)], 'arm.L': [(Z, -3)], 'loc': (0, 0, 0)}),
   (1.0, {'chest': [(X, -1.5)], 'head': [(X, 2), (Z, -1.5)], 'arm.R': [(Z, -2)], 'arm.L': [(Z, 2)], 'loc': (0, -0.006, 0)}),
   (2.0, {'chest': [(X, 1)], 'head': [(X, -1), (Z, 1.5)], 'arm.R': [(Z, 3)], 'arm.L': [(Z, -3)], 'loc': (0, 0, 0)}),
 ],
 'walk': [
   (0.0,  {'leg.R': [(X, -24)], 'shin.R': [(X, 8)], 'leg.L': [(X, 22)], 'shin.L': [(X, 16)], 'arm.R': [(X, 18)], 'arm.L': [(X, -18)], 'hips': [(Y, 5)], 'chest': [(Y, -4)], 'loc': (0, 0, 0)}),
   (0.15, {'leg.R': [(X, 0)], 'shin.R': [(X, 20)], 'leg.L': [(X, 0)], 'arm.R': [(X, 0)], 'arm.L': [(X, 0)], 'loc': (0, 0.022, 0)}),
   (0.3,  {'leg.R': [(X, 22)], 'shin.R': [(X, 16)], 'leg.L': [(X, -24)], 'shin.L': [(X, 8)], 'arm.R': [(X, -18)], 'arm.L': [(X, 18)], 'hips': [(Y, -5)], 'chest': [(Y, 4)], 'loc': (0, 0, 0)}),
   (0.45, {'leg.R': [(X, 0)], 'leg.L': [(X, 0)], 'shin.L': [(X, 20)], 'arm.R': [(X, 0)], 'arm.L': [(X, 0)], 'loc': (0, 0.022, 0)}),
   (0.6,  {'leg.R': [(X, -24)], 'shin.R': [(X, 8)], 'leg.L': [(X, 22)], 'shin.L': [(X, 16)], 'arm.R': [(X, 18)], 'arm.L': [(X, -18)], 'hips': [(Y, 5)], 'chest': [(Y, -4)], 'loc': (0, 0, 0)}),
 ],
 # lanza un cohete con el brazo derecho: lo echa atrás y arriba y lo suelta hacia delante
 'attack': [
   (0.0,  {}),
   (0.12, {'arm.R': [(Z, -25), (X, 30)], 'hand.R': [(X, 20)], 'chest': [(Y, 10), (X, -4)], 'head': [(X, -4)]}),
   (0.24, {'arm.R': [(Z, -15), (X, -55)], 'hand.R': [(X, -20)], 'chest': [(Y, -10), (X, 6)], 'head': [(X, 2)], 'loc': (0, 0, 0.02)}),
   (0.42, {'arm.R': [(X, -20)], 'chest': [(Y, -3), (X, 2)]}),
   (0.6,  {}),
 ],
 # súper: alza los dos puños y salen los cohetes de la mochila
 'super': [
   (0.0,  {}),
   (0.15, {'arm.R': [(Z, 10)], 'arm.L': [(Z, -10)], 'chest': [(X, 6)], 'head': [(X, 5)], 'loc': (0, -0.03, 0)}),
   (0.35, {'arm.R': [(Z, -55), (X, -20)], 'hand.R': [(Z, -20)], 'arm.L': [(Z, 55), (X, -20)], 'hand.L': [(Z, 20)], 'chest': [(X, -6)], 'head': [(X, -10)], 'loc': (0, 0.05, 0)}),
   (0.7,  {'arm.R': [(Z, -50), (X, -15)], 'hand.R': [(Z, -15)], 'arm.L': [(Z, 50), (X, -15)], 'hand.L': [(Z, 15)], 'chest': [(X, -4)], 'head': [(X, -8)], 'loc': (0, 0.01, 0)}),
   (0.95, {}),
 ],
 'cheer': [
   (0.0,  {}),
   (0.2,  {'arm.R': [(Z, -60)], 'hand.R': [(Z, -20)], 'arm.L': [(Z, 60)], 'hand.L': [(Z, 20)], 'head': [(X, -8)], 'loc': (0, 0.08, 0)}),
   (0.4,  {'arm.R': [(Z, -45)], 'arm.L': [(Z, 45)], 'head': [(X, -4)], 'loc': (0, 0, 0)}),
   (0.6,  {'arm.R': [(Z, -60)], 'hand.R': [(Z, -20)], 'arm.L': [(Z, 60)], 'hand.L': [(Z, 20)], 'head': [(X, -8)], 'loc': (0, 0.08, 0)}),
   (0.8,  {}),
 ],
}
INTERP = {}
