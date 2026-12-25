# Efectos de las skins de diciembre: guitarra de lava (Mauna musical), cristal morado (Umbra Caballero) y chocolate (Bolab Chocolate).
# Uso: python3 skins_dic25_fx.py bestiario/assets → models/mauna_guitarra.glb, models/choco_onza.glb, models/fx/fx_cristal_morado.glb, fx_choco_charco.glb, fx_choco_gota.glb
import os
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'musica_fx.py')).read().split('if len(sys.argv)')[0])
rng = np.random.default_rng(4); LAVA, LAVA2, CHO, CHO2, CAR = (1, .42, .08), (1, .72, .2), (.36, .17, .08), (.5, .26, .13), (.93, .5, .14)
def malla(vs, fs, col, luz=1, M=Matrix()): me = bpy.data.meshes.new('q'); me.from_pydata(vs, [], fs); me.update(); pon(me, col, luz, M)
# guitarra eléctrica en V: cuerpo negro con filo de lava y grietas, mástil morado y pala con pinchos
limpia(); V = [(0, .02), (.34, -.5), (.2, -.52), (.02, -.24), (-.02, -.24), (-.2, -.52), (-.34, -.5), (-.09, .04), (-.05, .1), (.05, .1), (.09, .04)][1:]
cen = lambda q, k: [(x * k, (y + .2) * k - .2) for x, y in q]
forma(cen(V, 1.16), LAVA, .09, .02); forma(V, NEGRO, .15, .03)
for lado in (.082, -.082):
    M = T(z=lado)
    for q in ([(.1, -.2), (.2, -.36), (.17, -.38), (.25, -.47), (.19, -.36), (.22, -.35)], [(-.08, -.16), (-.18, -.3), (-.15, -.33), (-.25, -.46), (-.21, -.33), (-.24, -.32)]): forma(q, LAVA2, .02, .002, M, luz=0)
    for y in (-.05, -.13): forma(rect(-.055, y - .017, .055, y + .017, .008), (.85, .85, .9), .03, .005, M)
forma(rect(-.032, 0, .032, .62, .01), MOR2, .1, .012); forma(rect(-.026, 0, .026, .61, .006), MOR, .12, .006)
for i in range(7): forma(rect(-.028, .14 + i * .066, .028, .147 + i * .066, .002), (.9, .9, 1), .126, .002, luz=0)
forma([(-.05, .6), (.05, .6), (.12, .8), (.03, .74), (0, .86), (-.03, .74), (-.12, .8)], NEGRO, .1, .015); forma(cen([(-.05, .6), (.05, .6), (.12, .8), (.03, .74), (0, .86), (-.03, .74), (-.12, .8)], 1.03), LAVA, .06, .01)
exporta('models/mauna_guitarra.glb', False)
# cristal facetado (alto 1, a lo largo de Y)
limpia(); n = 6; R = [.13, .17]; vs = [(0, .55, 0)] + [(R[0] * math.cos(i / n * TAU), .2, R[0] * math.sin(i / n * TAU)) for i in range(n)] + [(R[1] * math.cos((i + .5) / n * TAU), -.12, R[1] * math.sin((i + .5) / n * TAU)) for i in range(n)] + [(0, -.45, 0)]
for i in range(n):
    j = (i + 1) % n
    for f, c in (([0, 1 + j, 1 + i], (.86, .72, 1)), ([1 + i, 1 + j, 7 + i], (.62, .42, .95)), ([1 + j, 7 + j, 7 + i], (.5, .3, .86)), ([13, 7 + i, 7 + j], (.34, .18, .66))):
        malla([vs[k] for k in f], [(0, 1, 2)], np.array(c) * rng.uniform(.88, 1.12))
exporta('models/fx/fx_cristal_morado.glb', True)
# charco de chocolate (tumbado en XZ, con brillo de caramelo) y gota
limpia(); X = Matrix.Rotation(-math.pi / 2, 4, 'X')
def mancha(r, s): a = rng.uniform(0, TAU, 3); return [(q * math.cos(t), q * math.sin(t)) for t in [i / 72 * TAU for i in range(72)] for q in [r * (1 + s * (.5 * math.sin(5 * t + a[0]) + .32 * math.sin(8 * t + a[1]) + .2 * math.sin(3 * t + a[2])))]]
m = mancha(.38, .22)
forma(m, CHO, .03, .014, X); forma([(x * .72, y * .72) for x, y in m], CHO2, .012, .004, T(y=.018) @ X)
forma([(x * .3 - .1, y * .16 + .13) for x, y in m], (.75, .47, .28), .006, .002, T(y=.026) @ X, luz=0)
for i in range(7): a = i / 7 * TAU + .3; forma(circ(rng.uniform(.025, .05), 14, .5 * math.cos(a), .5 * math.sin(a)), CHO, .024, .01, X)
exporta('models/fx/fx_choco_charco.glb', True)
limpia(); me = bpy.data.meshes.new('g'); import bmesh; bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=3, radius=.3)
for v in bm.verts:
    if v.co.y > 0: k = v.co.y / .3; v.co.x *= 1 - .75 * k ** 1.3; v.co.z *= 1 - .75 * k ** 1.3; v.co.y *= 1 + .7 * k
bm.to_mesh(me); pon(me, CHO2, 1, X)   # la punta va hacia atrás (fxDrop mira hacia donde cae)
exporta('models/fx/fx_choco_gota.glb', True)
# onza de chocolate con baño de caramelo
limpia(); forma(rect(-.42, -.42, .42, .42, .08), CHO, .26, .06); forma(rect(-.28, -.28, .28, .28, .05), CHO2, .1, .03, T(z=.13)); forma(rect(-.28, -.28, .28, .28, .05), CHO2, .1, .03, T(z=-.13))
forma([(-.42, .42), (.42, .42), (.42, .12), (.3, .02), (.2, .16), (.08, .2), (-.02, -.08), (-.14, -.1), (-.2, .14), (-.32, .1), (-.42, .2)], CAR, .32, .05, T(z=0) @ Matrix.Scale(1.03, 4)); exporta('models/choco_onza.glb', False)
