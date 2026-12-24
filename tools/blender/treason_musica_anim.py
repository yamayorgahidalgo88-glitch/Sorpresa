# Animaciones de Treason Jeque musical: mismos tiempos que treason_anim.py (el combate no cambia), con el vinilo en la mano y moviendo la cabeza al ritmo.
X, Y, Z = (1, 0, 0), (0, 1, 0), (0, 0, 1)
def p(loc=(0, 0, 0), **kw): d = dict(kw); d['loc'] = loc; return d
def a(up=0.0, giro=0.0, m=0.0, mg=0.0): return {'arm.R': [(Y, giro), (X, -up)], 'hand.R': [(X, -m), (Y, mg)]}
def g(r, l): return {'leg.R': [(X, -r)], 'leg.L': [(X, -l)]}
CLIPS = {
 'idle': [(round(i * .325, 3), p((0, .005 if i % 2 else 0, 0), chest=[(X, 1 if i % 2 else 0)], head=[(X, 5 if i % 2 else -1), (Z, 2 if i % 4 < 2 else -2)], **a(3 if i % 2 else 0, 0 if i % 4 < 2 else -4))) for i in range(9)],
 'walk': [
   (0.0,  p(chest=[(Y, -3), (X, 2)], **g(17, -17), **a(1))), (0.18, p((0, .016, 0), chest=[(X, 2)], **g(0, 0), **a(4))),
   (0.36, p(chest=[(Y, 3), (X, 2)], **g(-17, 17), **a(1))), (0.54, p((0, .016, 0), chest=[(X, 2)], **g(0, 0), **a(4))), (0.72, p(chest=[(Y, -3), (X, 2)], **g(17, -17), **a(1)))],
 # básico: lanza vinilos (salen a ~0,22 s)
 'attack': [
   (0.0,  p(**a())), (0.12, p((0, .01, -.01), hips=[(Y, 12)], chest=[(Y, 8), (X, -2)], head=[(Y, -9)], **a(8, 6))),
   (0.23, p((0, -.006, .04), hips=[(Y, -12), (X, 3)], chest=[(Y, -10), (X, 3)], head=[(Y, 10)], **g(7, -6), **a(8, -30, 8))),
   (0.36, p((0, -.005, .035), hips=[(Y, -11), (X, 3)], chest=[(Y, -9), (X, 3)], head=[(Y, 9)], **g(7, -6), **a(7, -28, 6))), (0.6, p(**a()))],
 # súper: una vuelta entera soltando discos de oro
 'super': [
   (0.0,  p(**a())), (0.18, p((0, -.015, 0), hips=[(Y, 24)], chest=[(X, 4)], head=[(X, 3)], **a(3, 4))),
   (0.30, p((0, .05, 0), hips=[(Y, -80)], **a(16, -34))), (0.40, p((0, .08, 0), hips=[(Y, -180)], **a(20, -40))), (0.50, p((0, .05, 0), hips=[(Y, -280)], **a(18, -36))),
   (0.62, p((0, 0, 0), hips=[(Y, -360)], chest=[(X, 3)], **a(24, -22))), (0.9, p((0, 0, 0), hips=[(Y, -360)], chest=[(X, -3)], head=[(X, -4)], **a(30, -20))), (1.2, p(hips=[(Y, -360)], **a()))],
 'cheer': [
   (0.0,  p(**a())), (0.25, p((0, .06, 0), hips=[(X, -3)], head=[(X, -4), (Z, 4)], **a(26, -18))), (0.48, p((0, 0, 0), head=[(X, 5)], **a(14, -8))),
   (0.72, p((0, .06, 0), hips=[(X, -3)], head=[(X, -4), (Z, -4)], **a(26, -18))), (1.0, p(**a()))],
}
INTERP = {}
