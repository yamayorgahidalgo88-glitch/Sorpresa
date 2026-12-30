# Fondos de la historia «Juguetes rotos» (hasta que el usuario pase sus dibujos): la habitación de Leo de noche y de día, el hospital infantil y la caseta de tiro de la feria.
#   python3.11 juguetes_fondos.py cuarto|cuartod|hospital|hospitalv|caseta carpeta_salida [escala%] [muestras]
import bpy, sys, os, math, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import guardianes_fondos as g_
from guardianes_fondos import *
from circo_fondos import guirnalda, banderines, BOM, TELA, ventana
def cama_(x, y, c='#4a8ad8', col='#ff6a5a', g=0, s=1):   # cama de niño, cabecero al fondo
    m = M(c, .6, .02, .06); box(x, y + 2.5 * s, 1.5 * s, 3.2 * s, .3 * s, 3.0 * s, m, bev=.14); ball(x, y + 2.5 * s, 3.0 * s, .7 * s, m, (1.6, .2, .6), 3); box(x, y - 2.4 * s, .85 * s, 3.2 * s, .3 * s, 1.4 * s, m, bev=.12); [box(x + e * 1.5 * s, y, .7 * s, .2 * s, 4.8 * s, .5 * s, m, bev=.06) for e in (-1, 1)]
    box(x, y, 1.15 * s, 2.9 * s, 4.6 * s, .6 * s, TELA('#fff6ea'), bev=.16); box(x, y - .7 * s, 1.4 * s, 3.05 * s, 3.2 * s, .5 * s, TELA(col), bev=.18); box(x, y + .85 * s, 1.62 * s, 3.05 * s, .6 * s, .16 * s, TELA('#ffe9c8'), bev=.07); box(x, y + 1.7 * s, 1.65 * s, 1.9 * s, .9 * s, .4 * s, TELA('#dff0ff'), bev=.18)
def cuarto(dia=0):
    if dia: sala_('#9ac8f0', '#4a86d0', ('#d8a066', '#c88e54'), '#58b89a', '#e8f0fa', '#ffe8d0', .75)
    else: sala_('#5a70b8', '#34509a', ('#8a6a7a', '#7a5a6c'), '#3a7a86', '#3a4480', '#7a90e0', .34)
    ventana(-2.9, 11.8, 5.4, 2.6, 2.9, '#a8e0ff' if dia else '#2a3a8a', 1.6 if dia else .8); [cortina(-2.9 + s * 1.85, 11.45, .95, 7.2, '#ff8a7a', 4) for s in (-1, 1)]; w = MAD('#a8683a')
    if not dia: ball(-2.4, 11.72, 6.2, .42, LUZ('#fff4c0', 5), (1, .12, 1)); [ball(-3.6 + i * .5, 11.72, 5.6 + (i * 7 % 5) * .28, .05, LUZ('#ffffff', 8), (1, .2, 1), 1) for i in range(5)]
    cama_(-3.2, 7.6); box(3.4, 10.9, 1.7, 3.0, 1.5, 3.4, M('#f0b060', .7, .02, .06), bev=.1); box(3.4, 10.8, 3.5, 3.3, 1.8, .2, w, bev=.06); [(box(3.4, 10.1, .75 + i * 1.02, 2.6, .12, .84, M(k, .6, .03), bev=.05), ball(3.4, 9.98, .75 + i * 1.02, .11, OR())) for i, k in enumerate(('#ff9a6a', '#ffc85a', '#8ad0f0'))]
    cyl((4.3, 10.8, 3.6), (4.3, 10.8, 3.7), .3, OR()); cyl((4.3, 10.8, 3.7), (4.3, 10.8, 4.3), .06, OR()); cyl((4.3, 10.8, 4.2), (4.3, 10.8, 4.9), .52, M('#ffe8a0', .7, 1.2 if dia else 4), .3, 24); point(4.2, 9.8, 4.5, 60 if dia else 230, '#ffc878', .4)
    box(3.0, 11.68, 6.7, 2.3, .12, 1.8, OR(), bev=.05); box(3.0, 11.6, 6.7, 1.95, .08, 1.45, M('#7ac8f0', .8)); box(3.0, 11.55, 6.2, 1.95, .05, .46, M('#5ac06a', .8), bev=0); ball(3.5, 11.54, 7.05, .22, M('#ffe070', .6, .5), (1, .2, 1)); box(2.6, 11.52, 6.55, .55, .05, .45, M('#ff7a5a', .8), bev=0)
    box(4.2, 5.4, .75, 2.4, 1.6, 1.5, M('#7a5ae0', .6, .03), bev=.1); box(4.2, 5.4, 1.55, 2.5, 1.7, .26, M('#8f70f0', .6, .03), bev=.1); [box(4.2 + s * .8, 5.4, .8, .22, 1.72, 1.7, OR(), bev=.03) for s in (-1, 1)]
    for x, y, r, k in ((1.6, 9.0, .42, '#e2404a'), (4.6, 2.2, .5, '#4ab8f0')): ball(x, y, r, r, M(k, .5, .04)); toro((x, y, r), r, r * .16, M('#fff4e2', .6), (70, 20, 0))
    [box(-4.6 + i * .75, 2.0 + (i % 2) * .5, .32, .62, .62, .62, M(k, .6, .03), (0, 0, i * 23), .06) for i, k in enumerate(('#ffd23f', '#ff7a6a', '#7ad07a'))]; box(-4.25, 2.2, .94, .6, .6, .6, M('#5ab8f0', .6, .03), (0, 0, 12), .06)
    banderines((-5.6, 10.8, 8.9), (5.6, 10.8, 8.9), 13, .9); area((0, -9, 8), (0, 6, 2), 520 if dia else 170, '#ffe8d0' if dia else '#8a9aff', 5); [area((s * 4.5, -2, 8), (0, 6, 1), 300 if dia else 90, '#fff0d8' if dia else '#7a8aff', 3) for s in (-1, 1)]
