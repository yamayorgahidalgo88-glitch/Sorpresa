# Esqueleto de Blob (Los Ecos: bicho de sombra con babero, tenedor en la mano izquierda (+X) y cuchillo en la derecha (-X)).
# Cuerpo-cabeza de una pieza; los cubiertos (muy altos, hasta y≈0,75) van con la mano.
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from humanoide import make
ROOT = (0.0, 0.0, 0.0)
BONES, weights = make(sh_x=0.22, sh_y=0.45, hand_x=0.37, hand_y=0.31, fist=(0.29, 0.2, 0.8),
                      neck_y=0.55, head_y=0.6, leg_x=0.12, hip_y=0.15, torso_w=0.25, sigma=0.06)
