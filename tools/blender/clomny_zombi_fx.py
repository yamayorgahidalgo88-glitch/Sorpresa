# Clomny zombi: en vez de martillos hace malabares con brazos arrancados (manga de rayas, hueso y mano verde). También de oro y de diamante.
# Uso: python3.11 clomny_zombi_fx.py bestiario/assets → models/zombi_brazo{,_oro,_diamante}.glb (mismas medidas que clomny_martillo: largo 1, mano arriba)
import os
_c = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'cueva_fx.py')).read(); exec(_c[:_c.index("q = sys.argv[2:]")])
T4 = [('', dict(p=(.52, .74, .6), p2=(.36, .56, .45), u=(.28, .3, .22), a=(.8, .12, .22), b=(.95, .9, .92), s=(.42, .05, .16), h=(.97, .92, .8), m=(.95, .9, .92))),
      ('_oro', dict(p=(1, .78, .2), p2=(.85, .55, .1), u=(.7, .4, .05), a=(1, .68, .12), b=(1, .9, .5), s=(.8, .48, .08), h=(1, .95, .7), m=(1, .9, .5))),
      ('_diamante', dict(p=(.55, .93, 1), p2=(.35, .72, .98), u=(.25, .5, .9), a=(.35, .75, 1), b=(.85, .98, 1), s=(.25, .55, .95), h=(.95, 1, 1), m=(.85, .98, 1)))]
for n, c in T4:
    limpia(); tubo([(0, -.5, 0), (0, -.42, 0), (0, -.34, 0)], [.045, .036, .04], c['h'], 10); bola(c['h'], (.05, .035, .05), T(-.025, -.5, 0)); bola(c['h'], (.05, .035, .05), T(.028, -.5, 0))   # hueso que asoma
    bola(c['s'], (.105, .05, .1), T(0, -.36, 0)); R7 = random.Random(5)
    for k in range(7): a = k / 7 * TAU; tubo([(.1 * math.cos(a), -.33, .1 * math.sin(a)), (.115 * math.cos(a), -.38 - .05 * R7.random(), .115 * math.sin(a))], [.034, .004], c['a'] if k % 2 else c['b'], 5)   # manga rota
    for i in range(5): y = -.35 + i * .088; tubo([(0, y, 0), (0, y + .044, 0), (0, y + .09, 0)], [.118 - i * .007, .122 - i * .007, .112 - i * .007], c['a'] if i % 2 == 0 else c['b'], 14)
    tubo([(0, .07, 0), (0, .14, 0), (0, .2, 0)], [.075, .078, .1], c['p'], 14); bola(c['p'], (.15, .13, .085), T(0, .24, 0)); bola(c['p2'], (.03, .02, .012), T(.03, .22, .083)); bola(c['p2'], (.022, .03, .012), T(-.06, .27, .08))
    for x, a, L in ((-.11, -.32, .2), (-.04, -.1, .235), (.035, .1, .225), (.105, .32, .18)):   # dedos algo doblados hacia delante
        X0 = lambda t: (x + math.sin(a) * L * t, .31 + math.cos(a) * L * t * (1 - .12 * t), .07 * t * t); P = [X0(t) for t in (0, .35, .62, 1)]
        tubo(P, [.046, .04, .044, .032], c['p'], 9); bola(c['p'], (.034, .034, .034), T(*P[-1])); bola(c['u'], (.024, .03, .014), T(P[-1][0], P[-1][1] + .008, P[-1][2] - .026))
    P = [(.12, .2, .01), (.2, .25, .03), (.25, .33, .05)]; tubo(P, [.05, .044, .032], c['p'], 9); bola(c['p'], (.034, .034, .034), T(*P[-1])); bola(c['u'], (.026, .024, .02), T(.262, .345, .036))
    exporta(f'models/zombi_brazo{n}.glb', False)
