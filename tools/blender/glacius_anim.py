# Animaciones de Glacius (glacius_rig.py). Ejes glTF: X = izquierda del personaje, Y = arriba, Z = delante.
# arm.R lleva el bazuca (rígido): (X, -) levanta la boca del cañón. Es pesado y lento.
X, Y, Z = (1, 0, 0), (0, 1, 0), (0, 0, 1)
def p(loc=(0, 0, 0), **kw):
    d = dict(kw); d['loc'] = loc; return d
def a(bz=0.0, l=0.0, ly=0.0):   # bz = inclinación del bazuca; l = brazo izquierdo abajo/arriba
    return {'arm.R': [(X, bz)], 'arm.L': [(Z, -l), (Y, -ly)]}
CLIPS = {
 'idle': [
   (0.0, p(chest=[(X, 0)], head=[(X, 0)], **a(0, 4))),
   (1.2, p((0, 0.012, 0), chest=[(X, -3)], head=[(X, 3)], **a(-3, 7))),
   (2.4, p(chest=[(X, 0)], head=[(X, 0)], **a(0, 4))),
 ],
 # andar de pingüino: se balancea de lado a lado
 'walk': [
   (0.0,  p(hips=[(Z, 7)], **{'leg.R': [(X, -18)], 'leg.L': [(X, 18)]}, **a(0, 10))),
   (0.2,  p((0, 0.02, 0), hips=[(Z, 0)], **{'leg.R': [(X, 0)], 'leg.L': [(X, 0)]}, **a(0, 6))),
   (0.4,  p(hips=[(Z, -7)], **{'leg.R': [(X, 18)], 'leg.L': [(X, -18)]}, **a(0, 10))),
   (0.6,  p((0, 0.02, 0), hips=[(Z, 0)], **{'leg.R': [(X, 0)], 'leg.L': [(X, 0)]}, **a(0, 6))),
   (0.8,  p(hips=[(Z, 7)], **{'leg.R': [(X, -18)], 'leg.L': [(X, 18)]}, **a(0, 10))),
 ],
 # básico: apunta, dispara el obús (~0,25 s) y el retroceso le echa atrás
 'attack': [
   (0.0,  p(**a(0, 4))),
   (0.2,  p((0, -0.012, 0), chest=[(X, 6)], **a(-10, 14))),
   (0.28, p((0, 0.0, -0.06), chest=[(X, -12)], head=[(X, -5)], **a(-22, 26))),
   (0.45, p((0, 0.0, -0.035), chest=[(X, -6)], **a(-12, 16))),
   (0.7,  p(**a(0, 4))),
 ],
 # súper: se agacha, apunta al cielo y lanza el decreto (~0,55 s)
 'super': [
   (0.0,  p(**a(0, 4))),
   (0.35, p((0, -0.03, 0), chest=[(X, 8)], head=[(X, 6)], **a(-12, 30))),
   (0.55, p((0, 0.04, -0.04), chest=[(X, -16)], head=[(X, -14)], **a(-42, 55))),
   (0.75, p((0, 0.0, -0.02), chest=[(X, -10)], head=[(X, -8)], **a(-38, 45))),
   (1.1,  p(**a(0, 4))),
 ],
 'cheer': [
   (0.0,  p(**a(0, 4))),
   (0.3,  p((0, 0.08, 0), head=[(X, -8)], **a(-25, 60))),
   (0.5,  p((0, 0.02, 0), **a(-10, 40))),
   (0.75, p((0, 0.08, 0), head=[(X, -8)], **a(-25, 60))),
   (1.0,  p(**a(0, 4))),
 ],
}
INTERP = {}
