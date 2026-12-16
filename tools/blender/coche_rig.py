# Esqueleto del COCHE del piloto robot (trío Circuito Prime). Solo sale en el súper: el robot se desmonta y se reconstruye en este coche.
# Medidas (YAW=90, altura 1; glTF: X izquierda, Y arriba, Z delante): largo ±1,29, ancho ±0,86.
# Ruedas: delanteras z +0,725 y 0,28; traseras z -0,77 y 0,32; radio ~0,27; caras exteriores |x| 0,61-0,86.
# Alerón arriba detrás (y > 0,72, z < -0,45); cabina negra arriba en medio.
# Cada pieza es RÍGIDA (peso 1 a un solo hueso): así puede llegar volando por separado y encajar como un transformer.
import numpy as np
ROOT = (0.0, 0.0, 0.0)
WH = {'FL': (0.73, 0.725, 0.28), 'FR': (-0.73, 0.725, 0.28), 'RL': (0.73, -0.77, 0.32), 'RR': (-0.73, -0.77, 0.32)}
BONES = {
 'chasis': ((0.0, 0.3, 0.0), (0.0, 0.3, 0.3), None),
 'morro': ((0.0, 0.35, 0.5), (0.0, 0.35, 0.9), 'chasis'),
 'cola': ((0.0, 0.4, -0.5), (0.0, 0.4, -0.9), 'chasis'),
 'ladoL': ((0.5, 0.4, 0.0), (0.7, 0.4, 0.0), 'chasis'),
 'ladoR': ((-0.5, 0.4, 0.0), (-0.7, 0.4, 0.0), 'chasis'),
 'cabina': ((0.0, 0.75, 0.0), (0.0, 0.95, 0.0), 'chasis'),
 'aleron': ((0.0, 0.8, -0.8), (0.0, 1.0, -0.8), 'chasis'),
}
for n, (x, z, y) in WH.items():
    BONES['rueda' + n] = ((x, y, z), (x + (0.15 if x > 0 else -0.15), y, z), 'chasis')
def label(P):
    names = list(BONES); I = names.index; x, y, z = P[:, 0], P[:, 1], P[:, 2]
    lab = np.full(len(P), I('chasis'))
    lab[z > 0.32] = I('morro'); lab[z < -0.36] = I('cola')
    sm = (np.abs(x) > 0.5) & (np.abs(z) <= 0.5) & (y > 0.18); lab[sm] = np.where(x[sm] > 0, I('ladoL'), I('ladoR'))
    lab[(y > 0.66) & (np.abs(x) < 0.42) & (z > -0.45) & (z < 0.5)] = I('cabina')
    lab[(y > 0.7) & (z < -0.42)] = I('aleron')
    for n, (wx, wz, wy) in WH.items():
        m = (np.hypot(y - wy, z - wz) < 0.285) & (np.abs(x) > 0.56) & (np.sign(x) == np.sign(wx))
        lab[m] = I('rueda' + n)
    return lab
# cada pieza se corta de la malla (caras por su centro) para que al separarse no estire triángulos
SPLITS = [(b, b, (lambda b: lambda cen: label(cen) == list(BONES).index(b))(b)) for b in BONES if b != 'chasis']
def weights_c(P, C):
    names = list(BONES); W = np.zeros((len(P), len(names))); W[:, 0] = 1   # lo que no es pieza: chasis
    return names, W
