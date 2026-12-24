# Piezas 3D de los minijuegos de «Los Sin Descanso» (js/historia3d_descanso.js). Colores en los vértices; lo blanco se tiñe en el juego.
#   python3 descanso_props.py   → assets/models/hist_descanso.glb
import sys, os, math, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from casino_props import *
RUN = [[(0, -1), (0, 1), (.6, .5), (0, 0)], [(-.55, -1), (0, 1), (.55, -1)], [(-.5, 1), (.5, 0), (-.5, -1)], [(-.5, -1), (-.5, 1), (.5, -1), (.5, 1)], [(-.5, .4), (0, 1), (.5, .4), (0, 1), (0, -1)], [(-.55, 0), (0, 1), (.55, 0), (0, -1), (-.55, 0)]]
def arbusto():
    random.seed(4); L = ['#3f9a3a', '#55b544', '#48a83e']
    for i in range(13): a = i * 2.4; r = .62 * (i / 13) ** .5; ball(r * co(a) * 1.25, r * se(a) * .55, .26 + .20 * random.random() - .12 * r, random.uniform(.24, .34), C(L[i % 3]), (1.1, 1, .95), 3)
    for i in range(7): a = i * .9 + .2; ball(.72 * co(a), -.38 + .1 * se(a * 2), .20 + .30 * abs(se(a * 1.7)), .055, C('#ff6a8a' if i % 2 else '#ffffff'), sub=2)
def tronco_d(): m, k = C('#8a5a34'), C('#e8c088'); cyl((-1, 0, .27), (1, 0, .27), .27, m, .25, 18); [(cyl((s * 1.0, 0, .27), (s * 1.012, 0, .27), .22, k, n=18), cyl((s * 1.012, 0, .27), (s * 1.02, 0, .27), .12, C('#c8965a'), n=16)) for s in (-1, 1)]; cyl((.35, 0, .45), (.5, -.05, .78), .07, m, .05); [ball(x, -.10, .52, .10, C('#5cb544'), (1.4, 1, .5), 2) for x in (-.6, -.1)]
def roca_d(): rock(0, 0, .30, (.52, .42, .46), C('#9298ac'), 3.2, .30, 3); rock(.40, -.12, .14, .22, C('#a8aec0'), 5.1, .3, 2); ball(-.12, -.12, .70, .16, C('#6ab84a'), (1.5, 1, .4), 2)
def arbol_d():
    random.seed(2); m = C('#7a4a2c'); cyl((0, 0, 0), (.05, 0, 1.6), .17, m, .10, 12)
    for i in range(9): a = i * 2.4; r = .55 * (i / 9); ball(r * co(a), r * se(a), 2.35 - .7 * (i / 9), random.uniform(.44, .56), C(('#4fae42', '#66c04a', '#419a46')[i % 3]), sub=3)
def manzana(): torno([(0, .04), (.10, .0), (.20, .05), (.25, .18), (.22, .32), (.12, .37), (0, .32)], C('#f0342e'), 26); cyl((0, 0, .32), (.03, 0, .46), .018, C('#5a3420'), n=8); ball(.09, 0, .43, .07, C('#5cc83a'), (1.5, .4, .7), 2); ball(-.10, -.19, .25, .035, C('#ffb8a8'), sub=2)
def mata(): m = C('#6cbc3c'); [cyl((x, 0, 0), (x * 1.9, random.Random(i).uniform(-.05, .05), .20 + .1 * (i % 3)), .03, m, .004, 5) for i, x in enumerate((-.10, -.05, 0, .05, .10))]
def flor_d(): cyl((0, 0, 0), (0, 0, .22), .014, C('#4a9a45'), n=6); [ball(.07 * co(i * 1.257), -.01, .22 + .07 * se(i * 1.257), .048, C(W), sub=2) for i in range(5)]; ball(0, -.04, .22, .04, C('#ffd84a'), sub=2)
def losa(): m = C('#6a7094'); torno([(0, 0), (.86, 0), (.92, .05), (.92, .20), (.86, .26), (0, .26)], m, 8); torno([(.74, .255), (.80, .275), (.74, .28)], C('#8a92b8'), 8)
def _runa(i):   # trazos sueltos con las puntas redondas
    def f():
        m = C(W); P = [(a * .50, b * .50, .30) for a, b in RUN[i]]
        for a, b in {tuple(sorted(q)) for q in zip(P, P[1:])}: cap(a, b, .085, m)
    return f
