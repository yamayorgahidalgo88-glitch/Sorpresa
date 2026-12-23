# Fichas de ajedrez de Syle. Uso: python3 syle_fx.py bestiario/assets/models
#  fx/fx_syle_{peon,alfil,torre,caballo,rey}.glb (alto 1, pie en y 0, el caballo mira a +Z) y fx/fx_syle_corona.glb (marca del Jaque mate).
import sys, math, numpy as np
sys.argv, OUT = [sys.argv[0], sys.argv[1]], sys.argv[1]
src = open(__file__.replace('syle_fx', 'egis_fx')).read().split('def ancho')[0]; exec(src)   # clase M (mallas con color por vértice)
MARF, MARF_D, AZUL, AZUL_L, ORO, ORO_L, NOCHE = map(np.array, ((.97, .93, .84), (.80, .70, .56), (.16, .30, .78), (.55, .84, 1.), (1., .76, .2), (1., .93, .6), (.13, .15, .36)))
def torno(m, perf, n=28, o=(0, 0, 0)):   # perf: [(radio, alto, color)]
    th = np.linspace(0, 2 * math.pi, n + 1)[:-1]; R = np.array([q[0] for q in perf]); Y = np.array([q[1] for q in perf]); C = np.array([q[2] for q in perf])
    P = np.stack([R[:, None] * np.cos(th) + o[0], np.repeat(Y[:, None], n, 1) + o[1], R[:, None] * np.sin(th) + o[2]], -1)[::-1]; C = C[::-1]
    sh = .86 + .14 * np.cos(th - 1.1); m.malla(P, np.concatenate([np.clip(C[:, None] * sh[None, :, None], 0, 1), np.ones((len(R), n, 1))], -1), True)
def base(c, d, r=.30): return [(0, 0, d), (r, 0, d), (r + .02, .05, d), (r + .02, .09, AZUL), (r, .12, AZUL_L), (r - .05, .14, AZUL), (r - .07, .18, c)]
def bola(cy, r, c, n=9, a0=-80, a1=90): return [(r * math.cos(math.radians(a)), cy + r * math.sin(math.radians(a)), c) for a in np.linspace(a0, a1, n)]
def caja(m, a, b, c):
    (x0, y0, z0), (x1, y1, z1) = a, b; f = lambda q: m.malla(np.array(q, float).reshape(2, 2, 3), np.concatenate([np.broadcast_to(c * q[4], (2, 2, 3)).clip(0, 1), np.ones((2, 2, 1))], -1)) if 0 else None
    for q, s in (([(x0, y1, z1), (x1, y1, z1), (x0, y1, z0), (x1, y1, z0)], 1.05), ([(x0, y0, z1), (x1, y0, z1), (x0, y1, z1), (x1, y1, z1)], .95), ([(x1, y0, z0), (x0, y0, z0), (x1, y1, z0), (x0, y1, z0)], .8), ([(x1, y0, z1), (x1, y0, z0), (x1, y1, z1), (x1, y1, z0)], .9), ([(x0, y0, z0), (x0, y0, z1), (x0, y1, z0), (x0, y1, z1)], .85), ([(x0, y0, z0), (x1, y0, z0), (x0, y0, z1), (x1, y0, z1)], .7)):
        m.malla(np.array(q, float).reshape(2, 2, 3), np.concatenate([np.clip(np.broadcast_to(c, (2, 2, 3)) * s, 0, 1), np.ones((2, 2, 1))], -1))
def peon():
    m = M(); torno(m, base(MARF, MARF_D) + [(.13, .32, MARF), (.095, .52, MARF), (.18, .55, AZUL_L), (.18, .59, AZUL), (.10, .62, MARF)] + bola(.79, .205, MARF)); m.export('fx/fx_syle_peon.glb')
def alfil():
    m = M(); torno(m, base(MARF, MARF_D) + [(.12, .34, MARF), (.085, .56, MARF), (.17, .585, AZUL_L), (.17, .62, AZUL), (.09, .65, MARF), (.165, .74, MARF), (.15, .82, MARF), (.07, .91, MARF), (.03, .93, AZUL_L), (.05, .965, AZUL_L), (0, 1, AZUL_L)])
    for k in range(2): caja(m, (.02, .76 + k * 1e-3, .06), (.05, .9, .165), NOCHE)
    m.export('fx/fx_syle_alfil.glb')
def torre():
    m = M(); torno(m, base(MARF, MARF_D, .32) + [(.19, .3, MARF), (.165, .6, MARF), (.25, .66, AZUL_L), (.25, .70, AZUL), (.24, .72, MARF), (.24, .84, MARF), (.15, .84, MARF_D), (.15, .78, NOCHE), (0, .78, NOCHE)])
    for i in range(6):   # almenas
        a = i * math.pi / 3; t = np.linspace(a - .3, a + .3, 5); r0, r1 = .15, .24
        q = np.array([[(r * math.cos(k), y, r * math.sin(k)) for k in t] for r, y in ((r0, .84), (r0, 1), (r1, 1), (r1, .84))]); m.malla(q, np.concatenate([np.broadcast_to(MARF, (4, 5, 3)) * np.array([.8, 1, 1.02, .95])[:, None, None].clip(0, 1), np.ones((4, 5, 1))], -1).clip(0, 1))
        for k, s in ((t[0], 1), (t[-1], -1)):
            q = np.array([(r0 * math.cos(k), .84, r0 * math.sin(k)), (r1 * math.cos(k), .84, r1 * math.sin(k)), (r0 * math.cos(k), 1, r0 * math.sin(k)), (r1 * math.cos(k), 1, r1 * math.sin(k))]).reshape(2, 2, 3); q = q[:, ::s]; m.malla(q, np.concatenate([np.broadcast_to(MARF * .88, (2, 2, 3)), np.ones((2, 2, 1))], -1))
    m.export('fx/fx_syle_torre.glb')
