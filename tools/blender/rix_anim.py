# Animaciones de Rix montado en Rexy. Ejes glTF: X = izquierda, Y = arriba, Z = delante.
X, Y, Z = (1, 0, 0), (0, 1, 0), (0, 0, 1)
CLIPS = {
 'idle': [
   (0.0, {'hips': [(X, 0)], 'neck': [(X, 2)], 'head': [(X, -2)], 'tail1': [(Y, 6)], 'tail2': [(Y, 8)], 'rider': [(X, 1)], 'rhead': [(Z, 2)], 'loc': (0, 0, 0)}),
   (1.0, {'hips': [(X, -1.5)], 'neck': [(X, -2)], 'head': [(X, 3)], 'jaw': [(X, 4)], 'tail1': [(Y, -6)], 'tail2': [(Y, -8)], 'rider': [(X, -2)], 'rhead': [(Z, -2)], 'loc': (0, -0.006, 0)}),
   (2.0, {'hips': [(X, 0)], 'neck': [(X, 2)], 'head': [(X, -2)], 'tail1': [(Y, 6)], 'tail2': [(Y, 8)], 'rider': [(X, 1)], 'rhead': [(Z, 2)], 'loc': (0, 0, 0)}),
 ],
 # trote del dinosaurio: piernas alternas, cola y cabeza en contrapeso, el jinete bota un poco
 'walk': [
   (0.0,  {'leg.R': [(X, -26)], 'leg.L': [(X, 22)], 'hips': [(Z, 3), (X, 4)], 'neck': [(X, -4)], 'tail1': [(Y, 8)], 'tail2': [(Y, 10)], 'rider': [(X, -3)], 'loc': (0, 0, 0)}),
   (0.15, {'leg.R': [(X, 0)], 'leg.L': [(X, 0)], 'hips': [(X, 4)], 'rider': [(X, 2)], 'loc': (0, 0.03, 0)}),
   (0.3,  {'leg.R': [(X, 22)], 'leg.L': [(X, -26)], 'hips': [(Z, -3), (X, 4)], 'neck': [(X, -4)], 'tail1': [(Y, -8)], 'tail2': [(Y, -10)], 'rider': [(X, -3)], 'loc': (0, 0, 0)}),
   (0.45, {'leg.R': [(X, 0)], 'leg.L': [(X, 0)], 'hips': [(X, 4)], 'rider': [(X, 2)], 'loc': (0, 0.03, 0)}),
   (0.6,  {'leg.R': [(X, -26)], 'leg.L': [(X, 22)], 'hips': [(Z, 3), (X, 4)], 'neck': [(X, -4)], 'tail1': [(Y, 8)], 'tail2': [(Y, 10)], 'rider': [(X, -3)], 'loc': (0, 0, 0)}),
 ],
 # lanza el hueso: Rix echa el brazo atrás y lo lanza hacia delante
 'attack': [
   (0.0,  {}),
   (0.14, {'arm.R': [(X, 40)], 'rider': [(Y, 8)], 'rhead': [(Y, -4)]}),
   (0.26, {'arm.R': [(X, -45)], 'rider': [(Y, -8), (X, 5)], 'rhead': [(Y, 4)], 'head': [(X, 4)]}),
   (0.45, {'arm.R': [(X, -25)], 'rider': [(Y, -3), (X, 2)]}),
   (0.6,  {}),
 ],
 # mordisco de Rexy
 'bite': [
   (0.0,  {}),
   (0.12, {'neck': [(X, -10)], 'head': [(X, -12)], 'jaw': [(X, 32)], 'hips': [(X, -3)], 'loc': (0, 0, -0.02)}),
   (0.24, {'neck': [(X, 14)], 'head': [(X, 10)], 'jaw': [(X, -4)], 'hips': [(X, 5)], 'loc': (0, 0, 0.06)}),
   (0.42, {'neck': [(X, 6)], 'head': [(X, 4)], 'jaw': [(X, 2)], 'loc': (0, 0, 0.02)}),
   (0.6,  {}),
 ],
 # placaje: agacha la cabeza y embiste (el desplazamiento lo hace el juego)
 'charge': [
   (0.0,  {'hips': [(X, 8)], 'neck': [(X, 14)], 'head': [(X, 10)], 'tail1': [(X, -8)], 'rider': [(X, 12)], 'leg.R': [(X, -30)], 'leg.L': [(X, 30)], 'loc': (0, 0.02, 0)}),
   (0.12, {'hips': [(X, 10)], 'neck': [(X, 16)], 'head': [(X, 10)], 'tail1': [(X, -8)], 'rider': [(X, 14)], 'leg.R': [(X, 30)], 'leg.L': [(X, -30)], 'loc': (0, 0.04, 0)}),
   (0.24, {'hips': [(X, 8)], 'neck': [(X, 14)], 'head': [(X, 10)], 'tail1': [(X, -8)], 'rider': [(X, 12)], 'leg.R': [(X, -30)], 'leg.L': [(X, 30)], 'loc': (0, 0.02, 0)}),
 ],
 # súper: Rexy levanta la cabeza y ruge con la boca muy abierta; Rix alza el hueso
 'super': [
   (0.0,  {}),
   (0.2,  {'hips': [(X, -4)], 'neck': [(X, -16)], 'head': [(X, -10)], 'jaw': [(X, 15)], 'tail1': [(X, 5)], 'arm.R': [(X, -20)], 'loc': (0, 0.01, 0)}),
   (0.45, {'hips': [(X, -3)], 'neck': [(X, -10)], 'head': [(X, -6)], 'jaw': [(X, 45)], 'tail1': [(X, 5)], 'arm.R': [(X, -30)], 'loc': (0, 0, 0.02)}),
   (0.8,  {'neck': [(X, -8)], 'head': [(X, -4)], 'jaw': [(X, 42)], 'arm.R': [(X, -28)]}),
   (1.0,  {}),
 ],
 'cheer': [
   (0.0,  {}),
   (0.25, {'neck': [(X, -14)], 'head': [(X, -8)], 'jaw': [(X, 30)], 'arm.R': [(X, -30)], 'rhead': [(X, -6)], 'loc': (0, 0.05, 0)}),
   (0.55, {'neck': [(X, -10)], 'head': [(X, -5)], 'jaw': [(X, 18)], 'arm.R': [(X, -35)], 'loc': (0, 0, 0)}),
   (0.9,  {}),
 ],
}
INTERP = {}