def cuartod(): cuarto(1)
def hospital(vacio=0):
    if vacio: sala_('#8a9cb8', '#5a7a98', ('#a8b0c0', '#98a2b6'), '#6a8aa0', '#8a96ac', '#9ab0d8', .36)
    else: sala_('#c8ecf0', '#58b8b0', ('#f4f0ea', '#dfe8ec'), '#ffd07a', '#ffffff', '#fff4e4', .78)
    ventana(0, 11.8, 5.4, 2.8, 2.9, '#6a88b8' if vacio else '#a8e8ff', .5 if vacio else 1.6); [cortina(s * 1.95, 11.45, .9, 7.2, '#8aa0b8' if vacio else '#ffc85a', 4) for s in (-1, 1)]
    for i, (x, y, c, col) in enumerate(((-4.0, 9.0, '#f4f8ff', '#ff9ab8'), (4.0, 9.0, '#f4f8ff', '#8ad0f8'), (-4.6, 3.4, '#f4f8ff', '#b8e07a'), (4.6, 3.4, '#f4f8ff', '#ffd06a'))): cama_(x, y, c, '#c8d0dc' if vacio else col, 0, .86)
    [(box(s * 4.0, 11.7, 5.6, 1.9, .1, 1.3, M('#fff8e8', .8), bev=.04), [ball(s * 4.0 + (j - 1) * .5, 11.62, 5.6 + (j % 2) * .2, .24, M(k, .7, .05), (1, .15, 1)) for j, k in enumerate(('#ff7a8a', '#ffd23f', '#7ac8f0'))]) for s in (-1, 1)]; [(box(s * 4.0, 11.68, 7.5, .9, .1, .28, M('#ff5a6a', .5, .3), bev=.03), box(s * 4.0, 11.68, 7.5, .28, .1, .9, M('#ff5a6a', .5, .3), bev=.03)) for s in (-1, 1)]
    if not vacio:
        [(line([(x, y, 1.9), (x + .1, y, z)], .012, M('#ffffff', .6)), ball(x + .1, y, z + .42, .42, M(k, .35, .1), (1, 1, 1.18))) for x, y, z, k in ((-2.4, 10.6, 4.6, '#ff5a6a'), (-1.9, 10.9, 5.4, '#ffd23f'), (2.3, 10.6, 5.0, '#5ab8f0'), (5.2, 5.0, 4.6, '#ff8ad0'))]; banderines((-5.8, 10.6, 8.9), (5.8, 10.6, 8.9), 13, .9)
        [box(1.7 + i * .55, 1.9 + (i % 2) * .4, .26, .5, .5, .5, M(k, .6, .03), (0, 0, i * 27), .05) for i, k in enumerate(('#ff7a6a', '#7ad07a'))]
    area((0, -9, 8), (0, 6, 2), 190 if vacio else 540, '#a8c0f0' if vacio else '#fff0dc', 5); [area((s * 4.5, -2, 8), (0, 6, 1), 80 if vacio else 300, '#a8c0f0' if vacio else '#fff4e0', 3) for s in (-1, 1)]
