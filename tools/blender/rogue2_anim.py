# Animaciones de Rogue con codo y rodilla. Ejes glTF: X = izquierda, Y = arriba, Z = delante.
# Brazo colgando: rotar en -X lo lleva hacia delante/arriba; el antebrazo dobla el codo (-X = mano hacia delante/arriba).
X, Y, Z = (1, 0, 0), (0, 1, 0), (0, 0, 1)
CLIPS = {
 'idle': [
   (0.0, {'chest': [(Z, 1.2)], 'head': [(X, -2), (Z, -2)], 'arm.R': [(X, -4)], 'fore.R': [(X, -6)], 'arm.L': [(X, 2)], 'fore.L': [(X, -8)], 'loc': (0, 0, 0)}),
   (1.0, {'chest': [(Z, -1.2)], 'head': [(X, 3), (Z, 2)], 'arm.R': [(X, 3)], 'fore.R': [(X, -10)], 'arm.L': [(X, -2)], 'fore.L': [(X, -10)], 'loc': (0, -0.008, 0)}),
   (2.0, {'chest': [(Z, 1.2)], 'head': [(X, -2), (Z, -2)], 'arm.R': [(X, -4)], 'fore.R': [(X, -6)], 'arm.L': [(X, 2)], 'fore.L': [(X, -8)], 'loc': (0, 0, 0)}),
 ],
 'walk': [
   (0.0,  {'leg.R': [(X, -24)], 'shin.R': [(X, 10)], 'leg.L': [(X, 22)], 'shin.L': [(X, 25)], 'arm.R': [(X, 16)], 'fore.R': [(X, -14)], 'arm.L': [(X, -8)], 'fore.L': [(X, -12)], 'hips': [(Y, 5)], 'chest': [(Y, -4)], 'loc': (0, 0, 0)}),
   (0.15, {'leg.R': [(X, -4)], 'shin.R': [(X, 4)], 'leg.L': [(X, 4)], 'shin.L': [(X, 30)], 'arm.R': [(X, 0)], 'fore.R': [(X, -10)], 'fore.L': [(X, -10)], 'loc': (0, 0.025, 0)}),
   (0.3,  {'leg.R': [(X, 22)], 'shin.R': [(X, 25)], 'leg.L': [(X, -24)], 'shin.L': [(X, 10)], 'arm.R': [(X, -16)], 'fore.R': [(X, -18)], 'arm.L': [(X, 8)], 'fore.L': [(X, -12)], 'hips': [(Y, -5)], 'chest': [(Y, 4)], 'loc': (0, 0, 0)}),
   (0.45, {'leg.R': [(X, 4)], 'shin.R': [(X, 30)], 'leg.L': [(X, -4)], 'shin.L': [(X, 4)], 'arm.R': [(X, 0)], 'fore.R': [(X, -10)], 'fore.L': [(X, -10)], 'loc': (0, 0.025, 0)}),
   (0.6,  {'leg.R': [(X, -24)], 'shin.R': [(X, 10)], 'leg.L': [(X, 22)], 'shin.L': [(X, 25)], 'arm.R': [(X, 16)], 'fore.R': [(X, -14)], 'arm.L': [(X, -8)], 'fore.L': [(X, -12)], 'hips': [(Y, 5)], 'chest': [(Y, -4)], 'loc': (0, 0, 0)}),
 ],
 # puñetazo: carga el codo atrás y estira el brazo hacia delante; el escudo se adelanta un poco
 'attack': [
   (0.0,  {}),
   (0.1,  {'arm.R': [(X, 25), (Z, -6)], 'fore.R': [(X, -70)], 'arm.L': [(X, -8)], 'fore.L': [(X, -15)], 'chest': [(Y, 14)], 'head': [(Y, -5)], 'loc': (0, 0, -0.02)}),
   (0.2,  {'arm.R': [(X, -58)], 'fore.R': [(X, -14)], 'arm.L': [(X, -14)], 'fore.L': [(X, -25)], 'chest': [(Y, -14), (X, 6)], 'head': [(Y, 6)], 'leg.R': [(X, 8)], 'leg.L': [(X, -12)], 'shin.L': [(X, 10)], 'loc': (0, -0.01, 0.05)}),
   (0.38, {'arm.R': [(X, -50)], 'fore.R': [(X, -16)], 'arm.L': [(X, -10)], 'fore.L': [(X, -20)], 'chest': [(Y, -10), (X, 5)], 'loc': (0, 0, 0.03)}),
   (0.55, {}),
 ],
 # se cubre con el escudo (codo doblado, escudo delante) y arremete con el puño
 'super': [
   (0.0,  {}),
   (0.2,  {'arm.L': [(X, -35), (Z, -10)], 'fore.L': [(X, -60)], 'arm.R': [(X, 20)], 'fore.R': [(X, -40)], 'chest': [(X, 10)], 'head': [(X, 6)], 'leg.R': [(X, -14)], 'shin.R': [(X, 22)], 'leg.L': [(X, -14)], 'shin.L': [(X, 22)], 'loc': (0, -0.045, 0)}),
   (0.4,  {'arm.L': [(X, -40), (Z, -10)], 'fore.L': [(X, -62)], 'arm.R': [(X, 25)], 'fore.R': [(X, -50)], 'chest': [(X, 12)], 'leg.R': [(X, -14)], 'shin.R': [(X, 22)], 'leg.L': [(X, -14)], 'shin.L': [(X, 22)], 'loc': (0, -0.05, 0.01)}),
   (0.55, {'arm.L': [(X, -45)], 'fore.L': [(X, -50)], 'arm.R': [(X, -80)], 'fore.R': [(X, -10)], 'chest': [(X, 14)], 'head': [(X, 8)], 'leg.R': [(X, 14)], 'leg.L': [(X, -10)], 'shin.L': [(X, 12)], 'loc': (0, 0.0, 0.08)}),
   (0.85, {}),
 ],
 # celebra levantando el puño: el brazo sube hasta la altura del hombro y el codo dobla para poner el puño arriba
 'cheer': [
   (0.0,  {}),
   (0.2,  {'arm.R': [(X, -55), (Z, -35)], 'fore.R': [(X, -95)], 'arm.L': [(X, -6)], 'fore.L': [(X, -15)], 'head': [(X, -10)], 'loc': (0, 0.06, 0)}),
   (0.45, {'arm.R': [(X, -45), (Z, -30)], 'fore.R': [(X, -85)], 'head': [(X, -4)], 'loc': (0, 0, 0)}),
   (0.9,  {}),
 ],
}
INTERP = {}
