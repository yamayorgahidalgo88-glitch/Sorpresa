# E.I.V. musical: flota al ritmo (100 pulsos por minuto) y el piloto mueve la cabeza como un DJ.
import math
X, Y, Z = (1, 0, 0), (0, 1, 0), (0, 0, 1); H = .06
def k(ship=(), pilot=(), y=0, z=0): return {'ship': list(ship) or [(X, 0)], 'pilot': list(pilot) or [(X, 0)], 'loc': (0, H + y, z)}
def beat(n, dt, f): return [(round(i * dt, 3), f(i)) for i in range(n + 1)]
CLIPS = {
 'idle': beat(8, .3, lambda i: k([(Z, 3 if i % 4 < 2 else -3)], [(X, 10 if i % 2 else -3), (Z, (4 if i % 8 < 4 else -4))], .02 if i % 2 else -.01)),
 'walk': beat(4, .2, lambda i: k([(X, 7), (Z, 3 if i % 4 < 2 else -3)], [(X, 7 if i % 2 else -3)], .01 if i % 2 else -.005)),
 # toca un acorde: el morro baja, golpe de graves (~0,18 s) y rebote
 'attack': [(0.0, k()), (.1, k([(X, 7)], [(X, 9)], -.02)), (.18, k([(X, -7)], [(X, -6)], .02, -.04)), (.34, k([(X, 2)], [(X, 5)], 0, -.01)), (.55, k())],
 # súper: sube girando como un vinilo y al bajar suelta el bajo (0,75 s)
 'super': [(0.0, k()), (.2, k([(Y, 90), (X, -4)], [(Z, 6)], .08)), (.4, k([(Y, 180)], [(Z, -6)], .12)), (.6, k([(Y, 270), (X, 4)], [(X, -6)], .13)), (.75, k([(Y, 360), (X, 9)], [(X, 11)], .05)), (.9, k([(Y, 360), (X, -4)], [(X, -5)], .07)), (1.05, k([(Y, 360), (X, 3)], [(X, 9)], .04)), (1.25, k([(Y, 360)]))],
 'cheer': [(0.0, k()), (.18, k([(Y, 90), (Z, 6)], [(X, 10)], .08)), (.36, k([(Y, 180)], [(X, -5)], .02)), (.54, k([(Y, 270), (Z, -6)], [(X, 10)], .08)), (.72, k([(Y, 360)]))],
}
INTERP = {'walk': 'LINEAR'}
