# Esqueleto de Dollix (chica robot muñeca: vestido rosa con falda ancha, pelo rubio con lazo, visor de ojos-pantalla, manos-bola).
# Modelo en POSE EN T. Medidas (altura 1): hombros (±0,14, 0,49), codos (±0,235, 0,478), muñecas (±0,30, 0,472), mano hasta x 0,355;
# cuello 0,55 (cabeza muy grande, 0,55-1), falda 0,2-0,38, piernas x ±0,075, cadera 0,2.
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from humanoide import make
ROOT = (0.0, 0.0, 0.0)
BONES, weights = make(sh_x=0.14, sh_y=0.49, hand_x=0.355, hand_y=0.47, fist=(0.325, 0.47, 0.03), neck_y=0.55, head_y=0.56,
                      leg_x=0.075, hip_y=0.2, torso_w=0.12, sigma=0.04)
BONES['arm.R'] = ((-0.14, 0.49, 0.0), (-0.235, 0.478, 0.0), 'chest'); BONES['hand.R'] = ((-0.235, 0.478, 0.0), (-0.355, 0.47, 0.0), 'arm.R')
BONES['arm.L'] = ((0.14, 0.49, 0.0), (0.235, 0.478, 0.0), 'chest'); BONES['hand.L'] = ((0.235, 0.478, 0.0), (0.355, 0.47, 0.0), 'arm.L')
_w = weights
def weights(P):
    # la falda ancha (y < 0,41) no sigue a los brazos: si no, al levantarlos se estira hacia arriba
    names, W = _w(P); I = names.index; skirt = P[:, 1] < 0.41
    for n in ('arm.R', 'hand.R', 'arm.L', 'hand.L'): W[skirt, I(n)] = 0
    W[skirt] += 1e-9; W /= W.sum(1, keepdims=True)
    return names, W
