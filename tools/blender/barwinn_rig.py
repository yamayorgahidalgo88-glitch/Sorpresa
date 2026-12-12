# Esqueleto de Barwinn (domador de circo con chistera, casaca roja y garras de cristal en los guantes). Humanoide en pose A.
# Las garras van con la mano (caja de cada puño: x > 0,2 entre y 0,31 y 0,58).
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from humanoide import make
ROOT = (0.0, 0.0, 0.0)
BONES, weights = make(sh_x=0.12, sh_y=0.57, hand_x=0.25, hand_y=0.39, fist=(0.20, 0.31, 0.58), neck_y=0.61, head_y=0.62, leg_x=0.11, hip_y=0.28, torso_w=0.13, sigma=0.06)
