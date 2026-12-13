# Esqueleto de Mauna (gigante de roca volcánica con camisa hawaiana y volcán en la cabeza). Sin las 3 piedras flotantes (van aparte: mauna_roca.glb).
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from humanoide import make
ROOT = (0.0, 0.0, 0.0)
BONES, weights = make(sh_x=0.3, sh_y=0.55, hand_x=0.42, hand_y=0.27, fist=(0.42, 0.26, 0.11),
                      neck_y=0.63, head_y=0.66, leg_x=0.13, hip_y=0.22, torso_w=0.25, sigma=0.07)
