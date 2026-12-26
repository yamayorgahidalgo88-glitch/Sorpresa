# Piezas 3D de los minijuegos de «El Gran Circo» (js/historia3d_circo.js). Colores en los vértices; lo blanco se tiñe en el juego.
#   python3.11 circo_props.py   → assets/models/hist_circo.glb
import sys, os, math, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from casino_props import *
ROJO, CREMA, ACERO, MADERA = '#e02a3a', '#fff0d0', '#c8d0de', '#9a5e34'
def estrella(r, g, m, x=0, y=0, z=0): placa([((r if i % 2 == 0 else r * .42) * se(i * .6283), (r if i % 2 == 0 else r * .42) * co(i * .6283)) for i in range(10)], g, m, bev=.01) if not (x or y or z) else mesh([(x, y - g, z)] + [(x + (r if i % 2 == 0 else r * .42) * se(i * .6283), y, z + (r if i % 2 == 0 else r * .42) * co(i * .6283)) for i in range(10)], [(0, i + 1, (i + 1) % 10 + 1) for i in range(10)], m)
def aro_c():   # aro con pie; se cruza a lo largo de X
    toro((0, 0, 0), .92, .085, C(ORO), (0, 90, 0), n=44); toro((0, 0, 0), .92, .092, C(ROJO), (0, 90, 0), n=44) if 0 else None
    for i in range(12): a = i * math.tau / 12; ball(0, .92 * co(a), .92 * se(a), .115, C(ROJO if i % 2 else CREMA), (1, 1, 1), 2)
def pie_aro(): cyl((0, 0, 0), (0, 0, 1), .06, C(ORO), n=14)   # se estira hasta el aro
def base_aro(): torno([(0, 0), (.42, 0), (.42, .06), (.30, .12), (.10, .16), (0, .16)], C(ROJO), 26); torno([(.40, .055), (.44, .03), (.40, .0)], C(ORO), 26)
def llama_c(): m = C(W); torno([(0, 0), (.10, .03), (.145, .12), (.12, .25), (.055, .38), (0, .52)], m, 14)
def hacha_c(): cyl((0, 0, -.42), (0, 0, .34), .038, C(MADERA), .045, 12); ball(0, 0, -.43, .055, C(ROJO), sub=2); [cyl((0, 0, z), (0, 0, z + .05), .052, C(ROJO), n=12) for z in (-.30, -.20)]; dos(lambda s: mesh([(s * .03, -.045, .10), (s * .03, -.045, .34), (s * .30, -.008, .44), (s * .36, -.004, .22), (s * .30, -.008, .0), (s * .03, .045, .10), (s * .03, .045, .34), (s * .30, .008, .44), (s * .36, .004, .22), (s * .30, .008, .0)], [(0, 1, 2, 3, 4), (9, 8, 7, 6, 5), (0, 5, 6, 1), (1, 6, 7, 2), (2, 7, 8, 3), (3, 8, 9, 4), (4, 9, 5, 0)], C(ACERO))); box(0, 0, .22, .12, .12, .30, C(ORO), bev=.03)
def cuch_c(): cyl((0, 0, -.42), (0, 0, -.10), .05, C('#7a2ad0'), .045, 12); ball(0, 0, -.44, .06, C(ORO), sub=2); box(0, 0, -.08, .26, .09, .06, C(ORO), bev=.02); mesh([(-.075, 0, -.05), (0, -.026, -.05), (.075, 0, -.05), (0, .026, -.05), (-.075, 0, .30), (0, -.026, .30), (.075, 0, .30), (0, .026, .30), (0, 0, .50)], [(0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7), (4, 5, 8), (5, 6, 8), (6, 7, 8), (7, 4, 8)], C('#dfe6f2'))
def mart_c(): cyl((0, 0, -.44), (0, 0, .20), .042, C('#ffc83a'), n=12); ball(0, 0, -.45, .06, C(ROJO), sub=2); cyl((-.21, 0, .26), (.21, 0, .26), .155, C(ROJO), n=22); [(cyl((s * .20, 0, .26), (s * .27, 0, .26), .175, C(ORO), n=22), cyl((s * .27, 0, .26), (s * .275, 0, .26), .10, C(ROJO), n=18)) for s in (-1, 1)]; cyl((-.05, 0, .26), (.05, 0, .26), .162, C('#2f8ae0'), n=22)
def bolo_c(): torno([(0, -.44), (.045, -.43), (.05, -.38), (.04, -.12), (.10, .05), (.15, .22), (.13, .36), (.06, .43), (0, .44)], C(CREMA), 22); torno([(.120, .10), (.158, .20), (.155, .27), (.120, .27)], C('#2f8ae0'), 22); torno([(.048, -.26), (.054, -.24), (.056, -.18), (.048, -.16)], C(ROJO), 18)
def bola_c(): ball(0, 0, 0, .24, C(ROJO), sub=3); toro((0, 0, 0), .225, .035, C(CREMA), n=32); toro((0, 0, 0), .225, .034, C('#2f8ae0'), (90, 0, 0), n=32)
def tarta_c(): torno([(0, -.10), (.22, -.10), (.27, .02), (0, .02)], C('#e8a850'), 24); [ball(.19 * co(a), .19 * se(a), .05, .075, C('#fff8f0'), sub=2) for a in [i * .7854 for i in range(8)]]; ball(0, 0, .06, .15, C('#fff8f0'), (1, 1, .7), 3); ball(0, 0, .19, .055, C(ROJO), sub=2)
def diana_c():   # diana de dardos: 10, 20, 30 y 50; mira a -Y
    cyl((0, .10, 0), (0, 0, 0), 1.18, C('#3a2030'), n=56); toro((0, 0, 0), 1.14, .055, C(ORO), (90, 0, 0), n=56); d = lambda r, k, y: cyl((0, 0, 0), (0, -y, 0), r, C(k), n=56)
    d(1.06, '#241a30', .012); d(.80, CREMA, .02); d(.54, '#2f8ae0', .028); d(.30, ROJO, .036); d(.12, '#ffd84a', .044)
    for r, y in ((1.06, .018), (.80, .026), (.54, .034), (.30, .042), (.12, .050)): toro((0, -y, 0), r, .010, C(ACERO), (90, 0, 0), n=56)
    [box(.93 * se(a), -.018, .93 * co(a), .035, .012, .20, C(CREMA), (0, math.degrees(a), 0), .004) for a in [i * math.tau / 20 for i in range(20)]]
