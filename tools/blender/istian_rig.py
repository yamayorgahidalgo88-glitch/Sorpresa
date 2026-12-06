# Esqueleto de Istian (jugador de baloncesto pelirrojo con brazo y pierna robóticos).
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from humanoide import make
ROOT = (0.0, 0.0, 0.0)
BONES, weights = make(sh_x=0.15, sh_y=0.48, hand_x=0.225, hand_y=0.29, fist=(0.225, 0.30, 0.055), neck_y=0.56, head_y=0.565, leg_x=0.085, hip_y=0.26, torso_w=0.125, sigma=0.06)
