# Esqueleto de Cryo (soldado de la nieve: máscara, tubos, depósito en la espalda y una metralleta en cada mano).
# Medidas (altura 1): hombros ±0,25 a y 0,58, las metralletas (|x| > 0,3, y 0,28-0,56) van con las manos; cabeza desde y 0,72; piernas x ±0,13, cadera 0,27.
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from humanoide import make
ROOT = (0.0, 0.0, 0.0)
BONES, weights = make(sh_x=0.25, sh_y=0.58, hand_x=0.36, hand_y=0.42, fist=(0.3, 0.28, 0.56), neck_y=0.7, head_y=0.72,
                      leg_x=0.13, hip_y=0.27, torso_w=0.24, sigma=0.05)
