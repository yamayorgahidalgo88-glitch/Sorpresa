# Colección Galáctica. Uso: python3.11 galaxia_fx.py bestiario/assets/ planta|orbita|llave
# planta → models/sevora_planta_galaxia.glb (la que muerde, mismos trozos que sevora_planta.py con otros colores); orbita → models/fx/fx_sevg_orbita.glb (planetas que la rodean con el súper cargado); llave → models/llave_galaxia.glb
import os, sys
D, (A, Q) = os.path.dirname(os.path.abspath(__file__)), sys.argv[1:3]
if Q == 'planta':
    s = open(D + '/sevora_planta.py').read(); a = s.index('CREMA, MORADO'); b = s.index('\n', a); sys.argv = ['x', os.path.join(A, 'models/sevora_planta_galaxia.glb')]
    s = s[:a] + 'CREMA, MORADO, MORADO2, NEGRO, OJO, DIENTE, HOJA, HOJA2, RAIZ, RAIZ2 = [(.40, .16, .74), (.12, .72, .95), (.58, .16, .86), (.012, .01, .02), (.80, 1, .38), (.98, .86, 1), (.14, .42, .82), (.16, .78, .95), (.24, .13, .5), (.5, .2, .8)]' + s[b:]
    s = s.replace('(.95, .74, .55)', '(.72, .28, .95)').replace('for i in range(7): a = (i - 3) * .42', '''for i in range(16): t = i / 15; v, f = rejilla(6, 10, lambda u, w: V((.12 + t * .42, .3 - t * .1, .85 + math.sin(t * 2.4) * .5)) + V((math.cos(w * 6.2832) * math.sin(u * math.pi), math.sin(w * 6.2832) * math.sin(u * math.pi), math.cos(u * math.pi))) * .06); up.add(v, f, [RAIZ] * len(v))
v, f = rejilla(12, 18, lambda u, w: V((.6, .18, 1.2)) + V((math.cos(w * 6.2832) * math.sin(u * math.pi), math.sin(w * 6.2832) * math.sin(u * math.pi), math.cos(u * math.pi))) * .2); up.add(v, f, [OJO] * len(v))
for i in range(7): a = (i - 3) * .42''')
    exec(compile(s, 'planta', 'exec'), {'__name__': 'p', '__file__': D + '/sevora_planta.py'})
elif Q == 'llave':
    import math
    _c = open(D + '/cueva_fx.py').read(); sys.argv = ['x', A]; exec(_c[:_c.index("q = sys.argv[2:]")])
    MOR, MOR2, CIAN, LIMA, ORO, NOCHE, LILA = (.42, .2, .86), (.24, .1, .55), (.15, .74, .95), (.8, 1, .4), (1, .76, .18), (.16, .09, .4), (.8, .66, 1)
    est = lambda R, r=.46: [((R if i % 2 == 0 else R * r) * math.sin(i * math.pi / 5), (R if i % 2 == 0 else R * r) * math.cos(i * math.pi / 5)) for i in range(10)]
    limpia(); O = T(0, .72, 0)
    bola(MOR, (.2, .2, .2), O, 4)
    for x, y, r in ((-.07, .09, .055), (.09, -.02, .04), (-.02, -.1, .048), (.05, .13, .03)): z = math.sqrt(.2 ** 2 - x * x - y * y); [bola(CIAN, (r, r, .018), O @ T(x * k, y, z * k), 2) for k in (1, -1)]
    I = O @ Matrix.Rotation(-.42, 4, 'Z') @ Matrix.Rotation(.36, 4, 'X')   # anillo inclinado
    for R, g, c in ((.315, .032, ORO), (.262, .018, LIMA)): tubo([(R * math.cos(i / 40 * TAU), 0, R * math.sin(i / 40 * TAU)) for i in range(41)], [g] * 41, c, 10, I)
    tubo([(0, y, 0) for y in (.03, .15, .3, .46, .54)], [.055, .05, .05, .055, .075], MOR2, 14); [cuerda(r, .02, ORO, T(0, y, 0)) for y, r in ((.5, .07), (.44, .064), (.09, .058))]
    bola(LIMA, (.05, .05, .05), T(0, -.02, 0), 3)
    for y, L in ((.33, .2), (.19, .16)): tubo([(.02, y, 0), (L * .6, y, 0), (L, y, 0)], [.032, .03, .03], MOR, 10); forma(est(.085), ORO if y > .3 else CIAN, .06, .012, T(L + .05, y, 0))
    for x, y, r in ((-.27, .95, .05), (.29, .93, .036), (-.24, .5, .034)): forma(est(r), LIMA, .035, .006, T(x, y, .02))
    exporta('models/llave_galaxia.glb', False)
else:
    import math
    sys.argv = ['x', '--', os.path.join(A, 'models')]; __file__ = D + '/cali_fx.py'; exec(open(D + '/cali_fx.py').read().split('# semilla\n')[0])
    m = M(); R = .44
    for k, (inc, cs) in enumerate(((.16, (C(.6, .35, 1), C(.3, .85, 1))), (-.2, (C(.35, .8, 1), C(.75, .45, 1))))):   # dos órbitas finas
        n = 60; a = np.linspace(0, 2 * np.pi, n); u = np.array([-1, 0, 1]); rr = R - .03 * k + u[None] * .012; A_ = a[:, None] * np.ones(3); y = .42 + .14 * k + np.sin(A_ + k * 2) * inc
        q = (.5 + .5 * np.sin(A_ * 1 + k * 2))[..., None]; m.malla(np.stack([rr * np.cos(A_), y, rr * np.sin(A_)], -1), np.array(cs[0]) * (1 - q) + np.array(cs[1]) * q)
        for j, (f, r, c) in enumerate(((.6, .062, (C(.45, .2, .9), C(.72, .45, 1))), (3.6, .042, (C(.75, 1, .35), C(.95, 1, .7)))) if k == 0 else ((2.2, .05, (C(.1, .6, .9), C(.6, .95, 1))), (5.2, .034, (C(1, .7, .2), C(1, .92, .6))))):
            huevo(m, r, r, c, lambda P, f=f: P + [(R - .03 * k) * math.cos(f), .42 + .14 * k + math.sin(f + k * 2) * inc, (R - .03 * k) * math.sin(f)])
    m.export('fx/fx_sevg_orbita.glb')
