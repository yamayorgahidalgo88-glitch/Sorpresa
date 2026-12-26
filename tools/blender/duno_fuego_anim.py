# Animaciones de Duno, inventor del fuego: las de duno_anim.py con menos giro de brazos (lleva mangas de piel) y la llama del hombro que baila.
import os, math
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'duno_anim.py')).read().split("def _vec(")[0])
CLIPS0['attack'] = (.5, [
   (0.0,  P()),
   (0.12, P(-.015, chest=[(Y, 14), (X, -4)], **{'arm.L': [(Y, 16), (X, 10)], 'hand.L': [(X, 12)], 'leg.L': [(X, -6)]})),
   (0.22, P(.01, chest=[(Y, -15), (X, 8)], head=[(X, 5)], **{'arm.L': [(Y, -22), (X, -22)], 'hand.L': [(X, -22)], 'leg.R': [(X, -8)]})),
   (0.32, P(0.0, chest=[(Y, -9), (X, 5)], **{'arm.L': [(Y, -14), (X, -14)], 'hand.L': [(X, -12)]})),
   (0.5,  P())])
CLIPS0['super'] = (.8, [
   (0.0,  P()), (0.15, P(-.03, chest=[(X, 8)], **{'leg.R': [(X, -12)], 'leg.L': [(X, -12)]})),
   (0.35, P(.06, head=[(X, -12)], chest=[(X, -6)], **{'arm.L': [(X, -26)], 'hand.L': [(X, -20)], 'arm.R': [(Z, -16)]})),
   (0.55, P(.03, head=[(X, -8)], **{'arm.L': [(X, -20)], 'hand.L': [(X, -14)], 'arm.R': [(Z, -12)]})), (0.8,  P())])
CLIPS0['cheer'] = (.9, [
   (0.0,  P()), (0.2,  P(.12, head=[(X, -10)], **{'arm.L': [(X, -24)], 'hand.L': [(X, -16)], 'arm.R': [(Z, -18)], 'leg.R': [(X, -18)], 'leg.L': [(X, 10)]})),
   (0.45, P(0.0, **{'arm.L': [(X, -16)], 'arm.R': [(Z, -10)]})), (0.65, P(.09, head=[(X, -8)], **{'arm.L': [(X, -22)], 'arm.R': [(Z, -16)]})), (0.9,  P())])
exec("def _vec(" + open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'duno_anim.py')).read().split("def _vec(")[1].replace("3 * math.sin(w), 4 * math.sin(w + 1), 5 * math.sin(w)", "7 * math.sin(2 * w), 12 * math.sin(w + 1), 9 * math.sin(2 * w + 1)"))
