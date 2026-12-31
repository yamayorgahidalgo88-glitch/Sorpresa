# Animaciones de Datura: siempre flotando (V = altura); la mano derecha lleva la llama y las cuatro manos de sombra se mueven solas. Ejes glTF: X = izquierda del personaje, Y = arriba, Z = delante.
import math
X, Y, Z = (1, 0, 0), (0, 1, 0), (0, 0, 1); V = .1
S = lambda t: math.sin(2 * math.pi * t)
def k(y=0, z=0, cad=0, giro=0, lado=0, pecho=0, tor=0, cab=0, cy=0, cz=0, fa=0, fz=0, bL=0, bR=0, fL=0, fR=0, mL=0, mR=0, pL=0, pR=0, u=0, d=0, U=0, D=0, uf=0, df=0, UF=0, DF=0, e=0):
    # b = subir el brazo; f = adelante; m = muñeca hacia arriba; p = pierna atrás. Sombras: u/d = subir las de arriba/abajo (brazo), U/D = sus garras, uf/df/UF/DF = llevarlas adelante; e = desfase izquierda-derecha
    r = {'loc': (0, V + y, z), 'hips': [(X, cad), (Y, giro), (Z, lado)], 'chest': [(X, pecho), (Y, tor)], 'head': [(X, cab), (Y, cy), (Z, cz)], 'falda': [(X, fa), (Z, fz)],
         'arm.L': [(Z, bL), (Y, -fL)], 'arm.R': [(Z, -bR), (Y, fR)], 'hand.L': [(Z, mL)], 'hand.R': [(Z, -mR)], 'leg.L': [(X, pL)], 'leg.R': [(X, pR)]}
    for l, q in (('L', 1), ('R', -1)):
        r['som.' + l + 'U'] = [(Z, q * (u + e * q)), (Y, -q * uf)]; r['garra.' + l + 'U'] = [(Z, q * (U - e * q)), (Y, -q * UF)]; r['som.' + l + 'D'] = [(Z, q * (d - e * q)), (Y, -q * df)]; r['garra.' + l + 'D'] = [(Z, q * (D + e * q)), (Y, -q * DF)]
    return r
def flota(dur, amp, n=8, **o):
    R = []
    for i in range(n + 1):
        t = i / n; R.append((dur * t, k(y=amp * S(t), lado=o.get('lado', 1.2) * S(t + .25), cad=o.get('cad', 0), cab=o.get('cab', 0) + 1.5 * S(t + .1), cz=1.6 * S(t + .3), fa=o.get('fa', 0) + 3 * S(t - .2), fz=2 * S(t), bL=4 + 5 * S(t - .1), mL=6 * S(t - .25), bR=3 * S(t - .15), mR=3 * S(t - .3),
            pL=o.get('p', 2) + 4 * S(t - .15), pR=o.get('p', 2) + 4 * S(t - .3), u=o.get('u', 0) + 7 * S(t - .2), U=9 * S(t - .38), d=o.get('d', 0) + 7 * S(t - .45), D=9 * S(t - .62), uf=o.get('at', 0) + 5 * S(t - .3), df=o.get('at', 0) + 5 * S(t - .55), e=5 * S(t + .1))))
    return R
FIN = dict(bL=4, pL=2, pR=2)
CLIPS = {
 'idle': flota(2.8, .022), 'walk': flota(.95, .026, lado=2.5, cad=8, cab=-6, fa=9, p=13, at=-14),
 # básico: junta la llama y clava las manos de sombra hacia abajo (la mano del suelo sale a ~0,26 s)
 'attack': [(0, k(**FIN)), (.13, k(y=.025, z=-.02, cad=-4, pecho=-3, cab=-4, bR=20, mR=10, bL=16, u=20, U=16, d=16, D=12, uf=-6, df=-6, fa=-3, pL=8, pR=6)), (.26, k(y=-.01, z=.035, cad=7, pecho=5, cab=2, bR=-6, fR=26, mR=-10, bL=2, fL=20, u=-20, U=-24, d=-14, D=-14, uf=22, df=20, UF=14, DF=12, fa=5, pL=2, pR=9)),
            (.4, k(y=.0, z=.025, cad=4, pecho=3, cab=1, bR=-3, fR=16, mR=-5, bL=3, fL=12, u=-14, U=-16, d=-9, D=-9, uf=14, df=13, UF=9, DF=8, fa=2, pL=3, pR=6)), (.66, k(**FIN))],
 # agarrón (pasiva): las cuatro manos se cierran por delante y aprietan
 'attack2': [(0, k(**FIN)), (.12, k(y=.02, z=-.03, cad=-4, cab=-3, bR=12, bL=14, u=10, d=10, uf=-22, df=-22, UF=-10, DF=-10, pL=6, pR=8)), (.3, k(z=.05, cad=6, pecho=4, cab=-3, bR=6, fR=18, bL=8, fL=18, u=-4, d=6, uf=46, df=44, UF=52, DF=50, fa=5, pL=6, pR=10)),
             (.55, k(z=.045, cad=5, pecho=4, cab=-2, bR=5, fR=16, bL=7, fL=16, u=-2, d=4, uf=42, df=40, UF=58, DF=56, fa=4, pL=6, pR=9)), (.8, k(z=.045, cad=5, pecho=4, cab=-2, bR=5, fR=16, bL=7, fL=16, u=-4, d=6, uf=45, df=43, UF=54, DF=52, fa=4, pL=6, pR=9)), (1.15, k(**FIN))],
 # súper: se encoge con la llama, sube y abre las cuatro manos (las sombras nacen a ~0,5 s)
 'super': [(0, k(**FIN)), (.24, k(y=-.05, cad=7, pecho=6, cab=7, bR=-8, fR=24, bL=-6, fL=24, u=-22, U=-20, d=-14, D=-16, uf=26, df=22, UF=18, DF=16, fa=-6, pL=-4, pR=-4)), (.48, k(y=.08, cad=-6, pecho=-5, cab=-9, bR=34, mR=16, bL=44, mL=18, u=20, U=10, d=30, D=18, uf=-8, df=-8, fa=8, pL=14, pR=18)),
           (.72, k(y=.07, cad=-5, pecho=-4, cab=-7, bR=30, mR=12, bL=38, mL=12, u=17, U=17, d=24, D=26, uf=-4, df=-4, fa=5, pL=11, pR=14)), (1.0, k(y=.055, cad=-3, pecho=-3, cab=-5, bR=24, mR=8, bL=30, mL=8, u=20, U=16, d=19, D=14, fa=3, pL=8, pR=11)), (1.35, k(**FIN))],
 # celebración: vuelta en el aire y las cuatro manos arriba
 'cheer': [(0, k(**FIN)), (.2, k(y=.04, giro=70, bL=22, bR=12, cab=-4, u=12, d=14, fa=9, pL=8, pR=12)), (.45, k(y=.11, giro=180, bL=34, bR=22, cab=-6, u=24, U=14, d=28, D=14, fa=12, pL=12, pR=16)), (.7, k(y=.1, giro=290, bL=32, bR=28, cab=-6, u=28, U=20, d=34, D=20, fa=9, pL=9, pR=12)),
           (.9, k(y=.08, giro=360, bL=30, bR=30, cab=-7, cz=5, u=26, U=26, d=34, D=26, fa=3, pL=8, pR=12)), (1.25, k(giro=360, **FIN))],
}
INTERP = {}
