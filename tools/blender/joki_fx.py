# Bola de Joki: pelota de juguete a gajos rojos y crema con franja dorada y cara de sonrisa malvada. Uso: python3 joki_fx.py bestiario/assets/models → fx/fx_joki_bola.glb (radio .5, centrada)
import sys, math, numpy as np
sys.argv, OUT = [sys.argv[0], sys.argv[1]], sys.argv[1]
src = open(__file__.replace('joki_fx', 'egis_fx')).read().split('def ancho')[0]; exec(src)
m = M(); n1, n2 = 56, 96; A, H = np.meshgrid(np.linspace(0, math.pi, n1), np.linspace(0, 2 * math.pi, n2, endpoint=False), indexing='ij')
X, Y, Z = np.sin(A) * np.sin(H), np.cos(A), np.sin(A) * np.cos(H); P = np.stack([X, Y, Z], -1) * .5
C = np.where((np.floor(H / (2 * math.pi) * 8) % 2 == 0)[..., None], (.80, .07, .10), (.86, .84, .79)); C = np.where((np.abs(Y) < .15)[..., None], (1., .66, .12), C); C = np.where((np.abs(np.abs(Y) - .17) < .03)[..., None], (.25, .04, .08), C); C = np.where((np.abs(Y) > .93)[..., None], (1., .66, .12), C)
for s in (1, -1):   # cara por delante y por detrás
    f = Z * s > .35; x, y = X * s, Y - .02
    ojo = f & (np.hypot((np.abs(x) - .3) / .17, (y - .22) / .13) < 1) & (y < .22 + (np.abs(x) - .16) * .55); boca = f & (y < -.12 + x * x * .7) & (y > -.42 + x * x * 1.1); di = boca & (np.abs(((x * 5) % 1) - .5) * .28 + (y + .34 - x * x * .9) > .1)
    C = np.where(ojo[..., None] | boca[..., None], (.08, .03, .07), C); C = np.where(di[..., None], (.97, .96, .93), C)
C = np.clip(C * (.80 + .24 * Y + .10 * np.exp(-((X + .35) ** 2 + (Y - .6) ** 2) / .06))[..., None], 0, 1); m.malla(P, np.concatenate([C, np.ones((n1, n2, 1))], -1), True); m.export('fx/fx_joki_bola.glb')
