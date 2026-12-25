# E.I.V. musical (platillo con piano y altavoces; piloto con cascos). Malla fundida: solo se mueve suelto el piloto. Medidas con altura 1: piloto x ±0,35 desde y 0,54; teclas en z 0,58-0,66, y 0,3-0,44.
import numpy as np
ROOT = (0.0, 0.0, 0.0)
BONES = {'ship': ((0.0, 0.05, 0.0), (0.0, 0.4, 0.0), None), 'pilot': ((0.0, 0.54, 0.0), (0.0, 0.95, 0.0), 'ship')}
def weights(P):
    x, y, z = P.T; r = np.hypot(x, z); t = np.clip((y - .53) / .05, 0, 1); k = t * t * (3 - 2 * t) * ((r < .3) | (np.abs(x) < .4) & (np.abs(z) < .2) & (y > .55)); k = np.maximum(k, (y > .64) & (np.abs(x) < .42))
    return list(BONES), np.stack([1 - k, k], 1)
