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
 # respira; la mano de serpiente se mece como si oliera el aire y el ala se ahueca
 'idle': [
   (0.0, p(hR=[(Y, 8)], aL=[(Z, 4)], chest=[(X, 2)], loc=(0, 0, 0))),
   (0.8, p(hR=[(Y, -10), (X, -10)], aL=[(Z, -6)], hL=[(Z, -8)], chest=[(X, 5)], head=[(Y, 4)], loc=(0, -0.01, 0))),
   (1.6, p(hR=[(Y, 8)], aL=[(Z, 4)], chest=[(X, 2)], loc=(0, 0, 0))),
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