def barca_d():   # mira a +Y (hacia la puerta)
    m, k, o = C('#4a2f5a'), C('#6a4680'), C(ORO); n = 14; sec = lambda y: .62 * max(.03, 1 - abs(y / 1.55) ** 2.6); V = []
    for j in range(n + 1):
        y = -1.55 + 3.1 * j / n; w = sec(y); z0 = .50 * abs(y / 1.55) ** 3
        V += [(w * co(R(a)), y, z0 + .10 + (.50 + .22 * abs(y / 1.55) ** 2) * (1 + se(R(a)))) for a in (180, 205, 235, 270, 305, 335, 360)]
    mesh(V, [(j * 7 + i, j * 7 + i + 1, j * 7 + i + 8, j * 7 + i + 7) for j in range(n) for i in range(6)] + [(j * 7 + i + 7, j * 7 + i + 8, j * 7 + i + 1, j * 7 + i) for j in range(n) for i in range(6)], m, True)
    [line([V[j * 7 + i] for j in range(n + 1)], .045, o) for i in (0, 6)]; [box(0, y, .42, 1.05, .22, .06, k, bev=.02) for y in (-.7, .1, .8)]; box(0, 0, .16, .8, 2.2, .05, k, bev=.02)
    cyl((0, 1.45, 1.0), (0, 1.45, 1.75), .035, o); torno([(0, 1.0), (.14, 1.0), (.17, 1.1), (.13, 1.28), (0, 1.36)], C('#8affe0', emi=1), 14)
def remo_d(): cyl((0, 0, 0), (0, 0, 1.55), .035, C('#8a5a3a')); box(0, 0, -.18, .20, .05, .46, C('#a8703e'), bev=.03)
def alma_d(): m = C(W); torno([(0, .60), (.14, .57), (.23, .45), (.25, .30), (.24, .08), (.20, .02), (.16, .08), (.12, .0), (.06, .06), (0, .05)], m, 26); dos(lambda s: ball(s * .09, -.215, .40, .042, C('#12304a'), (1, .5, 1.35), 2)); ball(0, -.235, .29, .03, C('#12304a'), (1.2, .5, 1), 2)
def calav_d(): m = C(W); ball(0, 0, .36, .25, m, (1, .92, .92), 3); box(0, -.06, .13, .26, .28, .14, m, bev=.04); dos(lambda s: ball(s * .10, -.205, .36, .072, C('#1a0a16'), (1, .5, 1.1), 2)); ball(0, -.235, .25, .03, C('#1a0a16'), (1, .5, 1.3), 2); [box(x, -.205, .10, .02, .02, .09, C('#1a0a16'), bev=0) for x in (-.06, 0, .06)]
def aro_d(): toro((0, 0, 0), .50, .055, C(W), n=44)
def corazon_d(): placa([(.30 * (16 * se(t) ** 3) / 16, .30 * (13 * co(t) - 5 * co(2 * t) - 2 * co(3 * t) - co(4 * t)) / 16) for t in [i * math.tau / 40 for i in range(40)][::-1]], .12, C('#ff4a72'), bev=.03)
L = 'arbusto tronco_d roca_d arbol_d manzana mata flor_d losa barca_d remo_d alma_d calav_d aro_d corazon_d'.split()
if __name__ == '__main__':
    nuevo(); [pieza(n, globals()[n]) for n in L]; [pieza(f'runa{i}', _runa(i)) for i in range(6)]; sale('hist_descanso'); print(os.path.getsize(A + 'models/hist_descanso.glb') // 1024, 'KB')
