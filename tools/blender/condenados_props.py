# Piezas 3D de los minijuegos de «Los Condenados» (js/historia3d_condenados.js). Colores en los vértices; lo blanco se tiñe en el juego.
#   python3.11 condenados_props.py   → assets/models/hist_condena.glb
import sys, os, math, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from casino_props import *
HU = '#f4ead0'
# ---- coronas (centro en el suelo, 1 de ancho): las de todos los reyes que han pasado
def _corona(picos, alto, banda, gema, forro=None, bola=True):
    def f():
        o = C(ORO); os_ = C('#d89a1e'); torno([(.43, 0), (.50, .02), (.50, .20), (.46, .22), (.40, .20), (.40, .02)], o, 40); toro((0, 0, .03), .49, .035, os_, n=40); toro((0, 0, .20), .49, .03, os_, n=40)
        if forro: ball(0, 0, .16, .40, C(forro), (1, 1, .85 if alto > .3 else .55), 3)
        for i in range(picos):
            a = i * math.tau / picos + math.pi / 2 * 3; x, y = co(a), se(a); w = math.pi / picos * .92; P = [(.46 * co(a - w), .46 * se(a - w), .19), (.46 * co(a + w), .46 * se(a + w), .19), (.52 * x, .52 * y, .19 + alto)]; Q = [(p[0] * .86, p[1] * .86, p[2]) for p in P]
            mesh(P + Q, [(0, 1, 2), (5, 4, 3), (0, 2, 5, 3), (1, 0, 3, 4), (2, 1, 4, 5)], o)
            if bola: ball(.52 * x, .52 * y, .21 + alto, .062, C(gema), sub=2)
            ball(.50 * co(a), .50 * se(a), .115, .06, C(gema if i % 2 == 0 else banda), (1, 1, 1), 2)
    return f
def carne(): m = C('#c8482e'); ball(.08, 0, .30, .27, m, (1.15, .85, .95), 3); ball(.10, -.17, .32, .13, C('#e87a52'), (1.1, .5, 1), 2); cyl((-.14, 0, .22), (-.42, 0, .08), .055, C(HU), n=12); [ball(-.45 + dx, 0, .05 + dz, .075, C(HU), sub=2) for dx, dz in ((0, .05), (-.02, -.05))]
def hueso_k(): m = C(HU); cyl((-.26, 0, .22), (.26, 0, .22), .075, m, n=14); [ball(s * .32, 0, .22 + t * .085, .115, m, sub=3) for s in (-1, 1) for t in (-1, 1)]
def pez_k():
    m = C('#4aa8e8'); ball(.05, 0, .24, .24, m, (1.35, .55, .85), 3); ball(.05, 0, .19, .20, C('#c8ecff'), (1.3, .55, .7), 3); mesh([(-.22, 0, .24), (-.50, 0, .46), (-.42, 0, .24), (-.50, 0, .02), (-.22, .05, .24), (-.50, .05, .46), (-.42, .05, .24), (-.50, .05, .02)], [(0, 1, 2, 3), (7, 6, 5, 4), (0, 4, 5, 1), (1, 5, 6, 2), (2, 6, 7, 3), (3, 7, 4, 0)], C('#2f7ac8')); ball(.24, -.115, .29, .045, C(NE), sub=2); ball(.25, -.15, .31, .015, C(W), sub=1); mesh([(-.05, 0, .42), (.18, 0, .42), (.0, 0, .58), (-.05, .04, .42), (.18, .04, .42), (.0, .04, .58)], [(0, 1, 2), (5, 4, 3), (0, 3, 4, 1), (1, 4, 5, 2), (2, 5, 3, 0)], C('#2f7ac8'))
