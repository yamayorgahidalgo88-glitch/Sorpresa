# Piezas de Amon-Ra. Uso: python3.11 amonra_fx.py -- bestiario/assets/models → fx/fx_amonra_{venda,vueltas,piramide,bloque,sol,luna,ojo,pluma,ra}.glb
# venda: látigo a lo largo de Z (0 → 1) con ondas; vueltas: vendas enrolladas a los pies (radio .5, alto ~.5); piramide: base 1×1 con 6 escalones y punta de oro, alto 1; bloque: cubo de piedra de lado 1;
# sol/luna/ojo/pluma/ra: planos que miran a +Z (radio o media altura ~.5).
import sys, os, math, numpy as np
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'dionea_fx.py')).read().split('# rayo\n')[0])
VE, VS, ARE, ARO, ARB, OR, ORL, NEG = C(.96, .86, .74), C(.72, .56, .46), C(.87, .68, .36), C(.62, .43, .2), C(.97, .84, .55), C(1, .72, .2), C(1, .92, .55), C(.05, .03, .1)
T2 = 2 * math.pi
def cinta(m, P, A, c0, c1):   # cinta: línea P con medio ancho A (vectores); un borde de cada color
    P, A = np.array(P, float), np.array(A, float); m.malla(np.stack([P - A, P, P + A]), np.stack([np.broadcast_to(c, (len(P), 4)) for c in (c1, c0, c1)]))
def trazo(m, P, w, col, z=0):   # trazo plano (XY) con ancho w (uno por punto)
    P = np.array(P, float); w = np.broadcast_to(w, len(P)); t = np.gradient(P, axis=0); t /= np.linalg.norm(t, axis=1)[:, None] + 1e-9; n = np.stack([-t[:, 1], t[:, 0]], -1) * w[:, None] / 2; Q = lambda X: np.c_[X, np.full(len(X), z)]
    m.malla(np.stack([Q(P - n), Q(P + n)]), np.broadcast_to(col, (2, len(P), 4)))
def disco(m, r, c0, c1, x=0, y=0, z=0, r0=0, k=40):
    a = np.linspace(0, T2, k + 1); f = lambda R: np.stack([x + R * np.cos(a), y + R * np.sin(a), np.full(k + 1, z)], -1); m.malla(np.stack([f(r0), f(r)]), np.stack([np.broadcast_to(c0, (k + 1, 4)), np.broadcast_to(c1, (k + 1, 4))]))
def dibujo(f):   # contorno oscuro detrás y el dibujo de oro delante
    m = M(); f(m, .05, NEG, -.004); f(m, 0, ORL, 0); return m
# venda
m = M(); v = np.linspace(0, 1, 34)
for g, e in ((0, 1), (1.9, .7)):
    o = .07 * e * np.sin(np.pi * v) ** .7; P = np.stack([o * np.sin(v * 15 + g), o * np.cos(v * 11 + g), v], -1); w = .05 * e * (1 - .35 * v); an = v * 5 + g; cinta(m, P, np.stack([w * np.cos(an), w * np.sin(an), 0 * v], -1), VE, VS)
m.export('fx/fx_amonra_venda.glb')
# vueltas
m = M(); a = np.linspace(0, T2 * 3.2, 90); q = a / a[-1]; r = .5 - .05 * q + .012 * np.sin(a * 2.3); P = np.stack([r * np.cos(a), .06 + .4 * q + .02 * np.sin(a * 1.7), r * np.sin(a)], -1); cinta(m, P, np.stack([0 * a, np.full(90, .052), 0 * a], -1), VE, VS)
for g in (.6, 3.4): u = np.linspace(0, 1, 8); cinta(m, np.stack([(.47 + .25 * u) * math.cos(g), .2 - .19 * u ** .6, (.47 + .25 * u) * math.sin(g) + .05 * np.sin(u * 6)], -1), np.stack([0 * u - .04 * math.sin(g), 0 * u, 0 * u + .04 * math.cos(g)], -1), VE, VS)
m.export('fx/fx_amonra_vueltas.glb')
def caja(m, x0, x1, y0, y1, z0, z1, c, luz=1):
    f = lambda A, k: m.malla(np.array(A, float).reshape(2, 2, 3), np.broadcast_to(np.clip(c * [k, k, k, 1], 0, 1), (2, 2, 4)))
    f([x0, y0, z1, x1, y0, z1, x0, y1, z1, x1, y1, z1], 1); f([x0, y0, z0, x1, y0, z0, x0, y1, z0, x1, y1, z0], .7); f([x0, y0, z0, x0, y0, z1, x0, y1, z0, x0, y1, z1], .84); f([x1, y0, z0, x1, y0, z1, x1, y1, z0, x1, y1, z1], .78); f([x0, y1, z0, x1, y1, z0, x0, y1, z1, x1, y1, z1], 1.22)
