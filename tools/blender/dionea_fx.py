# Piezas de Dionea. Uso: python3.11 dionea_fx.py -- bestiario/assets/models → fx/fx_dionea_{rayo,mandibula,hojas}.glb
# rayo: aguja de luz verde a lo largo de Z (0 → 1, radio ~.05); mandibula: media boca con la bisagra en el origen, se abre hacia +Z (largo 1), cuenco hacia abajo y dientes hacia +Y (la de arriba es la misma girada 180° en Z);
# hojas: roseta en el suelo (radio ~.6).
import sys, os, math, numpy as np
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'cali_fx.py')).read().split('# semilla\n')[0])
V1, V2, V3, ROS, GRA, MOR, HUE, LUZ, BLA = C(.13, .36, .13), C(.33, .6, .16), C(.68, .85, .28), C(.93, .32, .42), C(.62, .08, .2), C(.4, .04, .15), C(.97, .95, .78), C(.45, 1, .3), C(.93, 1, .8)
def tubo(m, P, R, col, k=8):   # tubo por los puntos P con radio R (uno por punto) y color por punto
    P = np.array(P, float); R = np.array(R, float); t = np.gradient(P, axis=0); t /= np.linalg.norm(t, axis=1)[:, None]; a = np.cross(t, [0, 0, 1.0]); a[np.linalg.norm(a, axis=1) < .1] = [1, 0, 0]; a /= np.linalg.norm(a, axis=1)[:, None]; b = np.cross(t, a)
    f = np.linspace(0, 2 * math.pi, k, endpoint=False); m.malla(P[:, None] + R[:, None, None] * (np.cos(f)[None, :, None] * a[:, None] + np.sin(f)[None, :, None] * b[:, None]), np.array(col)[:, None] * np.ones((1, k, 1)), True)
# rayo
m = M(); v = np.linspace(0, 1, 9)
tubo(m, [(0, 0, q) for q in v], .05 * np.sin(np.pi * np.clip(v * .9 + .06, 0, 1)) ** .5, [BLA * (1 - q) + LUZ * q for q in v], 7)
for i in range(2):
    w = np.linspace(.04, .96, 16); a = w * 11 + i * math.pi; r = .075 * np.sin(np.pi * w) ** .6; tubo(m, np.stack([r * np.cos(a), r * np.sin(a), w], -1), .016 * np.sin(np.pi * w) ** .5 + .002, [V3 * (1 - q) + LUZ * q for q in w], 5)
m.export('fx/fx_dionea_rayo.glb')
# mandíbula: cuenco ovalado (por fuera verde con vetas, por dentro rosa) + borde + dientes
m = M(); nu, nv = 26, 9; a = np.linspace(0, 2 * math.pi, nu, endpoint=False); LA, AN = .52, .46
def borde(a): return np.stack([AN * np.sin(a) * (1 - .16 * np.cos(a)), np.zeros_like(a) + .05 * np.cos(a) ** 2, .5 + LA * -np.cos(a)], -1)
def cuenco(hondo, enc, c0, c1, inv):
    B = borde(a); q = np.linspace(0, 1, nv); P = []; K = []
    for t in q:
        r = math.cos(t * math.pi / 2) ** .7 if t < 1 else 0; ce = np.array([0, 0, .5]); L = ce + (B - ce) * r * enc; L[:, 1] = B[:, 1] * r - hondo * math.sin(t * math.pi / 2); P.append(L); vet = (.5 + .5 * np.cos(a * 9)) * (1 - t) * .35; K.append(c0 * (1 - t) + c1 * t + vet[:, None] * ((c1 - c0) * .8))
    P, K = np.array(P), np.clip(np.array(K), 0, 1); K[..., 3] = 1
    if inv: P, K = P[:, ::-1], K[:, ::-1]
    m.malla(P, K, True)
cuenco(.34, 1, V3, V1, False); cuenco(.29, .93, ROS, MOR, True)
B = borde(np.append(a, a[0])); tubo(m, B, np.full(len(B), .034), [V3] * len(B), 6)
for g in np.linspace(.55, 2 * math.pi - .55, 13):
    b0 = borde(np.array([g]))[0]; ce = np.array([0, 0, .5]); d = (b0 - ce) / np.linalg.norm(b0 - ce); L = .17 + .07 * (.5 - .5 * math.cos(g)); u = np.linspace(0, 1, 6)
    tubo(m, [b0 + d * (.05 * math.sin(t * 2.2)) + np.array([0, 1, 0]) * L * t for t in u], .032 * (1 - u) ** .8 + .002, [V3 * (1 - t) + HUE * t if t < .35 else HUE for t in u], 6)
for x, z in ((-.17, .42), (.14, .33), (.05, .62), (-.12, .72), (.19, .6)): huevo(m, .035, .05, (GRA, GRA), lambda P, x=x, z=z: P + [x, -.27 * (1 - (x / .43) ** 2 - ((z - .5) / .5) ** 2) - .01, z])
m.export('fx/fx_dionea_mandibula.glb')
# hojas del suelo
m = M()
for i in range(8): hoja(m, .62 if i % 2 else .5, .32, V1 if i % 2 else V2, V3, lambda P, i=i: rot(rot(P, 'x', 1.28 if i % 2 else 1.0), 'y', i * math.pi / 4) + [0, .02, 0], panza=.16)
m.export('fx/fx_dionea_hojas.glb')
