# Animaciones de Carl Galáctico (sk_carl_galaxia_rig.py): las de Carl, con los aros girando despacio y los dados flotando a los lados. Ejes glTF: X = izquierda del personaje, Y = arriba, Z = delante. Brazos: (X, -) sube hacia delante; arm.R (Z, -) abre, arm.L (Z, +) abre. dadoA/dadoB: los dos dados que flotan sobre su mano.
X, Y, Z = (1, 0, 0), (0, 1, 0), (0, 0, 1)
def p(loc=(0, 0, 0), **kw): d = dict(kw); d['loc'] = loc; return d
def a(r=0.0, o=0.0, l=0.0, ol=0.0, c=0.0, cl=0.0): r, l = (min(v, 62) for v in (r, l)); return {   # con el dado de la manga, más de 62° se estiraría
  'arm.R': [(X, -r), (Z, -o)], 'hand.R': [(X, -c)], 'arm.L': [(X, -l), (Z, ol)], 'hand.L': [(X, -cl)]}
def g(r, l): return {'leg.R': [(X, -r)], 'leg.L': [(X, -l)]}
def d(k, m=0.0): return {'dadoA': [(Y, k), (X, m)], 'dadoB': [(Y, -k), (X, -m)]}
CLIPS = {
 # hace bailar los dados sobre la mano y ladea la cabeza como si contara
 'idle': [(i * .325, p((0, .006 if i % 2 else 0, 0), chest=[(X, 1 if i % 2 else 0)], head=[(Z, [0, 3, 5, 3, 0, -3, -5, -3, 0][i]), (Y, [0, 4, 7, 4, 0, -3, -6, -3, 0][i])], **a(2 if i % 2 else 0, 1, 3 if i % 2 else 0, 0, 0, 3 if i % 4 == 1 else 0), **d(i * 45))) for i in range(9)],
 'walk': [
   (0.0,  p(chest=[(Y, -5), (X, 3)], head=[(Z, 3)], **g(24, -24), **a(-14, 2, 8), **d(0))), (0.18, p((0, .02, 0), chest=[(X, 3)], head=[(X, -2)], **g(0, 0), **a(0, 3, 0), **d(45))),
   (0.36, p(chest=[(Y, 5), (X, 3)], head=[(Z, -3)], **g(-24, 24), **a(14, 2, -6), **d(90))), (0.54, p((0, .02, 0), chest=[(X, 3)], head=[(X, -2)], **g(0, 0), **a(0, 3, 0), **d(135))), (0.72, p(chest=[(Y, -5), (X, 3)], head=[(Z, 3)], **g(24, -24), **a(-14, 2, 8), **d(180)))],
 # básico: carga el brazo atrás y lanza los dados de la mano (salen a ~0,22 s)
 'attack': [
   (0.0,  p(**a(), **d(0))), (0.11, p((0, .012, -.02), hips=[(Y, -12), (X, -4)], chest=[(Y, -8), (X, -4)], head=[(Y, 14)], **g(-6, 8), **a(16, 6, -34, 8, 8, 10), **d(60))),
   (0.22, p((0, -.01, .05), hips=[(Y, 14), (X, 7)], chest=[(Y, 10), (X, 5)], head=[(Y, -18), (X, -6)], **g(12, -10), **a(-22, 8, 74, 6, 0, -6), **d(180, 120))),
   (0.36, p((0, -.008, .045), hips=[(Y, 12), (X, 6)], chest=[(Y, 8), (X, 4)], head=[(Y, -15), (X, -4)], **g(12, -10), **a(-18, 8, 62, 6, 0, -4), **d(270, 60))), (0.6, p(**a(), **d(360)))],
 # súper: agita el dado con los dos brazos, lo tira hacia arriba y se queda mirando qué número sale
 'super': [
   (0.0,  p(**a(), **d(0))), (0.14, p((0, -.02, 0), hips=[(X, 6)], chest=[(X, 6)], head=[(X, 10)], **g(8, 8), **a(38, 0, 34, 0, 20, 10), **d(90))),
   (0.24, p((0, -.014, 0), hips=[(X, 5), (Z, 4)], chest=[(X, 6)], head=[(X, 9), (Z, 6)], **g(8, 8), **a(50, 0, 26, 0, 14, 10), **d(180))), (0.34, p((0, -.02, 0), hips=[(X, 6), (Z, -4)], chest=[(X, 6)], head=[(X, 9), (Z, -6)], **g(8, 8), **a(36, 0, 40, 0, 20, 10), **d(270))),
   (0.50, p((0, .07, 0), hips=[(X, -5)], chest=[(X, -7)], head=[(X, -16)], **g(-6, -6), **a(120, 14, 72, 22, 0, 26), **d(450, 90))), (0.85, p((0, .0, 0), hips=[(X, -3)], chest=[(X, -5)], head=[(X, -18)], **a(96, 16, 60, 24, 0, 24), **d(630, 180))),
   (1.05, p((0, -.012, .04), hips=[(X, 7)], chest=[(X, 6)], head=[(X, -4)], **g(10, -8), **a(58, 4, 62, 4, 0, 0), **d(720, 270))), (1.35, p(**a(), **d(720, 360)))],
 'cheer': [
   (0.0,  p(**a(), **d(0))), (0.22, p((0, .07, 0), hips=[(X, -3)], head=[(Z, 9)], **a(105, 18, 66, 26, 0, 22), **d(120))), (0.45, p((0, 0, 0), chest=[(X, 3)], head=[(Z, 0)], **g(6, 6), **a(80, 14, 52, 18, 0, 14), **d(240))),
   (0.68, p((0, .07, 0), hips=[(X, -3)], head=[(Z, -9)], **a(105, 18, 66, 26, 0, 22), **d(360))), (1.0, p(**a(), **d(480)))],
}
for c in CLIPS.values():   # los aros giran un poco con el cuerpo: solo se mecen
    T = c[-1][0]
    for t, q in c:
        import math; k = math.sin(t / T * 2 * math.pi); q['orbA'] = [(Z, 3 * k)]; q['orbB'] = [(Z, -5 * k), (X, 4 * k)]
INTERP = {}
