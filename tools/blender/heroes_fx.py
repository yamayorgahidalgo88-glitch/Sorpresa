# Colección de Superhéroes: su llave (hecha por Claude a petición del usuario). Uso: python3 heroes_fx.py bestiario/assets → models/llave_heroes.glb  (icono: tools/icono_llave.js)
import os, sys, math; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
OUT = sys.argv[1]; sys.argv = [sys.argv[0], OUT, '-']
import musica_fx as F
from musica_fx import forma, circ, rect, T, limpia, exporta, Matrix
ROJO, ROJO2, AZUL, AZUL2, ORO, NEG, AMA, BLA = (.93, .12, .17), (.68, .05, .12), (.13, .36, .95), (.08, .2, .66), (1, .76, .16), (.09, .08, .15), (1, .93, .25), (1, 1, 1)
def bez(ps, n=10):   # curva suave cerrada por tramos cúbicos [p0, (c1, c2, p1), ...]
    o = []; p = ps[0]
    for c1, c2, q in ps[1:]:
        o += [tuple((1 - t) ** 3 * p[i] + 3 * (1 - t) ** 2 * t * c1[i] + 3 * (1 - t) * t * t * c2[i] + t ** 3 * q[i] for i in (0, 1)) for t in (k / n for k in range(n))]; p = q
    return o
def esp(q): return q + [(-x, y) for x, y in reversed(q)]
def escudo(k): m = [(0, .30), (.13, .27), (.27, .235)]; return [(x * k, y * k) for x, y in bez([(0, .27), ((.09, .27), (.16, .25), (.25, .2)), ((.27, .02), (.2, -.16), (0, -.29)), ((-.2, -.16), (-.27, .02), (-.25, .2)), ((-.16, .25), (-.09, .27), (0, .27))])]
def antifaz(k): return [(x * k, y * k) for x, y in bez([(0, .045), ((.05, .075), (.13, .09), (.2, .1)), ((.215, .02), (.17, -.075), (.1, -.075)), ((.06, -.075), (.03, -.05), (0, -.03)), ((-.03, -.05), (-.06, -.075), (-.1, -.075)), ((-.17, -.075), (-.215, .02), (-.2, .1)), ((-.13, .09), (-.05, .075), (0, .045))])]
def ojo(s, k): return [(s * x * k, y * k) for x, y in bez([(.035, -.012), ((.07, .02), (.11, .04), (.15, .045)), ((.145, .0), (.12, -.035), (.09, -.035)), ((.07, -.035), (.05, -.028), (.035, -.012))], 6)]
def estallido(r, n=9, d=.62, g=.2): return [((r if i % 2 == 0 else r * d) * math.cos(g + i * math.pi / n), (r if i % 2 == 0 else r * d) * math.sin(g + i * math.pi / n)) for i in range(2 * n)]
limpia(); H = T(0, .7, 0)
forma(escudo(1), ORO, .13, .022, H); forma(escudo(.86), ROJO, .15, .012, H); forma(escudo(.66), AZUL, .165, .01, H)
for y, s in ((.02, 1),): 
    forma(antifaz(1.18), NEG, .2, .014, T(0, .715, 0)); [forma(ojo(q, 1.18), AMA, .215, .003, T(0, .715, 0), luz=0) for q in (-1, 1)]
forma(rect(-.085, .375, .085, .44, .02), ORO, .17, .02)                               # cuello
forma(rect(-.045, .02, .045, .4, .02), AZUL, .1, .02); forma(rect(-.066, .0, .066, .05, .02), ORO, .13, .02)
for y in (.13, .3): forma(rect(-.056, y, .056, y + .028, .012), ORO, .115, .01)
# capa: tres pliegues al viento, hacia la izquierda, cogida con un broche
for col, z, dx, dy in ((ROJO2, -.03, .0, .0), (ROJO, .0, .03, .03)):
    forma([(x + dx * .4, y + dy) for x, y in bez([(.02, .4), ((-.08, .41), (-.13, .36), (-.2, .33)), ((-.26, .31), (-.3, .33), (-.35, .3)), ((-.31, .25), (-.32, .2), (-.33, .13)), ((-.28, .17), (-.25, .13), (-.23, .07)), ((-.18, .14), (-.13, .15), (-.1, .13)), ((-.05, .2), (-.02, .28), (.02, .4))])], col, .05, .016, T(0, 0, z + .0))
forma(circ(.036, 20), ORO, .19, .014, T(0, .35, 0))
# dientes: estallido de cómic
forma(rect(.03, .06, .13, .1, .01), ORO, .08, .012); forma(rect(.03, .2, .13, .24, .01), ORO, .08, .012)
forma(estallido(.135), ORO, .1, .012, T(.185, .15, 0)); forma(estallido(.092), ROJO, .125, .006, T(.185, .15, 0)); forma(circ(.034, 18), BLA, .14, .008, T(.185, .15, 0))
exporta('models/llave_heroes.glb', False)
