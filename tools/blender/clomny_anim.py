# Animaciones de Clomny. Ejes glTF: X = izquierda del personaje, Y = arriba, Z = delante.
# Postura de malabares: brazos pegados al cuerpo y antebrazos hacia delante; las manos suben y bajan alternas.
X, Y, Z = (1, 0, 0), (0, 1, 0), (0, 0, 1)
def jug(r, l, extra=None):   # r, l: cuánto sube cada antebrazo (grados extra)
    p = {'arm.R': [(X, -6)], 'hand.R': [(Z, 22), (X, -78 - r)],
         'arm.L': [(X, -6)], 'hand.L': [(Y, 72), (X, -30 - l)]}
    if extra: p.update(extra)
    return p
CLIPS = {
 # malabares en el sitio (0,6 s por vuelta)
 'idle': [
   (0.0, jug(14, 0, {'chest': [(Z, 1.5)], 'head': [(X, -6), (Z, -2)], 'hips': [(Y, 1)], 'loc': (0, 0, 0)})),
   (0.3, jug(0, 14, {'chest': [(Z, -1.5)], 'head': [(X, -6), (Z, 2)], 'hips': [(Y, -1)], 'loc': (0, 0.006, 0)})),
   (0.6, jug(14, 0, {'chest': [(Z, 1.5)], 'head': [(X, -6), (Z, -2)], 'hips': [(Y, 1)], 'loc': (0, 0, 0)})),
 ],
 'walk': [
   (0.0,  jug(14, 0, {'leg.R': [(X, -26)], 'shin.R': [(X, 10)], 'leg.L': [(X, 24)], 'shin.L': [(X, 18)], 'hips': [(Y, 5)], 'chest': [(Y, -4)], 'head': [(X, -6)], 'loc': (0, 0, 0)})),
   (0.15, jug(7, 7, {'leg.R': [(X, 0)], 'shin.R': [(X, 22)], 'leg.L': [(X, 0)], 'shin.L': [(X, 0)], 'head': [(X, -6)], 'loc': (0, 0.025, 0)})),
   (0.3,  jug(0, 14, {'leg.R': [(X, 24)], 'shin.R': [(X, 18)], 'leg.L': [(X, -26)], 'shin.L': [(X, 10)], 'hips': [(Y, -5)], 'chest': [(Y, 4)], 'head': [(X, -6)], 'loc': (0, 0, 0)})),
   (0.45, jug(7, 7, {'leg.R': [(X, 0)], 'shin.R': [(X, 0)], 'leg.L': [(X, 0)], 'shin.L': [(X, 22)], 'head': [(X, -6)], 'loc': (0, 0.025, 0)})),
   (0.6,  jug(14, 0, {'leg.R': [(X, -26)], 'shin.R': [(X, 10)], 'leg.L': [(X, 24)], 'shin.L': [(X, 18)], 'hips': [(Y, 5)], 'chest': [(Y, -4)], 'head': [(X, -6)], 'loc': (0, 0, 0)})),
 ],
 # lanza un martillo con la mano derecha: la sube por encima del hombro y la baja de golpe hacia delante
 'attack': [
   (0.0,  jug(0, 6, {'head': [(X, -6)]})),
   (0.08, jug(75, 6, {'chest': [(Y, 10), (X, -4)], 'head': [(X, -8)], 'arm.R': [(X, -14)]})),
   (0.17, jug(-25, 10, {'chest': [(Y, -8), (X, 7)], 'head': [(X, 0)], 'arm.R': [(X, -12)], 'loc': (0, 0, 0.02)})),
   (0.32, jug(5, 4, {'chest': [(Y, -2), (X, 2)], 'head': [(X, -4)]})),
   (0.42, jug(0, 6, {'head': [(X, -6)]})),
 ],
 # tanda dorada lista: salto con giro completo y brazos arriba
 'super': [
   (0.0,  jug(0, 0, {'loc': (0, 0, 0)})),
   (0.12, {'leg.R': [(X, -10)], 'shin.R': [(X, 30)], 'leg.L': [(X, -10)], 'shin.L': [(X, 30)], 'hips': [(X, 6)], 'loc': (0, -0.05, 0)}),
   (0.3,  {'root': [(Y, 180)], 'arm.R': [(Z, -10)], 'hand.R': [(Z, 15), (X, -165)], 'arm.L': [(Z, 10)], 'hand.L': [(Y, 72), (X, -150)], 'head': [(X, -10)], 'loc': (0, 0.16, 0)}),
   (0.48, {'root': [(Y, 359)], 'arm.R': [(Z, -12)], 'hand.R': [(Z, 15), (X, -170)], 'arm.L': [(Z, 12)], 'hand.L': [(Y, 72), (X, -155)], 'head': [(X, -12)], 'loc': (0, 0.04, 0)}),
   (0.6,  {'root': [(Y, 360)], 'leg.R': [(X, -8)], 'shin.R': [(X, 20)], 'leg.L': [(X, -8)], 'shin.L': [(X, 20)], 'arm.R': [(Z, -8)], 'hand.R': [(Z, 15), (X, -150)], 'arm.L': [(Z, 8)], 'hand.L': [(Y, 72), (X, -140)], 'loc': (0, -0.03, 0)}),
   (0.85, jug(0, 0, {'root': [(Y, 360)], 'loc': (0, 0, 0)})),
 ],
 'cheer': [
   (0.0,  {}),
   (0.2,  {'arm.R': [(Z, -12)], 'hand.R': [(Z, 15), (X, -170)], 'arm.L': [(Z, 12)], 'hand.L': [(Y, 72), (X, -155)], 'head': [(X, -12)], 'loc': (0, 0.12, 0)}),
   (0.4,  {'arm.R': [(Z, -8)], 'hand.R': [(Z, 15), (X, -150)], 'arm.L': [(Z, 8)], 'hand.L': [(Y, 72), (X, -140)], 'head': [(X, -6), (Z, 6)], 'loc': (0, 0, 0)}),
   (0.6,  {'arm.R': [(Z, -12)], 'hand.R': [(Z, 15), (X, -170)], 'arm.L': [(Z, 12)], 'hand.L': [(Y, 72), (X, -155)], 'head': [(X, -12), (Z, -6)], 'loc': (0, 0.12, 0)}),
   (0.8,  {}),
 ],
}
INTERP = {}
