# Esqueleto de Dirk (lanzacuchillos del circo: chistera, 3 cuchillos en cada mano, brazos abiertos).
# Manos en x≈±0,33, y≈0,38; los cuchillos (abanico por encima/fuera de la mano) van con la mano.
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from humanoide import make
ROOT = (0.0, 0.0, 0.0)
BONES, weights = make(sh_x=0.15, sh_y=0.53, hand_x=0.33, hand_y=0.38, fist=(0.27, 0.29, 0.6),
                      neck_y=0.60, head_y=0.61, leg_x=0.08, hip_y=0.27, torso_w=0.13, sigma=0.05)
