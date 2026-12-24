# Piezas 3D de los minijuegos y proyectiles de «Soldados de las Nieves» (colores en los vértices).
#   python3 nieves_props.py   → assets/models/{hist_dianas,hist_copas,hist_trampas,nv_bola,nv_caramb,nv_kunai}.glb
import bpy, sys, os, math, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import historia_fondos as h, historia_props as hp, nieves_fondos as nf
from historia_fondos import M, box, cyl, ball, rock, crystal, line, mesh, R
from nieves_modelos import placa, toro, cap
from historia_props import pieza, nuevo, sale
h.point = lambda *a, **k: None; nf.point = h.point
C = lambda c: M(c, var=0)
sn, s2, ic, i2, w, w2, me = '#ffffff', '#dbe9ff', '#8fdcff', '#c8f2ff', '#a46c40', '#7a4c2c', '#7486a8'
# --- dianas
def muro(): [[box(-.76 + i * .76 + (j % 2) * .38 - .19, 0, .17 + j * .34, .72, .5, .32, C(s2 if (i + j) % 2 else sn), bev=.06) for i in range(3)] for j in range(2)]; [ball(-.75 + i * .5, 0, .70, .24, C(sn), (1.2, 1, .45), 2) for i in range(4)]
def monton(): ball(0, 0, .02, .95, C(sn), (1.15, .75, .80), 3); ball(-.6, -.12, 0, .5, C(s2), (1.1, .9, .85), 2); ball(.62, -.1, 0, .55, C(s2), (1.1, .9, .8), 2); ball(.2, -.45, 0, .3, C(sn), (1.2, 1, .7), 2)
def caja(): box(0, 0, .36, .95, .7, .72, C(w), bev=.03); [box(x, -.36, .36, .10, .05, .72, C(w2), bev=.01) for x in (-.4, .4)]; [box(0, -.36, z, .9, .05, .10, C(w2), bev=.01) for z in (.08, .64)]; ball(0, 0, .74, .55, C(sn), (1.0, .72, .25), 2)
SIL = [(math.cos(a) * r, .68 + math.sin(a) * r2) for a, r, r2 in [(i * .3142 - 1.5708, .44, .56) for i in range(20)]]
def silueta(col=w, dib=1):
    n = 'oro' if col != w else ''; placa([(math.cos(a) * .42, .60 + math.sin(a) * .48) for a in [i * .3142 for i in range(20)]], .07, C(col), bev=.012); placa([(math.cos(a) * .30, 1.22 + math.sin(a) * .29) for a in [i * .3142 for i in range(20)]], .07, C(col), (0, .004, 0), bev=.012)
    [placa([(s * .36, .82), (s * .66, .42), (s * .60, .34), (s * .34, .50)][::s], .06, C(col), bev=.01) for s in (1, -1)]; [box(s * .18, -.02, .08, .24, .12, .10, C('#ff9a2a'), bev=.03) for s in (-1, 1)]; [box(s * .13, .06, .2, .07, .06, .5, C(w2), bev=.01) for s in (-1, 1)]
    [ball(s * .11, -.045, 1.29, .045, C('#1a1420'), (1, .5, 1.2), 2) for s in (-1, 1)]; mesh([(-.08, -.04, 1.20), (.08, -.04, 1.20), (0, -.15, 1.13), (0, -.04, 1.09)], [(0, 2, 1), (0, 3, 2), (1, 2, 3)], C('#ff9a2a')); [box(s * .12, -.045, 1.385, .13, .03, .03, C('#1a1420'), (0, s * -20, 0), .005) for s in (-1, 1)]
    if dib: [cyl((0, -.035 - k * .010, .62), (0, -.045 - k * .010, .62), r, C(c), n=26) for k, (r, c) in enumerate(((.33, '#e02a3a'), (.24, '#ffffff'), (.155, '#e02a3a'), (.07, '#ffffff')))]
