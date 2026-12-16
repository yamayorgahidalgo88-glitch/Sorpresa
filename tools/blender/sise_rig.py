# Esqueleto de Sise (chico alienígena verde, mitad serpiente mitad sinsajo): brazo DERECHO de serpiente (escamas rosa/morado),
# brazo IZQUIERDO en ala de plumas blancas y negras, armadura negra con luces moradas, pelo rizado enorme.
# El modelo viene en POSE EN T (brazos en horizontal). Medidas (altura 1): hombros (±0,135, 0,646), codos (±0,25, 0,61),
# muñecas (±0,34, 0,57), cuello 0,70, cintura 0,48, piernas x ±0,10, rodilla 0,275.
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from humanoide import make
ROOT = (0.0, 0.0, 0.0)
BONES, weights = make(sh_x=0.135, sh_y=0.646, hand_x=0.37, hand_y=0.565, fist=(0.335, 0.565, 0.075), neck_y=0.70, head_y=0.712,
                      leg_x=0.10, hip_y=0.47, torso_w=0.12, sigma=0.055)
# en pose en T el codo va recto entre hombro y muñeca
BONES['arm.R'] = ((-0.135, 0.646, 0.0), (-0.25, 0.61, 0.0), 'chest'); BONES['hand.R'] = ((-0.25, 0.61, 0.0), (-0.37, 0.565, 0.0), 'arm.R')
BONES['arm.L'] = ((0.135, 0.646, 0.0), (0.25, 0.61, 0.0), 'chest'); BONES['hand.L'] = ((0.25, 0.61, 0.0), (0.37, 0.565, 0.0), 'arm.L')
