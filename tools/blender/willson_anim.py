# Animaciones de Willson. Ejes glTF: X = izquierda del personaje, Y = arriba, Z = delante.
# La bandeja va en la mano derecha: lo que gire arm.R en Z lo compensa hand.R para que la bandeja no se vuelque.
# Es un camarero agobiado: tiembla un poco, mira a los lados y anda con prisa.
X, Y, Z = (1, 0, 0), (0, 1, 0), (0, 0, 1)
BAJA = 62     # brazo izquierdo (libre) bajado
TR = 18       # brazo de la bandeja algo bajado, bandeja nivelada
def p(aR=(), hR=(), aL=(), hL=(), tr=TR, **kw):
    d = {'arm.R': [(Z, tr)] + list(aR), 'hand.R': [(Z, -tr)] + list(hR), 'arm.L': [(Z, -BAJA)] + list(aL), 'hand.L': list(hL) or [(X, 0)]}
    d.update(kw); return d
WALK = [   # pasos rápidos de camarero con prisa; la bandeja bambolea un poco
  (0.0,  p(hR=[(X, 3)], aL=[(X, -20)], **{'leg.R': [(X, -26)], 'leg.L': [(X, 26)], 'hips': [(Y, 5)], 'chest': [(X, 6)], 'head': [(Z, 4)], 'loc': (0, 0, 0)})),
  (0.14, p(hR=[(X, -2)], **{'leg.R': [(X, 0)], 'leg.L': [(X, 0)], 'hips': [(Y, 0)], 'chest': [(X, 6)], 'head': [(Z, 0)], 'loc': (0, 0.025, 0)})),
  (0.28, p(hR=[(X, 3)], aL=[(X, 20)], **{'leg.R': [(X, 26)], 'leg.L': [(X, -26)], 'hips': [(Y, -5)], 'chest': [(X, 6)], 'head': [(Z, -4)], 'loc': (0, 0, 0)})),
  (0.42, p(hR=[(X, -2)], **{'leg.R': [(X, 0)], 'leg.L': [(X, 0)], 'hips': [(Y, 0)], 'chest': [(X, 6)], 'head': [(Z, 0)], 'loc': (0, 0.025, 0)})),
  (0.56, p(hR=[(X, 3)], aL=[(X, -20)], **{'leg.R': [(X, -26)], 'leg.L': [(X, 26)], 'hips': [(Y, 5)], 'chest': [(X, 6)], 'head': [(Z, 4)], 'loc': (0, 0, 0)})),
]
CLIPS = {
 # reposo: agobiado, mira a un lado y a otro, la bandeja tiembla
 'idle': [
   (0.0, p(hR=[(Z, 0)], aL=[(X, -6)], head=[(Y, 0)], loc=(0, 0, 0))),
   (0.6, p(hR=[(Z, 3)], aL=[(X, -10)], head=[(Y, 14), (Z, 4)], chest=[(Y, 3)], loc=(0, 0.004, 0))),
   (0.75, p(hR=[(Z, -2)], aL=[(X, -10)], head=[(Y, 14), (Z, 4)], chest=[(Y, 3)], loc=(0, 0.004, 0))),
   (1.4, p(hR=[(Z, 2)], aL=[(X, -4)], head=[(Y, -12), (Z, -3)], chest=[(Y, -3)], loc=(0, 0.002, 0))),
   (1.55, p(hR=[(Z, -3)], aL=[(X, -4)], head=[(Y, -12), (Z, -3)], chest=[(Y, -3)], loc=(0, 0.002, 0))),
   (2.2, p(hR=[(Z, 0)], aL=[(X, -6)], head=[(Y, 0)], loc=(0, 0, 0))),
 ],
 'walk': WALK,
 # básico «Plato volador»: echa la mano libre atrás y lanza el plato de revés, como un disco (sale a ~0,2 s)
 'attack': [
   (0.0, p()),
   (0.1, p(aL=[(X, 35), (Y, 30)], hL=[(X, 30)], chest=[(Y, 18)], head=[(Y, 6)], loc=(0, 0, -0.01))),
   (0.2, p(aL=[(X, -85), (Y, -25)], hL=[(X, -10)], chest=[(Y, -16)], head=[(Y, -4)], loc=(0, 0, 0.03))),
   (0.36, p(aL=[(X, -78), (Y, -20)], hL=[(X, -5)], chest=[(Y, -10)], loc=(0, 0, 0.02))),
   (0.6, p()),
 ],
 # súper «¡Marchando un café!»: sube la bandeja por encima de la cabeza y hace una reverencia rápida con la otra mano
 'super': [
   (0.0, p()),
   (0.18, p(tr=-30, aL=[(Z, 30), (X, -40)], chest=[(X, -6)], head=[(X, -10)], loc=(0, 0.04, 0))),
   (0.4, p(tr=-34, aL=[(Z, 40), (X, -70)], hL=[(X, -20)], chest=[(X, 16)], head=[(X, 14)], loc=(0, 0.01, 0.02))),
   (0.6, p(tr=-30, aL=[(Z, 30), (X, -40)], chest=[(X, 4)], head=[(X, 2)], loc=(0, 0.02, 0))),
   (0.85, p()),
 ],
 # celebración: saltito con la bandeja en alto (sin que se caiga nada)
 'cheer': [
   (0.0, p()),
   (0.2, p(tr=-26, aL=[(Z, 120)], hL=[(Z, 15)], head=[(X, -10)], loc=(0, 0.08, 0))),
   (0.45, p(tr=-24, aL=[(Z, 105)], head=[(X, -4), (Z, 6)], loc=(0, 0, 0))),
   (0.8, p()),
 ],
}
INTERP = {}