def caballo():
    m = M(); torno(m, base(MARF, MARF_D) + [(.20, .22, MARF), (.0, .225, MARF)])
    # cuello y cabeza: secciones elípticas a lo largo de una curva (z, y), radio alto, radio ancho
    S = [(-.03, .2, .19, .15), (-.075, .34, .185, .135), (-.09, .48, .17, .12), (-.06, .62, .16, .11), (.0, .73, .15, .105), (.09, .77, .13, .1), (.19, .73, .10, .085), (.28, .665, .078, .075), (.33, .63, .06, .06), (.345, .62, .001, .001)]
    n = 20; th = np.linspace(0, 2 * math.pi, n + 1)[:-1]; P = []; C = []
    Q = np.array([s[:2] for s in S]); D = np.gradient(Q, axis=0); D /= np.linalg.norm(D, axis=1)[:, None]
    for (z, y, h, w), (dz, dy) in zip(S, D):
        nz, ny = -dy, dz; P.append([(w * math.cos(t), y + h * math.sin(t) * ny, z + h * math.sin(t) * nz) for t in th]); C.append([np.r_[np.clip(MARF * (.9 + .1 * math.sin(t)), 0, 1), 1] for t in th])
    m.malla(np.array(P), np.array(C), True)
    for i in range(6):   # crin azul
        k = i / 5 * 4; j = int(min(k, 7)); f = k - j; z, y, h, w = [S[j][q] * (1 - f) + S[j + 1][q] * f for q in range(4)]; dz, dy = D[j]; nz, ny = -dy, dz
        c = np.array([0, y + h * .98 * ny, z + h * .98 * nz]); torno(m, [(q[0], q[1], AZUL if i % 2 else AZUL_L) for q in bola(0, .075, AZUL, 7, -90)], 10, tuple(c))
    for s in (-1, 1):
        torno(m, [(.045, 0, MARF), (.035, .06, MARF), (0, .14, AZUL_L)], 8, (s * .065, .84, -.0)); torno(m, bola(0, .024, NOCHE, 6, -90), 10, (s * .092, .775, .12)); torno(m, bola(0, .014, NOCHE, 6, -90), 8, (s * .05, .655, .315))
    m.export('fx/fx_syle_caballo.glb')
def rey():   # el gigante del súper: azul noche con oro
    m = M(); b = [(0, 0, NOCHE), (.31, 0, NOCHE), (.33, .05, NOCHE), (.33, .085, ORO), (.31, .115, ORO_L), (.25, .135, ORO), (.23, .17, AZUL)]
    torno(m, b + [(.14, .34, AZUL), (.105, .52, AZUL), (.19, .55, ORO_L), (.19, .58, ORO), (.10, .61, AZUL), (.13, .68, AZUL), (.19, .79, AZUL), (.205, .81, ORO), (.19, .83, ORO_L), (.10, .855, AZUL), (0, .87, AZUL)], 32)
    caja(m, (-.028, .86, -.024), (.028, 1.03, .024), ORO); caja(m, (-.08, .925, -.0235), (.08, .975, .0235), ORO_L); m.export('fx/fx_syle_rey.glb')
def corona():
    m = M(); n = 40; th = np.linspace(0, 2 * math.pi, n + 1)[:-1]; pico = .16 + .17 * np.abs(((th / (2 * math.pi) * 5) % 1) - .5) * 2
    for e, inv in ((1, 1), (.93, -1)):
        P = np.stack([np.stack([.3 * e * f * np.cos(th), y, .3 * e * f * np.sin(th)], -1) for f, y in ((1, np.zeros(n)), (1.02, np.full(n, .07)), (1.12, pico))])[::inv]; C = np.stack([np.broadcast_to(k, (n, 3)) for k in (ORO, ORO_L, ORO)])[::inv] * (1 if inv > 0 else .75)
        m.malla(P[::-1], np.concatenate([C[::-1], np.ones((3, n, 1))], -1), True)
    for i in range(5): t = i / 5 * 2 * math.pi; torno(m, bola(0, .04, AZUL_L, 7, -90), 10, (.336 * math.cos(t), .35, .336 * math.sin(t))); torno(m, bola(0, .03, AZUL, 7, -90), 10, (.31 * math.cos(t + .628), .07, .31 * math.sin(t + .628)))
    m.export('fx/fx_syle_corona.glb')
peon(); alfil(); torre(); caballo(); rey(); corona()