def dardo_c():   # la punta mira a +Y (hacia la pared)
    cyl((0, .0, 0), (0, .22, 0), .010, C(ACERO), .002, 8); cyl((0, -.26, 0), (0, .02, 0), .034, C(ORO), .026, 12); cyl((0, -.50, 0), (0, -.26, 0), .013, C('#2a2434'), n=8); m = C(W); [mesh([(0, -.32, 0), (.13 * co(a), -.46, .13 * se(a)), (.13 * co(a), -.62, .13 * se(a)), (0, -.54, 0)], [(0, 1, 2, 3), (3, 2, 1, 0)], m) for a in [i * math.tau / 4 + .785 for i in range(4)]]
def rueda_c():   # rueda de madera; mira a -Y
    n = 12; R_ = 1.62
    for i in range(n):
        a0, a1 = i * math.tau / n, (i + 1) * math.tau / n; k = 5; P = [(0, 0)] + [(R_ * co(a0 + (a1 - a0) * j / k), R_ * se(a0 + (a1 - a0) * j / k)) for j in range(k + 1)]; m = len(P); mesh([(x, -.06, z) for x, z in P] + [(x, .06, z) for x, z in P], [tuple(range(m))] + [tuple(range(m, 2 * m))[::-1]] + [(i_, m + i_, m + (i_ + 1) % m, (i_ + 1) % m) for i_ in range(m)], C(ROJO if i % 2 else CREMA))
    toro((0, 0, 0), R_, .085, C(ORO), (90, 0, 0), n=64); [ball(R_ * co(a), -.07, R_ * se(a), .065, C('#fff6c0'), sub=2) for a in [i * math.tau / 24 for i in range(24)]]; toro((0, -.065, 0), 1.0, .012, C(ORO), (90, 0, 0), n=50)
def soporte(): m = C('#7a4326'); dos(lambda s: cyl((s * 1.3, .5, -1.95), (0, .18, .05), .10, m, .09, 12)); cyl((0, .30, 0), (0, .02, 0), .16, C(ORO), n=20); box(0, .5, -1.92, 3.2, .5, .14, m, bev=.04)
def globo_c(): m = C(W); torno([(0, -.26), (.05, -.23), (.16, -.08), (.21, .06), (.18, .20), (.09, .28), (0, .30)], m, 24); cyl((0, 0, -.31), (0, 0, -.25), .045, m, .01, 10)
def caja_c(): [box(0, 0, z, w, w, .5, C(k), bev=.05) for z, w, k in ((.25, 1.5, ROJO),)]; box(0, 0, .52, 1.62, 1.62, .10, C(ORO), bev=.04); [estrella(.17, .03, C(ORO), 0, -.765, .26)]
def tarima(): torno([(0, 0), (1.30, 0), (1.14, .50), (0, .50)], C(ROJO), 40); torno([(1.12, .48), (1.22, .50), (1.22, .60), (0, .60)], C(ORO), 40); torno([(1.29, .0), (1.34, .05), (1.27, .09)], C(ORO), 40); [estrella(.16, .03, C(CREMA), 1.22 * se(a), -1.22 * co(a), .25) for a in (-.5, 0, .5)]
def bote_c(): cyl((0, 0, 0), (0, 0, .42), .22, C('#5a6a8a'), n=28); [toro((0, 0, z), .222, .018, C(ACERO), n=28) for z in (.01, .42)]; cyl((0, 0, .40), (0, 0, .425), .20, C('#1a1216'), n=26); [ball(.16 * se(a), -.19 * co(a), .30 - d, .045, C('#1a1216'), (1, .4, 2.0), 2) for a, d in ((-.5, .02), (0, .10), (.6, .0))]
def pincel_c(): cyl((0, 0, .10), (0, 0, .95), .035, C('#ffc83a'), .05, 14); cyl((0, 0, -.04), (0, 0, .12), .065, C(ACERO), n=16); torno([(0, -.30), (.02, -.28), (.065, -.16), (.062, -.03), (0, -.03)], C('#1a1216'), 16)
L = 'aro_c pie_aro base_aro llama_c hacha_c cuch_c mart_c bolo_c bola_c tarta_c diana_c dardo_c rueda_c soporte globo_c caja_c tarima bote_c pincel_c'.split()
if __name__ == '__main__':
    nuevo(); [pieza(n, globals()[n]) for n in L]; sale('hist_circo'); print(os.path.getsize(A + 'models/hist_circo.glb') // 1024, 'KB')
