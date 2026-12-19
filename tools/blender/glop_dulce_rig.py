# Esqueleto de la skin «Blob Dulce» (modo dulce): mismas animaciones que Blob (glop_anim.py).
# Bastón de caramelo en la mano derecha (-X), tenedor dorado en la izquierda (+X); manos a y≈0,33, x≈0,37; cubiertos hasta y≈0,76.
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from humanoide import make
ROOT = (0.0, 0.0, 0.0)
BONES, weights = make(sh_x=0.22, sh_y=0.45, hand_x=0.37, hand_y=0.33, fist=(0.3, 0.22, 0.8),
                      neck_y=0.55, head_y=0.6, leg_x=0.12, hip_y=0.15, torso_w=0.25, sigma=0.06)
