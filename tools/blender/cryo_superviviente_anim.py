# Animaciones de Cryo Superviviente (cryo_superviviente_rig.py), mismos tiempos que cryo_anim.py. Ejes glTF: X = izquierda del personaje, Y = arriba, Z = delante.
# a(sube, junta): sube = grados que levanta el arma; junta = grados que la mete hacia el centro. h = lo mismo girando solo el puño (retroceso).
X, Y, Z = (1, 0, 0), (0, 1, 0), (0, 0, 1)
def a(up=0, j=0, h=0, upL=None, hL=None):
    upL = up if upL is None else upL; hL = h if hL is None else hL
    return {'arm.R': [(X, 0)], 'arm.L': [(X, 0)], 'hand.R': [(X, -h - up), (Y, j)], 'hand.L': [(X, -hL - upL), (Y, -j)]}   # solo giran los antebrazos (por el aro rosa), el hombro no se estira
def p(loc=(0, 0, 0), **kw):
    d = dict(kw); d['loc'] = loc; return d
CLIPS = {
 # reposo: respira por la máscara y vigila a los lados
 'idle': [
   (0.0, p(hips=[(Z, .8)], head=[(Y, 0)], **a(0, 3))),
   (0.7, p((0, .008, 0), chest=[(X, -2.5)], head=[(Y, 7), (X, 1)], **a(4, 4))),
   (1.4, p((0, .01, 0), hips=[(Z, -.8)], chest=[(X, -3)], head=[(Y, -7), (X, 2)], **a(5, 5))),
   (2.0, p(hips=[(Z, .8)], head=[(Y, 0)], **a(0, 3))),
 ],
 'walk': [
   (0.0,  p(hips=[(Y, 4), (X, 5)], chest=[(Y, -4)], **{'leg.R': [(X, -22)], 'leg.L': [(X, 22)]}, **a(5, 6, upL=1))),
   (0.17, p((0, .02, 0), hips=[(X, 5)], **{'leg.R': [(X, 0)], 'leg.L': [(X, 0)]}, **a(4, 6))),
   (0.34, p(hips=[(Y, -4), (X, 5)], chest=[(Y, 4)], **{'leg.R': [(X, 22)], 'leg.L': [(X, -22)]}, **a(1, 6, upL=5))),
   (0.51, p((0, .02, 0), hips=[(X, 5)], **{'leg.R': [(X, 0)], 'leg.L': [(X, 0)]}, **a(4, 6))),
   (0.68, p(hips=[(Y, 4), (X, 5)], chest=[(Y, -4)], **{'leg.R': [(X, -22)], 'leg.L': [(X, 22)]}, **a(5, 6, upL=1))),
 ],
 # básico: tres tiros (a 0,1 / 0,2 / 0,3 s): apunta y cada tiro levanta un arma
 'attack': [
   (0.0,  p(**a(0, 3))),
   (0.06, p((0, 0, .01), chest=[(X, 3)], **a(9, 16))),
   (0.12, p((0, 0, -.012), chest=[(X, -3)], **a(9, 16, h=16, hL=0))),
   (0.17, p(chest=[(X, 1)], **a(9, 16))),
   (0.22, p((0, 0, -.012), chest=[(X, -3)], **a(9, 16, h=0, hL=16))),
   (0.27, p(chest=[(X, 1)], **a(9, 16))),
   (0.32, p((0, 0, -.016), chest=[(X, -4)], **a(9, 16, h=14))),
   (0.5,  p(**a(0, 3))),
 ],
 # súper: se planta, echa el cuerpo atrás y suelta la ráfaga con las dos armas (sale a 0,5 s)
 'super': [
   (0.0,  p(**a(0, 3))),
   (0.32, p((0, -.012, -.02), chest=[(X, -7)], head=[(X, -5)], **a(-6, 10))),
   (0.47, p((0, -.012, .02), chest=[(X, 6)], head=[(X, 3)], **a(10, 20))),
   (0.54, p((0, -.005, -.04), chest=[(X, -6)], **a(12, 20, h=20))),
   (0.62, p((0, -.01, -.025), chest=[(X, -2)], **a(10, 20, h=5))),
   (0.7,  p((0, -.005, -.04), chest=[(X, -5)], **a(12, 20, h=17))),
   (0.95, p(**a(0, 3))),
 ],
 'cheer': [
   (0.0,  p(**a(0, 3))),
   (0.3,  p((0, .09, 0), head=[(X, -8)], **a(28, 0, h=22))),
   (0.5,  p((0, .015, 0), **a(20, 0, h=14))),
   (0.75, p((0, .09, 0), head=[(X, -8)], **a(28, 0, h=22))),
   (1.0,  p(**a(0, 3))),
 ],
}
INTERP = {}
