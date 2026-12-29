# Piezas de Cali. Uso: python3.11 cali_fx.py -- bestiario/assets/models → fx/fx_cali_{semilla,brote,petalo}.glb
# semilla: mide 1 y vuela hacia +Z, con dos hojitas; brote: corona de enredadera tumbada (radio ~.46) con hojas y 3 capullos naranjas; petalo: de pie desde el origen, alto 1, mira a +Z (seis juntos hacen el capullo).
import sys, os, math, numpy as np
a = sys.argv[sys.argv.index('--') + 1:]; sys.argv = ['x', a[0]]
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'egis_fx.py')).read().split('def ancho')[0]); OUT = a[0]
C = lambda *c: np.array([*c, 1.0])
NAR, NARL, NARD, VER, VERD, CRE = C(1, .60, .14), C(1, .80, .36), C(.86, .38, .06), C(.62, .72, .2), C(.36, .5, .12), C(1, .93, .74)
def rot(P, ax, g):
    c, s = math.cos(g), math.sin(g); R = {'x': [[1, 0, 0], [0, c, -s], [0, s, c]], 'y': [[c, 0, s], [0, 1, 0], [-s, 0, c]], 'z': [[c, -s, 0], [s, c, 0], [0, 0, 1]]}[ax]; return P @ np.array(R).T
def hoja(m, largo, ancho, c0, c1, tr, panza=.2, copa=.35, n=9, k=7):   # hoja o pétalo desde el origen hacia +Y, panza hacia +Z
    v = np.linspace(0, 1, n); u = np.linspace(-1, 1, k); w = np.sin(np.pi * v ** .72) ** .8 * ancho / 2; w[0] = ancho * .12; w[-1] = 0
    P = np.stack([w[:, None] * u, np.repeat(v[:, None], k, 1) * largo, panza * largo * np.sin(np.pi * v)[:, None] - copa * w[:, None] * u ** 2], -1)
    q = np.clip(v[:, None] * .9 + .25 * (1 - np.abs(u)), 0, 1)[..., None]; m.malla(tr(P), c0 * (1 - q) + c1 * q)
def huevo(m, r, alto, cols, tr, n=10, k=12):
    v = np.linspace(0, 1, n); t = np.linspace(0, 2 * math.pi, k, endpoint=False); R = r * np.sin(np.pi * v ** .8) ** .75; R[0] = R[-1] = 0
    P = np.stack([R[:, None] * np.cos(t), np.repeat((v * alto)[:, None], k, 1), R[:, None] * np.sin(t)], -1); c = np.array([cols[0] * (1 - x) + cols[1] * x for x in v])[:, None, :] * np.ones((1, k, 1)); c[..., :3] = np.clip(c[..., :3] * (.88 + .2 * np.sin(t))[None, :, None], 0, 1); m.malla(tr(P), c, True)
# semilla
m = M(); huevo(m, .27, .82, (NARD, NARL), lambda P: rot(P, 'x', math.pi / 2) + [0, 0, -.32])
for g in (0, math.pi): hoja(m, .5, .3, VERD, VER, lambda P, g=g: rot(rot(rot(P, 'x', -.75 * 1), 'z', 0) if 0 else rot(P, 'z', 0), 'x', -math.pi / 2 + .55) @ np.array([[math.cos(g), math.sin(g), 0], [-math.sin(g), math.cos(g), 0], [0, 0, 1]]) + [0, 0, -.26])
m.export('fx/fx_cali_semilla.glb')
# corona del brote
m = M(); n = 40; t = np.linspace(0, 2 * math.pi, n, endpoint=False); k = 6; f = np.linspace(0, 2 * math.pi, k, endpoint=False); R = .42 + .018 * np.sin(5 * t); Y = .045 + .018 * np.cos(5 * t)
P = np.stack([np.stack([(R + .022 * np.cos(q)) * np.cos(t), Y + .022 * np.sin(q), (R + .022 * np.cos(q)) * np.sin(t)], -1) for q in np.append(f, f[0])]); m.malla(P, np.broadcast_to(VERD, (k + 1, n, 4)), True)
for i in range(12):
    g = i * math.pi / 6; s = 1 if i % 2 else -1
    hoja(m, .17, .11, VERD, VER, lambda P, g=g, s=s: rot(rot(P, 'x', s * 1.15) + [0, .05, .42], 'y', g + s * .25))
for i in range(3):
    g = .5 + i * 2 * math.pi / 3
    huevo(m, .062, .2, (NAR, NARL), lambda P, g=g: rot(P + [0, .04, .42], 'y', g))
    for h in range(3): hoja(m, .13, .1, VERD, VER, lambda P, g=g, h=h: rot(rot(rot(P, 'x', .5), 'y', h * 2.1) + [0, .03, .42], 'y', g))
m.export('fx/fx_cali_brote.glb')
# pétalo
m = M(); hoja(m, 1, .72, NARD, NARL, lambda P: P, panza=.17, copa=.5, n=13, k=9); hoja(m, .9, .2, NAR, CRE, lambda P: P + [0, .04, .012], panza=.19, copa=.1, n=11, k=5); m.export('fx/fx_cali_petalo.glb')
