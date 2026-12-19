# Esqueleto de Willson (camarero de galleta de jengibre, bandeja con platos y taza en la mano DERECHA).
# Modelo normalizado (altura 1) y centrado con OX=0.04 (la bandeja lo descentra). Brazos casi en T a y 0,44-0,50;
# hombros (±0,13, 0,47), mano hasta x 0,38; cabeza enorme desde 0,54; piernas x ±0,08, cadera 0,22.
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from humanoide import make
ROOT = (0.0, 0.0, 0.0)
# fist en modo rectángulo: todo lo que esté más allá de |x| 0,25 entre y 0,40 y 0,74 va con la mano (bandeja, platos y taza incluidos)
BONES, weights = make(sh_x=0.13, sh_y=0.47, hand_x=0.38, hand_y=0.46, fist=(0.25, 0.40, 0.74), neck_y=0.54, head_y=0.56,
                      leg_x=0.08, hip_y=0.22, torso_w=0.13, sigma=0.04)
BONES['arm.R'] = ((-0.13, 0.47, 0.0), (-0.25, 0.465, 0.0), 'chest'); BONES['hand.R'] = ((-0.25, 0.465, 0.0), (-0.38, 0.46, 0.0), 'arm.R')
BONES['arm.L'] = ((0.13, 0.47, 0.0), (0.25, 0.465, 0.0), 'chest'); BONES['hand.L'] = ((0.25, 0.465, 0.0), (0.38, 0.46, 0.0), 'arm.L')