def cuenco(): torno([(0, .04), (.34, .04), (.48, .30), (.54, .30), (.42, 0), (0, 0)], C('#c8343c'), 34); toro((0, 0, .30), .51, .045, C(ORO), n=36); torno([(0, .15), (.40, .16)], C('#5a1a20'), 30)
# ---- la salida a escondidas, vista desde arriba
def roca_k(): random.seed(3); rock(0, 0, .30, (.50, .48, .52), C('#6a4a86'), 7.2, .28, 3); rock(.28, -.22, .16, .24, C('#7d5a9a'), 2.1, .3, 2); rock(-.30, .10, .14, .22, C('#5a3e76'), 9.4, .3, 2)
def pico_k(): stal(0, 0, 0, 1.25, .34, C('#7a5698'), True); stal(.26, -.1, 0, .7, .2, C('#6a4a86'), True); stal(-.24, .08, 0, .55, .18, C('#8a66a8'), True)
def suelo_k():
    random.seed(8)
    for i in range(-4, 5):
        for j in range(-6, 7): box(i * .9 + (j % 2) * .45 - .2, j * .9, -.06, .86, .86, .12, C(('#46305e', '#4e3668', '#402a58')[(i * 3 + j * 5) % 3]), (0, 0, random.uniform(-1.5, 1.5)), .05)
def portal_k():   # arco por donde se sale al mundo de los vivos (mira a la cámara)
    p = C('#8a76ae'); [box(s * .72, 0, .55, .34, .40, 1.1, p, bev=.05) for s in (-1, 1)]; [box(.72 * co(R(a)), 0, 1.1 + .72 * se(R(a)), .36, .40, .30, p if i % 2 else C('#a08cc4'), (0, 90 - a, 0), .05) for i, a in enumerate(range(0, 181, 30))]; ball(0, -.18, 1.95, .2, C(HU), (1, .85, .95), 3); dos(lambda s: ball(s * .075, -.33, 1.95, .055, C(NE), (1, .6, 1.1), 2))
def luz_k(): box(0, 0, .55, 1.12, .04, 1.1, C(W), bev=0); cyl((0, -.02, 1.1), (0, .02, 1.1), .56, C(W), n=34)
def antorcha_k(): cyl((0, 0, 0), (0, 0, .75), .06, C('#5a3a2a'), .05, 10); torno([(0, .70), (.11, .72), (.14, .86), (0, .86)], C('#3a3444'), 14); torno([(0, .84), (.10, .92), (.08, 1.05), (0, 1.26)], C('#ff9a2a'), 12); torno([(0, .88), (.055, .95), (0, 1.12)], C('#fff0a0'), 10)
def barril_k(): m = C('#8a5636'); torno([(0, 0), (.26, 0), (.33, .28), (.33, .42), (.26, .70), (0, .70)], m, 22); [toro((0, 0, z), r, .025, C('#4a4458'), n=26) for z, r in ((.12, .30), (.58, .30))]; torno([(0, .705), (.22, .705)], C('#a8704a'), 20)
# ---- la correa y el paseo
def collar_k(): toro((0, 0, 0), .5, .09, C('#c8343c'), n=34); [ball(.5 * co(a), .5 * se(a), 0, .08, C(ORO), sub=2) for a in [i * .785 for i in range(8)]]
def poste_k(): cyl((0, 0, 0), (0, 0, 1.0), .09, C('#4a3a6a'), .07, 12); ball(0, 0, 1.12, .2, C(HU), (1, .9, .95), 3); dos(lambda s: ball(s * .075, -.15, 1.13, .055, C(NE), (1, .6, 1.1), 2)); ball(0, -.19, 1.05, .022, C(NE), sub=1)
L = 'carne hueso_k pez_k cuenco roca_k pico_k suelo_k portal_k luz_k antorcha_k barril_k collar_k poste_k'.split()
if __name__ == '__main__':
    nuevo(); [pieza(n, globals()[n]) for n in L]
    for n, a in dict(corona0=(5, .30, '#e0283a', '#e0283a', '#a8203a'), corona1=(8, .16, '#3a8af0', '#ffffff'), corona2=(4, .40, '#3ac86a', '#3ac86a', '#5a2a9a'), corona3=(6, .24, '#b05af0', '#7af0ff')).items(): pieza(n, _corona(*a))
    sale('hist_condena'); print(os.path.getsize(A + 'models/hist_condena.glb') // 1024, 'KB')
