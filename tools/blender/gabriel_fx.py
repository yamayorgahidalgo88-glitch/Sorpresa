# Flecha de Gabriel (punta de corazón cosido, palo de madera y plumas rojas) y corazoncito de tela. Uso: python3 gabriel_fx.py bestiario/assets/models → fx/fx_gabriel_{flecha,corazon}.glb
# La flecha mide 1 y vuela hacia +Z, centrada; el corazón está de pie en XY, alto 1, centrado.
import sys, math, numpy as np
sys.argv, OUT = [sys.argv[0], sys.argv[1]], sys.argv[1]
src = open(__file__.replace('gabriel_fx', 'egis_fx')).read().split('def ancho')[0]; exec(src)
ROJO, ROJO_D, PALO, HILO = (np.array(c) for c in ((.72, .08, .13), (.45, .03, .08), (.36, .21, .13), (.97, .86, .74)))
def corazon(m, o, u, v, w, t, g):   # hinchado, con pespunte claro. o centro; u ancho, v alto, w grueso
    nt, nr = 48, 10; a = np.linspace(0, 2 * math.pi, nt, endpoint=False); hx = 16 * np.sin(a) ** 3 / 17; hy = (13 * np.cos(a) - 5 * np.cos(2 * a) - 2 * np.cos(3 * a) - np.cos(4 * a)) / 17 + .1
    for s in (1, -1):
        r = np.linspace(0, 1, nr)[:, None]; X, Y = hx * r * t, hy * r * t; Z = s * g * np.sqrt(np.clip(1 - r ** 2, 0, 1)) * np.ones((1, nt)); P = o + X[..., None] * u + Y[..., None] * v + Z[..., None] * w
        C = np.broadcast_to(ROJO, (nr, nt, 3)) * (.78 + .3 * (Y / t * .4 + .5))[..., None]; pes = (np.abs(r - .78) < .06) & (np.arange(nt) % 4 < 2); C = np.where(pes[..., None], HILO, C); C = np.where((r > .95)[..., None] * np.ones((nr, nt, 1), bool), ROJO_D, C)
        m.malla(P if s > 0 else P[:, ::-1], np.concatenate([np.clip(C if s > 0 else C[:, ::-1], 0, 1), np.ones((nr, nt, 1))], -1), True)
X, Y, Z = np.eye(3)
m = M(); a = np.linspace(0, 2 * math.pi, 12, endpoint=False); z = np.array([-.5, -.49, .32]); r = np.array([.0, .026, .026]); P = np.stack([np.stack([r[i] * np.cos(a), r[i] * np.sin(a), np.full(12, z[i])], -1) for i in range(3)])
m.malla(P, np.concatenate([np.broadcast_to(PALO, (3, 12, 3)) * (.85 + .25 * np.sin(a))[None, :, None], np.ones((3, 12, 1))], -1), True); corazon(m, Z * .36, Y, -Z, X, .17, .075); corazon(m, Z * .36, X, -Z, Y, .12, .06)
for k in range(4):   # plumas en cruz, cortadas en flecha
    d = np.array([math.cos(k * math.pi / 2 + math.pi / 4), math.sin(k * math.pi / 2 + math.pi / 4), 0]); n = np.cross(d, Z)
    q, l = np.meshgrid(np.linspace(0, 1, 5), np.linspace(0, 1, 10), indexing='ij'); zz = -.5 + l * .27 - q * .07; P = d * (.02 + q[..., None] * .115) + Z * zz[..., None]; C = np.where((np.floor(l * 5) % 2 == 0)[..., None], ROJO, ROJO_D)
    for s in (1, -1): Q = P + n * s * .008; m.malla(Q if s > 0 else Q[::-1], np.concatenate([C if s > 0 else C[::-1], np.ones((5, 10, 1))], -1))
m.export('fx/fx_gabriel_flecha.glb')
m = M(); corazon(m, np.array([0, .0, 0]), X, Y, Z, .52, .2); m.export('fx/fx_gabriel_corazon.glb')
