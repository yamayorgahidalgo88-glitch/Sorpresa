# Kairo Productor musical: levita como Kairo, pero mueve la cabeza al ritmo de la música (100 pulsos por minuto). Usa kairo_rig.py.
X, Y, Z = (1, 0, 0), (0, 1, 0), (0, 0, 1)
def beat(n, dt, f): return [(round(i * dt, 3), f(i)) for i in range(n + 1)]
CLIPS = {
 'idle': beat(8, .3, lambda i: {'loc': (0, .09 + (.02 if i % 4 in (1, 2) else -.01), 0), 'hips': [(Z, 2 if i % 4 < 2 else -2)], 'chest': [(X, 2 if i % 2 else 0)], 'head': [(X, 11 if i % 2 else -3), (Z, 5 if i % 4 < 2 else -5)]}),
 'walk': beat(4, .3, lambda i: {'loc': (0, .1 if i % 2 else .08, 0), 'head': [(X, 10 if i % 2 else -2)]}),
 'attack': [(0.0, {'loc': (0, .08, 0)}), (.15, {'loc': (0, .06, 0), 'chest': [(X, 5)], 'head': [(X, 16)]}), (.35, {'loc': (0, .1, 0), 'head': [(X, -6)]}), (.6, {'loc': (0, .08, 0)})],
 # súper: cabezazos fuertes al ritmo del bajo
 'super': [(0.0, {'loc': (0, .08, 0)}), (.18, {'loc': (0, .15, 0), 'head': [(X, -14)]}), (.34, {'loc': (0, .12, 0), 'chest': [(X, 6)], 'head': [(X, 20)]}), (.5, {'loc': (0, .15, 0), 'head': [(X, -12)]}), (.66, {'loc': (0, .12, 0), 'chest': [(X, 6)], 'head': [(X, 20)]}), (1.0, {'loc': (0, .08, 0)})],
 'cheer': [(0.0, {'loc': (0, .08, 0)}), (.3, {'loc': (0, .2, 0), 'root': [(Y, 120)], 'head': [(X, -10)]}), (.6, {'loc': (0, .24, 0), 'root': [(Y, 240)], 'head': [(X, 12)]}), (.9, {'loc': (0, .12, 0), 'root': [(Y, 360)], 'head': [(X, -8)]}), (1.2, {'loc': (0, .08, 0)})],
}
INTERP = {}
