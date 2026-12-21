# Animaciones de Yuki (yuki_rig.py). Ejes glTF: X = izquierda del personaje, Y = arriba, Z = delante.
# Brazo izquierdo (+X): -Z lo baja, +Z lo sube, -Y lo lleva hacia delante. Brazo derecho (-X): +Z lo baja, -Z lo sube, +Y lo lleva hacia delante.
X, Y, Z = (1, 0, 0), (0, 1, 0), (0, 0, 1)
def arms(dz=0.0, dy=0.0, dzL=None, dyL=None):
    """dz: cuánto bajan (grados); dy: hacia delante. Simétrico salvo que se den dzL/dyL (izquierdo)."""
    dzL = dz if dzL is None else dzL; dyL = dy if dyL is None else dyL
    return {'arm.R': [(Z, dz), (Y, dy)], 'arm.L': [(Z, -dzL), (Y, -dyL)]}
def p(loc=(0, 0, 0), **kw):
    d = dict(kw); d['loc'] = loc; return d
CLIPS = {
 'idle': [
   (0.0, p(hips=[(Z, 1)], head=[(Z, 2)], **arms(28, 6))),
   (0.8, p((0, 0.012, 0), hips=[(Z, -1)], chest=[(X, 2)], head=[(Z, -2), (X, -2)], **arms(32, 8))),
   (1.6, p(hips=[(Z, 1)], head=[(Z, 2)], **arms(28, 6))),
 ],
 'walk': [
   (0.0,  p(hips=[(Y, 6), (X, 6)], chest=[(Y, -6)], **{'leg.R': [(X, -28)], 'leg.L': [(X, 28)]}, **arms(30, 22, 30, -22))),
   (0.15, p((0, 0.025, 0), hips=[(X, 6)], **{'leg.R': [(X, 0)], 'leg.L': [(X, 0)]}, **arms(30, 0))),
   (0.3,  p(hips=[(Y, -6), (X, 6)], chest=[(Y, 6)], **{'leg.R': [(X, 28)], 'leg.L': [(X, -28)]}, **arms(30, -22, 30, 22))),
   (0.45, p((0, 0.025, 0), hips=[(X, 6)], **{'leg.R': [(X, 0)], 'leg.L': [(X, 0)]}, **arms(30, 0))),
   (0.6,  p(hips=[(Y, 6), (X, 6)], chest=[(Y, -6)], **{'leg.R': [(X, -28)], 'leg.L': [(X, 28)]}, **arms(30, 22, 30, -22))),
 ],
 # básico: dos shurikens seguidos (el 1.º sale a ~0,12 s con la mano derecha, el 2.º a ~0,3 s con la izquierda)
 'attack': [
   (0.0,  p(**arms(28, 6))),
   (0.06, p(chest=[(Y, -18)], **arms(-10, -55, 28, 40))),
   (0.14, p(chest=[(Y, 14), (X, 4)], **arms(10, -80, 28, 40))),
   (0.22, p(chest=[(Y, 18)], **arms(28, 40, -10, -55))),
   (0.32, p(chest=[(Y, -14), (X, 4)], **arms(28, 40, 10, -80))),
   (0.5,  p(**arms(28, 6))),
 ],
 # súper: se agacha, gira sobre sí mismo con los brazos en cruz (ventisca de cuchillas, a ~0,35 s) y vuelve
 'super': [
   (0.0,  p(**arms(28, 6))),
   (0.2,  p((0, -0.05, 0), hips=[(X, 14)], chest=[(X, 14)], head=[(X, -10)], **{'leg.R': [(X, -30)], 'leg.L': [(X, -30)]}, **arms(0, 0))),
   (0.35, p((0, 0.02, 0), hips=[(Y, 180)], chest=[(X, 4)], **arms(0, 0))),
   (0.6,  p((0, 0.02, 0), hips=[(Y, 360)], **arms(0, 0))),
   (0.9,  p(hips=[(Y, 360)], **arms(28, 6))),
 ],
 'cheer': [
   (0.0,  p(**arms(28, 6))),
   (0.3,  p((0, 0.1, 0), head=[(X, -8)], **arms(-60, 10)), ),
   (0.5,  p((0, 0.02, 0), **arms(-40, 10))),
   (0.75, p((0, 0.1, 0), head=[(X, -8)], **arms(-60, 10))),
   (1.0,  p(**arms(28, 6))),
 ],
}
INTERP = {}