def dorada(): silueta('#ffcb3a')
def bebe():   # cría: a esta NO hay que darle
    placa([(math.cos(a) * .34, .42 + math.sin(a) * .36) for a in [i * .3142 for i in range(20)]], .07, C('#93a0c0'), bev=.012); placa([(math.cos(a) * .30, .92 + math.sin(a) * .28) for a in [i * .3142 for i in range(20)]], .07, C('#93a0c0'), (0, .004, 0), bev=.012); placa([(math.cos(a) * .22, .40 + math.sin(a) * .26) for a in [i * .3142 for i in range(20)]], .02, C('#ffffff'), (0, -.045, 0), bev=0)
    [ball(s * .11, -.05, .97, .10, C('#ffffff'), (1, .4, 1.2), 2) for s in (-1, 1)]; [ball(s * .10, -.09, .96, .05, C('#1a1420'), (1, .4, 1.2), 2) for s in (-1, 1)]; mesh([(-.07, -.05, .86), (.07, -.05, .86), (0, -.15, .81), (0, -.05, .77)], [(0, 2, 1), (0, 3, 2), (1, 2, 3)], C('#ff9a2a')); [placa([(0, 0), (s * .20, .12), (s * .20, -.12)][::s], .05, C('#ff5a7a'), (0, -.02, 1.22), bev=.01) for s in (1, -1)]; ball(0, -.03, 1.22, .06, C('#ff8aa0'), sub=2); [box(s * .14, -.02, .06, .18, .10, .08, C('#ff9a2a'), bev=.02) for s in (-1, 1)]
def bola(): rock(0, 0, 0, .5, C(sn), 4, .12, 3); [ball(math.cos(a) * .42, math.sin(a) * .42, z, .10, C(s2), sub=1) for a, z in ((0, .1), (2, -.2), (4, .2))]
# --- copas (la rama mide 1 de largo, en y; el juego la alarga)
def rama(): m = C('#8a5c3a'); V, F, n = [], [], 9; [V.append((math.cos(6.2832 * i / n) * .42, j / 6 - .5, math.sin(6.2832 * i / n) * .26 - .24)) for j in range(7) for i in range(n)]; [F.append((j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i)) for j in range(6) for i in range(n)]; mesh(V, F + [tuple(range(n))[::-1], tuple(range(6 * n, 7 * n))], m)
def tapa(): cyl((0, -.03, -.24), (0, .03, -.24), .40, C('#d8a870'), n=9, smooth=False); cyl((0, -.045, -.24), (0, -.03, -.24), .24, C('#a87848'), n=9, smooth=False)
def capa(): box(0, 0, -.02, .74, 1, .10, C(sn), bev=.04)
def hojas(): random.seed(2); [rock(random.uniform(-.5, .5), random.uniform(-.4, .4), random.uniform(-.25, .25), random.uniform(.34, .5), C(c), i * 3.1, .3, 2) for i, c in enumerate(('#5cb84a', '#4aa84e', '#74c858', '#3f9a48', '#66c050'))]
def hojasN(): random.seed(2); [rock(random.uniform(-.5, .5), random.uniform(-.4, .4), random.uniform(-.25, .25), random.uniform(.34, .5), C(c), i * 3.1, .3, 2) for i, c in enumerate(('#e8f2ff', '#5a9a92', '#ffffff', '#d4e6ff', '#f4f9ff'))]
def tronco(): cyl((0, 0, -8), (0, 0, 9), .55, C('#7a5036'), .42, 11, False); [cyl((0, 0, z), (math.cos(a) * 1.3, math.sin(a) * 1.3, z + .7), .16, C('#7a5036'), .06, 7, False) for z, a in ((1, .5), (3, 2.6), (5, 4.4), (-1.5, 3.6))]
def pinoN():
    cyl((0, 0, -8), (0, 0, 2), .32, C('#6a4a3a'), .25, 9, False)
    for i in range(5): z = -2 + i * 1.5; r = 1.9 - i * .32; cyl((0, 0, z), (0, 0, z + 2.3), r, C('#3f8078'), .02, 10, False); cyl((0, 0, z + .75), (0, 0, z + 2.36), r * .72, C(sn), .02, 10, False)
