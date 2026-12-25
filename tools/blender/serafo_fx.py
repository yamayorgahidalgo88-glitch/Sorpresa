# Efectos de Serafo. Uso: python3 serafo_fx.py bestiario/assets
#  - models/fx/fx_serafo_nota.glb : nota celestial (doble corchea de oro con dos alas blancas), de cara a +Z, ancho ~1
#  - models/fx/fx_serafo_onda.glb : onda de pentagrama tumbada en el suelo (5 líneas de oro y notas que miran hacia fuera), radio 1
import os, sys, math
OUT = sys.argv[1]; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); sys.argv = [sys.argv[0], OUT, '-']
import musica_fx as F
from mathutils import Matrix
T, forma, nota, aro = F.T, F.forma, F.nota, F.aro
ORO, ORO_L, ROJO, BL, PER = (1, .74, .16), (1, .9, .5), (.78, .12, .14), (1, 1, 1), (.86, .9, 1)
def ala(q, M):   # ala de tres plumas, hacia x = q
    for i, (l, a, c) in enumerate(((.5, 38, BL), (.44, 14, PER), (.33, -12, BL))):
        r = math.radians(a); P = [(0, 0), (l * .3, .09), (l * .75, .1), (l, .02), (l * .8, -.05), (l * .3, -.06)]
        Q = [(q * (x * math.cos(r) - y * math.sin(r)), x * math.sin(r) + y * math.cos(r)) for x, y in P]; forma(Q if q > 0 else Q[::-1], c, .07, .018, M @ T(z=-.02 * i))
F.limpia(); nota(ORO, .2, Matrix())
for q in (-1, 1): ala(q, T(.08 + q * .3, .1, -.06))
F.exporta('models/fx/fx_serafo_nota.glb', True)
F.limpia(); X = Matrix.Rotation(-math.pi / 2, 4, 'X')
for i, r in enumerate((.66, .73, .8, .87, .94)): aro(r - .009, r + .009, ORO_L if i % 2 else ORO, .02, n=72, luz=0, M=X)
for i in range(10):
    a = i / 10 * math.tau; r = (.76, .84)[i % 2]; nota(ROJO if i % 5 == 0 else ORO if i % 2 else BL, .05, X @ T(r * math.sin(a), r * math.cos(a), .04) @ Matrix.Rotation(-a, 4, 'Z') @ Matrix.Scale(.24, 4))
F.exporta('models/fx/fx_serafo_onda.glb', True)
