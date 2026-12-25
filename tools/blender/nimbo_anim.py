# Animaciones de Nimbo: nunca pisa el suelo. V = altura de vuelo. Alas: wing.L (Z +) sube, wing.R (Z -) sube.
import math
X, Y, Z = (1, 0, 0), (0, 1, 0), (0, 0, 1); V = .26
S = lambda t: math.sin(2 * math.pi * t)
def k(y=0, z=0, body=0, giro=0, head=0, hy=0, ala=0, punta=None, tail=0, ty=0, pf=0, pb=0):
    punta = ala * .55 if punta is None else punta
    return {'loc': (0, V + y, z), 'body': [(X, body), (Z, giro)], 'head': [(X, head), (Y, hy)], 'tail1': [(X, tail), (Y, ty)], 'tail2': [(X, tail), (Y, ty * 1.3)],
            'wing.L': [(Z, ala)], 'wing.R': [(Z, -ala)], 'wtip.L': [(Z, punta)], 'wtip.R': [(Z, -punta)],
            'legF.L': [(X, pf)], 'legF.R': [(X, pf * .8)], 'legB.L': [(X, pb)], 'legB.R': [(X, pb * .8)]}
def vuelo(dur, aleteos, amp, n=8, **o):   # aletea: el cuerpo sube cuando las alas bajan
    R = []; N = aleteos * n
    for i in range(N + 1):
        t = i / N; f = aleteos * t; R.append((dur * t, k(y=.035 * S(f - .3) + .02 * S(t), ala=-6 + amp * S(f), punta=amp * .6 * S(f - .16), head=2.5 * S(f + .1) + o.get('head', 0), hy=4 * S(t),
            tail=4 * S(f - .2), ty=9 * S(t), pf=5 * S(f - .1) + o.get('pf', 4), pb=5 * S(f - .25) + o.get('pb', 6), body=o.get('body', -3) + 1.5 * S(f), giro=o.get('giro', 0) * S(t))))
    return R
CLIPS = {
 'idle': vuelo(1.8, 3, 24), 'walk': vuelo(.8, 2, 30, body=7, head=-5, pf=12, pb=16, giro=2),
 # básico: coge aire echándose atrás y sopla la nube (sale a ~0,22 s)
 'attack': [(0.0, k(ala=-6)), (.12, k(y=.03, z=-.06, body=-11, head=-9, ala=26, tail=6, pf=-6)), (.22, k(y=.0, z=.08, body=8, head=7, ala=-24, tail=-6, pf=12, pb=10)), (.34, k(y=.01, z=.05, body=4, head=4, ala=-12)), (.52, k(ala=-6))],
 # súper: sube, encoge las patas, cae de panza (toca el suelo a ~0,72 s), rebota y vuelve a volar
 'super': [(0.0, k(ala=-6)), (.14, k(y=-.06, body=-4, ala=30)), (.32, k(y=.42, body=-10, head=-6, ala=-26, pf=16, pb=18, tail=6)), (.52, k(y=.6, body=2, head=4, ala=30, pf=22, pb=24, tail=-6)),
           (.72, k(y=-V - .07, body=2, head=5, ala=34, punta=26, pf=-12, pb=-14, tail=9)), (.84, k(y=-V - .07, body=1, head=7, ala=28, punta=10, pf=-10, pb=-12, tail=4)), (1.02, k(y=.1, body=-5, head=-4, ala=-26, tail=-5, pf=8, pb=8)), (1.2, k(y=-.02, ala=14)), (1.35, k(ala=-6))],
 'cheer': [(0.0, k(ala=-6)), (.18, k(y=.14, giro=9, head=-7, ala=28, ty=10)), (.36, k(y=.04, ala=-24)), (.54, k(y=.14, giro=-9, head=-7, ala=28, ty=-10)), (.72, k(y=.04, ala=-24)), (.9, k(ala=-6))],
}
INTERP = {}