def nunchaku():
    m, d = C('#b83a30'), C('#ffcf4a')
    for s in (-1, 1): cyl((s * .16, 0, 0), (s * .62, 0, .0), .085, m, .10, 10); toro((s * .24, 0, 0), .085, .022, d, (0, 90, 0), n=14, k=6); toro((s * .54, 0, 0), .095, .022, d, (0, 90, 0), n=14, k=6)
    [toro((x, 0, 0), .035, .014, C('#c8d2e4'), (90 * (i % 2), 0, 0), n=10, k=5) for i, x in enumerate((-.12, -.06, 0, .06, .12))]
def kunaiP(): placa([(0, 0), (.13, .16), (0, .62), (-.13, .16)], .06, C('#dfe8f6'), rot=(90, 0, 0), bev=.012); cyl((0, .30, 0), (0, 0, 0), .05, C('#2a2430'), n=9); toro((0, .40, 0), .09, .028, C('#dfe8f6'), n=14, k=6)
def carambP(): cyl((0, .55, 0), (0, -.15, 0), .05, C(i2), .09, 8, False); mesh([(0, -.62, 0)] + [(math.cos(k * 1.047) * .15, -.12, math.sin(k * 1.047) * .15) for k in range(6)] + [(0, .06, 0)], [(0, 1 + (k + 1) % 6, 1 + k) for k in range(6)] + [(7, 1 + k, 1 + (k + 1) % 6) for k in range(6)], C(ic)); [mesh([(0, .55, 0), (math.cos(a) * .16, .62, math.sin(a) * .16), (math.cos(a) * .16, .42, math.sin(a) * .16), (0, .34, 0)], [(0, 1, 2, 3), (3, 2, 1, 0)], C(sn)) for a in (.5, 2.6, 4.7)]
# --- trampas (casilla de 1×1)
def losa(): box(0, 0, -.25, .97, .97, .5, C(sn), bev=.05)
def pinchos(): [crystal(-.3 + .3 * i, -.3 + .3 * j, 0, .62 + .1 * ((i + j) % 2), .10, C(ic if (i + j) % 2 else i2)) for i in range(3) for j in range(3)]
def base(): box(0, 0, .0, .86, .86, .05, C('#5a78b0'), bev=.02); [cyl((-.3 + .3 * i, -.3 + .3 * j, .02), (-.3 + .3 * i, -.3 + .3 * j, .035), .095, C('#22386a'), n=12) for i in range(3) for j in range(3)]
def fragil(): box(0, 0, -.10, .94, .94, .2, C('#7cc8f4'), bev=.04); [line([(x0, y0, .012), (x1, y1, .012), (x2, y2, .012)], .012, C(sn)) for x0, y0, x1, y1, x2, y2 in ((-.4, .1, -.1, 0, .1, .38), (-.1, 0, .05, -.4, .05, -.42), (-.1, 0, .25, -.12, .42, -.3), (.25, -.12, .4, .15, .42, .2))]
def cepo():
    g, d = C('#a8b6cc'), C('#5a6888'); cyl((0, 0, .02), (0, 0, .07), .17, C('#d84a3a'), n=18)
    for s in (-1, 1): line([(math.cos(a) * .38, s * (.05 + math.sin(a) * .34), .06 + math.sin(a) * .16) for a in [i * .3142 for i in range(11)]], .035, d); [cyl((math.cos(a) * .38, s * (.05 + math.sin(a) * .34), .07 + math.sin(a) * .16), (math.cos(a) * .30, s * (.05 + math.sin(a) * .22), .24 + math.sin(a) * .18), .05, g, .004, 6, False) for a in [.35 + i * .49 for i in range(6)]]
    [ball(s * .40, 0, .06, .07, d, sub=2) for s in (-1, 1)]; ball(.3, -.36, 0, .16, C(sn), (1.3, 1, .5), 2); ball(-.32, .34, 0, .18, C(sn), (1.3, 1, .5), 2)
