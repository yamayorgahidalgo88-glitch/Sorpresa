# Animaciones de Puff: flota muy cerca del suelo, la capa y las nubecitas van a remolque. Ejes glTF: X = izquierda del personaje, Y = arriba, Z = delante. Brazo colgando: -X lo lleva hacia delante.
import math
X, Y, Z = (1, 0, 0), (0, 1, 0), (0, 0, 1); V = .055
S = lambda t: math.sin(2 * math.pi * t)
def k(y=0, z=0, cad=0, giro=0, lado=0, pecho=0, tor=0, cab=0, cy=0, cz=0, mo=0, ca=0, cl=0, cf=0, aL=0, aR=0, sL=0, sR=0, cL=0, cR=0, codL=0, codR=0, pL=0, pR=0):
    # a = brazo adelante; s = separarlo del cuerpo; c = girarlo hacia dentro; cod = doblar el codo; p = pierna adelante; ca = capa hacia atrás; cf = faldón de delante; mo = giro de las nubecitas
    return {'loc': (0, V + y, z), 'hips': [(X, cad), (Y, giro), (Z, lado)], 'chest': [(X, pecho), (Y, tor)], 'head': [(X, cab), (Y, cy), (Z, cz)], 'motas': [(Y, mo)], 'capa': [(X, ca * .5), (Z, cl * .5)], 'capaF': [(X, cf * .5)],
            'arm.L': [(X, -aL), (Z, sL), (Y, -cL)], 'arm.R': [(X, -aR), (Z, -sR), (Y, cR)], 'hand.L': [(X, -codL)], 'hand.R': [(X, -codR)], 'leg.L': [(X, -pL * .3)], 'leg.R': [(X, -pR * .3)]}
def flota(dur, amp, n=8, **o):
    R = []
    for i in range(n + 1):
        t = i / n; R.append((dur * t, k(y=amp * S(t), lado=o.get('lado', 1.2) * S(t + .25), cad=o.get('cad', 0), cab=o.get('cab', 0) + 1.5 * S(t + .1), cz=1.5 * S(t + .3), mo=9 * S(t - .1), ca=o.get('ca', 3) + 4 * S(t - .2), cl=2 * S(t), cf=-2 * S(t - .2),
            aL=o.get('a', 3) + 4 * S(t - .1), aR=o.get('a', 3) + 4 * S(t - .15), codL=6 + 3 * S(t - .2), codR=6 + 3 * S(t - .25), pL=o.get('p', 0) + 3 * S(t - .15), pR=o.get('p', 0) + 3 * S(t - .35))))
    return R
FIN = dict(ca=3, aL=3, aR=3, codL=6, codR=6)
CLIPS = {
 'idle': flota(2.6, .02), 'walk': flota(.9, .024, lado=2.5, cad=8, cab=-6, ca=14, p=-9, a=-8),
 # básico: coge aire (se echa atrás) y sopla con las dos palmas por delante (sale a ~0,24 s)
 'attack': [(0, k(**FIN)), (.13, k(y=.012, z=-.025, cad=-4, pecho=-5, cab=-7, aL=22, aR=22, codL=52, codR=52, ca=-2, mo=-10, pL=6, pR=6)), (.24, k(y=.01, z=.045, cad=5, pecho=7, cab=4, aL=70, aR=70, cL=8, cR=8, codL=8, codR=8, ca=20, cf=6, mo=16, pL=-6, pR=-10)),
            (.38, k(y=.008, z=.03, cad=3, pecho=5, cab=3, aL=60, aR=60, cL=6, cR=6, codL=12, codR=12, ca=14, cf=3, mo=6, pL=-4, pR=-6)), (.62, k(**FIN))],
 # súper: se encoge y abre los brazos hacia arriba; nace el remolino (~0,4 s)
 'super': [(0, k(**FIN)), (.2, k(y=-.03, cad=6, pecho=8, cab=8, aL=48, aR=48, cL=16, cR=16, codL=50, codR=50, ca=-3, mo=-20, pL=4, pR=4)), (.42, k(y=.09, cad=-4, pecho=-6, cab=-9, aL=96, aR=96, sL=8, sR=8, codL=16, codR=16, ca=24, cf=-6, mo=70, pL=-8, pR=-12)),
           (.7, k(y=.08, cad=-3, pecho=-5, cab=-7, aL=90, aR=90, sL=9, sR=9, codL=20, codR=20, ca=16, cf=-3, mo=180, pL=-6, pR=-9)), (.95, k(y=.05, cad=-2, pecho=-3, cab=-4, aL=60, aR=60, sL=6, sR=6, codL=22, codR=22, ca=12, mo=290, pL=-4, pR=-6)), (1.25, k(mo=360, **FIN))],
 # celebración: vuelta en el aire con la capa abierta
 'cheer': [(0, k(**FIN)), (.2, k(y=.05, giro=70, ca=14, aL=30, aR=30, codL=20, codR=20, cab=-4, pL=-6, pR=-9)), (.45, k(y=.12, giro=180, ca=22, aL=70, aR=70, codL=18, codR=18, cab=-7, mo=20, pL=-8, pR=-12)), (.7, k(y=.11, giro=290, ca=20, aL=92, aR=92, codL=16, codR=16, cab=-8, mo=10, pL=-7, pR=-10)),
           (.9, k(y=.08, giro=360, ca=10, aL=98, aR=98, codL=14, codR=14, cab=-8, cz=5, pL=-5, pR=-8)), (1.25, k(giro=360, **FIN))],
}
INTERP = {}
