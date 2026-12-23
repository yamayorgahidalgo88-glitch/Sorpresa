# Animaciones de Treason (treason_rig.py). Ejes glTF: X = izquierda del personaje, Y = arriba, Z = delante. arm.R: (X, -) sube, (Y, +) barre hacia dentro, (Y, -) abre hacia fuera.
X, Y, Z = (1, 0, 0), (0, 1, 0), (0, 0, 1)
def p(loc=(0, 0, 0), **kw):
    d = dict(kw); d['loc'] = loc; return d
def a(up=0.0, giro=0.0, m=0.0, mg=0.0): return {'arm.R': [(Y, giro), (X, -up)], 'hand.R': [(X, -m), (Y, mg)]}
def g(r, l): return {'leg.R': [(X, -r)], 'leg.L': [(X, -l)]}
CLIPS = {
 # abanica las cartas y te mira de reojo
 'idle': [
   (0.0, p(**a())),
   (0.7, p((0, 0.006, 0), chest=[(X, -1)], head=[(Z, 3), (Y, -5)], **a(4, 4, 0, 8))),
   (1.3, p((0, 0.003, 0), chest=[(X, 0)], head=[(Z, 3), (Y, -6)], **a(2, 0, 0, -6))),
   (1.9, p((0, 0.006, 0), chest=[(X, -1)], head=[(Z, 1), (Y, -2)], **a(4, 4, 0, 6))),
   (2.6, p(**a())),
 ],
 'walk': [
   (0.0,  p(chest=[(Y, -4), (X, 3)], **g(24, -24), **a(2))),
   (0.18, p((0, 0.018, 0), chest=[(X, 3)], head=[(X, -2)], **g(0, 0), **a(6))),
   (0.36, p(chest=[(Y, 4), (X, 3)], **g(-24, 24), **a(2))),
   (0.54, p((0, 0.018, 0), chest=[(X, 3)], head=[(X, -2)], **g(0, 0), **a(6))),
   (0.72, p(chest=[(Y, -4), (X, 3)], **g(24, -24), **a(2))),
 ],
 # básico «Baraja»: recoge el brazo hacia dentro y suelta el abanico de tres cartas (salen a ~0,22 s)
 'attack': [
   (0.0,  p(**a())),
   (0.12, p((0, 0.01, -0.01), hips=[(Y, 12)], chest=[(Y, 8), (X, -2)], head=[(Y, -14)], **a(12, 30, 0, 20))),
   (0.23, p((0, -0.008, 0.045), hips=[(Y, -12), (X, 4)], chest=[(Y, -10), (X, 3)], head=[(Y, 16)], **g(10, -8), **a(10, -32, 10, -28))),
   (0.36, p((0, -0.006, 0.04), hips=[(Y, -11), (X, 4)], chest=[(Y, -9), (X, 3)], head=[(Y, 15)], **g(10, -8), **a(8, -30, 8, -24))),
   (0.6,  p(**a())),
 ],
 # súper: se encoge, da una vuelta entera soltando cartas doradas a los ocho lados y saluda
 'super': [
   (0.0,  p(**a())),
   (0.18, p((0, -0.02, 0), hips=[(Y, 24)], chest=[(X, 5)], head=[(X, 4)], **a(4, 24))),
   (0.30, p((0, 0.05, 0), hips=[(Y, -80)], chest=[(X, -2)], **a(22, -34))),
   (0.40, p((0, 0.08, 0), hips=[(Y, -180)], chest=[(X, -3)], **a(26, -40))),
   (0.50, p((0, 0.05, 0), hips=[(Y, -280)], chest=[(X, -2)], **a(24, -36))),
   (0.62, p((0, 0.0, 0), hips=[(Y, -360)], chest=[(X, 3)], head=[(X, -2)], **a(34, -20))),
   (0.9,  p((0, 0.0, 0), hips=[(Y, -360)], chest=[(X, -3)], head=[(X, -6)], **a(40, -14, 0, 10))),
   (1.2,  p(hips=[(Y, -360)], **a())),
 ],
 'cheer': [
   (0.0,  p(**a())),
   (0.25, p((0, 0.06, 0), hips=[(X, -3)], chest=[(X, -2)], head=[(X, -6), (Z, 5)], **a(34, -14, 0, 14))),
   (0.48, p((0, 0, 0), head=[(X, 3)], **a(20, 0, 0, -10))),
   (0.72, p((0, 0.06, 0), hips=[(X, -3)], chest=[(X, -2)], head=[(X, -6), (Z, -5)], **a(34, -14, 0, 14))),
   (1.0,  p(**a())),
 ],
}
INTERP = {}
