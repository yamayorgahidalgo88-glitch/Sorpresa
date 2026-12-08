# Animaciones de Umbra. FLOTA siempre (sombra): la cola de humo se mece. Ejes glTF: X = izquierda del personaje, Y = arriba, Z = delante.
X, Y, Z = (1, 0, 0), (0, 1, 0), (0, 0, 1)
CLIPS = {
 'idle': [
   (0.0, {'loc': (0, 0.06, 0), 'hips': [(Z, 6)], 'head': [(Z, -2)], 'arm.R': [(Z, -4)], 'arm.L': [(Z, 4)]}),
   (0.8, {'loc': (0, 0.10, 0), 'hips': [(Z, -6)], 'head': [(Z, 2)], 'arm.R': [(Z, 4)], 'arm.L': [(Z, -4)]}),
   (1.6, {'loc': (0, 0.06, 0), 'hips': [(Z, 6)], 'head': [(Z, -2)], 'arm.R': [(Z, -4)], 'arm.L': [(Z, 4)]}),
 ],
 # se desliza inclinado hacia delante, la cola ondea detrás
 'walk': [
   (0.0, {'loc': (0, 0.07, 0), 'chest': [(X, 10)], 'hips': [(X, -18), (Z, 8)], 'arm.R': [(X, 20)], 'arm.L': [(X, 20)]}),
   (0.3, {'loc': (0, 0.09, 0), 'chest': [(X, 10)], 'hips': [(X, -18), (Z, -8)], 'arm.R': [(X, 26)], 'arm.L': [(X, 26)]}),
   (0.6, {'loc': (0, 0.07, 0), 'chest': [(X, 10)], 'hips': [(X, -18), (Z, 8)], 'arm.R': [(X, 20)], 'arm.L': [(X, 20)]}),
 ],
 # zarpazo con la garra derecha
 'attack': [
   (0.0,  {'loc': (0, 0.07, 0)}),
   (0.12, {'loc': (0, 0.10, -0.02), 'arm.R': [(X, -40), (Z, -30)], 'hand.R': [(X, -50)], 'chest': [(Y, 12)]}),
   (0.24, {'loc': (0, 0.07, 0.05), 'arm.R': [(X, -70), (Z, 25)], 'hand.R': [(X, -20)], 'chest': [(Y, -18), (X, 10)]}),
   (0.45, {'loc': (0, 0.07, 0)}),
 ],
 # sin súper: se encoge y se abre (sale una sombra)
 'super': [
   (0.0, {'loc': (0, 0.07, 0)}),
   (0.2, {'loc': (0, 0.03, 0), 'arm.R': [(Z, 30)], 'arm.L': [(Z, -30)], 'head': [(X, 10)]}),
   (0.45, {'loc': (0, 0.14, 0), 'arm.R': [(Z, -45)], 'arm.L': [(Z, 45)], 'head': [(X, -10)]}),
   (0.8, {'loc': (0, 0.07, 0)}),
 ],
 'cheer': [
   (0.0, {'loc': (0, 0.07, 0)}),
   (0.25, {'loc': (0, 0.16, 0), 'arm.R': [(Z, -70)], 'arm.L': [(Z, 70)], 'root': [(Y, 120)]}),
   (0.5, {'loc': (0, 0.18, 0), 'arm.R': [(Z, -70)], 'arm.L': [(Z, 70)], 'root': [(Y, 240)]}),
   (0.75, {'loc': (0, 0.10, 0), 'arm.R': [(Z, -30)], 'arm.L': [(Z, 30)], 'root': [(Y, 360)]}),
   (0.9, {'loc': (0, 0.07, 0)}),
 ],
}
INTERP = {}
