# Animaciones de Syle (syle_rig.py). Ejes glTF: X = izquierda del personaje, Y = arriba, Z = delante.
# Brazos colgando: (X, -) los sube hacia delante; arm.R (Z, -) lo abre. El tablero (hand.L) se queda siempre casi nivelado.
X, Y, Z = (1, 0, 0), (0, 1, 0), (0, 0, 1)
def p(loc=(0, 0, 0), **kw):
    d = dict(kw); d['loc'] = loc; return d
def a(r=0.0, o=0.0, c=0.0, l=0.0, n=0.0):   # r = brazo derecho adelante, o = abrir, c = codo; l = sube el brazo del tablero, n = lo nivela
    return {'arm.R': [(X, -r), (Z, -o)], 'hand.R': [(X, -c)], 'arm.L': [(X, -l)], 'hand.L': [(X, l * .8 + n)]}
def g(r, l): return {'leg.R': [(X, -r)], 'leg.L': [(X, -l)]}
CLIPS = {
 # piensa la jugada: mira el tablero y vuelve a mirar al rival
 'idle': [
   (0.0, p(chest=[(X, 0)], head=[(X, 0)], **a(0, 1))),
   (0.9, p((0, 0.006, 0), chest=[(X, 1)], head=[(X, 7), (Y, 9)], **a(3, 3, 3, 2))),
   (1.7, p((0, 0.004, 0), chest=[(X, 1)], head=[(X, 6), (Y, 10)], **a(3, 3, 3, 2))),
   (2.6, p(chest=[(X, 0)], head=[(X, 0)], **a(0, 1))),
 ],
 'walk': [
   (0.0,  p(chest=[(Y, -3), (X, 3)], **g(22, -22), **a(-16, 2, 4, 1))),
   (0.18, p((0, 0.018, 0), chest=[(X, 3)], head=[(X, -2)], **g(0, 0), **a(0, 2, 4, 3))),
   (0.36, p(chest=[(Y, 3), (X, 3)], **g(-22, 22), **a(16, 2, 8, 1))),
   (0.54, p((0, 0.018, 0), chest=[(X, 3)], head=[(X, -2)], **g(0, 0), **a(0, 2, 4, 3))),
   (0.72, p(chest=[(Y, -3), (X, 3)], **g(22, -22), **a(-16, 2, 4, 1))),
 ],
 # básico «Jugada»: levanta la ficha y la planta delante (sale a ~0,22 s)
 'attack': [
   (0.0,  p(**a(0, 1))),
   (0.12, p((0, 0.012, -0.015), hips=[(Y, -7), (X, -3)], chest=[(X, -3)], head=[(Y, 6), (X, 5)], **a(58, 4, 22, 3))),
   (0.23, p((0, -0.012, 0.05), hips=[(Y, 9), (X, 6)], chest=[(X, 3)], head=[(Y, -7), (X, -4)], **g(9, -7), **a(40, 2, 6, 0))),
   (0.36, p((0, -0.01, 0.045), hips=[(Y, 8), (X, 5)], chest=[(X, 3)], head=[(Y, -6), (X, -3)], **g(9, -7), **a(38, 2, 6, 0))),
   (0.6,  p(**a(0, 1))),
 ],
 # súper «Jaque mate»: alza la mano al cielo y la baja: cae el rey
 'super': [
   (0.0,  p(**a(0, 1))),
   (0.3,  p((0, 0.035, 0), hips=[(X, -5)], chest=[(X, -3)], head=[(X, -10)], **a(84, 4, 24, 5))),
   (0.62, p((0, 0.03, 0), hips=[(X, -5)], chest=[(X, -3)], head=[(X, -10)], **a(88, 4, 24, 5))),
   (0.78, p((0, -0.02, 0.03), hips=[(X, 7)], chest=[(X, 4)], head=[(X, 3)], **a(48, 3, 6, 0))),
   (1.0,  p((0, -0.015, 0.025), hips=[(X, 6)], chest=[(X, 3)], head=[(X, 1)], **a(45, 3, 6, 0))),
   (1.25, p(**a(0, 1))),
 ],
 'cheer': [
   (0.0,  p(**a(0, 1))),
   (0.25, p((0, 0.06, 0), hips=[(X, -3)], chest=[(X, -2)], head=[(X, -8), (Z, 4)], **a(80, 4, 22, 4))),
   (0.48, p((0, 0, 0), head=[(X, 3)], **a(66, 4, 12, 0))),
   (0.72, p((0, 0.06, 0), hips=[(X, -3)], chest=[(X, -2)], head=[(X, -8), (Z, -4)], **a(80, 4, 22, 4))),
   (1.0,  p(**a(0, 1))),
 ],
}
INTERP = {}
