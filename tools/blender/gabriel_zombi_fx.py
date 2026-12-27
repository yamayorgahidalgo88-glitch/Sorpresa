# Efectos de Gabriel Infectado: la jeringuilla que lanza (líquido verde con burbujas, émbolo y aguja) y un corazón podrido cosido que gotea.
# Uso: python3.11 -I gabriel_zombi_fx.py bestiario/assets/models → fx/fx_gabz_{jeringa,corazon}.glb. La jeringuilla mide 1 y vuela hacia +Z, centrada; el corazón está de pie en XY, alto 1, centrado.
import sys, math, numpy as np
sys.argv, OUT = [sys.argv[0], sys.argv[1]], sys.argv[1]
src = open(__file__.replace('gabriel_zombi_fx', 'egis_fx')).read().split('def ancho')[0]; exec(src)
X, Y, Z = np.eye(3); TAU = 2 * math.pi
def torno(m, perfil, col, n=20, a=1.):   # [(z, radio)] → pieza de revolución; col(i, z, ang) → color
    t = np.linspace(0, TAU, n, endpoint=False); P = np.stack([np.stack([r * np.cos(t), r * np.sin(t), np.full(n, z)], -1) for z, r in perfil]); C = np.stack([np.stack([np.append(np.clip(np.array(col(i, z, q)) * (.78 + .34 * max(0, math.sin(q + .6))), 0, 1), a) for q in t]) for i, (z, r) in enumerate(perfil)]); m.malla(P, C, True)
def bola(m, c, r, col, n=10):
    u = np.linspace(0, math.pi, n); t = np.linspace(0, TAU, n * 2, endpoint=False); D = np.stack([np.stack([np.sin(q) * np.cos(t), np.sin(q) * np.sin(t), np.full(len(t), np.cos(q))], -1) for q in u]); C = np.clip(np.array(col) * (.72 + .4 * np.clip(D[..., 1:2] * .7 + D[..., :1] * .4, 0, 1)), 0, 1); m.malla(np.array(c) + D * r, np.concatenate([C, np.ones(C.shape[:2] + (1,))], -1), True)
GRIS, OSC, VERDE, CLARO, AGUA = (.72, .74, .78), (.36, .38, .44), (.34, .86, .10), (.80, 1, .45), (.40, .78, .70)
m = M(); k = lambda c: (lambda *_: c)
torno(m, [(-.5, .0), (-.5, .13), (-.468, .13), (-.468, .0)], k(GRIS)); torno(m, [(-.468, .042), (-.30, .042)], k(OSC)); torno(m, [(-.31, .0), (-.31, .165), (-.28, .165), (-.28, .0)], k(GRIS))   # émbolo y apoyo de los dedos
torno(m, [(-.28, .0), (-.28, .108), (-.18, .108), (-.16, .108), (.12, .108), (.12, .0)], lambda i, z, q: AGUA if i < 3 else tuple(np.array(VERDE) * (1.12 if math.sin(q * 3 + 1) > .2 else .92)))   # tubo: arriba vacío, abajo líquido
for z in (-.12, -.05, .02, .09): torno(m, [(z - .006, .109), (z - .006, .114), (z + .006, .114), (z + .006, .109)], k(OSC))   # rayas de medida
torno(m, [(.12, .0), (.12, .122), (.155, .122), (.20, .05), (.235, .045), (.235, .0)], k(GRIS)); torno(m, [(.235, .024), (.42, .018), (.5, .0008)], k((.86, .88, .93)))
for i, (z, q) in enumerate(((-.09, .7), (.0, 2.0), (.06, .9), (-.03, 3.6), (.05, 4.9), (-.1, 5.4))): bola(m, (.104 * math.cos(q), .104 * math.sin(q), z), .026 + .006 * (i % 3), CLARO, 7)
bola(m, (0, -.018, .5), .03, VERDE, 8); m.export('fx/fx_gabz_jeringa.glb')
VD, VO, HILO = np.array((.42, .62, .16)), np.array((.10, .22, .07)), np.array((.93, .90, .72))
m = M(); nt, nr, t0, g = 56, 14, .52, .2; a = np.linspace(0, TAU, nt, endpoint=False); hx = 16 * np.sin(a) ** 3 / 17; hy = (13 * np.cos(a) - 5 * np.cos(2 * a) - 2 * np.cos(3 * a) - np.cos(4 * a)) / 17 + .1
for s in (1, -1):
    r = np.linspace(0, 1, nr)[:, None]; x, y = hx * r * t0, hy * r * t0; z = s * g * np.sqrt(np.clip(1 - r ** 2, 0, 1)) * np.ones((1, nt)); P = np.stack([x, y, z], -1)
    man = np.sin(x * 17 + 1) * np.sin(y * 15 + 2) > .42; C = np.broadcast_to(VD, (nr, nt, 3)) * (.78 + .34 * (y / t0 * .5 + .5))[..., None]; C = np.where(man[..., None], np.array((.62, .16, .24)), C); C = np.where((r > .95)[..., None] * np.ones((nr, nt, 1), bool), VO, C)
    m.malla(P if s > 0 else P[:, ::-1], np.concatenate([np.clip(C if s > 0 else C[:, ::-1], 0, 1), np.ones((nr, nt, 1))], -1), True)
def barra(m, p, q, r, col, n=7):   # palito entre dos puntos
    p, q = np.array(p, float), np.array(q, float); e = (q - p) / np.linalg.norm(q - p); u = np.cross(e, Z if abs(e[2]) < .9 else X); u /= np.linalg.norm(u); v = np.cross(e, u); t = np.linspace(0, TAU, n, endpoint=False)
    P = np.stack([c + k * r * (np.cos(t)[:, None] * u + np.sin(t)[:, None] * v) for c, k in ((p, .3), (p + e * r, 1), (q - e * r, 1), (q, .3))]); m.malla(P, np.concatenate([np.broadcast_to(np.array(col), P.shape), np.ones(P.shape[:2] + (1,))], -1), True)
prof = lambda y: g * math.sqrt(max(0, 1 - (y / (.205 if y > 0 else .468)) ** 2)); L = [.12, .04, -.05, -.14, -.23, -.31]
for i in range(len(L) - 1): barra(m, (0, L[i], prof(L[i])), (0, L[i + 1], prof(L[i + 1])), .011, HILO)
for i, y in enumerate(L[:-1]): d = .075 - .006 * i; barra(m, (-d, y - .045 + .02 * (i % 2), prof(y - .04) * .96), (d, y - .035 - .02 * (i % 2), prof(y - .04) * .96), .015, HILO)   # costura
t = np.linspace(0, TAU, 14, endpoint=False)
for x, y, l, r in ((-.2, -.10, .24, .04), (.15, -.20, .3, .048), (.29, .02, .18, .034)):   # baba que le cae: fina arriba y gorda en la gota
    H = np.linspace(0, 1, 12); R = [r * (.55 * min(1, q * 8) if q < .62 else .55 + .55 * math.sin((q - .62) / .38 * math.pi * .72)) if q < .97 else .001 for q in H]; P = np.stack([np.stack([x + k * np.cos(t), np.full(14, y - l * q), .11 + k * np.sin(t)], -1) for q, k in zip(H, R)])[:, ::-1]
    C = np.array((.36, .86, .10)) * (.8 + .3 * np.sin(t)[::-1])[None, :, None] * np.ones((12, 14, 1)); m.malla(P, np.concatenate([np.clip(C, 0, 1), np.ones((12, 14, 1))], -1), True)
m.export('fx/fx_gabz_corazon.glb')
