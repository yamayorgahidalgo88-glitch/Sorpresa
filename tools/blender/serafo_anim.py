# Animaciones de Serafo (serafo_rig.py). Ejes glTF: X = izquierda del personaje, Y = arriba, Z = delante. Alas: wing.R (Y, +) y wing.L (Y, -) las echan atrás.
X, Y, Z = (1, 0, 0), (0, 1, 0), (0, 0, 1)
def p(loc=(0, 0, 0), **kw): d = dict(kw); d['loc'] = loc; return d
def al(k, u=0): return {'wing.R': [(Y, -k), (Z, u)], 'wing.L': [(Y, k), (Z, -u)]}      # k > 0 abre hacia los lados; u sube la punta
def br(f=0, i=0, o=0, c=0): return {'arm.L': [(X, -f), (Y, -i), (Z, o)], 'hand.L': [(X, -c)]}   # izquierda: adelante, hacia dentro, abrir, codo
def li(f=0, y=0): return {'arm.R': [(X, -f)], 'hand.R': [(Y, y)]}
def g(r, l): return {'leg.R': [(X, -r)], 'leg.L': [(X, -l)]}
CLIPS = {
 # flota un poco sobre los pies, respira y pliega las alas
 'idle': [
   (0.0, p(chest=[(X, 0)], head=[(X, 0), (Z, 0)], **al(0), **br(), **li())),
   (0.7, p((0, .006, 0), chest=[(X, -1.5)], head=[(X, 1), (Z, 2)], **al(9, 4), **br(4, 0, 2), **li(2))),
   (1.4, p((0, .009, 0), chest=[(X, -2)], head=[(X, 1.5), (Z, 1)], **al(3, 1), **br(5, 0, 3), **li(3))),
   (2.1, p((0, .005, 0), chest=[(X, -1)], head=[(X, 1), (Z, -2)], **al(9, 4), **br(3, 0, 2), **li(2))),
   (2.8, p(chest=[(X, 0)], head=[(X, 0), (Z, 0)], **al(0), **br(), **li())),
 ],
 'walk': [
   (0.0,  p(chest=[(Y, -3), (X, 2)], **g(17, -17), **al(4, 0), **br(-9), **li(2))),
   (0.2,  p((0, .022, 0), chest=[(X, 2)], **g(0, 0), **al(14, 6), **br(), **li())),
   (0.4,  p(chest=[(Y, 3), (X, 2)], **g(-17, 17), **al(4, 0), **br(10), **li(-2))),
   (0.6,  p((0, .022, 0), chest=[(X, 2)], **g(0, 0), **al(14, 6), **br(), **li())),
   (0.8,  p(chest=[(Y, -3), (X, 2)], **g(17, -17), **al(4, 0), **br(-9), **li(2))),
 ],
 # básico: lleva la mano a las cuerdas y las rasga hacia fuera; la nota sale a ~0,2 s
 'attack': [
   (0.0,  p(**al(0), **br(), **li())),
   (0.1,  p((0, 0, -.01), hips=[(Y, -7)], chest=[(Y, -6), (X, -2)], head=[(Y, 8), (X, 3)], **al(-6, -2), **br(42, 26, 0, 40), **li(5))),
   (0.2,  p((0, .008, .03), hips=[(Y, 8)], chest=[(Y, 6), (X, 2)], head=[(Y, -8), (X, -2)], **al(20, 9), **br(50, -8, 10, 18), **li(9))),
   (0.32, p((0, .008, .025), hips=[(Y, 7)], chest=[(Y, 5), (X, 2)], head=[(Y, -7)], **al(16, 7), **br(42, -10, 12, 12), **li(7))),
   (0.55, p(**al(0), **br(), **li())),
 ],
 # arranque de ronda: se eleva, abre las alas del todo y suelta la gran explosión musical (~0,55 s)
 'super': [
   (0.0,  p(**al(0), **br(), **li())),
   (0.28, p((0, -.012, 0), hips=[(X, 4)], chest=[(X, 4), (Y, -6)], head=[(X, 8)], **al(-10, -4), **br(40, 26, 0, 40), **li(3))),
   (0.55, p((0, .075, .01), hips=[(X, -4)], chest=[(X, -5), (Y, 5)], head=[(X, -10)], **g(-8, -5), **al(32, 16), **br(58, -14, 26, 6), **li(12))),
   (0.95, p((0, .085, .01), hips=[(X, -4)], chest=[(X, -4), (Y, 3)], head=[(X, -9)], **g(-9, -6), **al(24, 10), **br(52, -12, 24, 6), **li(11))),
   (1.35, p(**al(0), **br(), **li())),
 ],
 # celebración: da un concierto balanceándose
 'cheer': [
   (0.0,  p(**al(0), **br(20, 10, 0, 25), **li(4))),
   (0.25, p((0, .035, 0), hips=[(Z, 4)], chest=[(Z, 3), (X, -3)], head=[(Z, 6), (X, -5)], **al(20, 9), **br(46, -8, 10, 15), **li(9))),
   (0.5,  p((0, 0, 0), chest=[(X, 0)], head=[(Z, 0)], **al(4, 0), **br(42, 22, 0, 36), **li(5))),
   (0.75, p((0, .035, 0), hips=[(Z, -4)], chest=[(Z, -3), (X, -3)], head=[(Z, -6), (X, -5)], **al(20, 9), **br(46, -8, 10, 15), **li(9))),
   (1.0,  p(**al(0), **br(20, 10, 0, 25), **li(4))),
 ],
}
INTERP = {}
