# Animaciones de Dionea: siempre flotando (V = altura), falda y piernas a remolque; el bastón va en la mano derecha. Ejes glTF: X = izquierda del personaje, Y = arriba, Z = delante.
import math
X, Y, Z = (1, 0, 0), (0, 1, 0), (0, 0, 1); V = .1
S = lambda t: math.sin(2 * math.pi * t)
def k(y=0, z=0, cad=0, giro=0, lado=0, pecho=0, tor=0, cab=0, cy=0, cz=0, fa=0, fz=0, bL=0, bR=0, fL=0, fR=0, mL=0, mR=0, pX=0, pL=0, pR=0):
    # b = subir el brazo por el lado; f = llevarlo adelante; mL = muñeca; mR = ladear el bastón hacia fuera; pX = inclinar el bastón hacia delante; p = pierna atrás
    return {'loc': (0, V + y, z), 'hips': [(X, cad), (Y, giro), (Z, lado)], 'chest': [(X, pecho), (Y, tor)], 'head': [(X, cab), (Y, cy), (Z, cz)], 'falda': [(X, fa), (Z, fz)],
            'arm.L': [(Z, bL), (Y, -fL)], 'arm.R': [(Z, -bR), (Y, fR)], 'hand.L': [(Z, mL)], 'hand.R': [(Z, mR + bR * 1.25), (X, pX)], 'leg.L': [(X, pL)], 'leg.R': [(X, pR)]}
def flota(dur, amp, n=8, **o):
    R = []
    for i in range(n + 1):
        t = i / n; R.append((dur * t, k(y=amp * S(t), lado=o.get('lado', 1.2) * S(t + .25), cad=o.get('cad', 0), cab=o.get('cab', 0) + 1.5 * S(t + .1), cz=1.5 * S(t + .3), fa=o.get('fa', 0) + 3 * S(t - .2), fz=2 * S(t),
            bL=5 + 6 * S(t - .1), bR=3 * S(t - .1), mL=6 * S(t - .25), mR=-2 * S(t - .2), pX=o.get('pX', 0) + 1.5 * S(t), pL=o.get('p', 2) + 5 * S(t - .15), pR=o.get('p', 2) + 5 * S(t - .3))))
    return R
FIN = dict(bL=5, pL=2, pR=2)
CLIPS = {
 'idle': flota(2.6, .022), 'walk': flota(.9, .028, lado=2.5, cad=8, cab=-6, fa=8, p=14, pX=-5),
 # básico: echa el bastón atrás y apunta con la gema al rival (el rayo sale a ~0,24 s)
 'attack': [(0, k(**FIN)), (.13, k(y=.015, z=-.025, cad=-3, tor=-10, cy=8, bR=10, fR=-10, pX=-14, bL=14, fL=14, fa=-3, pL=8, pR=2)), (.24, k(y=.02, z=.045, cad=5, tor=13, cy=-11, bR=8, fR=20, pX=30, bL=10, fL=-14, fa=5, pL=2, pR=12)),
            (.38, k(y=.015, z=.03, cad=3, tor=8, cy=-7, bR=6, fR=14, pX=20, bL=8, fL=-8, fa=2, pL=3, pR=8)), (.62, k(**FIN))],
 # súper: sube con el bastón en alto y la mano libre llama a la planta desde abajo (golpe ~0,45 s)
 'super': [(0, k(**FIN)), (.2, k(y=.07, cad=-5, pecho=-4, cab=-7, bR=26, mR=-6, pX=-8, bL=-8, fL=14, fa=6, pL=14, pR=18)), (.42, k(y=-.05, z=.03, cad=8, pecho=6, cab=6, bR=-4, fR=10, pX=10, bL=-12, fL=20, fa=-6, pL=-5, pR=-5)),
           (.62, k(y=.05, cad=-4, pecho=-4, cab=-8, bR=6, bL=42, mL=20, fL=6, fa=6, pL=12, pR=16)), (.95, k(y=.04, cad=-3, pecho=-3, cab=-6, bR=5, bL=36, mL=8, fL=5, fa=3, pL=9, pR=12)), (1.3, k(**FIN))],
 # celebración: vuelta en el aire y bastón arriba
 'cheer': [(0, k(**FIN)), (.2, k(y=.04, giro=70, bL=22, bR=10, cab=-4, fa=9, pL=8, pR=12)), (.45, k(y=.11, giro=180, bL=32, bR=18, cab=-6, fa=12, pL=12, pR=16)), (.7, k(y=.1, giro=290, bL=30, bR=26, cab=-6, fa=9, pL=9, pR=12)),
           (.9, k(y=.08, giro=360, bL=28, bR=28, cab=-7, cz=5, fa=3, pL=8, pR=12)), (1.25, k(giro=360, **FIN))],
}
INTERP = {}
