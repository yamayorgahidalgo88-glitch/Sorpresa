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
 # básico: zarpazo en cruz con la garra derecha (corta a ~0,22 s)
 'attack': [(0, k(**FIN)), (.12, k(z=-.012, pecho=-3, tor=-22, cab=2, cy=14, aR=38, sR=62, codR=36, aL=16, codL=30, ca=-1, pL=6, pR=-6)), (.22, k(z=.035, cad=4, pecho=8, tor=24, cab=-3, cy=-14, aR=62, sR=14, cR=26, codR=20, aL=-6, codL=26, ca=14, cl=-4, tb=5, pL=12, pR=-12)),
            (.34, k(z=.028, cad=3, pecho=6, tor=18, cab=-2, cy=-10, aR=48, sR=4, cR=30, codR=26, aL=-2, codL=26, ca=8, cl=-2, tb=3, pL=9, pR=-9)), (.56, k(**FIN))],
 # segundo zarpazo, con la izquierda (para alternar)
 'attack2': [(0, k(**FIN)), (.12, k(z=-.012, pecho=-3, tor=22, cab=2, cy=-14, aL=38, sL=62, codL=36, aR=16, codR=30, ca=-1, pR=6, pL=-6)), (.22, k(z=.035, cad=4, pecho=8, tor=-24, cab=-3, cy=14, aL=62, sL=14, cL=26, codL=20, aR=-6, codR=26, ca=14, cl=4, tb=5, pR=12, pL=-12)),
            (.34, k(z=.028, cad=3, pecho=6, tor=-18, cab=-2, cy=10, aL=48, sL=4, cL=30, codL=26, aR=-2, codR=26, ca=8, cl=2, tb=3, pR=9, pL=-9)), (.56, k(**FIN))],
 # súper: alza las dos garras y las clava hacia delante (golpe a ~0,42 s)
 'super': [(0, k(**FIN)), (.24, k(y=.035, pecho=-7, cab=-7, aL=36, aR=36, sL=88, sR=88, codL=18, codR=18, ca=-3, pL=5, pR=-5)), (.42, k(z=.03, cad=7, pecho=11, cab=2, aL=66, aR=66, sL=8, sR=8, cL=14, cR=14, codL=12, codR=12, ca=20, tb=6, pL=10, pR=-8)),
           (.6, k(z=.025, cad=6, pecho=9, cab=0, aL=58, aR=58, sL=4, sR=4, cL=14, cR=14, codL=16, codR=16, ca=11, tb=4, pL=8, pR=-7)), (.9, k(**FIN))],
 # celebración: brazo en alto, dos veces
 'cheer': [(0, k(**FIN)), (.22, k(y=.045, pecho=-4, cab=-8, cz=4, aR=14, sR=104, codR=10, aL=10, sL=6, codL=52, ca=10, pL=4, pR=-4)), (.42, k(pecho=-1, cab=-5, cz=2, aR=12, sR=90, codR=18, aL=10, codL=48, ca=2)),
           (.62, k(y=.045, pecho=-4, cab=-8, cz=4, aR=14, sR=104, codR=10, aL=10, sL=6, codL=52, ca=10, pL=4, pR=-4)), (.82, k(pecho=-1, cab=-5, cz=2, aR=12, sR=90, codR=18, aL=10, codL=48, ca=2)), (1.15, k(**FIN))],
}
INTERP = {}
