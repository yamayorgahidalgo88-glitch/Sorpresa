# Animaciones del vampiro del teclado (trío de música; PREPARADAS sin modelo el 02-01, probadas con maniqui.py: al llegar el modelo, ajustar medidas en vampirelli_rig.py).
# Lleva el teclado colgado: 'tecl' cuelga del pecho; la mano derecha (x negativa) toca las teclas y la izquierda agarra el mástil, por eso el teclado casi no se mueve solo: se mueve el cuerpo.
# Huesos: hips, chest, head, capa.L/R, tecl, arm.L/R, hand.L/R, leg.L/R. Ejes glTF: X = izquierda del personaje, Y = arriba, Z = delante.
import math
X, Y, Z = (1, 0, 0), (0, 1, 0), (0, 0, 1)
S = lambda t: math.sin(2 * math.pi * t)
def k(y=0, z=0, cad=0, giro=0, lado=0, pecho=0, tor=0, pl=0, cab=0, cy=0, cz=0, ca=0, ab=0, t=0, tx=0, mR=0, mL=0, des=0, sR=0, aR=0, bL=0, pL=0, pR=0, sep=0):
    # t = mástil arriba; tx = teclado hacia delante; mR = mano derecha arriba (levanta la tecla); des = la mano recorre el teclado (+ hacia el mástil); sR = brazo derecho hacia fuera; aR = brazo derecho al frente
    # ca = capa hacia atrás; ab = capa abierta; p = pierna adelante; sep = piernas abiertas
    return {'loc': (0, y, z), 'hips': [(X, cad), (Y, giro), (Z, lado)], 'chest': [(X, pecho), (Y, tor), (Z, pl)], 'head': [(X, cab), (Y, cy), (Z, cz)], 'tecl': [(Z, t), (X, -tx)],
            'capa.L': [(X, ca), (Z, ab)], 'capa.R': [(X, ca), (Z, -ab)], 'arm.R': [(Y, des), (X, -aR), (Z, -sR)], 'hand.R': [(X, -mR), (Y, des * .6)], 'arm.L': [(Z, t * .8 + bL), (X, -tx)], 'hand.L': [(X, -mL)],
            'leg.L': [(X, -pL), (Z, sep)], 'leg.R': [(X, -pR), (Z, -sep)]}
FIN = dict(cad=-1, pecho=2, cab=-1, sep=2)
def idle(n=16):   # cabecea al compás y va pulsando teclas: una a cada lado
    R = []
    for i in range(n + 1):
        u = i / n; g = abs(S(u)); R.append((2.4 * u, k(y=-.008 * g, cad=-1, pecho=2 + 1.5 * g, lado=1.2 * S(u), pl=-1 * S(u), cab=-1 + 5 * g, cz=2 * S(u), sep=2, t=1.5 * S(u - .1), mR=9 * max(0, S(2 * u)), des=5 * S(u), ca=2 + 2 * S(u - .2), ab=1.5 * S(u - .1), mL=2 * S(2 * u))))
    return R
def walk(n=8):   # paso chulo, con la capa al vuelo
    R = []
    for i in range(n + 1):
        u = i / n; a = S(u); R.append((.66 * u, k(y=.012 * abs(S(u + .25)), cad=4, pecho=2, tor=4 * a, lado=2 * a, cab=-4, cy=-4 * a, cz=2 * a, t=2 * a, mR=6 * abs(a), ca=15 + 4 * S(2 * u), ab=4 + 2 * a, pL=21 * a, pR=-21 * a)))
    return R
CLIPS = {'idle': idle(), 'walk': walk(),
 # básico «acorde»: levanta la mano y la baja de golpe (la onda sale a ~0,22 s)
 'attack': [(0, k(**FIN)), (.12, k(y=.012, cad=-4, pecho=-4, cab=-6, cz=-3, mR=34, aR=16, sR=8, t=5, ca=-1, sep=3)), (.22, k(y=-.022, z=.012, cad=4, pecho=7, cab=11, cz=3, mR=-7, aR=-2, t=-3, tx=5, ca=10, ab=7, sep=5)),
            (.34, k(y=-.012, z=.008, cad=2, pecho=5, cab=6, cz=2, mR=3, des=4, t=-1, tx=3, ca=7, ab=4, sep=4)), (.6, k(**FIN))],
 # súper «Tocata y fuga», 1.ª parte: barre todas las teclas de abajo arriba y remata con el mástil en alto (la onda grande sale a ~0,6 s)
 'super': [(0, k(**FIN)), (.16, k(y=-.03, cad=5, pecho=7, cab=10, mR=14, des=-14, sR=8, t=-5, ca=-2, sep=6)), (.34, k(y=-.012, cad=0, pecho=2, tor=-4, cab=4, mR=-4, des=8, t=3, ca=4, ab=4, sep=6)), (.5, k(y=.012, cad=-5, pecho=-5, tor=-7, cab=-10, mR=26, aR=20, des=24, t=13, ca=5, ab=12, sep=6)),
           (.6, k(y=-.02, z=.016, cad=5, pecho=8, tor=3, cab=10, mR=-8, des=2, t=-4, tx=8, ca=18, ab=20, sep=8)), (.82, k(y=-.01, z=.01, cad=3, pecho=5, cab=5, mR=2, des=3, t=-2, tx=4, ca=10, ab=10, sep=6)), (1.0, k(**FIN))],
 # súper, 2.ª parte (la fuga): salto hacia atrás envuelto en la capa. El desplazamiento de casilla lo hace el juego
 'fuga': [(0, k(**FIN)), (.1, k(y=-.035, cad=8, pecho=6, cab=-4, ca=-4, ab=-3, sep=5)), (.24, k(y=.1, cad=-13, pecho=-3, cab=10, ca=-6, ab=-8, t=4, pL=26, pR=12)), (.38, k(y=.07, cad=-6, pecho=0, cab=5, ca=14, ab=12, t=2, pL=14, pR=4)), (.5, k(y=-.03, cad=6, pecho=6, cab=-2, ca=20, ab=16, sep=6)), (.72, k(**FIN))],
 # celebración: solo de teclado con el mástil en alto y vuelta entera
 'cheer': [(0, k(**FIN)), (.2, k(y=.01, cad=-7, pecho=-6, cab=-12, t=14, mR=18, des=14, ab=8, sep=6)), (.34, k(y=-.01, cad=-4, pecho=-3, cab=-4, t=11, mR=-4, des=-4, ab=5, sep=6)), (.48, k(y=.01, cad=-7, pecho=-6, cab=-12, t=14, mR=18, des=10, ab=8, sep=6)), (.62, k(y=-.02, cad=4, pecho=5, giro=-14, cab=4, mR=-4, ca=-3)),
           (.84, k(y=.06, giro=190, cab=-3, t=6, mR=10, ca=12, ab=22)), (1.04, k(y=-.015, giro=360, cad=3, pecho=5, cab=6, mR=-6, ca=16, ab=18, sep=6)), (1.35, k(giro=360, **FIN))],
}
INTERP = {}
