# Piezas 3D de los minijuegos nuevos de Profundidades (luz, vuelos), Nieves (hielo, cañones) y Último Minuto (voley, cables). Colores en los vértices; lo blanco se tiñe en el juego.
#   python3 trios_props.py   → assets/models/hist_trios.glb
import sys, os, math, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from casino_props import *
def losa_(c, c2, a=.93, z=.16): box(0, 0, -z / 2, a, a, z, C(c), bev=.06); box(0, 0, -.004, a - .16, a - .16, .02, C(c2), bev=.03)
# --- luz (Batisko)
def suelo_roca(): losa_('#5a4f86', '#6c60a0'); [box(x, y, .008, l, .02, .012, C('#4a4074'), (0, 0, g), 0) for x, y, l, g in ((-.2, .15, .3, 30), (.18, -.2, .24, -50))]
def espejo():   # lámina de cristal sobre un pie de latón; a 0° va de izquierda a derecha
    o = C(ORO); cyl((0, 0, 0), (0, 0, .07), .33, C('#8a5a2a'), .28, 24); cyl((0, 0, .06), (0, 0, .15), .09, o, .07, 16)
    box(0, 0, .42, .86, .09, .56, o, bev=.03); box(0, 0, .42, .76, .13, .46, C('#aef0ff', emi=1), bev=.02); [box(x, -.07, .44, .05, .012, .36, C('#ffffff', emi=1), (0, 24, 0), 0) for x in (-.18, -.06)]; [box(x, .07, .44, .05, .012, .36, C('#ffffff', emi=1), (0, 24, 0), 0) for x in (.12, .24)]
def linterna():   # apunta a la derecha (+x)
    o, d = C('#ffb52a'), C('#3a3f5a'); cyl((0, 0, 0), (0, 0, .12), .34, d, .28, 24); cyl((0, 0, .1), (0, 0, .3), .07, d); cyl((-.32, 0, .42), (.12, 0, .42), .15, o, .16, 24); cyl((.1, 0, .42), (.34, 0, .42), .17, d, .27, 24); cyl((.335, 0, .42), (.36, 0, .42), .23, C('#fff6c0', emi=1), n=24); [cyl((x, 0, .42), (x + .05, 0, .42), .165, d, n=24) for x in (-.24, -.12)]
def geoda():   # media piedra con cristales dentro (los cristales, aparte, para encenderlos)
    random.seed(4); rock(0, .02, .20, (.42, .42, .30), C('#7a7488'), 3, .22, 3); ball(0, -.05, .33, .30, C('#3a2a6a'), (1, 1, .55))
def geoda_c(): random.seed(7); [crystal(.17 * co(a) * r, -.04 + .17 * se(a) * r, .30, hh, .075, C(W), (-26 * se(a) * r, 26 * co(a) * r)) for a, r, hh in ((0, 0, .52), (.4, 1, .36), (1.6, 1, .38), (2.9, 1, .34), (4.0, 1, .36), (5.2, 1, .38))]
def penasco(): random.seed(8); rock(0, 0, .26, (.42, .40, .40), C('#8478b4'), 5, .30, 3); rock(.24, -.24, .1, .15, C('#9a8ecc'), 9, .3, 2)
# --- vuelos (Barny)
def nido(): m = C(W); cyl((0, 0, 0), (0, 0, .10), .40, m, .36, 28); toro((0, 0, .11), .33, .06, m); [crystal(.33 * co(a), .33 * se(a), .08, .26, .06, m, (-22 * se(a), 22 * co(a))) for a in [i * 1.0472 for i in range(6)]]
def estalagmita(): random.seed(2); m = C('#7a6cb0'); [cyl((x, y, 0), (x + .02, y, hh), r, m, .02, 7) for x, y, hh, r in ((0, .05, .75, .24), (-.22, -.12, .45, .16), (.22, -.10, .52, .17), (.06, -.28, .28, .12))]
def suelo_cueva(): losa_('#3a2f72', '#463a88')
# --- hielo (Glacius)
def suelo_hielo(): losa_('#8fd4f4', '#b6e8ff', .985); [box(x, y, .01, l, .018, .01, C('#e8faff', emi=1), (0, 0, 35), 0) for x, y, l in ((-.18, .2, .34), (-.10, .10, .18), (.22, -.2, .26))]
def bloque_nieve(): random.seed(5); rock(0, 0, .30, (.46, .44, .40), C('#e8f2ff'), 6, .16, 4, True); [crystal(x, y, .5, hh, .07, C('#8fe0ff'), (a, b)) for x, y, hh, a, b in ((.12, 0, .34, 0, 14), (-.1, .06, .26, 0, -16))]
def grieta(): box(0, 0, -.13, .985, .985, .04, C('#0e2a5a'), bev=0); [box(*p, C('#7cc4ea'), g, .02) for p, g in (((-.44, 0, -.06, .12, .98, .12), (0, 0, 4)), ((.44, 0, -.06, .12, .98, .12), (0, 0, -4)), ((0, .44, -.06, .98, .12, .12), (0, 0, 3)), ((0, -.44, -.06, .98, .12, .12), (0, 0, -3)))]; [box(x, y, -.05, .30, .10, .08, C('#a8e0fa'), (8, 0, g), .02) for x, y, g in ((-.3, .28, 45), (.3, -.28, 45), (.3, .3, -45))]
def iglu():
    m = C('#f2f8ff'); ball(0, .06, .02, .44, m, (1, .92, 1.05), 4); [toro((0, .06, z), r, .012, C('#b8d4f0'), s=(1, .92, 1)) for z, r in ((.14, .435), (.28, .36))]; cyl((0, -.18, .14), (0, -.50, .14), .21, m, .21, 24); cyl((0, -.495, .13), (0, -.51, .13), .155, C('#ffb84a', emi=1), n=24); cyl((.2, .1, .40), (.2, .1, .86), .02, C('#6a4326')); placa([(0, 0), (.30, -.08), (0, -.18)], .02, C('#e8404a'), (.2, .1, .84))
