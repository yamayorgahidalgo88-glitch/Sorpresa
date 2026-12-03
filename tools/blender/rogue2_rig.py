# Rogue con articulaciones (codo y rodilla). glTF: y arriba, frente +z, altura 1. arm.R = puño de piedra, arm.L = escudo.
ROOT = (0.0, 0.0, 0.0)
BONES = {
 'hips':   ((0.0, 0.18, 0.0), (0.0, 0.32, 0.0), None),
 'chest':  ((0.0, 0.32, 0.0), (0.0, 0.55, 0.0), 'hips'),
 'head':   ((0.0, 0.56, 0.0), (0.0, 0.97, 0.0), 'chest'),
 'arm.R':  ((-0.19, 0.50, 0.0), (-0.28, 0.35, 0.02), 'chest'),
 'fore.R': ((-0.28, 0.35, 0.02), (-0.31, 0.14, 0.05), 'arm.R'),
 'arm.L':  ((0.19, 0.50, 0.0), (0.27, 0.36, 0.02), 'chest'),
 'fore.L': ((0.27, 0.36, 0.02), (0.30, 0.18, 0.06), 'arm.L'),
 'leg.R':  ((-0.10, 0.20, 0.0), (-0.11, 0.10, 0.02), 'hips'),
 'shin.R': ((-0.11, 0.10, 0.02), (-0.11, 0.0, 0.03), 'leg.R'),
 'leg.L':  ((0.10, 0.20, 0.0), (0.11, 0.10, 0.02), 'hips'),
 'shin.L': ((0.11, 0.10, 0.02), (0.11, 0.0, 0.03), 'leg.L'),
}
SIGMA = .05; REACH = .2; SMOOTH = 2
# el escudo (lado izquierdo, por fuera del brazo) va entero con el antebrazo
FORCE = {'fore.L': lambda P: (P[:, 0] > .27) & (P[:, 1] > .1) & (P[:, 1] < .46), 'head': lambda P: P[:, 1] > .585}
# hombreras: la mitad con el pecho, así no se meten en la cara al levantar el brazo
MIX = [('chest', lambda P: (abs(P[:, 0]) > .15) & (abs(P[:, 0]) < .34) & (P[:, 1] > .44) & (P[:, 1] < .58), .6)]
