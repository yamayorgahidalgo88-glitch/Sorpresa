# Animaciones de Pyro: chulo y nervioso. Ejes glTF: X = izquierda del personaje, Y = arriba, Z = delante. Brazo colgando: -X lo lleva hacia delante.
import math
X, Y, Z = (1, 0, 0), (0, 1, 0), (0, 0, 1); S = lambda t: math.sin(2 * math.pi * t)
def k(y=0, z=0, x=0, cad=0, giro=0, lado=0, pecho=0, tor=0, plado=0, cab=0, cy=0, cz=0, pelo=0, pz=0, aL=0, aR=0, sL=0, sR=0, cL=0, cR=0, codL=0, codR=0, pL=0, pR=0, eL=0, eR=0, f=0, g=0):
    # a = brazo adelante; s = separarlo; c = girarlo hacia dentro; cod = codo; p = pierna adelante; e = abrirla; f, g = llamitas de los hombros
    return {'loc': (x, y, z), 'hips': [(X, cad), (Y, giro), (Z, lado)], 'chest': [(X, pecho), (Y, tor), (Z, plado)], 'head': [(X, cab), (Y, cy), (Z, cz)], 'pelo': [(X, pelo), (Z, pz)], 'fuego.L': [(Z, f), (X, g)], 'fuego.R': [(Z, -g), (X, f)],
            'arm.L': [(X, -aL), (Z, sL), (Y, -cL)], 'arm.R': [(X, -aR), (Z, -sR), (Y, cR)], 'hand.L': [(X, -codL)], 'hand.R': [(X, -codR)], 'leg.L': [(X, -pL), (Z, eL)], 'leg.R': [(X, -pR), (Z, -eR)]}
def quieto(n=12, dur=2.0):
    return [(dur * i / n, k(y=-.003 + .004 * S(i / n), pecho=1.5 * S(i / n), cab=-1.5 * S(i / n - .1), cz=1.5 * S(i / n + .3), pelo=3 * S(2 * i / n), pz=2.5 * S(i / n), aL=3 + 3 * S(i / n - .1), aR=3 + 3 * S(i / n - .15), sL=3 + 2 * S(i / n), sR=3 + 2 * S(i / n), codL=8 + 3 * S(i / n - .2), codR=8 + 3 * S(i / n - .2), f=9 * S(3 * i / n), g=8 * S(2 * i / n + .2))) for i in range(n + 1)]
def anda(n=8, dur=.62):
    R = []
    for i in range(n + 1):
        t = i / n; a = S(t); R.append((dur * t, k(y=.02 * abs(math.cos(2 * math.pi * t)), cad=5, giro=6 * a, lado=-2.5 * math.cos(2 * math.pi * t), pecho=4, tor=-10 * a, cab=-6, cz=2 * math.cos(2 * math.pi * t), pelo=-5 + 4 * S(2 * t), pz=3 * a,
            pL=26 * a, pR=-26 * a, aL=-28 * a + 4, aR=28 * a + 4, sL=4, sR=4, codL=24, codR=24, f=10 * S(2 * t), g=-10 + 6 * S(2 * t))))
    return R
F = dict(aL=3, aR=3, sL=3, sR=3, codL=8, codR=8)
def chorro(t, r=0):   # postura de echar fuego: los dos brazos por delante, manos juntas, cuerpo echado atrás para aguantar el empuje
    v = math.sin(t * 9) ; w = math.sin(t * 13 + 1); return k(y=-.02 + .002 * w, z=.005 + .003 * v, cad=-3, giro=-4, pecho=5 + .8 * v, tor=-3, cab=-4 - .8 * v, cy=6, cz=1.2 * w, pelo=-7 + 3 * v, pz=2 * w, aL=70 + 1.2 * v, aR=72 + 1.2 * v, sL=-2, sR=-2, cL=14, cR=14, codL=12 + w, codR=10 + w, pL=16, pR=-18, eL=3, eR=3, f=10 * w, g=-12 + 8 * v)
CLIPS = {
 'idle': quieto(), 'walk': anda(),
 # básico: chorro de fuego sostenido. El juego lo repite cada 0,8 s mientras quema al mismo rival, así que empieza y acaba casi en la misma postura
 'attack': [(0, k(**F)), (.14, chorro(.14)), (.3, chorro(.3)), (.45, chorro(.45)), (.6, chorro(.6)), (.75, chorro(.75)), (.9, chorro(.9)), (1.15, k(**F))],
 # súper: abre los brazos y chupa la vida de los suyos (0–0,55 s); la suelta con las dos manos (0,62 s)
 'super': [(0, k(**F)), (.2, k(y=.02, cad=-6, pecho=-10, cab=-10, aL=40, aR=40, sL=62, sR=62, codL=20, codR=20, pelo=-8, f=14, g=10)), (.5, k(y=.035, cad=-8, pecho=-14, cab=-14, aL=48, aR=48, sL=74, sR=74, codL=26, codR=26, pelo=-10, f=-14, g=14)),
           (.62, k(y=-.03, z=.05, cad=9, pecho=12, cab=-16, aL=74, aR=74, sL=-2, sR=-2, cL=16, cR=16, codL=2, codR=2, pelo=12, pL=26, pR=-26, f=12, g=-22)), (.8, k(y=-.028, z=.045, cad=8, pecho=11, cab=-15, aL=72, aR=72, sL=-2, sR=-2, cL=16, cR=16, codL=4, codR=4, pelo=-10, pL=25, pR=-25, f=-10, g=-20)),
           (1.15, k(y=-.026, z=.04, cad=8, pecho=10, cab=-14, aL=72, aR=72, sL=-2, sR=-2, cL=16, cR=16, codL=4, codR=4, pelo=-6, pL=24, pR=-24, f=10, g=-18)), (1.45, k(**F))],
 # celebración: sopla la mano derecha como si fuera una cerilla y luego se ajusta la chaqueta con los dos brazos
 'cheer': [(0, k(**F)), (.22, k(pecho=-3, tor=8, cab=6, cy=-14, aR=62, codR=86, cR=16, sR=4, aL=6, codL=20, sL=8)), (.5, k(pecho=3, tor=9, cab=10, cy=-16, aR=64, codR=88, cR=18, sR=4, aL=6, codL=22, sL=8, pelo=6, f=12)), (.66, k(pecho=-6, tor=0, cab=-8, aR=40, codR=60, sR=26, aL=16, codL=30, sL=12, pelo=-6)),
           (.88, k(y=.015, pecho=-9, cab=-11, cz=4, aL=26, aR=26, sL=40, sR=40, codL=40, codR=40, f=-12, g=10)), (1.05, k(y=.0, pecho=-8, cab=-9, cz=-3, aL=24, aR=24, sL=37, sR=37, codL=44, codR=44, pelo=4, f=12)), (1.4, k(**F))],
}
INTERP = {}
