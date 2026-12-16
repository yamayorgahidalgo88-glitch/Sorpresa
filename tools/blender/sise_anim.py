# Animaciones de Sise. Ejes glTF: X = izquierda del personaje, Y = arriba, Z = delante.
# El modelo está en pose en T: en todas las poses los brazos bajan primero (BAJA) y luego se mueven.
# Brazo derecho = serpiente (arm.R/hand.R); brazo izquierdo = ala de plumas (arm.L/hand.L). (X, -n) lleva el brazo hacia delante.
X, Y, Z = (1, 0, 0), (0, 1, 0), (0, 0, 1)
BAJA = 66
def p(aR=(), hR=(), aL=(), hL=(), **kw):
    d = {'arm.R': [(Z, BAJA)] + list(aR), 'hand.R': list(hR) or [(X, 0)], 'arm.L': [(Z, -BAJA)] + list(aL), 'hand.L': list(hL) or [(X, 0)]}
    d.update(kw); return d
WALK = [
  (0.0,  p(aR=[(X, 16)], aL=[(X, -16)], **{'leg.R': [(X, -26)], 'leg.L': [(X, 26)], 'hips': [(Y, 5)], 'loc': (0, 0, 0)})),
  (0.16, p(**{'leg.R': [(X, 0)], 'leg.L': [(X, 0)], 'hips': [(Y, 0)], 'loc': (0, 0.025, 0)})),
  (0.32, p(aR=[(X, -16)], aL=[(X, 16)], **{'leg.R': [(X, 26)], 'leg.L': [(X, -26)], 'hips': [(Y, -5)], 'loc': (0, 0, 0)})),
  (0.48, p(**{'leg.R': [(X, 0)], 'leg.L': [(X, 0)], 'hips': [(Y, 0)], 'loc': (0, 0.025, 0)})),
  (0.64, p(aR=[(X, 16)], aL=[(X, -16)], **{'leg.R': [(X, -26)], 'leg.L': [(X, 26)], 'hips': [(Y, 5)], 'loc': (0, 0, 0)})),
]
CLIPS = {
 # reposo natural: brazos algo separados y con el codo flexionado, balanceo suave desfasado; la serpiente olfatea y el ala se ahueca
 'idle': [
   (0.0, p(aR=[(Z, -12.0), (X, -10.0)], hR=[(X, -15.5), (Y, 0.0)], aL=[(Z, 9.1), (X, -2.2)], hL=[(X, -11.6), (Z, -2.9)], chest=[(X, 3.0), (Y, 0.8)], head=[(Y, 4.2), (X, -0.0)], loc=(0, 0.0, 0))),
   (0.3, p(aR=[(Z, -9.9), (X, -5.8)], hR=[(X, -13.0), (Y, 10.0)], aL=[(Z, 9.4), (X, -2.8)], hL=[(X, -15.6), (Z, -5.8)], chest=[(X, 4.8), (Y, 1.9)], head=[(Y, 4.9), (X, -1.4)], loc=(0, 0.0042, 0))),
   (0.6, p(aR=[(Z, -9.0), (X, -4.0)], hR=[(X, -15.7), (Y, 0.0)], aL=[(Z, 11.2), (X, -6.4)], hL=[(X, -20.9), (Z, -5.3)], chest=[(X, 5.5), (Y, 1.8)], head=[(Y, 2.7), (X, -2.0)], loc=(0, 0.006, 0))),
   (0.9, p(aR=[(Z, -9.9), (X, -5.8)], hR=[(X, -22.1), (Y, -10.0)], aL=[(Z, 13.5), (X, -11.0)], hL=[(X, -24.6), (Z, -1.7)], chest=[(X, 4.8), (Y, 0.8)], head=[(Y, -1.1), (X, -1.4)], loc=(0, 0.0042, 0))),
   (1.2, p(aR=[(Z, -12.0), (X, -10.0)], hR=[(X, -28.5), (Y, -0.0)], aL=[(Z, 14.9), (X, -13.8)], hL=[(X, -24.4), (Z, 2.9)], chest=[(X, 3.0), (Y, -0.8)], head=[(Y, -4.2), (X, -0.0)], loc=(0, 0.0, 0))),
   (1.5, p(aR=[(Z, -14.1), (X, -14.2)], hR=[(X, -31.0), (Y, 10.0)], aL=[(Z, 14.6), (X, -13.2)], hL=[(X, -20.4), (Z, 5.8)], chest=[(X, 1.2), (Y, -1.9)], head=[(Y, -4.9), (X, 1.4)], loc=(0, -0.0042, 0))),
   (1.8, p(aR=[(Z, -15.0), (X, -16.0)], hR=[(X, -28.3), (Y, 0.0)], aL=[(Z, 12.8), (X, -9.6)], hL=[(X, -15.1), (Z, 5.3)], chest=[(X, 0.5), (Y, -1.8)], head=[(Y, -2.7), (X, 2.0)], loc=(0, -0.006, 0))),
   (2.1, p(aR=[(Z, -14.1), (X, -14.2)], hR=[(X, -21.9), (Y, -10.0)], aL=[(Z, 10.5), (X, -5.0)], hL=[(X, -11.4), (Z, 1.7)], chest=[(X, 1.2), (Y, -0.8)], head=[(Y, 1.1), (X, 1.4)], loc=(0, -0.0042, 0))),
   (2.4, p(aR=[(Z, -12.0), (X, -10.0)], hR=[(X, -15.5), (Y, -0.0)], aL=[(Z, 9.1), (X, -2.2)], hL=[(X, -11.6), (Z, -2.9)], chest=[(X, 3.0), (Y, 0.8)], head=[(Y, 4.2), (X, 0.0)], loc=(0, -0.0, 0))),
 ],
 'walk': WALK,
 # básico: la serpiente sale disparada del brazo derecho y el ala lanza las dos plumas (salida ~0,2 s)
 'attack': [
   (0.0, p()),
   (0.1, p(aR=[(X, 30)], hR=[(X, 20)], aL=[(X, 25), (Z, 30)], hL=[(Z, 30)], chest=[(Y, -14)], loc=(0, -0.015, 0))),
   (0.2, p(aR=[(X, -78)], hR=[(X, -10)], aL=[(X, -60), (Z, -20)], hL=[(Z, -20)], chest=[(Y, 10), (X, 6)], head=[(X, 4)], loc=(0, 0, 0.04))),
   (0.34, p(aR=[(X, -60)], aL=[(X, -40)], chest=[(X, 4)], loc=(0, 0, 0.02))),
   (0.55, p()),
 ],
 # súper: junta los dos brazos al frente en la misma línea (serpiente + plumas) con un paso adelante
 'super': [
   (0.0, p()),
   (0.12, p(aR=[(X, 35), (Y, 20)], hR=[(X, 30)], aL=[(X, 35), (Y, -20)], hL=[(X, 30)], chest=[(X, -10)], head=[(X, -6)], **{'leg.R': [(X, -10)], 'leg.L': [(X, 14)], 'loc': (0, -0.02, -0.02)})),
   (0.26, p(aR=[(X, -85), (Y, -14)], hR=[(X, -6)], aL=[(X, -85), (Y, 14)], hL=[(X, -6)], chest=[(X, 10)], head=[(X, 6)], **{'leg.R': [(X, -24)], 'leg.L': [(X, 18)], 'loc': (0, -0.01, 0.07)})),
   (0.45, p(aR=[(X, -75), (Y, -10)], aL=[(X, -75), (Y, 10)], chest=[(X, 6)], **{'leg.R': [(X, -16)], 'leg.L': [(X, 12)], 'loc': (0, 0, 0.05)})),
   (0.75, p()),
 ],
 # celebración: abre el ala y alza el brazo de serpiente
 'cheer': [
   (0.0, p()),
   (0.2, p(aR=[(Z, -135)], hR=[(Z, -20)], aL=[(Z, 125)], hL=[(Z, 10)], head=[(X, -10)], loc=(0, 0.08, 0))),
   (0.45, p(aR=[(Z, -120)], hR=[(Z, 10)], aL=[(Z, 110)], head=[(X, -4)], loc=(0, 0, 0))),
   (0.8, p()),
 ],
}
INTERP = {}
