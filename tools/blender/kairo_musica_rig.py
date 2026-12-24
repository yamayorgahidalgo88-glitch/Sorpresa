# Kairo Productor musical: el esqueleto de Kairo, pero los brazos (manos juntas) van con el pecho: no se mueven sueltos. Corte del cuello en diagonal (la barbilla baja por delante).
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from kairo_rig import ROOT, BONES, sig
def weights(P):
    n = list(BONES); x, y, z = P.T; I = n.index; W = np.zeros((len(P), len(n)))
    k = sig((y - (.577 - .27 * np.maximum(z, 0))) / .006); l = sig((.3 - y) / .02)
    W[:, I('head')] = k; W[:, I('hips')] = (1 - k) * l; W[:, I('chest')] = (1 - k) * (1 - l); return n, W
