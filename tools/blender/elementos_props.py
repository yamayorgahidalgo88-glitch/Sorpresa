# Piezas 3D de los minijuegos de «Los Elementales» (js/historia3d_elementales.js). Colores en los vértices; lo blanco se tiñe en el juego. Miran a -Y.
#   python3.11 elementos_props.py   → assets/models/hist_elementos.glb
import sys, os, math, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from casino_props import *
MA, MO, MC, NG = '#b8764a', '#7a4a30', '#e0a86a', '#23202e'
# ---- las tres bolas de la pelea (radio .4)
def bola_t():
    m = C('#9a6a40'); random.seed(4); ball(0, 0, 0, .33, m, (1, 1, .92), 3); [ball(.24 * co(a) * co(b), .24 * se(a) * co(b), .24 * se(b), random.uniform(.12, .17), C(random.choice(('#8a5c36', '#a8764a', '#7a4e2c'))), sub=2) for a, b in ((.3, .1), (1.6, -.4), (2.7, .3), (3.9, -.1), (5.1, .4), (4.5, -.8), (.9, -.9))]
    ball(0, 0, .24, .24, C('#5fae3a'), (1.15, 1.1, .5), 3); [ball(.17 * co(a), .17 * se(a), .27, .09, C('#7ccf4a'), (1, 1, .7), 2) for a in (.2, 1.5, 2.9, 4.4)]
def gota_f(r, a, m): torno([(0, -.9 * r), (.55 * r, -.72 * r), (.92 * r, -.3 * r), (.98 * r, .08 * r), (.72 * r, .55 * r), (.36 * r, 1.0 * r), (.12 * r, a * r), (0, (a + .12) * r)], m, 22)
def llama(): gota_f(.36, 1.6, C('#ff5a1a')); [cap((x, 0, z), (x * 1.5, 0, z + h_), .11, C('#ff7a1f'), .02) for x, z, h_ in ((-.24, .02, .42), (.25, .06, .36))]
def llama_i(): gota_f(.24, 1.5, C('#ffd84a'))
def remol():   # remolino: aros que se abren hacia arriba
    for i in range(6): toro((.05 * se(i * 1.4), .05 * co(i * 1.4), -.34 + i * .14), .10 + i * .062, .052, C(('#ffffff', '#cfe2ff')[i % 2]), n=28)
# ---- cabaña de Serafo (1,9 de ancho; puerta a -Y) y lo que queda de ella
def cabana():
    for i in range(6): [cyl((-.95, y, .12 + i * .2), (.95, y, .12 + i * .2), .11, C(('#c88a50', '#b87a42')[i % 2]), n=12) for y in (-.6, .6)]; [cyl((x, -.72, .12 + i * .2), (x, .72, .12 + i * .2), .11, C(('#b87a42', '#c88a50')[i % 2]), n=12) for x in (-.85, .85)]
    box(0, 0, .6, 1.6, 1.1, 1.2, C('#a86a38'), bev=0); box(0, -.70, .46, .46, .06, .9, C(MO), bev=.03); ball(.14, -.75, .46, .035, C(ORO), sub=2); box(.56, -.71, .74, .34, .06, .34, C('#fff4e2'), bev=.02); box(.56, -.745, .74, .24, .02, .24, C('#8ad4ff'), bev=0)
def tejado():
    for s in (-1, 1): [box(0, s * (.76 - i * .19), 1.26 + i * .165, 2.3, .27, .08, C(('#e2604a', '#d04e3c')[i % 2]), (s * 41, 0, 0), .02) for i in range(5)]
    box(0, 0, 2.06, 2.34, .14, .10, C('#a83a30'), bev=.03); mesh([(-.95, -.7, 1.2), (-.95, .7, 1.2), (-.95, 0, 1.95), (.95, -.7, 1.2), (.95, .7, 1.2), (.95, 0, 1.95)], [(0, 1, 2), (3, 5, 4)], C('#c88a50')); box(.6, .3, 1.95, .24, .24, .6, C('#a8a0b4'), bev=.03)
def ceniza():
    m = C('#2c2630'); random.seed(3); ball(0, 0, 0, .9, C('#4a4450'), (1.1, .8, .14), 3); [cap((x, y, .02), (x + random.uniform(-.1, .1), y, z), .09, m, .05) for x, y, z in ((-.85, -.6, .7), (.85, -.6, .42), (-.85, .6, .5), (.85, .6, .85), (0, .62, .3))]; [cyl((x, y, .12), (x + 1.0 * co(a), y + 1.0 * se(a), .16), .08, m, n=10) for x, y, a in ((-.6, -.2, .4), (-.3, .3, -.6))]
