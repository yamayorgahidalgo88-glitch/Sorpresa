# Cryo Superviviente: máscara de gas con capucha, bombona a la espalda y un arma en cada mano, ya apuntando hacia delante. Altura 1; el cuerpo queda algo atrás (z -0,08) porque las armas salen por delante.
# El brazo entero va con arm.*, y el puño con el arma con hand.* (gira en el codo). Los tubos se doblan: abajo van con el pecho y arriba con la cabeza.
# Orden: retexturar.py 20000 1024 → animar.py con cryo_superviviente_anim.py → despegar → gestos_suaves
import numpy as np
ROOT = (0.0, 0.0, 0.0); C = -.08
BONES = {'hips': ((0, .24, C), (0, .4, C), None), 'chest': ((0, .4, C), (0, .62, C), 'hips'), 'head': ((0, .64, C), (0, 1, C), 'chest')}
for n, k in (('R', -1), ('L', 1)):
    BONES['arm.' + n] = ((.21 * k, .555, -.09), (.24 * k, .47, -.045), 'chest'); BONES['hand.' + n] = ((.24 * k, .47, -.045), (.3 * k, .42, .2), 'arm.' + n)
    BONES['leg.' + n] = ((.14 * k, .24, C), (.15 * k, 0, C + .02), 'hips')
def s(a, b, v): t = np.clip((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def weights(P):
    x, y, z = P.T; q = np.abs(x); n = list(BONES); I = n.index; W = np.zeros((len(P), len(n))); ch = s(.34, .44, y); W[:, I('chest')] = ch; W[:, I('hips')] = 1 - ch
    def mezcla(k, b): W[:] = W * (1 - k)[:, None]; W[:, I(b)] += k
    for sg, b in ((-1, 'leg.R'), (1, 'leg.L')): mezcla((1 - s(.13, .25, y)) * (x * sg > 0) * s(0, .05, q), b)
    bom = (z < -.215) & (q < .12)   # bombona: rígida con el pecho
    W[bom] = 0; W[bom, I('chest')] = 1
    tubo = (q > .195) & (z < -.09) & (y > .57) & (y < .78); base = np.interp(z, [-.28, -.15, 0, .03], [.70, .68, .645, .605])
    mezcla(np.where(tubo, s(.62, .75, y), s(-.018, .018, y - base)) * ~(bom & (y < .72)), 'head')
    alto = s(.15, .2, q) * (z > -.17) * (y > .37) * (1 - s(.55, .64, y)); bajo = (q > .155) & (z > .0) & (y > .255) & (y < .56); arma = (z > .075) & (q > .165) & (y > .25) & (y < .58)
    a = np.maximum(alto, np.maximum(bajo, arma)); corte = -(.54 - y) * .64; delante = (z > corte + .012) & (y < .56) & (q > .15) & (y > .255); a = np.maximum(a, delante & (z > -.09) & (y > .37)); mano = delante * (a > .5) * 1.   # corte limpio en el aro rosa: el antebrazo gira entero
    for sg, k in ((-1, 'R'), (1, 'L')): mezcla(a * (x * sg > 0), 'arm.' + k); mezcla(mano * (x * sg > 0), 'hand.' + k)
    W /= W.sum(1, keepdims=True); return n, W
