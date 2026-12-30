# Animaciones de Ankor: guerrero con garras; peso en las piernas, hombros hacia delante. Los brazos vienen en cruz: BAJA los pega al cuerpo. Ejes glTF: X = izquierda del personaje, Y = arriba, Z = delante.
import math
X, Y, Z = (1, 0, 0), (0, 1, 0), (0, 0, 1); BAJA = 40
S = lambda t: math.sin(2 * math.pi * t)
def k(y=0, z=0, cad=0, giro=0, lado=0, pecho=0, tor=0, cab=0, cy=0, cz=0, ca=0, cl=0, tb=0, aL=0, aR=0, sL=0, sR=0, cL=0, cR=0, codL=0, codR=0, pL=0, pR=0):
    # a = brazo adelante; s = subirlo hacia fuera; c = cruzarlo hacia dentro; cod = doblar el codo hacia delante; p = pierna adelante; ca = capa atrás; tb = faldón adelante
    return {'loc': (0, y, z), 'hips': [(X, cad), (Y, giro), (Z, lado)], 'chest': [(X, pecho), (Y, tor)], 'head': [(X, cab), (Y, cy), (Z, cz)], 'capa': [(X, ca), (Z, cl)], 'tab': [(X, -tb)],
            'arm.L': [(Y, -cL), (X, -aL), (Z, -BAJA + sL)], 'arm.R': [(Y, cR), (X, -aR), (Z, BAJA - sR)], 'hand.L': [(X, -codL * .5), (Y, -codL)], 'hand.R': [(X, -codR * .5), (Y, codR)], 'leg.L': [(X, -pL)], 'leg.R': [(X, -pR)]}
FIN = dict(pecho=2, cab=-1, aL=8, aR=8, codL=22, codR=22, ca=2)
def idle(n=8):
    R = []
    for i in range(n + 1):
        t = i / n; R.append((2.2 * t, k(pecho=2 + 1.6 * S(t), cab=-1 - 1.4 * S(t - .05), cz=1.2 * S(t + .2), aL=8 + 3 * S(t - .1), aR=8 + 3 * S(t - .15), sL=2 * S(t), sR=2 * S(t), codL=22 + 4 * S(t - .2), codR=22 + 4 * S(t - .25), ca=2 + 3 * S(t - .2), cl=1.5 * S(t), tb=1.5 * S(t - .1))))
    return R
def walk(n=8):
    R = []
    for i in range(n + 1):
        t = i / n; a = S(t); R.append((.62 * t, k(y=.012 * abs(S(t + .25)), cad=5, pecho=4, tor=5 * a, cab=-6, cy=-4 * a, lado=1.5 * a, pL=20 * a, pR=-20 * a, aL=8 - 18 * a, aR=8 + 18 * a, codL=30, codR=30, ca=12 + 4 * S(2 * t), cl=3 * a, tb=4 + 3 * S(2 * t))))
    return R
CLIPS = {'idle': idle(), 'walk': walk(),
 # básico: placaje: se encoge, sale con las dos garras por delante (golpea a ~0,24 s) y vuelve a su sitio
 'attack': [(0, k(**FIN)), (.09, k(y=-.012, z=-.02, cad=4, pecho=6, cab=-6, cL=30, cR=30, aL=-6, aR=-6, sL=14, sR=14, codL=34, codR=34, ca=-2, pL=8, pR=-8)), (.2, k(z=.03, cad=13, pecho=11, cab=-17, cL=80, cR=80, sL=36, sR=36, aL=62, aR=62, ca=30, tb=10, pL=22, pR=-26)),
            (.36, k(z=.03, cad=11, pecho=9, cab=-14, cL=78, cR=78, sL=34, sR=34, aL=62, aR=62, ca=24, tb=8, pL=18, pR=-22)), (.5, k(cad=3, pecho=4, cab=-5, cL=36, cR=36, sL=16, sR=16, aL=26, aR=26, codL=14, codR=14, ca=8, tb=2, pL=-6, pR=6)), (.66, k(**FIN))],
 # súper: el mismo placaje, con más carrerilla y más tumbado (golpea a ~0,42 s)
 'super': [(0, k(**FIN)), (.2, k(y=-.02, z=-.03, cad=6, pecho=9, cab=-8, tor=0, cL=20, cR=20, aL=-14, aR=-14, sL=10, sR=10, codL=40, codR=40, ca=-3, pL=12, pR=-10)), (.36, k(y=.03, z=.035, cad=19, pecho=14, cab=-26, cL=84, cR=84, sL=38, sR=38, aL=72, aR=72, ca=36, tb=14, pL=16, pR=-30)),
           (.56, k(y=.01, z=.03, cad=15, pecho=12, cab=-21, cL=80, cR=80, sL=36, sR=36, aL=72, aR=72, ca=26, tb=10, pL=14, pR=-24)), (.72, k(cad=3, pecho=4, cab=-5, cL=36, cR=36, sL=16, sR=16, aL=28, aR=28, codL=14, codR=14, ca=8, tb=2, pL=-6, pR=6)), (.9, k(**FIN))],
 # celebración: brazo en alto, dos veces
 'cheer': [(0, k(**FIN)), (.22, k(y=.045, pecho=-4, cab=-8, cz=4, aR=14, sR=104, codR=10, aL=10, sL=6, codL=52, ca=10, pL=4, pR=-4)), (.42, k(pecho=-1, cab=-5, cz=2, aR=12, sR=90, codR=18, aL=10, codL=48, ca=2)),
           (.62, k(y=.045, pecho=-4, cab=-8, cz=4, aR=14, sR=104, codR=10, aL=10, sL=6, codL=52, ca=10, pL=4, pR=-4)), (.82, k(pecho=-1, cab=-5, cz=2, aR=12, sR=90, codR=18, aL=10, codL=48, ca=2)), (1.15, k(**FIN))],
}
INTERP = {}
