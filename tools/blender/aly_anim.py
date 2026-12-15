# Animaciones de Aly (alienígena con armadura de robot). Ejes glTF: X = izquierda del personaje, Y = arriba, Z = delante.
# Rotaciones de brazos: (X, -n) lleva el brazo hacia delante; (Z, -n) separa el brazo derecho del cuerpo, (Z, n) el izquierdo.
X, Y, Z = (1, 0, 0), (0, 1, 0), (0, 0, 1)
def step(t, s, up=0.0):   # paso pesado de robot: rodilla que se dobla al levantar la pierna
    o, a = ('R', 'L') if s > 0 else ('L', 'R')
    return (t, {'leg.' + o: [(X, -26)], 'shin.' + o: [(X, 30)], 'leg.' + a: [(X, 14)], 'shin.' + a: [(X, 4)],
                'arm.' + a: [(X, -14)], 'arm.' + o: [(X, 10)], 'hips': [(Y, 6 * s), (Z, 2 * s)], 'chest': [(Y, -4 * s)], 'head': [(Y, 2 * s)],
                'loc': (0, up, 0)})
WALK = [step(0.0, 1), (0.16, {'loc': (0, 0.025, 0)}), step(0.32, -1), (0.48, {'loc': (0, 0.025, 0)}), step(0.64, 1)]
GUARD = {'arm.R': [(X, -18), (Z, -6)], 'hand.R': [(X, -30)], 'arm.L': [(X, -18), (Z, 6)], 'hand.L': [(X, -30)], 'chest': [(X, 4)]}
def g(**kw):   # guardia + cambios
    d = {k: list(v) for k, v in GUARD.items()}; d.update(kw); return d
CLIPS = {
 # respiración pesada con los puños listos; los ojos/casco miran un poco a los lados
 'idle': [
   (0.0, g(head=[(Y, 4)], loc=(0, 0, 0))),
   (0.9, g(head=[(Y, -3), (X, 3)], chest=[(X, 6)], loc=(0, -0.012, 0))),
   (1.8, g(head=[(Y, 4)], loc=(0, 0, 0))),
 ],
 'walk': WALK,
 # derechazo: carga hacia atrás girando el pecho, descarga el guantelete derecho al frente (impacto ~0,19 s)
 'attack': [
   (0.0, g()),
   (0.09, g(**{'arm.R': [(X, 25), (Z, -20)], 'hand.R': [(X, -70)], 'chest': [(Y, -22), (X, 4)], 'hips': [(Y, -8)], 'head': [(Y, 10)], 'leg.R': [(X, 10)], 'leg.L': [(X, -12)], 'shin.L': [(X, 10)], 'loc': (0, -0.02, 0)})),
   (0.19, g(**{'arm.R': [(X, -80), (Z, 4)], 'hand.R': [(X, -8)], 'arm.L': [(X, 0), (Z, 10)], 'hand.L': [(X, -50)], 'chest': [(Y, 26), (X, 8)], 'hips': [(Y, 10)], 'head': [(Y, -14)], 'leg.R': [(X, -8)], 'leg.L': [(X, 10)], 'loc': (0, -0.01, 0.06)})),
   (0.3, g(**{'arm.R': [(X, -72), (Z, 2)], 'hand.R': [(X, -10)], 'chest': [(Y, 20), (X, 6)], 'hips': [(Y, 8)], 'head': [(Y, -10)], 'loc': (0, 0, 0.04)})),
   (0.48, g()),
 ],
 # izquierdazo (espejo)
 'attack2': [
   (0.0, g()),
   (0.09, g(**{'arm.L': [(X, 25), (Z, 20)], 'hand.L': [(X, -70)], 'chest': [(Y, 22), (X, 4)], 'hips': [(Y, 8)], 'head': [(Y, -10)], 'leg.L': [(X, 10)], 'leg.R': [(X, -12)], 'shin.R': [(X, 10)], 'loc': (0, -0.02, 0)})),
   (0.19, g(**{'arm.L': [(X, -80), (Z, -4)], 'hand.L': [(X, -8)], 'arm.R': [(X, 0), (Z, -10)], 'hand.R': [(X, -50)], 'chest': [(Y, -26), (X, 8)], 'hips': [(Y, -10)], 'head': [(Y, 14)], 'leg.L': [(X, -8)], 'leg.R': [(X, 10)], 'loc': (0, -0.01, 0.06)})),
   (0.3, g(**{'arm.L': [(X, -72), (Z, -2)], 'hand.L': [(X, -10)], 'chest': [(Y, -20), (X, 6)], 'hips': [(Y, -8)], 'head': [(Y, 10)], 'loc': (0, 0, 0.04)})),
   (0.48, g()),
 ],
 # Abducción: levanta los dos guanteletes al cielo, se agacha y se hunde en el portal; luego sale disparado hacia arriba
 'super': [
   (0.0, g()),
   (0.12, {'arm.R': [(Z, -95)], 'hand.R': [(Z, -40)], 'arm.L': [(Z, 95)], 'hand.L': [(Z, 40)], 'head': [(X, -18)], 'chest': [(X, -10)], 'loc': (0, 0.03, 0)}),
   (0.26, {'arm.R': [(Z, -125)], 'hand.R': [(Z, -20)], 'arm.L': [(Z, 125)], 'hand.L': [(Z, 20)], 'head': [(X, -10)], 'chest': [(X, 12)], 'leg.R': [(X, -40)], 'shin.R': [(X, 60)], 'leg.L': [(X, -40)], 'shin.L': [(X, 60)], 'loc': (0, -0.08, 0)}),
   (0.42, {'arm.R': [(Z, -130)], 'arm.L': [(Z, 130)], 'chest': [(X, -6)], 'head': [(X, -14)], 'leg.R': [(X, 8)], 'leg.L': [(X, 8)], 'loc': (0, 0.06, 0)}),
   (0.6, {'arm.R': [(X, -60), (Z, -40)], 'hand.R': [(X, -60)], 'arm.L': [(X, -60), (Z, 40)], 'hand.L': [(X, -60)], 'chest': [(X, 14)], 'head': [(X, 6)], 'leg.R': [(X, -20)], 'shin.R': [(X, 30)], 'leg.L': [(X, -20)], 'shin.L': [(X, 30)], 'loc': (0, -0.04, 0.02)}),
   (0.85, g()),
 ],
 # celebración: golpea los guanteletes entre sí por encima de la cabeza y salta
 'cheer': [
   (0.0, g()),
   (0.18, {'arm.R': [(Z, -120), (X, -20)], 'hand.R': [(Z, -40)], 'arm.L': [(Z, 120), (X, -20)], 'hand.L': [(Z, 40)], 'head': [(X, -14)], 'leg.R': [(X, -20)], 'shin.R': [(X, 30)], 'leg.L': [(X, -20)], 'shin.L': [(X, 30)], 'loc': (0, 0.1, 0)}),
   (0.32, {'arm.R': [(Z, -120), (X, -30)], 'hand.R': [(Z, -55)], 'arm.L': [(Z, 120), (X, -30)], 'hand.L': [(Z, 55)], 'head': [(X, -8)], 'loc': (0, 0.02, 0)}),
   (0.5, {'arm.R': [(Z, -120), (X, -20)], 'hand.R': [(Z, -40)], 'arm.L': [(Z, 120), (X, -20)], 'hand.L': [(Z, 40)], 'head': [(X, -14)], 'loc': (0, 0.06, 0)}),
   (0.8, g()),
 ],
}
INTERP = {}
