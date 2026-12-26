# Llave de la colección zombi: aro de piedras rotas con el símbolo radiactivo, brazo zombi vendado de mango y dos dedos por dientes.
# Uso: python3.11 zombi_fx.py bestiario/assets → models/llave_zombi.glb (después tools/icono_llave.js zombi y tools/zombi_img.py)
import os
_c = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'cueva_fx.py')).read(); exec(_c[:_c.index("q = sys.argv[2:]")])
VER, VER2, AMA, NEG, MORA, UNA, LOSA, LOSA2 = (.5, .78, .2), (.33, .56, .12), (1, .76, .1), (.12, .1, .15), (.45, .28, .62), (.27, .32, .16), (.5, .48, .6), (.38, .36, .48)
limpia(); O = T(0, .73, 0)
for i in range(9): a = i / 9 * TAU; roca(LOSA if i % 2 else LOSA2, (.115, .095, .085), 16, O @ Matrix.Translation((.215 * math.sin(a), .215 * math.cos(a), 0)) @ Matrix.Rotation(-a, 4, 'Z'), semilla=60 + i, var=.06)
forma(circ(.18, 28), NEG, .06, .01, O); forma(circ(.158, 28), AMA, .08, .012, O)
for s in (1, -1):   # trébol radiactivo por los dos lados
    Q = O @ (Matrix() if s > 0 else Matrix.Rotation(math.pi, 4, 'Y')) @ T(z=.04); forma(circ(.024, 16), NEG, .018, .004, Q)
    for k in range(3): c = math.pi / 2 + k * TAU / 3 + math.pi; A = [c - math.pi / 6 + j / 8 * math.pi / 3 for j in range(9)]; forma([(.13 * math.cos(t), .13 * math.sin(t)) for t in A] + [(.044 * math.cos(t), .044 * math.sin(t)) for t in A[::-1]], NEG, .018, .004, Q)
tubo([(0, .02, 0), (0, .12, 0), (0, .25, 0), (0, .38, 0), (0, .5, 0)], [.078, .07, .066, .074, .085], VER, 14); bola(VER, (.08, .05, .08), T(0, .02, 0)); bola((.95, .9, .8), (.034, .04, .034), T(0, -.028, 0))
for y, g in ((.47, 1), (.43, 1), (.31, .92)): cuerda(.08 * g, .024, MORA, T(0, y, 0) @ Matrix.Rotation(.12, 4, 'Z'))
for y, L in ((.21, .22), (.08, .27)):   # dedos: dos huesos doblados y uña
    tubo([(.02, y, 0), (.02 + L * .34, y + .004, 0), (.02 + L * .55, y + .018, 0), (.02 + L * .82, y + .012, 0), (.02 + L, y - .008, 0)], [.05, .043, .05, .04, .03], VER, 12); bola(VER, (.034, .031, .031), T(.02 + L, y - .008, 0)); bola(UNA, (.028, .016, .024), T(.028 + L, y + .017, 0) @ Matrix.Rotation(-.3, 4, 'Z')); bola(VER2, (.02, .008, .03), T(.02 + L * .55, y + .066, 0))
for x, y, z in ((-.05, .36, .05), (.045, .15, .055), (-.055, .2, .04)): bola(VER2, (.018, .022, .014), T(x, y, z))
exporta('models/llave_zombi.glb', False)