def hospitalv(): hospital(1)
def caseta():   # caseta de tiro: mostrador abajo, estanterías de premios al fondo y toldo de rayas
    world([(.3, '#5a3a8a'), (.6, '#2f2468'), (1, '#161040')], '#8a7ae0', .5); fog('#4a3a90', 16, 60, .5); cam((0, -9.8, 3.6), (0, 5, 3.9), 27); random.seed(4); w, r, b = MAD('#a8582e'), M('#e2323e', .65, .04), M('#fff4e2', .65, .04)
    grid(-20, 20, -12, 30, 12, 12, lambda x, y: 0, M('#6a4a7a', .95, var=.16)); box(0, 8.4, 4, 12, .3, 9, M('#8a3a6a', .8, .04, .06), bev=0); [box(-5.6 + i * .8, 8.2, 4, .4, .06, 9, M('#a04a7a', .8, .04), bev=0) for i in range(15)]; [box(s * 5.6, 4.6, 4, .4, 8, 9, M('#c83a4a', .7, .03), bev=.05) for s in (-1, 1)]
    for z in (5.0, 6.7): box(0, 7.5, z, 10.6, 1.2, .16, w, bev=.04)
    ks = ('#ff7a8a', '#ffd23f', '#5ab8f0', '#7ad07a', '#c08af0', '#ff9a4a')
    for j, z in enumerate((5.1, 6.8)):
        for i in range(8):
            x, m = -4.4 + i * 1.26, M(ks[(i + j * 2) % 6], .8, .05, .08)
            if (i + j) % 3 == 0: box(x, 7.3, z + .42, .75, .75, .75, m, (0, 0, 8), .06); box(x, 7.3, z + .42, .16, .78, .78, OR(), (0, 0, 8), .02)
            elif (i + j) % 3 == 1: ball(x, 7.3, z + .42, .42, m); toro((x, 7.3, z + .42), .42, .07, b, (80, 0, 20))
            else: ball(x, 7.3, z + .34, .34, m, (1, .85, 1.05)); ball(x, 7.2, z + .86, .30, m); [ball(x + s * .22, 7.2, z + 1.1, .12, m) for s in (-1, 1)]; ball(x, 6.93, z + .80, .13, b, (1, .6, .8)); [ball(x + s * .11, 6.93, z + .94, .04, M('#1a1218', .4)) for s in (-1, 1)]
    for i in range(14): box(-5.85 + i * .9, 1.2, 8.0, .9, 3.6, .12, r if i % 2 else b, (24, 0, 0), .02); ball(-5.85 + i * .9, -.45, 7.2, .45, r if i % 2 else b, (1, .14, .8))
    [cyl((s * 5.7, -.3, 0), (s * 5.7, -.3, 7.6), .18, OR()) for s in (-1, 1)]; box(0, .3, .95, 11.6, 1.3, 1.9, M('#c83a4a', .65, .03), bev=.08); box(0, .2, 1.95, 12, 1.7, .22, w, bev=.07); [box(-5.0 + i * 1.43, -.4, .95, .7, .06, 1.5, b, bev=.03) for i in range(8)]
    guirnalda((-5.7, -.7, 7.3), (5.7, -.7, 7.3), 14, .5, r=.12); guirnalda((-5.4, 7.0, 8.2), (5.4, 7.0, 8.2), 12, .4); [point(x, 2.5, 6.6, 240, '#ffc878', .5) for x in (-3, 3)]; point(0, 4.5, 3.6, 160, '#ffd8a0', .6); area((0, -9, 7), (0, 5, 3), 330, '#ffd8c8', 5)
ESC = {k: globals()[k] for k in 'cuarto cuartod hospital hospitalv caseta'.split()}
if __name__ == '__main__':
    import nieves_fondos as nf
    nf.ESC.clear(); nf.ESC.update(ESC); exec(open(nf.__file__).read().split("if __name__ == '__main__':")[1].replace('\n    ', '\n').strip(), {**nf.__dict__, 'ESC': ESC})
