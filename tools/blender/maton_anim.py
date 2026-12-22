# Animaciones del matón (maton_rig.py). attack: puñetazo con la derecha. Ejes glTF: X = su izquierda, Y = arriba, Z = delante.
X, Y, Z = (1, 0, 0), (0, 1, 0), (0, 0, 1)
def P(dy=0.0, **b):
    d = {k.replace('_', '.'): v for k, v in b.items()}; d['loc'] = (0.0, dy, 0.0); return d
CLIPS = {
 'idle': [(0.0, P(chest=[(X, 1)])), (0.8, P(-0.008, chest=[(X, 3)], head=[(Z, 3)], arm_R=[(Z, -4)], arm_L=[(Z, 4)])), (1.6, P(chest=[(X, 1)]))],
 'walk': [(0.0, P(0.0, hips=[(Y, 5)], leg_R=[(X, -28)], leg_L=[(X, 28)], arm_R=[(X, 22)], arm_L=[(X, -22)])), (0.15, P(0.03)),
          (0.3, P(0.0, hips=[(Y, -5)], leg_R=[(X, 28)], leg_L=[(X, -28)], arm_R=[(X, -22)], arm_L=[(X, 22)])), (0.45, P(0.03)),
          (0.6, P(0.0, hips=[(Y, 5)], leg_R=[(X, -28)], leg_L=[(X, 28)], arm_R=[(X, 22)], arm_L=[(X, -22)]))],
 'attack': [(0.0, P()), (0.14, P(-0.01, chest=[(Y, -18)], arm_R=[(X, 35)], hand_R=[(X, -30)])),
            (0.24, P(0.0, chest=[(Y, 22), (X, 8)], arm_R=[(X, -80)], hand_R=[(X, -10)], leg_L=[(X, -10)])),
            (0.36, P(0.0, chest=[(Y, 16), (X, 6)], arm_R=[(X, -70)])), (0.55, P())],
 'super': [(0.0, P()), (0.25, P(-0.02, arm_R=[(X, -60)], arm_L=[(X, -60)])), (0.6, P())],
 'cheer': [(0.0, P()), (0.2, P(0.1, head=[(X, -10)], arm_R=[(Z, -60)], arm_L=[(Z, 60)])), (0.45, P()), (0.65, P(0.08, arm_R=[(Z, -60)], arm_L=[(Z, 60)])), (0.9, P())],
}
INTERP = {}
