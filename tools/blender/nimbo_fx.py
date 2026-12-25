# Efectos de Nimbo. Uso: python3 nimbo_fx.py bestiario/assets
#  - fx/fx_nimbo_nube.glb   : nubecita del básico (ancho ~1)      - fx/fx_nimbo_trueno.glb : nube de tormenta con rayo dorado
#  - fx/fx_nimbo_suelo.glb  : corro de nubes bajas de 3×3 casillas (radio 1,4) que deja el panzazo      - fx/fx_nimbo_rayo.glb : rayo suelto de pie (alto 1)
import os, sys, math, random
OUT = sys.argv[1]; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); sys.argv = [sys.argv[0], OUT, '-']
import musica_fx as F, bpy
from mathutils import Matrix, Vector
LIL, BL, GRIS, GR2, ORO, ORO2 = (.84, .8, 1), (.97, .95, 1), (.46, .43, .62), (.58, .55, .75), (1, .82, .2), (1, .95, .6)
def bola(x, y, z, r, c, sq=1, n=2):
    import bmesh; b = bmesh.new(); bmesh.ops.create_icosphere(b, subdivisions=n, radius=r); me = bpy.data.meshes.new('b'); b.to_mesh(me); b.free()
    for p in me.polygons: p.use_smooth = True
    F.pon(me, c, 1, Matrix.Translation((x, y, z)) @ Matrix.Diagonal((1, sq, 1, 1)))
NUBE = [(0, .04, 0, .27), (-.27, -.03, .02, .2), (.27, -.03, .02, .21), (-.13, .17, -.03, .18), (.14, .19, -.02, .16), (-.12, -.11, .12, .17), (.14, -.11, .12, .17), (0, -.02, -.18, .2), (-.42, -.07, 0, .11), (.43, -.07, 0, .11)]
RAYO = [(.06, .5), (-.16, -.04), (-.02, -.04), (-.1, -.5), (.18, .1), (.03, .1), (.16, .5)][::-1]
F.limpia(); [bola(x, y, z, r, BL if i % 3 else LIL, n=3) for i, (x, y, z, r) in enumerate(NUBE)]; F.exporta('models/fx/fx_nimbo_nube.glb', True)
F.limpia(); [bola(x, y, z, r, GR2 if i % 3 else GRIS, n=3) for i, (x, y, z, r) in enumerate(NUBE)]
F.forma([(x * .8, y * .62) for x, y in RAYO], ORO, .1, .02, F.T(0, -.2, .24)); F.exporta('models/fx/fx_nimbo_trueno.glb', True)
F.limpia(); F.forma([(x, y + .5) for x, y in RAYO], ORO2, .1, .02); F.exporta('models/fx/fx_nimbo_rayo.glb', True)
F.limpia(); R = random.Random(5)
for i in range(26):
    a = i / 26 * math.tau; r = 1.3 + R.uniform(-.07, .07); q = R.uniform(.13, .23); bola(r * math.sin(a), .05, r * math.cos(a), q, (BL, LIL, BL)[i % 3], .62)
for i in range(15):
    a = R.uniform(0, math.tau); r = 1.1 * math.sqrt(R.random()); bola(r * math.sin(a), .0, r * math.cos(a), R.uniform(.24, .36), (LIL, BL)[i % 2], .17)
F.exporta('models/fx/fx_nimbo_suelo.glb', True)
