# Esqueleto de Batisko (científico de cuevas dentro de su robot acuático: batiscafo con cristales morados y 4 patas cortas).
# Medidas del modelo (altura 1, glTF: X izquierda, Y arriba, Z delante): patas en y 0-0,12, delanteras x ±0,36 z +0,25,
# traseras x ±0,42 z -0,22; casco (olla) 0,1-0,48 con focos a los lados (x ±0,45); cuello dorado ~0,48-0,55;
# científico (manos en el borde, cabeza con pelo) 0,5-1 delante del aro de la escotilla (z < -0,2, detrás).
import numpy as np
ROOT = (0.0, 0.0, 0.0)
BONES = {
 'body': ((0.0, 0.12, 0.0), (0.0, 0.48, 0.0), None),
 'head': ((0.0, 0.55, 0.0), (0.0, 0.92, 0.0), 'body'),
 'hatch': ((0.0, 0.55, -0.25), (0.0, 0.95, -0.28), 'body'),
}
LEGS = {'FL': (0.36, 0.25), 'FR': (-0.36, 0.25), 'BL': (0.42, -0.22), 'BR': (-0.42, -0.22)}
for n, (lx, lz) in LEGS.items():
    BONES['leg' + n] = ((lx * 0.8, 0.16, lz * 0.8), (lx, 0.02, lz), 'body')
def _ramp(v, a, b): return np.clip((v - a) / (b - a), 0, 1)
def weights_c(P, C):
    names = list(BONES); I = names.index; x, y, z = P[:, 0], P[:, 1], P[:, 2]
    W = np.zeros((len(P), len(names))); W[:, I('body')] = 1
    # patas: cada una entera con su hueso, con una junta suave arriba
    for n, (lx, lz) in LEGS.items():
        d = np.hypot(x - lx, z - lz); m = (d < 0.2) & (y < 0.16) & (np.sign(x) == np.sign(lx))
        k = 1 - _ramp(y, 0.09, 0.16)
        W[m] = 0; W[m, I('leg' + n)] = k[m]; W[m, I('body')] = 1 - k[m]
    # escotilla (aro detrás de la cabeza)
    hm = (y > 0.52) & (z < -0.17)
    W[hm] = 0; W[hm, I('hatch')] = 1
    # científico: lo que asoma por encima del cuello y delante del aro; junta suave en el cuello
    sm = (y > 0.5) & (z >= -0.17)
    k = _ramp(y, 0.5, 0.58)
    W[sm] = 0; W[sm, I('head')] = k[sm]; W[sm, I('body')] = 1 - k[sm]
    W /= np.maximum(W.sum(1, keepdims=True), 1e-9)
    return names, W
