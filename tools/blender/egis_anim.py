# Animaciones de Egis (egis_rig.py). Ejes glTF: X = izquierda del personaje, Y = arriba, Z = delante.
# Brazos colgando: (X, -) los sube hacia delante. arm.R (Z, -) y arm.L (Z, +) los abren. chest (Y, +) adelanta el hombro derecho.
X, Y, Z = (1, 0, 0), (0, 1, 0), (0, 0, 1)
def p(loc=(0, 0, 0), **kw):
    d = dict(kw); d['loc'] = loc; return d
def a(r=0.0, l=0.0, o=0.0, cr=0.0, cl=0.0):   # r/l = brazo adelante; o = abrir; cr/cl = codo
    return {'arm.R': [(X, -r), (Z, -o)], 'arm.L': [(X, -l), (Z, o)], 'hand.R': [(X, -cr)], 'hand.L': [(X, -cl)]}
def g(r, l): return {'leg.R': [(X, -r)], 'leg.L': [(X, -l)]}
CLIPS = {
 'idle': [
   (0.0, p(chest=[(X, 0)], head=[(X, 0)], **a(0, 0, 2))),
   (1.2, p((0, 0.008, 0), chest=[(X, -2)], head=[(X, 2)], **a(3, 3, 6))),
   (2.4, p(chest=[(X, 0)], head=[(X, 0)], **a(0, 0, 2))),
 ],
 # paso pesado de caballero
 'walk': [
   (0.0,  p(chest=[(Y, -3), (X, 3)], **g(20, -20), **a(-14, 14, 3))),
   (0.21, p((0, 0.02, 0), chest=[(X, 3)], **g(0, 0), **a(0, 0, 3))),
   (0.42, p(chest=[(Y, 3), (X, 3)], **g(-20, 20), **a(14, -14, 3))),
   (0.63, p((0, 0.02, 0), chest=[(X, 3)], **g(0, 0), **a(0, 0, 3))),
   (0.84, p(chest=[(Y, -3), (X, 3)], **g(20, -20), **a(-14, 14, 3))),
 ],
 # básico: carga el puño atrás y lo suelta recto (impacto a ~0,22 s)
 'attack': [
   (0.0,  p(**a(0, 0, 2))),
   (0.13, p((0, -0.01, -0.03), hips=[(Y, -12)], chest=[(Y, -8), (X, -3)], head=[(Y, 14)], **a(-28, 16, 4, 25, 15))),
   (0.22, p((0, -0.01, 0.1), hips=[(Y, 14), (X, 4)], chest=[(Y, 8), (X, 3)], head=[(Y, -16)], **g(14, -10), **a(72, -14, 0, 8, 10))),
   (0.34, p((0, -0.01, 0.09), hips=[(Y, 13), (X, 4)], chest=[(Y, 7), (X, 3)], head=[(Y, -14)], **g(14, -10), **a(68, -12, 0, 8, 10))),
   (0.6,  p(**a(0, 0, 2))),
 ],
 # súper: alza los dos puños y los clava: salen los escudos (~0,5 s)
 'super': [
   (0.0,  p(**a(0, 0, 2))),
   (0.3,  p((0, 0.05, 0), hips=[(X, -5)], chest=[(X, -4)], head=[(X, -8)], **a(75, 75, 18, 20, 20))),
   (0.5,  p((0, -0.03, 0.03), hips=[(X, 7)], chest=[(X, 4)], head=[(X, 4)], **a(38, 38, 8, 10, 10))),
   (0.85, p((0, -0.02, 0.02), hips=[(X, 5)], chest=[(X, 3)], head=[(X, 0)], **a(42, 42, 10, 10, 10))),
   (1.15, p(**a(0, 0, 2))),
 ],
 'cheer': [
   (0.0,  p(**a(0, 0, 2))),
   (0.3,  p((0, 0.07, 0), hips=[(X, -3)], chest=[(X, -3)], head=[(X, -8)], **a(85, 0, 6, 25, 0))),
   (0.5,  p((0, 0.01, 0), **a(65, 0, 6, 20, 0))),
   (0.75, p((0, 0.07, 0), hips=[(X, -3)], chest=[(X, -3)], head=[(X, -8)], **a(85, 0, 6, 25, 0))),
   (1.0,  p(**a(0, 0, 2))),
 ],
}
INTERP = {}
