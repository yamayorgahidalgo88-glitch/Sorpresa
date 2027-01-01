# Animaciones de Amon-Ra: pesado y solemne. Básico: latigazo de vendas con el brazo derecho (golpe a los 0,28 s). Súper: levanta las manos y las cierra para cerrar la pirámide (0,5 s). «sol»: alza los brazos al eclipse. Ejes glTF: X = izquierda del personaje, Y = arriba, Z = delante.
import math
X, Y, Z = (1, 0, 0), (0, 1, 0), (0, 0, 1)
S = lambda t: math.sin(2 * math.pi * t)
def k(y=0, z=0, x=0, cad=0, giro=0, lado=0, pecho=0, tor=0, cab=0, cy=0, cz=0, bL=0, bR=0, fL=0, fR=0, eL=0, eR=0, eLy=0, eRy=0, pL=0, pR=0, sL=0, sR=0, oL=0, oR=0, fa=0):
    # b = subir el brazo por el lado; f = llevarlo adelante; e = subir el antebrazo; ey = cerrarlo hacia dentro; p = pata adelante; s = pata arriba; o = orejas; fa = faldón
    return {'loc': (x, y, z), 'hips': [(X, cad), (Y, giro), (Z, lado)], 'chest': [(X, pecho), (Y, tor)], 'head': [(X, cab), (Y, cy), (Z, cz)], 'ore.L': [(Z, -oL)], 'ore.R': [(Z, oR)],
        'arm.L': [(Z, bL), (Y, -fL)], 'arm.R': [(Z, -bR), (Y, fR)], 'fore.L': [(Z, eL), (Y, -eLy)], 'fore.R': [(X, -eR), (Y, eRy)], 'leg.L': [(X, -pL)], 'leg.R': [(X, -pR)], 'loc:leg.L': (0, sL, 0), 'loc:leg.R': (0, sR, 0), 'fald': [(X, -fa)]}
B = dict(tor=6, fL=12, fR=0, bL=4, bR=4)   # postura: el torso se endereza un poco
def j(**q): d = dict(B); [d.__setitem__(a, d.get(a, 0) + v) for a, v in q.items()]; return k(**d)
N = 8
IDLE = [(3.0 * i / N, j(pecho=1.4 * S(i / N), cab=2 * S(i / N - .15), cy=-2 * S(i / N), bL=3 * S(i / N - .1), bR=3 * S(i / N - .1), eR=3 * S(i / N - .2), eL=3 * S(i / N - .2), fa=2 * S(i / N), oL=5 * max(0, S(i / N - .4)), oR=5 * max(0, S(i / N + .1)))) for i in range(N + 1)]
paso = lambda t: max(0, S(t))
WALK = [(.9 * i / N, j(y=.014 * abs(S(i / N)), lado=3 * S(i / N), cad=4, giro=3 * S(i / N), cab=-3, cz=-3 * S(i / N), cy=-3 * S(i / N), pL=8 + 18 * S(i / N - .25), pR=-8 - 18 * S(i / N - .25), sL=.04 * paso(i / N), sR=.04 * paso(i / N + .5), fL=-10 * S(i / N - .25), fR=10 * S(i / N - .25), fa=6 * S(2 * i / N))) for i in range(N + 1)]
CLIPS = {
 'idle': IDLE, 'walk': WALK,
 'attack': [(0, j()), (.16, j(y=-.01, z=-.02, tor=-14, giro=-6, cy=14, fR=-34, bR=26, eR=34, cad=-3, pL=-2)), (.28, j(y=-.02, z=.035, tor=18, giro=6, cy=-16, fR=26, bR=8, eR=-6, cad=7, pecho=5, fL=-12)), (.38, j(y=-.015, z=.03, tor=22, giro=6, cy=-18, fR=34, eR=-12, cad=6, pecho=5, fL=-14, fa=6)), (.7, j())],
 'super': [(0, j()), (.3, j(y=.03, cad=-5, pecho=-4, cab=-8, bL=44, bR=40, eL=18, eR=26, fL=10, oL=-6, oR=-6)), (.42, j(y=.035, cad=-5, pecho=-5, cab=-9, bL=48, bR=44, eL=20, eR=30, fL=12)), (.54, j(y=-.035, z=.02, cad=7, pecho=8, cab=4, bL=6, bR=2, fL=44, eLy=34, fR=-6, eRy=-20, eR=4, fa=8)), (.8, j(y=-.03, z=.02, cad=6, pecho=7, cab=3, bL=7, bR=3, fL=42, eLy=32, fR=-6, eRy=-18, eR=5)), (1.15, j())],
 'sol': [(0, j()), (.4, j(y=.02, cad=-6, pecho=-5, cab=-12, bL=46, bR=38, eL=22, eR=30, fL=8)), (1.0, j(y=.025, cad=-7, pecho=-5, cab=-13, bL=50, bR=42, eL=24, eR=32, fL=10)), (1.7, j(y=.02, cad=-6, pecho=-5, cab=-12, bL=47, bR=39, eL=22, eR=30, fL=8)), (2.1, j())],
 'cheer': [(0, j()), (.15, j(y=-.025, cad=5)), (.35, j(y=.06, cad=-5, pecho=-4, cab=-9, bL=48, bR=42, eL=24, eR=30, pL=6, pR=-6)), (.55, j(y=0, cad=2, bL=24, bR=20, eL=10, eR=12)), (.75, j(y=.05, cad=-5, pecho=-4, cab=-9, bL=48, bR=42, eL=24, eR=30, lado=3, pL=-6, pR=6)), (.95, j(cad=2, bL=16, bR=14)), (1.25, j())],
}
INTERP = {}
