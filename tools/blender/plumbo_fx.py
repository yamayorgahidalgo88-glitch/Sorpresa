# Piezas de Plumbo. Uso: blender -b -P plumbo_fx.py -- bestiario/assets/models → fx/fx_plumbo_{bala,mira,laser}.glb
# bala: de latón, mide 1 y vuela hacia +Z; mira: cruz roja de pie en XY, 1 de ancho, centrada; laser: hilo de 1 de largo desde el origen hacia +Z (se estira en Z).
import sys, os, math, numpy as np
a = sys.argv[sys.argv.index('--') + 1:]; sys.argv = ['x', a[0]]
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'egis_fx.py')).read().split('def ancho')[0]); OUT = a[0]
def tubo(m, z, r, cols, n=14):
    t = np.linspace(0, 2 * math.pi, n, endpoint=False); z, r = np.array(z, float), np.array(r, float)
    P = np.stack([r[:, None] * np.cos(t), r[:, None] * np.sin(t), z[:, None] * np.ones(n)], -1); C = np.array(cols, float)[:, None, :] * np.ones((1, n, 1)); C[..., :3] = np.clip(C[..., :3] * (.82 + .3 * np.sin(t))[None, :, None], 0, 1); m.malla(P, C, True)
L, LO, PL, PO = (.93, .68, .24, 1), (.6, .38, .1, 1), (.62, .64, .7, 1), (.36, .37, .44, 1)
m = M(); tubo(m, [-.5, -.499, -.44, -.439, -.4, -.399, .08, .1, .101, .25, .38, .46, .5], [0, .17, .17, .13, .13, .17, .17, .15, .14, .125, .085, .04, 0], [LO, L, L, LO, LO, L, L, LO, PL, PL, PL, PO, PO]); m.export('fx/fx_plumbo_bala.glb')
def anillo(m, r0, r1, col, a0=0, a1=2 * math.pi, n=48):
    t = np.linspace(a0, a1, n); R = np.array([r0, r1]); P = np.stack([R[:, None] * np.cos(t), R[:, None] * np.sin(t), np.zeros((2, n))], -1); m.malla(P, np.broadcast_to(np.array(col, float), (2, n, 4)))
def barra(m, x0, y0, x1, y1, w, col, z=.0):
    d = np.array([x1 - x0, y1 - y0]); d /= np.linalg.norm(d); q = np.array([-d[1], d[0]]) * w / 2; A, B = np.array([x0, y0]), np.array([x1, y1]); m.malla(np.array([[[*(A - q), z], [*(A + q), z]], [[*(B - q), z], [*(B + q), z]]]), np.broadcast_to(np.array(col, float), (2, 2, 4)))
R1, R2 = (1, .16, .14, 1), (.32, .02, .04, .8)
m = M(); anillo(m, .345, .425, R2)
for k in range(4): c, s = [(1, 0), (0, 1), (-1, 0), (0, -1)][k]; barra(m, c * .19, s * .19, c * .5, s * .5, .075, R2)
def frente(P): return P + np.array([0, 0, .004])
v0 = len(m.v); anillo(m, .36, .41, R1)
for k in range(4): c, s = [(1, 0), (0, 1), (-1, 0), (0, -1)][k]; barra(m, c * .2, s * .2, c * .49, s * .49, .045, R1)
anillo(m, 0, .035, (1, .85, .5, 1), n=20)
m.v = [(x, y, z + (.004 if i >= v0 else 0)) for i, (x, y, z) in enumerate(m.v)]; m.export('fx/fx_plumbo_mira.glb')
m = M(); n = 8; t = np.linspace(0, 2 * math.pi, n, endpoint=False)
for r, col in ((.5, (1, .1, .1, .35)), (.2, (1, .62, .55, 1))): P = np.stack([np.stack([r * np.cos(t), r * np.sin(t), np.full(n, z)], -1) for z in (0., 1.)]); m.malla(P, np.broadcast_to(np.array(col, float), (2, n, 4)), True)
m.export('fx/fx_plumbo_laser.glb')
