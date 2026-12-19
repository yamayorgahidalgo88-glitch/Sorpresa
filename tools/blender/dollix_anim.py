# Animaciones de Dollix. Ejes glTF: X = izquierda del personaje, Y = arriba, Z = delante. Pose en T: los brazos bajan primero (BAJA).
# Movimientos algo rígidos y a golpes, de muñeca mecánica.
X, Y, Z = (1, 0, 0), (0, 1, 0), (0, 0, 1)
BAJA = 62
def p(aR=(), hR=(), aL=(), hL=(), **kw):
    d = {'arm.R': [(Z, BAJA)] + list(aR), 'hand.R': list(hR) or [(X, 0)], 'arm.L': [(Z, -BAJA)] + list(aL), 'hand.L': list(hL) or [(X, 0)]}
    d.update(kw); return d
WALK = [   # pasitos cortos de muñeca, balanceando la cabeza
  (0.0,  p(aR=[(X, 18)], aL=[(X, -18)], **{'leg.R': [(X, -22)], 'leg.L': [(X, 22)], 'hips': [(Y, 6)], 'head': [(Z, 5)], 'loc': (0, 0, 0)})),
  (0.15, p(**{'leg.R': [(X, 0)], 'leg.L': [(X, 0)], 'hips': [(Y, 0)], 'head': [(Z, 0)], 'loc': (0, 0.03, 0)})),
  (0.30, p(aR=[(X, -18)], aL=[(X, 18)], **{'leg.R': [(X, 22)], 'leg.L': [(X, -22)], 'hips': [(Y, -6)], 'head': [(Z, -5)], 'loc': (0, 0, 0)})),
  (0.45, p(**{'leg.R': [(X, 0)], 'leg.L': [(X, 0)], 'hips': [(Y, 0)], 'head': [(Z, 0)], 'loc': (0, 0.03, 0)})),
  (0.60, p(aR=[(X, 18)], aL=[(X, -18)], **{'leg.R': [(X, -22)], 'leg.L': [(X, 22)], 'hips': [(Y, 6)], 'head': [(Z, 5)], 'loc': (0, 0, 0)})),
]
CLIPS = {
 # reposo: se balancea como una muñeca de cuerda, ladea la cabeza a tirones
 'idle': [
   (0.0, p(aR=[(Z, -8), (X, -8)], hR=[(X, -14)], aL=[(Z, 8), (X, -8)], hL=[(X, -14)], head=[(Z, 0)], loc=(0, 0, 0))),
   (0.5, p(aR=[(Z, -10), (X, -12)], hR=[(X, -18)], aL=[(Z, 6), (X, -4)], hL=[(X, -10)], head=[(Z, 9)], chest=[(Z, 2)], loc=(0, 0.006, 0))),
   (0.7, p(aR=[(Z, -10), (X, -12)], hR=[(X, -18)], aL=[(Z, 6), (X, -4)], hL=[(X, -10)], head=[(Z, 9)], chest=[(Z, 2)], loc=(0, 0.006, 0))),
   (1.2, p(aR=[(Z, -6), (X, -4)], hR=[(X, -10)], aL=[(Z, 10), (X, -12)], hL=[(X, -18)], head=[(Z, -7)], chest=[(Z, -2)], loc=(0, 0.002, 0))),
   (1.4, p(aR=[(Z, -6), (X, -4)], hR=[(X, -10)], aL=[(Z, 10), (X, -12)], hL=[(X, -18)], head=[(Z, -7)], chest=[(Z, -2)], loc=(0, 0.002, 0))),
   (2.0, p(aR=[(Z, -8), (X, -8)], hR=[(X, -14)], aL=[(Z, 8), (X, -8)], hL=[(X, -14)], head=[(Z, 0)], loc=(0, 0, 0))),
 ],
 'walk': WALK,
 # básico «Puño de muelle»: carga el brazo derecho atrás y lo dispara recto al frente (el muelle y el puño salen como efecto, ~0,18 s)
 'attack': [
   (0.0, p()),
   (0.1, p(aR=[(X, 35)], hR=[(X, 25)], chest=[(Y, -16)], head=[(Y, 6)], loc=(0, -0.01, -0.01))),
   (0.18, p(aR=[(X, -88)], hR=[(X, -4)], aL=[(X, 20)], chest=[(Y, 14), (X, 6)], head=[(Y, -4)], loc=(0, 0, 0.05))),
   (0.36, p(aR=[(X, -82)], hR=[(X, -2)], chest=[(Y, 10), (X, 4)], loc=(0, 0, 0.04))),
   (0.6, p()),
 ],
 # súper «Hilos de marioneta»: levanta las dos manos al frente y mueve los dedos como quien maneja una marioneta
 'super': [
   (0.0, p()),
   (0.15, p(aR=[(X, -70), (Y, 10)], hR=[(X, 40)], aL=[(X, -70), (Y, -10)], hL=[(X, 40)], chest=[(X, -6)], head=[(X, -8)], loc=(0, 0.02, 0))),
   (0.3, p(aR=[(X, -95), (Y, 14)], hR=[(X, 10)], aL=[(X, -80), (Y, -14)], hL=[(X, 55)], chest=[(X, 4)], head=[(X, 6), (Z, 8)], loc=(0, 0.03, 0.02))),
   (0.45, p(aR=[(X, -80), (Y, 14)], hR=[(X, 55)], aL=[(X, -95), (Y, -14)], hL=[(X, 10)], chest=[(X, 4)], head=[(X, 6), (Z, -8)], loc=(0, 0.03, 0.02))),
   (0.6, p(aR=[(X, -95), (Y, 14)], hR=[(X, 10)], aL=[(X, -80), (Y, -14)], hL=[(X, 55)], chest=[(X, 4)], head=[(X, 6), (Z, 8)], loc=(0, 0.03, 0.02))),
   (0.85, p()),
 ],
 # celebración: saltito y brazos arriba
 'cheer': [
   (0.0, p()),
   (0.2, p(aR=[(Z, -130)], hR=[(Z, -15)], aL=[(Z, 130)], hL=[(Z, 15)], head=[(X, -10)], loc=(0, 0.09, 0))),
   (0.45, p(aR=[(Z, -115)], aL=[(Z, 115)], head=[(X, -4), (Z, 8)], loc=(0, 0, 0))),
   (0.8, p()),
 ],
}
INTERP = {}
