# Animaciones de Terrer: pesado, balancea los puños. Ejes glTF: X = izquierda del personaje, Y = arriba, Z = delante. Brazo colgando: -X lo lleva hacia delante.
import math
X, Y, Z = (1, 0, 0), (0, 1, 0), (0, 0, 1); S = lambda t: math.sin(2 * math.pi * t)
def k(y=0, z=0, x=0, cad=0, giro=0, lado=0, pecho=0, tor=0, plado=0, cab=0, cy=0, cz=0, pelo=0, pz=0, aL=0, aR=0, sL=0, sR=0, cL=0, cR=0, codL=0, codR=0, pL=0, pR=0, eL=0, eR=0):
    # a = brazo adelante; s = separarlo del cuerpo; c = girarlo hacia dentro; cod = doblar el codo; p = pierna adelante; e = abrir la pierna
    return {'loc': (x, y, z), 'hips': [(X, cad), (Y, giro), (Z, lado)], 'chest': [(X, pecho), (Y, tor), (Z, plado)], 'head': [(X, cab), (Y, cy), (Z, cz)], 'pelo': [(X, pelo), (Z, pz)],
            'arm.L': [(X, -aL), (Z, sL), (Y, -cL)], 'arm.R': [(X, -aR), (Z, -sR), (Y, cR)], 'hand.L': [(X, -codL)], 'hand.R': [(X, -codR)], 'leg.L': [(X, -pL), (Z, eL)], 'leg.R': [(X, -pR), (Z, -eR)]}
def quieto(n=8, dur=2.6):
    return [(dur * i / n, k(y=-.004 + .004 * S(i / n), pecho=1.5 * S(i / n), cab=-1.5 * S(i / n - .1), cz=1.2 * S(i / n + .3), pelo=2.5 * S(i / n - .2), pz=2 * S(i / n), aL=3 + 3 * S(i / n - .1), aR=3 + 3 * S(i / n - .15), sL=4 + 2 * S(i / n), sR=4 + 2 * S(i / n), codL=6 + 3 * S(i / n - .2), codR=6 + 3 * S(i / n - .2))) for i in range(n + 1)]
def anda(n=8, dur=.8):
    R = []
    for i in range(n + 1):
        t = i / n; a = S(t); R.append((dur * t, k(y=.018 * abs(math.cos(2 * math.pi * t)), cad=3, giro=6 * a, lado=-3 * math.cos(2 * math.pi * t), pecho=3, tor=-9 * a, cab=-4, cz=2.5 * math.cos(2 * math.pi * t), pelo=4 * S(2 * t), pz=3 * a,
            pL=20 * a, pR=-20 * a, aL=-20 * a + 4, aR=20 * a + 4, sL=5, sR=5, codL=14, codR=14)))
    return R
F = dict(aL=3, aR=3, sL=4, sR=4, codL=6, codR=6)
CLIPS = {
 'idle': quieto(), 'walk': anda(),
 # básico: puñetazo recto con la derecha (llega a ~0,26 s)
 'attack': [(0, k(**F)), (.14, k(z=-.03, y=-.01, cad=-3, giro=-12, tor=-20, cab=2, cy=24, aR=-42, sR=14, codR=62, aL=24, sL=8, codL=30, pelo=-4, pL=8, pR=-8)), (.26, k(z=.05, y=-.015, cad=6, giro=14, tor=24, pecho=5, cab=-4, cy=-28, aR=84, sR=2, cR=12, codR=6, aL=-22, sL=10, codL=26, pelo=8, pL=14, pR=-14)),
            (.38, k(z=.045, y=-.012, cad=5, giro=11, tor=20, pecho=4, cab=-3, cy=-22, aR=76, sR=3, cR=10, codR=10, aL=-16, sL=9, codL=22, pelo=-3, pL=12, pR=-12)), (.62, k(**F))],
 # súper: levanta los dos puños y golpea el suelo (llega a ~0,5 s)
 'super': [(0, k(**F)), (.28, k(y=.02, z=-.02, cad=-8, pecho=-10, cab=-8, aL=138, aR=138, sL=10, sR=10, codL=30, codR=30, pelo=-6)), (.38, k(y=.03, z=-.01, cad=-9, pecho=-11, cab=-9, aL=146, aR=146, sL=10, sR=10, codL=34, codR=34, pelo=-7)),
           (.5, k(y=-.035, z=.05, cad=20, pecho=20, cab=-22, aL=44, aR=44, sL=7, sR=7, codL=4, codR=4, pelo=10, pL=22, pR=22, eL=6, eR=6)), (.85, k(y=-.035, z=.05, cad=19, pecho=19, cab=-20, aL=42, aR=42, sL=7, sR=7, codL=5, codR=5, pelo=-2, pL=21, pR=21, eL=6, eR=6)), (1.2, k(**F))],
 # celebración: se golpea el pecho con un puño y con el otro, y los levanta
 'cheer': [(0, k(**F)), (.16, k(pecho=-6, cab=-6, plado=4, aR=42, codR=74, cR=22, sR=8, aL=18, codL=60, sL=26)), (.32, k(pecho=-6, cab=-6, plado=-4, aL=42, codL=74, cL=22, sL=8, aR=18, codR=60, sR=26, pelo=3)), (.48, k(pecho=-6, cab=-6, plado=4, aR=42, codR=74, cR=22, sR=8, aL=18, codL=60, sL=26)),
           (.72, k(y=.03, pecho=-10, cab=-12, aL=128, aR=128, sL=16, sR=16, codL=26, codR=26, pelo=-6)), (.95, k(y=.0, pecho=-9, cab=-10, aL=122, aR=122, sL=17, sR=17, codL=32, codR=32, pelo=3)), (1.3, k(**F))],
}
INTERP = {}
