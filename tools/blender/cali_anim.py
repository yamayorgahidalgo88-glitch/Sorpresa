# Animaciones de Cali: siempre flotando (V = altura), con la melena y las piernas a remolque. Ejes glTF: X = izquierda del personaje, Y = arriba, Z = delante.
import math
X, Y, Z = (1, 0, 0), (0, 1, 0), (0, 0, 1); V = .12
S = lambda t: math.sin(2 * math.pi * t)
def k(y=0, z=0, cad=0, giro=0, lado=0, pecho=0, tor=0, cab=0, cy=0, cz=0, pelo=0, pz=0, bL=0, bR=0, fL=0, fR=0, mL=0, mR=0, pL=0, pR=0):
    # b = subir el brazo por el lado; f = llevarlo adelante; m = muñeca; p = pierna atrás
    return {'loc': (0, V + y, z), 'hips': [(X, cad), (Y, giro), (Z, lado)], 'chest': [(X, pecho), (Y, tor)], 'head': [(X, cab), (Y, cy), (Z, cz)], 'pelo': [(X, pelo), (Z, pz)],
            'arm.L': [(Z, bL), (Y, -fL)], 'arm.R': [(Z, -bR), (Y, fR)], 'hand.L': [(Z, mL)], 'hand.R': [(Z, -mR)], 'leg.L': [(X, pL)], 'leg.R': [(X, pR)]}
def flota(dur, amp, n=8, **o):
    R = []
    for i in range(n + 1):
        t = i / n; R.append((dur * t, k(y=amp * S(t), lado=o.get('lado', 1.5) * S(t + .25), cad=o.get('cad', 0), cab=o.get('cab', 0) + 1.5 * S(t + .1), cz=2 * S(t + .3), pelo=o.get('pelo', 2) + 3 * S(t - .2), pz=2.5 * S(t),
            bL=4 + 5 * S(t - .1), bR=4 + 5 * S(t - .1), mL=5 * S(t - .25), mR=5 * S(t - .25), pL=o.get('p', 3) + 5 * S(t - .15), pR=o.get('p', 3) + 5 * S(t - .3))))
    return R
FIN = dict(bL=4, bR=4, pelo=2, pL=3, pR=3)
CLIPS = {
 'idle': flota(2.4, .025), 'walk': flota(.9, .03, lado=3, cad=8, cab=-6, pelo=9, p=16),
 # básico: recoge la semilla atrás con la derecha y la lanza hacia delante (sale a ~0,24 s)
 'attack': [(0.0, k(**FIN)), (.12, k(y=.02, z=-.03, giro=-14, tor=-9, cab=-3, cy=12, bR=26, fR=-14, mR=14, bL=10, fL=10, pelo=5, pL=8, pR=2)), (.24, k(y=.03, z=.05, cad=5, giro=16, tor=11, cy=-14, bR=14, fR=34, mR=-8, bL=12, fL=-10, pelo=-4, pL=2, pR=14)),
            (.36, k(y=.02, z=.03, cad=3, giro=9, tor=6, cy=-8, bR=10, fR=22, bL=8, pelo=0, pL=3, pR=9)), (.6, k(**FIN))],
 # súper: baja y se encoge, sube abriendo los brazos y suelta el brote (~0,45 s)
 'super': [(0.0, k(**FIN)), (.2, k(y=-.05, cad=6, pecho=4, cab=11, bL=-3, bR=-3, fL=22, fR=22, pelo=-3, pL=-6, pR=-6)), (.45, k(y=.17, cad=-5, pecho=-4, cab=-11, bL=36, bR=36, mL=12, mR=12, pelo=8, pL=16, pR=22)),
           (.8, k(y=.19, cad=-4, pecho=-3, cab=-9, lado=2, bL=31, bR=31, mL=7, mR=7, pelo=5, pL=13, pR=18)), (1.2, k(**FIN))],
 # celebración: vuelta entera en el aire
 'cheer': [(0.0, k(**FIN)), (.2, k(y=.05, giro=70, bL=26, bR=26, cab=-5, pelo=9, pL=10, pR=14)), (.45, k(y=.13, giro=180, bL=34, bR=34, cab=-8, pelo=12, pL=14, pR=20)), (.7, k(y=.08, giro=290, bL=26, bR=26, cab=-4, pelo=9, pL=9, pR=12)), (.95, k(giro=360, **FIN))],
}
INTERP = {}
