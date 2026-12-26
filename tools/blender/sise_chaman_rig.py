# Sise, chamán del Paleolítico: brazo DERECHO de escamas (colgando) y brazo IZQUIERDO en ala de plumas hasta la rodilla. Se monta con OX=-0.045 (el ala lo descentra).
# Los brazos vienen separados del cuerpo: la frontera se da por alturas (x de cada corte).
import numpy as np
ROOT = (0.0, 0.0, 0.0)
BONES = {
 'hips':   ((0, .24, .02), (0, .36, .02), None), 'chest': ((0, .36, .02), (0, .555, .01), 'hips'), 'head': ((0, .555, .01), (0, 1, 0), 'chest'),
 'arm.R':  ((-.115, .465, .02), (-.19, .345, .03), 'chest'), 'hand.R': ((-.19, .345, .03), (-.235, .2, .05), 'arm.R'),
 'arm.L':  ((.11, .465, -.01), (.2, .32, -.05), 'chest'), 'hand.L': ((.2, .32, -.05), (.32, .1, -.11), 'arm.L'),
 'leg.R':  ((-.075, .25, .015), (-.105, 0, .02), 'hips'), 'leg.L': ((.085, .25, .015), (.125, 0, .02), 'hips') }
def s(a, b, v): t = np.clip((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def _brazo(c, lum, rgb):   # el brazo de escamas (verde azulado) se corta del hombro: queda tapado por las plumas y puede lanzarse sin estirar nada
    r, g, b = rgb[:, 0], rgb[:, 1], rgb[:, 2]; return (b > r + 8) & (g > r + 4) & (c[:, 0] < -.06) & (c[:, 1] < .5) & (c[:, 1] > .17)
_brazo.rgb = True
SPLITS = [('arm.R', 'chest', _brazo)]; KEEP_LARGEST = True
def weights(P):
    n = list(BONES); I = n.index; x, y, z = P.T; W = np.zeros((len(P), len(n)))
    cab = s(.55, .585, y) * (1 - (x < -.085) * (y < .605)); pier = 1 - s(.18, .27, y); pecho = s(.31, .42, y)
    bR = np.interp(y, [.2, .25, .3, .34, .38, .42, .5], [-.16, -.137, -.13, -.128, -.112, -.09, -.09]); bL = np.interp(y, [.1, .2, .25, .3, .34, .38, .42, .5], [.225, .185, .17, .135, .125, .11, .09, .09])
    bL = bL - .03 * s(-.02, -.07, z) * (y < .36) * (y > .27)
    aR = s(-.006, .012, bR - x) * s(.165, .18, y) * (1 - s(.44, .5, y)); aL = s(-.012, .022, x - bL) * (1 - s(.43, .52, y)) * (1 - (y < .19) * (z > -.055))
    q = 1 - cab; aR, aL = aR * q, aL * q; cu = q - aR - aL
    W[:, I('head')] = cab; W[:, I('leg.R')] = cu * pier * (x < .005); W[:, I('leg.L')] = cu * pier * (x >= .005); W[:, I('hips')] = cu * (1 - pier) * (1 - pecho); W[:, I('chest')] = cu * (1 - pier) * pecho
    hR = 1 - s(.29, .4, y); hL = 1 - s(.22, .42, y)
    W[:, I('hand.R')] = aR * hR; W[:, I('arm.R')] = aR * (1 - hR); W[:, I('hand.L')] = aL * hL; W[:, I('arm.L')] = aL * (1 - hL)
    return n, W / np.maximum(W.sum(1, keepdims=True), 1e-9)
