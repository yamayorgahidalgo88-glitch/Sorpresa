# Mauna musical: los clips de Mauna (misma salida de la roca y mismo súper) con cabeceo de roquero en reposo.
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from mauna_anim import CLIPS0, P, make, X, Y, Z
C = dict(CLIPS0)
C['idle'] = (2.4, [(round(i * .3, 2), P(-.008 if i % 2 else 0, chest=[(X, 2 if i % 2 else 0)], head=[(X, 8 if i % 2 else -3)], **{'arm.R': [(Z, 3 if i % 2 else 0)], 'arm.L': [(Z, -3 if i % 2 else 0)]})) for i in range(9)])
CLIPS = {n: make(T, b) for n, (T, b) in C.items()}; INTERP = {}
