# Animaciones de Feirón (pulpo en su cazuela sobre un hornillo con ruedas). Ejes glTF: X = izquierda, Y = arriba, Z = delante.
# Tentáculos: (lift(a), n) levanta la punta del tentáculo del sector a; (Y, n) lo gira alrededor de la olla.
# Ruedas: (X, n) las hace rodar hacia delante. El pulpo se mete en la olla con 'loc:body'.
import math
X, Y, Z = (1, 0, 0), (0, 1, 0), (0, 0, 1)
SECT = [35, 62, 90, 117, 152, -35, -62, -90, -117, -152]
def sname(a): return 'ten%s%d' % ('L' if a > 0 else 'R', abs(a))
def lift(a): r = math.radians(a); return (-math.cos(r), 0, math.sin(r))
WHEELS = ['wheelFL', 'wheelFR', 'wheelBL', 'wheelBR']
def tents(ph, amp=6, base=0, swirl=3):
    # ola que recorre los tentáculos alrededor de la olla (ph = fase 0..1)
    d = {}
    for i, a in enumerate(SECT):
        k = math.sin(2 * math.pi * (ph + i * 0.17))
        d[sname(a)] = [(lift(a), base + amp * k), (Y, swirl * math.cos(2 * math.pi * (ph + i * 0.17)))]
    return d
def pose(ph, amp=6, base=0, **kw):
    d = tents(ph, amp, base); d.update(kw); return d
def roll(deg): return {w: [(X, deg)] for w in WHEELS}
IDLE = [(t * 1.8, pose(t, 4, 0, body=[(Z, 2.5 * math.sin(2 * math.pi * t)), (X, 1.5 * math.cos(2 * math.pi * t))],
                      lid=[(Z, -3 * math.sin(2 * math.pi * t))], loc=(0, 0.006 * math.sin(4 * math.pi * t), 0))) for t in (0, .25, .5, .75, 1)]
# andar: las ruedas dan una vuelta entera por ciclo (interpolación lineal); el hornillo traquetea un poco
WALK = []
for i in range(9):
    t = i / 8
    d = pose(t * 2, 5, 0, body=[(X, 3), (Z, 2 * math.sin(2 * math.pi * t * 2))], lid=[(X, -2)],
             loc=(0, 0.008 * abs(math.sin(2 * math.pi * t * 2)), 0))
    d.update(roll(360 * t)); WALK.append((0.64 * t, d))
CLIPS = {
 'idle': IDLE,
 'walk': WALK,
 # escupe tinta: se echa hacia atrás cogiendo aire (la tapa se entreabre) y lanza el chorro hacia delante (impacto ~0,2 s)
 'attack': [
   (0.0, pose(0, 3)),
   (0.1, pose(.1, 3, 6, body=[(X, -6)], lid=[(X, -8)], loc=(0, 0.01, -0.01))),
   (0.2, pose(.2, 3, -3, body=[(X, 7)], lid=[(X, 5)], loc=(0, 0, 0.02))),
   (0.32, pose(.3, 3, -1, body=[(X, 4)], lid=[(X, 2)])),
   (0.5, pose(.45, 3)),
 ],
 # súper (parte 1): se encoge para meterse en la olla (el juego cambia al modelo de la olla cerrada al final)
 'super': [
   (0.0, pose(0, 3)),
   (0.12, pose(.1, 2, 10, body=[(X, -4)], loc=(0, 0.03, 0))),
   (0.3, pose(.2, 1, -12, body=[(X, 3)], loc=(0, -0.02, 0))),
 ],
 # súper (parte 2): sale de golpe de la olla salpicando y se queda en guardia
 'emerge': [
   (0.0, pose(0, 1, -12, loc=(0, -0.02, 0))),
   (0.14, pose(.1, 4, 10, body=[(X, -5)], lid=[(Z, 10)], loc=(0, 0.06, 0))),
   (0.3, pose(.2, 5, 6, lid=[(Z, -5)], loc=(0, 0.01, 0))),
   (0.5, pose(.35, 4, 0)),
 ],
 # celebración: agita los tentáculos arriba y la tapa baila
 'cheer': [
   (0.0, pose(0, 4)),
   (0.18, pose(.2, 5, 9, body=[(X, -4)], lid=[(Z, 8)], loc=(0, 0.04, 0))),
   (0.36, pose(.45, 5, 5, lid=[(Z, -5)])),
   (0.54, pose(.7, 5, 9, body=[(X, -3)], lid=[(Z, -8)], loc=(0, 0.03, 0))),
   (0.72, pose(1, 4)),
 ],
}
INTERP = {'walk': 'LINEAR'}