def hacha(): cyl((0, 0, 0), (0, 0, -3.1), .045, C(w2), n=8); placa([(-.75, -3.0), (-.62, -3.45), (-.3, -3.72), (0, -3.8), (.3, -3.72), (.62, -3.45), (.75, -3.0), (.25, -3.12), (0, -2.95), (-.25, -3.12)], .13, C(ic), bev=.03); placa([(-.5, -3.2), (-.3, -3.5), (0, -3.6), (.3, -3.5), (.5, -3.2), (.2, -3.24), (0, -3.12), (-.2, -3.24)], .16, C(i2), bev=.02); toro((0, 0, -3.0), .09, .04, C('#ffcf4a'), n=14, k=6)
def portico(): [cyl((s * 3.0, 0, -.1), (s * 2.9, 0, 4.0), .15, C(w), .12, 9) for s in (-1, 1)]; cyl((-3.1, 0, 3.9), (3.1, 0, 3.9), .12, C(w), n=9); [cyl((s * 3.0, .0, 2.9), (s * 2.2, 0, 3.85), .07, C(w2), n=7) for s in (-1, 1)]; [ball(s * 2.95, 0, 4.05, .22, C(sn), (1.2, 1, .6), 2) for s in (-1, 1)]
def bloque(): box(0, 0, .42, .92, .92, .84, C(ic), bev=.10); box(0, 0, .85, .80, .80, .08, C(sn), bev=.04)
def bandera(): cyl((0, 0, 0), (0, 0, 1.7), .045, C(w2), n=9); placa([(0, 1.12), (.85, 1.40), (0, 1.68)], .06, C('#e8443a'), bev=0); ball(0, 0, 1.72, .07, C('#ffcf4a'), sub=2); ball(0, 0, 0, .28, C(sn), (1, 1, .5), 2)
def bolon(): rock(0, 0, 0, .55, C(sn), 4, .10, 3); [ball(.50 * math.cos(a) * math.cos(b), .50 * math.sin(a) * math.cos(b), .50 * math.sin(b), .13, C(c), sub=1) for a, b, c in ((0, .3, s2), (1.5, -.4, s2), (3, .6, '#a87848'), (4.4, 0, s2), (5.2, 1, s2), (2.2, -1, '#a87848'))]
def pared(): random.seed(8); rock(0, 0, .3, (.9, .75, 1.3), C('#7f98c8'), 5, .35, 2); ball(0, -.05, 1.25, .72, C(sn), (1.05, .9, .45), 2); rock(.7, .3, 0, .6, C('#94acd8'), 9, .35, 2)
def arbol(): nf.pino(0, 0, 0, 3.4)
def fuerte(): nf.line = lambda *a, **k: None; b = nf.box; nf.box = lambda *a, **k: b(*a[:7], a[7] if len(a) > 7 else (0, 0, 0), 0); nf.fuerte(0, 0, 0, 1); nf.box = b   # sin remates finos: pesa mucho menos
if __name__ == '__main__':
    for n, L in (('hist_dianas', (muro, monton, caja, silueta, dorada, bebe, bola)), ('hist_copas', (rama, tapa, capa, hojas, hojasN, tronco, pinoN, nunchaku)), ('hist_trampas', (losa, pinchos, base, fragil, cepo, hacha, portico, bloque, bandera, bolon, pared, arbol, fuerte)), ('nv_bola', (bola,)), ('nv_caramb', (carambP,)), ('nv_kunai', (kunaiP,))):
        if len(sys.argv) > 1 and n not in sys.argv[1:]: continue
        nuevo(); [pieza(f.__name__, f) for f in L]; sale(n); f = hp.A + 'models/' + n + '.glb'; print(n, os.path.getsize(f) // 1024, 'KB', {o.name: len(o.data.polygons) for o in bpy.data.objects if o.type == 'MESH'})
