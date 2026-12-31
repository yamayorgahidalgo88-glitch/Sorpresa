# Animaciones de Lumo: siempre flotando como un pez (V = altura); la caña con la bombilla va con retraso, las aletas aletean y la cola colea. Ejes glTF: X = izquierda del personaje, Y = arriba, Z = delante.
import math
X, Y, Z = (1, 0, 0), (0, 1, 0), (0, 0, 1); V = .1
S = lambda t: math.sin(2 * math.pi * t)
def k(y=0, z=0, cad=0, giro=0, lado=0, pecho=0, tor=0, cab=0, cy=0, cz=0, fa=0, fz=0, bL=0, bR=0, fL=0, fR=0, mL=0, mR=0, c1=0, c2=0, lz=0, cx=0, al=0, co=0, cs=0):
    # b = subir el brazo; f = adelante; m = mano hacia arriba; c1/c2/lz = caña hacia abajo-delante (+) o hacia atrás (-); cx = caña de lado; al = aletas hacia atrás; co = cola de lado; cs = cola arriba
    return {'loc': (0, V + y, z), 'hips': [(X, cad), (Y, giro), (Z, lado)], 'chest': [(X, pecho), (Y, tor)], 'head': [(X, cab), (Y, cy), (Z, cz)], 'falda': [(X, fa), (Z, fz)],
            'arm.L': [(Z, bL), (Y, -fL)], 'arm.R': [(Z, -bR), (Y, fR)], 'hand.L': [(Z, mL)], 'hand.R': [(Z, -mR)], 'cana1': [(X, c1), (Y, cx)], 'cana2': [(X, c2), (Y, cx * .6)], 'luz': [(X, lz)],
            'aleta.L': [(Y, al)], 'aleta.R': [(Y, -al)], 'cola': [(Y, co), (X, cs)]}
def flota(dur, amp, n=8, **o):
    R = []
    for i in range(n + 1):
        t = i / n; R.append((dur * t, k(y=amp * S(t), lado=o.get('lado', 1.2) * S(t + .25), cad=o.get('cad', 0), cab=o.get('cab', 0) + 1.5 * S(t + .1), cz=1.5 * S(t + .3), fa=o.get('fa', 0) + 3.5 * S(t - .2), fz=2.5 * S(t),
            bL=3 + 6 * S(t - .1), mL=6 * S(t - .25), bR=2 + 6 * S(t - .15), mR=6 * S(t - .3), fL=o.get('br', 0), fR=o.get('br', 0), c1=o.get('c', 0) + 3 * S(t - .2), c2=5 * S(t - .32), lz=8 * S(t - .42), cx=4 * S(t + .1), al=o.get('al', 0) + 9 * S(t - .1), co=11 * S(t - .15), cs=4 * S(t - .3))))
    return R
FIN = dict(bL=3, bR=2)
CLIPS = {
 'idle': flota(2.8, .022), 'walk': flota(.95, .024, lado=3, cad=9, cab=-7, fa=11, al=12, c=-5, br=-10),
 # básico: echa la cabeza atrás y la lanza con la bombilla por delante (el rayo sale a ~0,26 s)
 'attack': [(0, k(**FIN)), (.13, k(y=.02, z=-.02, cad=-4, pecho=-3, cab=-7, c1=-9, c2=-10, lz=-10, bL=14, bR=13, fL=-8, fR=-8, al=-8, fa=-3)), (.26, k(y=-.005, z=.035, cad=6, pecho=4, cab=7, c1=7, c2=8, lz=12, bL=8, bR=7, fL=16, fR=16, al=16, fa=6, cs=-6)),
            (.4, k(z=.025, cad=4, pecho=3, cab=4, c1=4, c2=3, lz=2, bL=6, bR=5, fL=10, fR=10, al=9, fa=3, cs=-3)), (.66, k(**FIN))],
 # súper: se encoge guardando la luz, sube y abre brazos y aletas (el destello sale a ~0,5 s)
 'super': [(0, k(**FIN)), (.24, k(y=-.05, cad=6, pecho=6, cab=9, c1=9, c2=9, lz=6, bL=-4, bR=-4, fL=26, fR=26, al=20, fa=-6, cs=-6)), (.48, k(y=.08, cad=-6, pecho=-5, cab=-9, c1=-10, c2=-8, lz=-10, bL=38, bR=38, mL=16, mR=16, al=-14, fa=8, cs=10)),
           (.72, k(y=.07, cad=-5, pecho=-4, cab=-7, c1=-7, c2=-4, lz=6, bL=33, bR=33, mL=10, mR=10, al=-9, fa=5, cs=7, co=6)), (1.0, k(y=.055, cad=-3, pecho=-3, cab=-5, c1=-5, c2=-3, lz=-3, bL=26, bR=26, mL=8, mR=8, al=-10, fa=3, cs=5, co=-5)), (1.35, k(**FIN))],
 # celebración: vuelta en el aire con la luz en alto
 'cheer': [(0, k(**FIN)), (.2, k(y=.04, giro=70, bL=20, bR=20, cab=-4, c1=-5, cx=-8, al=10, fa=9, co=-12)), (.45, k(y=.11, giro=180, bL=32, bR=32, mL=10, mR=10, cab=-6, c1=-8, cx=-10, al=-8, fa=12, co=-14)), (.7, k(y=.1, giro=290, bL=30, bR=30, cab=-6, c1=-8, cx=-6, al=8, fa=9, co=-8)),
           (.9, k(y=.08, giro=360, bL=30, bR=30, cab=-7, cz=5, c1=-6, c2=-5, lz=8, al=-8, fa=3)), (1.25, k(giro=360, **FIN))],
}
INTERP = {}
