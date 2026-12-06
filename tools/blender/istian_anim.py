# Animaciones de Istian (baloncesto). Ejes glTF: X = izquierda del personaje, Y = arriba, Z = delante.
X, Y, Z = (1, 0, 0), (0, 1, 0), (0, 0, 1)
WALK = [
   (0.0,  {'leg.R': [(X, -28)], 'leg.L': [(X, 28)], 'arm.L': [(X, -14)], 'arm.R': [(X, 14)], 'hips': [(Y, 5)], 'loc': (0, 0, 0)}),
   (0.15, {'leg.R': [(X, 0)], 'leg.L': [(X, 0)], 'arm.L': [(X, 0)], 'arm.R': [(X, 0)], 'hips': [(Y, 0)], 'loc': (0, 0.03, 0)}),
   (0.3,  {'leg.R': [(X, 28)], 'leg.L': [(X, -28)], 'arm.L': [(X, 14)], 'arm.R': [(X, -14)], 'hips': [(Y, -5)], 'loc': (0, 0, 0)}),
   (0.45, {'leg.R': [(X, 0)], 'leg.L': [(X, 0)], 'arm.L': [(X, 0)], 'arm.R': [(X, 0)], 'hips': [(Y, 0)], 'loc': (0, 0.03, 0)}),
   (0.6,  {'leg.R': [(X, -28)], 'leg.L': [(X, 28)], 'arm.L': [(X, -14)], 'arm.R': [(X, 14)], 'hips': [(Y, 5)], 'loc': (0, 0, 0)}),
]
CLIPS = {
 # botando el balón: el brazo derecho sube y baja
 'idle': [
   (0.0,  {'arm.R': [(X, -10)], 'hand.R': [(X, -40)], 'chest': [(X, 4)], 'loc': (0, 0, 0)}),
   (0.25, {'arm.R': [(X, -6)], 'hand.R': [(X, -15)], 'chest': [(X, 6)], 'leg.R': [(X, -4)], 'leg.L': [(X, -4)], 'loc': (0, -0.012, 0)}),
   (0.5,  {'arm.R': [(X, -10)], 'hand.R': [(X, -40)], 'chest': [(X, 4)], 'loc': (0, 0, 0)}),
 ],
 'walk': WALK,
 # tiro a una mano: sube el balón por encima de la cabeza y suelta (~0,2 s)
 'attack': [
   (0.0,  {}),
   (0.1,  {'arm.R': [(X, -30)], 'hand.R': [(X, -120)], 'arm.L': [(X, -10)], 'hand.L': [(X, -60)], 'leg.R': [(X, -8)], 'leg.L': [(X, -8)], 'loc': (0, -0.02, 0)}),
   (0.2,  {'arm.R': [(X, -40)], 'hand.R': [(X, -150)], 'arm.L': [(X, -10)], 'hand.L': [(X, -40)], 'head': [(X, -8)], 'loc': (0, 0.05, 0)}),
   (0.28, {'arm.R': [(X, -35)], 'hand.R': [(X, -110)], 'chest': [(X, 6)], 'loc': (0, 0.03, 0.02)}),
   (0.45, {}),
 ],
 # súper: tiro en suspensión con las dos manos
 'super': [
   (0.0,  {}),
   (0.12, {'leg.R': [(X, -14)], 'leg.L': [(X, -14)], 'arm.R': [(X, -20)], 'hand.R': [(X, -90)], 'arm.L': [(X, -20)], 'hand.L': [(X, -90)], 'loc': (0, -0.05, 0)}),
   (0.32, {'arm.R': [(X, -40)], 'hand.R': [(X, -160)], 'arm.L': [(X, -35)], 'hand.L': [(X, -150)], 'head': [(X, -12)], 'leg.R': [(X, 6)], 'leg.L': [(X, -6)], 'loc': (0, 0.2, 0)}),
   (0.45, {'arm.R': [(X, -35)], 'hand.R': [(X, -115)], 'arm.L': [(X, -30)], 'hand.L': [(X, -110)], 'loc': (0, 0.14, 0.02)}),
   (0.7,  {}),
 ],
 'cheer': [
   (0.0,  {}),
   (0.2,  {'arm.R': [(X, -15)], 'hand.R': [(X, -150)], 'arm.L': [(X, -15)], 'hand.L': [(X, -150)], 'head': [(X, -10)], 'loc': (0, 0.1, 0)}),
   (0.45, {'arm.R': [(X, -12)], 'hand.R': [(X, -120)], 'arm.L': [(X, -12)], 'hand.L': [(X, -120)], 'loc': (0, 0, 0)}),
   (0.8,  {}),
 ],
}
INTERP = {}