# pirámide lisa con 5 hiladas; una esquina mira a la cámara (girada 45°): cara izquierda clara, derecha oscura, punta de oro
m = M(); D, N = .62, 5; esq = [np.array([D * math.sin(g), 0, D * math.cos(g)]) for g in (0, math.pi / 2, math.pi, 3 * math.pi / 2)]; luz = [.66, .55, .8, 1.06]; cima = np.array([0, 1, 0.]); pto = lambda e, t: e * (1 - t) + cima * t
for s in range(4):
    a, b = esq[s], esq[(s + 1) % 4]; K = luz[s]; tono = lambda c, k=1: np.clip(c * [K * k, K * k, K * k, 1], 0, 1); cara = lambda t0, t1, c0, c1, u0=0, u1=1, z=1.0: m.malla(np.stack([np.stack([pto(a + (b - a) * u, t) * [z, 1, z] for u in (u0, u1)]) for t in (t0, t1)]), np.stack([np.broadcast_to(c0, (2, 4)), np.broadcast_to(c1, (2, 4))]))
    for i in range(N):
        t0, t1 = .76 * i / N, .76 * (i + 1) / N; cara(t0, t1, tono(ARE, .94), tono(ARB)); cara(t1 - .016, t1, tono(ARO), tono(ARO), z=1.006)
        for u in (np.arange(.5 if i % 2 else .25, 1, .5) if i < 4 else []): cara(t0, t1, tono(ARO), tono(ARO), u - .012, u + .012, 1.006)
    cara(.76, 1, tono(OR), tono(ORL, 1.1), z=1.03)
m.export('fx/fx_amonra_piramide.glb')
m = M(); caja(m, -.5, .5, -.5, .5, -.5, .5, ARE); m.export('fx/fx_amonra_bloque.glb')
# sol con 12 rayos y luna negra con borde de luz (corona)
m = M()
for i in range(12):
    g = i * T2 / 12; L = .5 if i % 2 == 0 else .42; d, n = np.array([math.cos(g), math.sin(g)]), np.array([-math.sin(g), math.cos(g)]); trazo(m, [d * .3, d * (.3 + (L - .3) * .5), d * L], [.11, .07, .002], OR, -.003)
disco(m, .33, ORL, OR, k=36); disco(m, .2, C(1, 1, .86), ORL, z=.002, k=30); m.export('fx/fx_amonra_sol.glb')
m = M(); disco(m, .47, C(1, .8, .35, 0) if 0 else np.array([1, .75, .3, .85]), np.array([1, .5, .1, 0]), r0=.35, z=-.002); disco(m, .365, ORL, ORL, r0=.33, z=-.001); disco(m, .345, NEG, C(.1, .06, .18), z=0); m.export('fx/fx_amonra_luna.glb')
# símbolos
def ojo(m, e, c, z):   # ojo de Horus
    u = np.linspace(0, 1, 15); trazo(m, np.stack([-.44 + .88 * u, .26 + .13 * np.sin(np.pi * u ** .8)], -1), .07 + e, c, z); trazo(m, np.stack([-.4 + .84 * u, .04 + .15 * np.sin(np.pi * u)], -1), .055 + e, c, z); trazo(m, np.stack([-.4 + .84 * u, .04 - .1 * np.sin(np.pi * u)], -1), .055 + e, c, z); disco(m, .095 + e / 2, c, c, 0, .07, z, k=18)
    trazo(m, [(-.08, -.05), (-.1, -.2), (-.13, -.38)], [.07 + e, .06 + e, .02 + e], c, z); a = np.linspace(0, 1, 22); g = a * 6.6; r = .15 * (1 - a * .72); trazo(m, np.concatenate([[(.08, -.05), (.17, -.2)], np.stack([.3 + r * np.sin(g - .6) * 1, -.22 - r * np.cos(g - .6)], -1)]), .045 + e, c, z)
def pluma(m, e, c, z):   # pluma de Shu: hoja maciza con el eje oscuro y dos cortes
    u = np.linspace(0, 1, 22); eje = lambda t: np.stack([.02 + .16 * np.clip(t - .55, 0, 1) ** 1.6, -.5 + t * .98], -1); w = np.where(u < .2, .035, .035 + .3 * np.sin(np.pi * np.clip((u - .2) / .8, 0, 1) ** .8) ** .75); trazo(m, eje(u), w + e * (w > .0) * 1.3, c, z)
    if not e:
        t = np.linspace(.22, .9, 12); trazo(m, eje(t), .022 * (1 - .6 * t), NEG, z + .002)
        for s, a in ((1, .36), (-1, .5), (1, .64), (-1, .74)): q = eje(np.array([a, a + .09])); trazo(m, [q[0], q[1] + [s * .17, .02]], [.006, .035], NEG, z + .002)
def ra(m, e, c, z):   # disco de Ra con la cobra
    disco(m, .2 + e / 2, c, c, 0, .18, z, k=30); disco(m, .34 + e / 2, c, c, 0, .18, z, r0=.28 - e / 2, k=34)
    u = np.linspace(0, 1, 22); trazo(m, np.stack([.3 * np.sin(u * 5.4) * (1 - u * .35) * (.35 + u), -.14 - .34 * u], -1), .075 * (1 - u * .6) + e, c, z); trazo(m, [(-.45, -.02), (-.34, -.1), (0, -.14), (.34, -.1), (.45, -.02)], [.03 + e, .07 + e, .08 + e, .07 + e, .03 + e], c, z)
for n, f in (('ojo', ojo), ('pluma', pluma), ('ra', ra)): dibujo(f).export(f'fx/fx_amonra_{n}.glb')
