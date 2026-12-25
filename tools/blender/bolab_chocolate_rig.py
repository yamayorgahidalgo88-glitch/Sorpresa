# Bolab Chocolate: como el Bolab del juego, una sola pieza rígida (los ojos y la cara nunca se estiran).
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from bolab_rig import ROOT, BONES
def weights(P):
    n = list(BONES); W = np.zeros((len(P), len(n))); W[:, n.index('hips')] = 1; return n, W
