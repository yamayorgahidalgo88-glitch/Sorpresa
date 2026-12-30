# Efectos de Carl Galáctico. Uso: python3.11 sk_carl_galaxia_fx.py bestiario/assets/ [dado cometa nova anillo]
# dado → models/carl_dado_galaxia.glb (nebulosa con puntos celestes que brillan, mismas caras que carl_dado.py); cometa → fx/fx_carlg_cometa (estela, cabeza en 0 y cola hacia -Z); nova → fx/fx_carlg_nova (chispazo de estrella al dar, tumbado mirando a +Z); anillo → fx/fx_carlg_anillo (anillo de planeta con lunas para el dado grande del súper)
import os, sys, math
D = os.path.dirname(os.path.abspath(__file__)); A = sys.argv[1]; Q = sys.argv[2:] or ['dado', 'cometa', 'nova', 'anillo']
if len(Q) > 1:
    import subprocess
    for q in Q: subprocess.run([sys.executable, os.path.abspath(__file__), A, q])
    sys.exit()
if Q[0] == 'dado':
    s = open(D + '/carl_dado.py').read(); a = s.index("for n in range(1, 7):"); b = s.index("bpy.ops.wm.read_factory")
    s = s[:a] + '''rng = np.random.default_rng(5)
def ruido(k):   # nube suave
    g = np.zeros((R, R))
    for f, w in ((3, .55), (6, .3), (12, .15)):
        q = rng.random((f + 1, f + 1)); u = np.linspace(0, f - 1e-6, R); i = u.astype(int); t = u - i; t = t * t * (3 - 2 * t); h = q[:, i] * (1 - t) + q[:, i + 1] * t; g += w * (h[i] * (1 - t)[:, None] + h[i + 1] * t[:, None])
    return g
for n in range(1, 7):
    q = ruido(n)[..., None]; q2 = np.clip((ruido(n)[..., None] - .5) * 3, 0, 1); c = np.array([.20, .10, .55]) * (1 - q) + np.array([.52, .22, .92]) * q; c = c * (1 - .55 * q2) + np.array([.16, .55, .95]) * .55 * q2
    for _ in range(16): sx, sy = rng.uniform(-.9, .9, 2); c = c + (np.exp(-((X - sx) ** 2 + (Y - sy) ** 2) / .0007) * rng.uniform(.4, 1))[..., None]
    b = np.maximum(np.abs(X), np.abs(Y)); c = c + (np.clip((b - .84) / .16, 0, 1) ** 2)[..., None] * np.array([.35, .28, .3]); r = .27 if n == 1 else .19
    for a, d in P[n]:
        e = np.hypot(X - a * .5, Y - d * .5); h = np.clip(1 - (e - r) / .16, 0, 1)[..., None] ** 2 * .75; c = c * (1 - h) + np.array([.85, .35, 1]) * h; k = np.clip((r - e) / .03 + .5, 0, 1)[..., None]; c = c * (1 - k) + np.array([.86, 1, 1]) * k
    i = n - 1; im[(i // 4) * R:(i // 4 + 1) * R, (i % 4) * R:(i % 4 + 1) * R, :3] = np.clip(c, 0, 1)
''' + s[b:]
    sys.argv = ['x', os.path.join(A, 'models/carl_dado_galaxia.glb')]; exec(compile(s, 'dado', 'exec')); sys.stdout.flush(); os._exit(0)
sys.argv = ['x', '--', os.path.join(A, 'models')]; __file__ = D + '/cali_fx.py'; exec(open(D + '/cali_fx.py').read().split('# semilla\n')[0])
def cinta(m, pts, anchos, cols, lado=(1, 0, 0)):   # cinta plana con el centro más claro
    p = np.array(pts, float); w = np.array(anchos, float)[:, None]; l = np.array(lado, float); m.malla(np.stack([p - l * w, p - l * w * .45, p, p + l * w * .45, p + l * w], 1), np.array([[c0, c1, C(1, 1, 1), c1, c0] for c0, c1 in cols], float))
def estrella4(m, R, r, z, cols, giro=0, n=4):   # destello de n puntas, con volumen
    c = np.array([0, 0, z]); k = np.array(cols, float)
    for i in range(n * 2):
        pt = lambda j: np.array([(R if j % 2 == 0 else r) * math.sin(j * math.pi / n + giro), (R if j % 2 == 0 else r) * math.cos(j * math.pi / n + giro), 0]); a, b = pt(i), pt(i + 1); m.malla(np.array([[c, c], [a, b]]), np.array([[k[0], k[0]], [k[1], k[1]]]))
m = M()
if Q[0] == 'cometa':
    n = 14; t = np.linspace(0, 1, n)
    for k, (lar, an, c0, c1) in enumerate(((1.0, .30, C(.42, .16, .95), C(.72, .42, 1)), (.72, .18, C(.15, .55, 1), C(.55, .92, 1)))):
        for l in ((1, 0, 0), (0, 1, 0)):
            cinta(m, [(0, .0, -u * lar) for u in t], [an * (1 - u) ** .8 * (1 if u else .55) for u in t], [(c0, c1)] * n, l)
    for x, y, z, r in ((.2, .1, -.42, .045), (-.17, .14, -.62, .035), (.08, -.17, -.8, .03)): huevo(m, r, r, (C(.6, .9, 1), C(1, 1, 1)), lambda P, x=x, y=y, z=z: P + [x, y, z])
elif Q[0] == 'nova':
    estrella4(m, .5, .1, .1, (C(1, 1, 1), C(.45, .85, 1))); estrella4(m, .34, .1, .08, (C(1, .9, 1), C(.72, .3, 1)), math.pi / 4)
    a = np.linspace(0, 2 * np.pi, 41)[:, None]; r = np.array([.30, .325, .35])[None]; m.malla(np.stack([r * np.cos(a), r * np.sin(a), 0 * a * r], -1), np.repeat(np.array([[C(.5, .2, 1), C(.9, .7, 1), C(.5, .2, 1)]], float), 41, 0))
elif Q[0] == 'anillo':
    a = np.linspace(0, 2 * np.pi, 61)[:, None]
    for r0, r1, c0, c1 in ((.60, .70, C(.3, .85, 1), C(.75, .97, 1)), (.73, .78, C(.6, .28, 1), C(.86, .6, 1))): r = np.linspace(r0, r1, 3)[None]; m.malla(np.stack([r * np.cos(a), 0 * a * r, r * np.sin(a)], -1), np.repeat(np.array([[c0, c1, c0]], float), 61, 0))
    for f, r, c in ((.5, .07, (C(.5, .2, .95), C(.8, .55, 1))), (2.7, .05, (C(.2, .7, 1), C(.75, 1, 1))), (4.5, .06, (C(1, .72, .25), C(1, .93, .65)))): huevo(m, r, r, c, lambda P, f=f: P + [.70 * math.cos(f), 0, .70 * math.sin(f)])
m.export(f'fx/fx_carlg_{Q[0]}.glb')
