# Fondo de la historia «Circuito Prime»: la recta de meta al atardecer (hasta que el usuario pase su dibujo).
#   python3.11 circuito_fondos.py circuito carpeta_salida [escala%] [muestras]
import bpy, sys, os, math, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import guardianes_fondos as g_
from guardianes_fondos import *
from circo_fondos import guirnalda, banderines, BOM, TELA
def circuito():
    world([(.34, '#ffd8a0'), (.52, '#ff9a7a'), (.74, '#8a62c8'), (1, '#3a3a98')], '#ffc8b8', .62); fog('#ffb890', 18, 80, .6); sun((54, 14, 34), 2.6, '#ffd0a0', 3); cam((0, -9.8, 2.8), (0, 5, 4.1), 26); random.seed(5)
    grid(-40, 40, -12, 70, 20, 20, lambda x, y: -.03, M('#6ab84a', .95, var=.16)); mesh([(-4.2, -12, 0), (4.2, -12, 0), (4.2, 60, 0), (-4.2, 60, 0)], [(0, 1, 2, 3)], M('#5a5478', .9, var=.1, bump=.05))
    [box(s * 4.35, -11 + i * 1.2, .03, .55, 1.18, .10, M('#e23a48' if i % 2 else '#fff4e2', .7, var=.05), bev=.02) for s in (-1, 1) for i in range(56)]
    [box(-3.85 + i * .55, 6.6 + j * .55, .012, .55, .55, .01, M('#fffaf0' if (i + j) % 2 else '#2a2440', .8, var=.03), bev=0) for i in range(15) for j in range(3)]; [box(s * 1.5, 1.2 - k * 3.6, .012, 1.5, .12, .01, M('#fffaf0', .8), bev=0) for s in (-1, 1) for k in range(3)]
    me = M('#8a92c0', .4, metal=.5)   # arco de meta
    for s in (-1, 1): [cyl((s * 4.9 + a, 7.4 + b, 0), (s * 4.9 + a, 7.4 + b, 7.4), .09, me) for a in (-.3, .3) for b in (-.3, .3)]; [line([(s * 4.9 - .3, 7.1, .4 + i * 1.2), (s * 4.9 + .3, 7.1, 1.6 + i * 1.2)], .05, me) for i in range(5)]; ball(s * 4.9, 7.4, 7.75, .42, OR())
    box(0, 7.4, 6.4, 9.6, .5, 1.7, M('#e2323e', .5, .06), bev=.1); [box(-4.5 + i * .5, 7.1, z, .5, .06, .25, M('#fffaf0' if (i + j) % 2 else '#2a2440', .7, var=0), bev=0) for i in range(19) for j, z in enumerate((5.75, 7.05))]; text('PRIME', 0, 7.05, 6.08, .98, BOM('#ffe89a', 2.0), ext=.05)
    [(box(-1.2 + i * .6, 7.0, 4.95, .5, .3, .5, M('#2a2440', .5), bev=.06), ball(-1.2 + i * .6, 6.86, 4.95, .17, BOM('#5aff7a', 5))) for i in range(5)]
    for s in (-1, 1):   # gradas con gente
        for i in range(6): box(s * (7.2 + i * 1.0), 15, .5 + i * .75, 1.0, 22, 1.0 + i * 1.5, M('#7a68b8' if i % 2 else '#6a5aa8', .85), bev=.03)
        for i in range(6):
            for j in range(26):
                if random.random() < .82: x, y, z = s * (7.1 + i * 1.0), 4.6 + j * .82 + U_(-.1, .1), 1.05 + i * 1.5; k = random.choice(('#ff5a5a', '#4ab8ff', '#ffd23f', '#7ae06a', '#ff8ad0', '#fff4e2')); ball(x, y, z + .25, .26, M(k, .8), (1, 1, 1.15), 2); ball(x, y, z + .66, .19, M(random.choice(('#ffd8b0', '#e8b088', '#a8704a')), .8), sub=2)
        [cyl((s * 12.6, 5 + i * 5, 0), (s * 12.6, 5 + i * 5, 11), .12, me) for i in range(5)]; box(s * 9.8, 15, 11.0, 7.6, 22.5, .22, M('#e2323e', .6), (0, s * 7, 0), .06); [box(s * 5.6, -8 + i * 2.5, .45, .12, 2.4, .9, M('#fffaf0' if i % 2 else '#3a8ae0', .6), bev=.03) for i in range(14)]
        [toro((s * 4.95, 2.6 + a, .17 + i * .30), .30, .16, M(('#2a2636', '#fff4e2', '#2a2636')[i], .8)) for i in range(3) for a in (0, .95)]; cyl((s * 5.3, 4.6, 0), (s * 5.3, 4.6, 7.6), .07, OR()); mesh([(0, 0, 0), (s * -1.7, 0, -.35), (0, 0, -1.2)], [(0, 1, 2)], TELA('#ffc83a', .1), loc=(s * 5.3, 4.6, 7.5))
        guirnalda((s * 5.3, 4.6, 6.6), (s * 4.9, 7.4, 7.4), 6, .3)
    [tree(x, y, 0, U_(6, 9), MAD('#8a5a38'), M(random.choice(('#4a9a52', '#5cac4a')), .9, var=.2)) for x, y in ((-6, 46), (-2.5, 50), (2, 48), (6, 45), (-10, 50), (10, 50))]; [box(U_(-26, 26), 76, U_(3, 7), U_(3, 5), 3, U_(7, 16), M('#a87ab8', 1, .06), bev=.05) for _ in range(16)]
    ball(-4.5, 95, 19, 5, M('#fff0b0', 1, 2.2, 0, fog=0), sub=4); [cloud(x, y, z, s, M('#ffd0c8', 1, .35, 0, fog=0)) for x, y, z, s in ((-15, 60, 25, 3), (11, 62, 29, 3.6))]; area((0, -8, 7), (0, 3, 1), 300, '#ffe0c8', 5)
ESC = {'circuito': circuito}
if __name__ == '__main__':
    import nieves_fondos as nf
    nf.ESC.clear(); nf.ESC.update(ESC); exec(open(nf.__file__).read().split("if __name__ == '__main__':")[1].replace('\n    ', '\n').strip(), {**nf.__dict__, 'ESC': ESC})
