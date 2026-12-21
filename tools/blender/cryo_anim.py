# Animaciones de Cryo (cryo_rig.py). Ejes glTF: X = izquierda del personaje, Y = arriba, Z = delante.
# Brazo izquierdo (+X): -Z lo baja, +Z lo sube, -Y lo lleva hacia delante. Brazo derecho (-X): +Z lo baja, -Z lo sube, +Y lo lleva hacia delante.
# Dispara con las dos metralletas: el retroceso (culatazo) echa los brazos atrás.
X, Y, Z = (1, 0, 0), (0, 1, 0), (0, 0, 1)
def arms(dz=0.0, dy=0.0, dzL=None, dyL=None):
    dzL = dz if dzL is None else dzL; dyL = dy if dyL is None else dyL
    return {'arm.R': [(Z, dz), (Y, dy)], 'arm.L': [(Z, -dzL), (Y, -dyL)]}
def p(loc=(0, 0, 0), **kw):
    d = dict(kw); d['loc'] = loc; return d
CLIPS = {
 # reposo: respira hondo por la máscara (pecho sube y baja)
 'idle': [
   (0.0, p(hips=[(Z, 0.8)], chest=[(X, 0)], head=[(X, 0)], **arms(6, 10))),
   (1.0, p((0, 0.012, 0), hips=[(Z, -0.8)], chest=[(X, -4)], head=[(X, 2)], **arms(9, 12))),
   (2.0, p(hips=[(Z, 0.8)], chest=[(X, 0)], head=[(X, 0)], **arms(6, 10))),
 ],
 'walk': [
   (0.0,  p(hips=[(Y, 4), (X, 5)], chest=[(Y, -4)], **{'leg.R': [(X, -24)], 'leg.L': [(X, 24)]}, **arms(6, 12, 6, 8))),
   (0.17, p((0, 0.022, 0), hips=[(X, 5)], **{'leg.R': [(X, 0)], 'leg.L': [(X, 0)]}, **arms(6, 10))),
   (0.34, p(hips=[(Y, -4), (X, 5)], chest=[(Y, 4)], **{'leg.R': [(X, 24)], 'leg.L': [(X, -24)]}, **arms(6, 8, 6, 12))),
   (0.51, p((0, 0.022, 0), hips=[(X, 5)], **{'leg.R': [(X, 0)], 'leg.L': [(X, 0)]}, **arms(6, 10))),
   (0.68, p(hips=[(Y, 4), (X, 5)], chest=[(Y, -4)], **{'leg.R': [(X, -24)], 'leg.L': [(X, 24)]}, **arms(6, 12, 6, 8))),
 ],
 # básico: ráfaga de 3 balas; las dos metralletas se agitan con el retroceso (balas a ~0,1 / 0,2 / 0,3 s)
 'attack': [
   (0.0,  p(**arms(6, 10))),
   (0.05, p(chest=[(X, -3)], **arms(2, 22, 2, 10))),
   (0.10, p(chest=[(X, -3)], **arms(2, 6, 2, 22))),
   (0.15, p(chest=[(X, -4)], **arms(2, 22, 2, 10))),
   (0.20, p(chest=[(X, -4)], **arms(2, 6, 2, 22))),
   (0.25, p(chest=[(X, -3)], **arms(2, 22, 2, 10))),
   (0.30, p(chest=[(X, -3)], **arms(2, 6, 2, 22))),
   (0.5,  p(**arms(6, 10))),
 ],
 # súper: respira hondo (se infla), alza las dos metralletas y descarga la tormenta (sale a ~0,5 s)
 'super': [
   (0.0,  p(**arms(6, 10))),
   (0.35, p((0, 0.02, 0), chest=[(X, -8)], head=[(X, -10)], **arms(-24, -10, -24, -10))),
   (0.5,  p((0, -0.01, 0), chest=[(X, 8)], head=[(X, 6)], **arms(-5, -26, -5, -26))),
   (0.65, p(chest=[(X, 6)], **arms(-5, -22, -5, -22))),
   (0.85, p(**arms(6, 10))),
 ],
 'cheer': [
   (0.0,  p(**arms(6, 10))),
   (0.3,  p((0, 0.09, 0), head=[(X, -8)], **arms(-60, 0))),
   (0.5,  p((0, 0.02, 0), **arms(-45, 0))),
   (0.75, p((0, 0.09, 0), head=[(X, -8)], **arms(-60, 0))),
   (1.0,  p(**arms(6, 10))),
 ],
}
INTERP = {}
