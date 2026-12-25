# Esqueleto de Nimbo (mascota de Los celestiales): dragón gordito con nubes que SIEMPRE vuela. Mira a +Z, altura 1, largo 1,58, alas ±.67.
# Las nubes del cuello van con el cuerpo; cabeza (con cuernos) aparte; alas en dos tramos; cola en dos; patas que cuelgan.
import numpy as np
ROOT = (0.0, .35, 0.0)
BONES = {'body': ((0, .32, 0), (0, .5, .2), None), 'head': ((0, .5, .36), (0, .6, .7), 'body'),
 'tail1': ((0, .36, -.15), (0, .38, -.45), 'body'), 'tail2': ((0, .38, -.45), (0, .45, -.78), 'tail1')}
for q, l in ((-1, 'R'), (1, 'L')):
    BONES['wing.' + l] = ((q * .2, .52, .12), (q * .39, .84, .12), 'body'); BONES['wtip.' + l] = ((q * .39, .84, .12), (q * .66, .7, -.1), 'wing.' + l)
    BONES['legF.' + l] = ((q * .22, .33, .28), (q * .2, .08, .36), 'body'); BONES['legB.' + l] = ((q * .22, .3, .0), (q * .2, .02, -.12), 'body')
def s(a, b, v): t = np.clip((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def weights_c(P, C):
    n = list(BONES); I = n.index; x, y, z = P.T; C = np.asarray(C, float); C = C * (255 if C.max() <= 1.01 else 1); r, g, b = C.T; ax = np.abs(x)
    W = np.zeros((len(P), len(n))); W[:, 0] = 1
    def mezcla(k, h): W[:] = W * (1 - k)[:, None]; W[:, I(h)] += k
    nube = b > r + 6                                                   # lila: nubes (y el rombo de la frente)
    mezcla(s(-.1, -.26, z) * (y > .1), 'tail1'); mezcla(s(-.38, -.54, z), 'tail2')
    for q, l in ((-1, 'R'), (1, 'L')):
        m = (x * q > 0).astype(float)
        for h, c, zz in (('legF.', (.23, .2, .3), s(.1, .19, z)), ('legB.', (.23, .2, -.02), s(.19, .1, z))):
            d = np.sqrt(((ax - c[0]) / .15) ** 2 + ((y - c[1]) / .23) ** 2 + ((z - c[2]) / .22) ** 2)
            mezcla(m * zz * s(1.25, .8, d) * s(.42, .3, y) * s(.1, .16, ax) * ~nube, h + l)
        ala = m * (z < .235) * s(.17, .25, ax + .35 * (y - .5)) * s(.47, .55, y + .25 * (ax - .2)) * ~nube
        mezcla(ala, 'wing.' + l); mezcla(ala * s(.34, .46, ax), 'wtip.' + l)
    lin = (z - .15) * .39 + (y - .72) * .30                            # delante y encima de la línea nuca-garganta
    cab = (lin > .0) & (~nube | ((z > .5) & (y > .58))) & ~((z < .225) & (ax > .2) & (y < .9))
    mezcla(cab * s(0, .02, lin), 'head')
    W /= W.sum(1, keepdims=True); return n, W
