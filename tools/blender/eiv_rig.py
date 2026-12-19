# Esqueleto de E.I.V. (ovni negro con grietas rojas; piloto alien con casco espartano en la cabina; cañón delante).
# Medidas (altura 1): platillo x ±0,6, z ±0,78, borde a 0,3 de alto; cabina centrada en z ≈ -0,2 desde 0,45;
# casco 0,5-1 (cresta hacia atrás); cañón x ±0,135, y 0,13-0,41, z 0,55-0,78.
import numpy as np
ROOT = (0.0, 0.0, 0.0)
BONES = {
 'ship':   ((0.0, 0.05, 0.0), (0.0, 0.4, 0.0), None),
 'pilot':  ((0.0, 0.47, -0.2), (0.0, 0.85, -0.2), 'ship'),
 'cannon': ((0.0, 0.27, 0.45), (0.0, 0.27, 0.78), 'ship'),
}
def _ramp(v, a, b): return np.clip((v - a) / (b - a), 0, 1)
def weights(P):
    names = list(BONES); I = names.index; x, y, z = P[:, 0], P[:, 1], P[:, 2]
    W = np.zeros((len(P), len(names))); W[:, I('ship')] = 1
    r = np.hypot(x, z + 0.2)
    pil = _ramp(y, 0.45, 0.51) * (1 - _ramp(r, 0.3, 0.36)) + (y > 0.6)
    pil = np.clip(pil, 0, 1)
    can = _ramp(z, 0.48, 0.55) * (np.abs(x) < 0.16) * (y > 0.1) * (y < 0.44)
    W[:, I('ship')] = 1 - np.maximum(pil, can); W[:, I('pilot')] = pil * (1 - can); W[:, I('cannon')] = can
    W /= np.maximum(W.sum(1, keepdims=True), 1e-9)
    return names, W
