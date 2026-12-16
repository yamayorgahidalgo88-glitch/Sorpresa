# Animaciones del coche (ejes glTF: X izquierda, Y arriba, Z delante). Ruedas: giro en (X, grados) hacia delante.
# 'super' = MONTAJE rápido (~1 s): las piezas llegan volando desde fuera girando y encajan en orden (chasis, ruedas, laterales,
# morro y cola, cabina, alerón) con un pequeño rebote; al final acelera en el sitio (morro arriba, ruedas girando).
# 'desmontaje' es lo contrario (para volver a ser robot).
import math
X, Y, Z = (1, 0, 0), (0, 1, 0), (0, 0, 1)
WHEELS = ['ruedaFL', 'ruedaFR', 'ruedaRL', 'ruedaRR']
PIECES = ['chasis', 'morro', 'cola', 'ladoL', 'ladoR', 'cabina', 'aleron'] + WHEELS
def P(**kw):
    d = {p: [(X, 0)] for p in PIECES}
    for p in PIECES: d['loc:' + p] = (0, 0, 0)
    d.update(kw); return d
def spin(a): return {w: [(X, a)] for w in WHEELS}
IDLE = []
for i in range(5):
    t = i / 4; w = 2 * math.pi * t
    IDLE.append((t * 0.8, P(chasis=[(Z, 0.6 * math.sin(2 * w))], loc=(0, 0.004 * math.sin(4 * w), 0))))   # motor al ralentí
WALK = []
for i in range(9):
    t = i / 8
    WALK.append((0.5 * t, P(**spin(360 * t), chasis=[(X, -1.5)], loc=(0, 0.006 * abs(math.sin(4 * math.pi * t)), 0))))
# dónde está cada pieza antes de llegar (desplazamiento, giro) y cuándo encaja
FROM = {
 'chasis': ((0, -0.9, 0), [(Y, 90)], 0.12),
 'ruedaFL': ((1.6, 0.4, 0.6), [(Z, 160)], 0.30), 'ruedaFR': ((-1.6, 0.4, 0.6), [(Z, -160)], 0.34),
 'ruedaRL': ((1.6, 0.6, -0.6), [(Z, 160)], 0.38), 'ruedaRR': ((-1.6, 0.6, -0.6), [(Z, -160)], 0.42),
 'ladoL': ((1.3, 1.0, 0), [(Z, -70)], 0.52), 'ladoR': ((-1.3, 1.0, 0), [(Z, 70)], 0.56),
 'morro': ((0, 0.8, 1.5), [(X, 80)], 0.64), 'cola': ((0, 0.8, -1.5), [(X, -80)], 0.68),
 'cabina': ((0, 1.6, 0), [(Y, 180)], 0.78), 'aleron': ((0, 1.8, -0.4), [(X, -120)], 0.88),
}
def build_pose(t):
    d = P()
    for p, (off, rot, t1) in FROM.items():
        t0 = t1 - 0.22; k = min(1, max(0, (t - t0) / (t1 - t0)))      # 0 = fuera, 1 = encajada
        e = 1 - (1 - k) ** 3
        if k >= 1 and t < t1 + 0.12: e = 1 + 0.06 * math.sin((t - t1) / 0.12 * math.pi)   # rebote al encajar
        d['loc:' + p] = tuple(o * (1 - e) for o in off)
        d[p] = [(ax, a * (1 - e)) for ax, a in rot]
    return d
SUPER = [(round(t, 3), build_pose(t)) for t in [0, .06, .12, .18, .24, .3, .36, .42, .48, .54, .6, .66, .72, .78, .84, .9, .96]]
# acelerón final: morro arriba y ruedas a tope
SUPER += [(1.04, P(**spin(200), chasis=[(X, -7)], loc=(0, 0.1, -0.03))), (1.14, P(**spin(400), chasis=[(X, -4)], loc=(0, 0.055, 0))), (1.24, P(**spin(600)))]
UNBUILD = [(round(1.0 - t, 3), pose) for t, pose in SUPER[:-3]][::-1]
UNBUILD = [(round(t * 0.7, 3), pose) for t, pose in UNBUILD]
CLIPS = {
 'idle': IDLE,
 'walk': WALK,
 # embestida: se echa atrás, sale disparado y frena
 'attack': [(0.0, P()), (0.1, P(chasis=[(X, -5)], loc=(0, 0.07, -0.08))), (0.22, P(**spin(180), chasis=[(X, 4)], loc=(0, 0, 0.18))), (0.4, P(**spin(300), loc=(0, 0, 0.04))), (0.55, P(**spin(360)))],
 'super': SUPER,
 'desmontaje': UNBUILD,
 # celebración: caballito (morro arriba) y vuelve a caer
 'cheer': [(0.0, P()), (0.18, P(**spin(120), chasis=[(X, -16)], loc=(0, 0.22, -0.1))), (0.4, P(**spin(240), chasis=[(X, -12)], loc=(0, 0.17, -0.08))), (0.56, P(**spin(300), chasis=[(X, 3)])), (0.7, P(**spin(360)))],
}
INTERP = {'walk': 'LINEAR', 'super': 'LINEAR', 'desmontaje': 'LINEAR'}
