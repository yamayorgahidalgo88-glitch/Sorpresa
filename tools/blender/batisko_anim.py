# Animaciones de Batisko (robot acuático de 4 patas con el científico asomado). Ejes glTF: X = izquierda, Y = arriba, Z = delante.
# Patas: (X, n) las lleva adelante/atrás; (Z, n) las abre. El científico: 'head'. Escotilla: 'hatch'.
import math
X, Y, Z = (1, 0, 0), (0, 1, 0), (0, 0, 1)
LEGS = ['legFL', 'legFR', 'legBL', 'legBR']
def legs(ph, a=14):
    # paso cruzado (como un cangrejo pesado): FL+BR juntas y FR+BL juntas
    s = math.sin(2 * math.pi * ph)
    return {'legFL': [(X, a * s)], 'legBR': [(X, a * s)], 'legFR': [(X, -a * s)], 'legBL': [(X, -a * s)]}
def P(**kw):
    d = {l: [(X, 0)] for l in LEGS}; d.update(kw); return d
IDLE = []
for t in (0, .25, .5, .75, 1):
    w = 2 * math.pi * t
    IDLE.append((t * 2.2, P(body=[(Z, 1.2 * math.sin(w))], head=[(Y, 9 * math.sin(w)), (X, 2 * math.cos(2 * w))],
                         hatch=[(X, -1 * math.sin(w))], loc=(0, 0.008 * math.sin(2 * w), 0))))
WALK = []
for i in range(9):
    t = i / 8; d = legs(t * 2); d['body'] = [(Z, 2.5 * math.sin(2 * math.pi * t * 2)), (X, 3)]
    d['head'] = [(Z, -2 * math.sin(2 * math.pi * t * 2)), (X, -2)]; d['loc'] = (0, 0.012 * abs(math.sin(2 * math.pi * t * 2)), 0)
    WALK.append((0.7 * t, d))
CLIPS = {
 'idle': IDLE,
 'walk': WALK,
 # torpedo de burbuja: el robot se encoge, el científico apunta y el casco da un culatazo hacia atrás (salida ~0,18 s)
 'attack': [
   (0.0, P()),
   (0.1, P(body=[(X, 5)], head=[(X, 8)], loc=(0, -0.012, 0.01))),
   (0.18, P(body=[(X, -8)], head=[(X, -10)], hatch=[(X, -4)], loc=(0, 0.01, -0.03))),
   (0.34, P(body=[(X, -3)], head=[(X, -3)])),
   (0.55, P()),
 ],
 # inundación: se pone de puntillas, el científico levanta la cabeza y el robot da un pisotón que suelta el agua (~0,35 s)
 'super': [
   (0.0, P()),
   (0.15, P(legFL=[(X, -12)], legFR=[(X, -12)], legBL=[(X, 12)], legBR=[(X, 12)], body=[(X, -8)], head=[(X, -14)], loc=(0, 0.05, 0))),
   (0.35, P(legFL=[(Z, 10)], legFR=[(Z, -10)], legBL=[(Z, 10)], legBR=[(Z, -10)], body=[(X, 6)], head=[(X, 10)], loc=(0, -0.025, 0))),
   (0.55, P(body=[(X, 2)], head=[(Y, 8)])),
   (0.75, P()),
 ],
 # celebración: el robot bota y el científico gira la cabeza a un lado y al otro
 'cheer': [
   (0.0, P()),
   (0.16, P(body=[(Z, 4)], head=[(Y, 20), (X, -8)], loc=(0, 0.06, 0))),
   (0.32, P(body=[(Z, -4)], head=[(Y, -20)], loc=(0, 0, 0))),
   (0.48, P(body=[(Z, 4)], head=[(Y, 20), (X, -8)], loc=(0, 0.06, 0))),
   (0.64, P()),
 ],
}
INTERP = {'walk': 'LINEAR'}