# --- cañones (Cryo)
def bala(): ball(0, 0, 0, .16, C('#7ff0ff', emi=1)); ball(0, .12, 0, .10, C('#d8fbff', emi=1), (1, 1.8, 1))
def bola_nieve(): random.seed(6); rock(0, 0, 0, .22, C('#ffffff', emi=1), 4, .12, 3, True)
def carambano(): crystal(0, 0, -.35, .8, .11, C('#9fe8ff', emi=1))
def corazon_h(): dos(lambda s: ball(s * .09, 0, .07, .12, C('#ff5a78', emi=1))); mesh([(-.195, 0, .02), (.195, 0, .02), (0, 0, -.24), (0, -.09, 0), (0, .09, 0)], [(0, 3, 2), (3, 1, 2), (1, 4, 2), (4, 0, 2), (0, 4, 1, 3)], C('#ff5a78', emi=1))
# --- voley (Ayew)
def balon():
    ball(0, 0, 0, .30, C('#fff4dc'), sub=4); q = lambda a, t, e: (.303 * co(t), .303 * se(t) * co(a) - .303 * e * se(a), .303 * se(t) * se(a) + .303 * e * co(a))
    for i, c in enumerate(('#ffc22a', '#2f7de0', '#ffc22a', '#2f7de0', '#ffc22a', '#2f7de0')): a = i * 1.0472; line([(.292 * se(t) * co(a) * 1.0, .292 * se(t) * se(a), .292 * co(t)) for t in [.35 + k * .245 for k in range(11)]], .036, C(c))
def red():   # 5 de ancho, de 0.9 a 1.9 de alto
    p, w = C('#2f5fd0'), C('#f4f6ff'); dos(lambda s: (cyl((s * 2.9, 0, 0), (s * 2.9, 0, 2.05), .09, p), cyl((s * 2.9, 0, 0), (s * 2.9, 0, .10), .28, C('#22346a')), ball(s * 2.9, 0, 2.08, .11, C(ORO)))); box(0, 0, 1.92, 5.7, .05, .12, w, bev=.01); box(0, 0, 1.02, 5.7, .04, .07, w, bev=.01); [box(-2.7 + i * .3, 0, 1.47, .022, .02, .9, w, bev=0) for i in range(19)]; [box(0, 0, 1.17 + i * .15, 5.7, .02, .022, w, bev=0) for i in range(5)]
def cancha():   # 5.4 × 12, línea a línea
    a, b, w = C('#f09a42'), C('#e88a34'), C('#fff6e6'); [box(-3.6 + i * .8, 0, -.05, .8, 16, .1, a if i % 2 else b, bev=0) for i in range(10)]; [box(s * 2.7, 0, .006, .09, 12, .012, w, bev=0) for s in (-1, 1)]; [box(0, y, .006, 5.4, .09, .012, w, bev=0) for y in (-6, -2, 0, 2, 6)]
# --- cables (Istian): a 0° sus salidas son N (arriba), y luego E, S, O
def placa_m(): losa_('#4a5470', '#5a6686', .95); [ball(x, y, .0, .035, C('#9aa6c0'), (1, 1, .5), 2) for x in (-.37, .37) for y in (-.37, .37)]
def _c(*d):
    m = C(W); [cyl((0, 0, .11), (dx * .475, dy * .475, .11), .085, m, n=18) for dx, dy in d]; ball(0, 0, .11, .115, m)
def cable_fin(): _c((0, 1)); cyl((0, 0, 0), (0, 0, .12), .24, C('#2c3450'), n=24)
def cable_recto(): _c((0, 1), (0, -1))
def cable_curva(): _c((0, 1), (1, 0))
def cable_te(): _c((0, 1), (1, 0), (0, -1))
def bombilla(): ball(0, 0, .36, .20, C(W), (1, 1, 1.1)); cyl((0, 0, .10), (0, 0, .22), .11, C('#c8ccd8'), .13, 18)
def pila(): cyl((0, 0, .05), (0, 0, .44), .24, C('#2ad07a'), n=28); cyl((0, 0, .36), (0, 0, .50), .245, C('#2c3450'), n=28); cyl((0, 0, .50), (0, 0, .58), .09, C('#ffd35a'), n=18); placa([(.03, .13), (-.10, -.02), (-.01, -.02), (-.04, -.13), (.10, .03), (.01, .03)], .03, C('#fff4b0', emi=1), (0, -.245, .20))
L = 'suelo_roca espejo linterna geoda geoda_c penasco nido estalagmita suelo_cueva suelo_hielo bloque_nieve grieta iglu bala bola_nieve carambano corazon_h balon red cancha placa_m cable_fin cable_recto cable_curva cable_te bombilla pila'.split()
if __name__ == '__main__':
    nuevo(); [pieza(n, globals()[n]) for n in L]; sale('hist_trios'); print(os.path.getsize(A + 'models/hist_trios.glb') // 1024, 'KB')
