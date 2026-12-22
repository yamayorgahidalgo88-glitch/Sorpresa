# Esqueleto del matón del barrio (modo historia, nivel 1 de Ayew).
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from humanoide import make
ROOT = (0.0, 0.0, 0.0)
BONES, weights = make(sh_x=0.12, sh_y=0.53, hand_x=0.215, hand_y=0.37, fist=(0.215, 0.37, 0.065),
                      neck_y=0.63, head_y=0.66, leg_x=0.11, hip_y=0.30, torso_w=0.12, sigma=0.055)
