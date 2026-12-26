# Mory cavernícola: carro de piedra (ruedas pegadas al carro: no giran, traquetea), cañón de roca suelto que retrocede y el pingüino. glTF: y arriba, frente +z, altura 1.
import numpy as np
ROOT = (0.0, 0.0, 0.0)
BONES = {
 'hips':   ((0.0, 0.12, -0.05), (0.0, 0.28, -0.05), None),
 'turret': ((0.0, 0.42, 0.10), (0.0, 0.42, 0.44), 'hips'),
 'chest':  ((0.0, 0.50, -0.08), (0.0, 0.62, -0.08), 'hips'),
 'head':   ((0.0, 0.62, -0.08), (0.0, 0.98, -0.08), 'chest'),
}
SPLITS = [('turret', 'hips', lambda C: (C[:, 2] > .205) & (C[:, 1] > .29) & (np.hypot(C[:, 0], C[:, 1] - .42) < .135))]
def sig(x): return 1 / (1 + np.exp(-x))
def weights(P):
    n = list(BONES); x, y, z = P.T; I = n.index; W = np.zeros((len(P), len(n))) + 1e-9
    h = sig((y - .635) / .008); b = sig((y - .53) / .02) * sig((.17 - z) / .02)   # lo de debajo (carro, pieles, colmillos) es rígido
    W[:, I('head')] = h; W[:, I('chest')] = b * (1 - h); W[:, I('hips')] = (1 - b) * (1 - h); return n, W / W.sum(1, keepdims=True)