def mata(): random.seed(7); [ball(x, y, z, r, C(k), sub=3) for x, y, z, r, k in ((0, 0, .34, .40, '#3f9a48'), (-.38, .02, .24, .30, '#4fb455'), (.38, 0, .26, .32, '#4fb455'), (.14, -.12, .56, .26, '#62c862'), (-.18, -.10, .52, .24, '#58bd5a'))]; [ball(x, -.36, z, .05, C('#ff8ab0'), sub=2) for x, z in ((-.3, .3), (.1, .4), (.36, .28))]
# ---- por debajo de la tierra (se ve de frente, plano XZ)
def raiz(): ball(0, 0, 0, .2, C('#8a5a34'), sub=2)
def punta(): cap((0, 0, -.12), (0, 0, .22), .20, C('#a06c3e'), .07); dos(lambda s: (cap((s * .10, 0, 0), (s * .30, 0, .14), .05, C('#8a5a34'), .02), ball(s * .20, -.10, .26, .10, C('#6cc04a'), (1.3, .4, .7), 2))); dos(lambda s: (ball(s * .08, -.17, .06, .05, C('#ffffff'), sub=2), ball(s * .08, -.21, .06, .028, C('#e2202a'), sub=2)))
def roca():   # facetada y con grietas (si no, parece una nube)
    m = C('#6f6a80'); random.seed(11); ball(0, 0, 0, .5, m, (1.05, .5, .84), 1); [ball(x, -.10, z, r, C(k), (1.1, .6, .85), 1) for x, z, r, k in ((-.24, .12, .30, '#8d87a0'), (.26, -.10, .30, '#5d586c'), (.10, .22, .24, '#a7a1ba'))]; line([(-.05, -.32, .20), (.02, -.33, .02), (-.08, -.32, -.10), (.0, -.28, -.26)], .018, C('#3a3546')); line([(.02, -.33, .02), (.16, -.32, -.04)], .015, C('#3a3546'))
def topo():   # mira a +X
    m = C('#5a4a6a'); ball(0, 0, 0, .34, m, (1.35, .8, .95), 3); ball(.40, -.02, -.02, .19, C('#6e5c80'), (1.2, .9, .85), 3); ball(.62, -.03, -.01, .075, C('#ff8aa8'), sub=2); ball(.36, -.22, .10, .05, C('#ffffff'), sub=2); ball(.38, -.26, .10, .028, C(NG), sub=2); [cap((x, -.2, -.24), (x + .20, -.26, -.30), .07, C('#ffb0c0'), .03) for x in (.12, -.16)]; box(.62, -.06, -.12, .07, .03, .09, C('#ffffff'), bev=.01)
def gota(): torno([(0, -.24), (.14, -.20), (.21, -.08), (.20, .04), (.12, .18), (.04, .32), (0, .36)], C('#4ac0ff'), 22); ball(-.07, -.15, 0, .05, C('#e0f6ff'), (.7, .4, 1.2), 2)
def hierba(): box(0, 0, -.10, 1.02, .5, .34, C('#6cc04a'), bev=.05); [ball(-.42 + i * .21, -.10, -.27, .11, C('#5aae3c'), (1, .9, 1), 2) for i in range(5)]; [cap((-.4 + i * .16, -.1 + (i % 2) * .2, .05), (-.43 + i * .17, -.1 + (i % 2) * .2, .24), .03, C('#86d85a'), .008) for i in range(6)]
def hueso(): m = C('#f0e6d0'); cyl((-.22, 0, 0), (.22, 0, 0), .06, m, n=10); [ball(s * .25, 0, q * .06, .08, m, sub=2) for s in (-1, 1) for q in (-1, 1)]
def rama(): m = C('#8a5a34'); line([(-.34, 0, .06), (-.10, 0, .10), (.12, 0, .07), (.36, 0, .13)], .045, m); cap((-.02, 0, .09), (.12, 0, .30), .03, m, .015); cap((.16, 0, .08), (.30, 0, -.02), .025, m, .012); ball(.14, 0, .33, .07, C('#6cc04a'), (1, .4, 1.3), 2)
# ---- la hoguera y el hielo
def fogata():
    random.seed(2); [ball(.62 * co(i * .7), .62 * se(i * .7), .08, random.uniform(.13, .17), C(random.choice(('#8d88a0', '#a39db6', '#77718c'))), (1.1, 1, .85), 2) for i in range(9)]; cyl((0, 0, 0), (0, 0, .04), .5, C('#3a2c34'), n=26)
    for k in range(4): a = k * .785 + .3; cyl((-.42 * co(a), -.42 * se(a), .08 + .04 * k), (.42 * co(a), .42 * se(a), .12 + .04 * k), .085, C((MA, MO)[k % 2]), n=12); [cyl((s * .42 * co(a), s * .42 * se(a), .10 + .04 * k), (s * .435 * co(a), s * .435 * se(a), .10 + .04 * k), .07, C(MC), n=12) for s in (-1, 1)]
def hielo(): box(0, 0, .95, 1.5, 1.0, 1.9, C(W), (0, 0, 4), .16); box(-.62, -.1, .5, .5, .7, 1.0, C(W), (0, -8, 12), .12); box(.66, .05, .4, .5, .8, .8, C(W), (0, 9, -10), .12)
def charco(): ball(0, 0, 0, .8, C('#7ad4ff'), (1.3, .8, .03), 3); ball(.7, -.3, 0, .3, C('#7ad4ff'), (1, .8, .04), 2)
def manta(): box(0, 0, .04, 1.5, .8, .08, C(W), bev=.03); [box(-.55 + i * .37, 0, .085, .10, .8, .01, C('#fff4e2'), bev=0) for i in range(4)]
L = 'bola_t llama llama_i remol cabana tejado ceniza mata raiz punta roca topo gota hierba hueso rama fogata hielo charco manta'.split()
if __name__ == '__main__':
    nuevo(); [pieza(n, globals()[n]) for n in L]
    sale('hist_elementos'); print(os.path.getsize(A + 'models/hist_elementos.glb') // 1024, 'KB')
