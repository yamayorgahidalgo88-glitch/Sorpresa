# Animaciones de E.I.V. (ovni que flota). Ejes glTF: X = izquierda, Y = arriba, Z = delante.
# (X, +) inclina el morro hacia abajo; (Y, n) gira sobre sí mismo. El cañón retrocede con 'loc:cannon'.
import math
X, Y, Z = (1, 0, 0), (0, 1, 0), (0, 0, 1)
H = 0.06   # siempre flota un poco por encima del suelo
def k(t, ship=(), pilot=(), cannon=(), loc=(0, 0, 0), cl=(0, 0, 0), up=0.0):
    return {'ship': list(ship) or [(X, 0)], 'pilot': list(pilot) or [(X, 0)], 'cannon': list(cannon) or [(X, 0)],
            'loc': (loc[0], H + up + loc[1], loc[2]), 'loc:cannon': cl}
IDLE = [(2.4 * t, k(t, ship=[(Z, 3 * math.sin(2 * math.pi * t)), (X, 2 * math.cos(2 * math.pi * t))],
                     pilot=[(Y, 14 * math.sin(2 * math.pi * t)), (Z, -3 * math.sin(2 * math.pi * t))],
                     loc=(0, 0.02 * math.sin(2 * math.pi * t), 0))) for t in (0, .25, .5, .75, 1)]
WALK = [(0.8 * t, k(t, ship=[(X, 8), (Z, 4 * math.sin(2 * math.pi * t))], pilot=[(X, -4)],
                     loc=(0, 0.015 * math.sin(4 * math.pi * t), 0))) for t in (0, .25, .5, .75, 1)]
CLIPS = {
 'idle': IDLE,
 'walk': WALK,
 # rayo tractor: el cañón carga (se adelanta un poco), dispara (impacto ~0,18 s) y retrocede con el golpe
 'attack': [
   (0.0, k(0)),
   (0.1, k(0, ship=[(X, 3)], pilot=[(X, 6)], cl=(0, 0, 0.02))),
   (0.18, k(0, ship=[(X, -6)], pilot=[(X, -4)], cl=(0, 0, -0.07), loc=(0, 0.01, -0.03))),
   (0.34, k(0, ship=[(X, -2)], cl=(0, 0, -0.02), loc=(0, 0, -0.01))),
   (0.55, k(0)),
 ],
 # súper: se eleva, da media vuelta de aviso y vuelve a apuntar; dispara a los 0,75 s junto a los ovnis
 'super': [
   (0.0, k(0)),
   (0.2, k(0, ship=[(Y, 90), (X, -4)], pilot=[(Z, 8)], up=0.08)),
   (0.4, k(0, ship=[(Y, 180)], pilot=[(Z, -8)], up=0.12)),
   (0.6, k(0, ship=[(Y, 270), (X, 4)], up=0.12, cl=(0, 0, 0.03))),
   (0.75, k(0, ship=[(Y, 360), (X, -8)], pilot=[(X, -6)], up=0.1, cl=(0, 0, -0.08), loc=(0, 0, -0.04))),
   (1.0, k(0, ship=[(Y, 360), (X, -2)], up=0.04, cl=(0, 0, -0.02))),
   (1.25, k(0, ship=[(Y, 360)])),
 ],
 # celebración: vuelta completa dando saltitos y el piloto saluda con la cabeza
 'cheer': [
   (0.0, k(0)),
   (0.18, k(0, ship=[(Y, 90), (Z, 6)], pilot=[(X, 10)], up=0.08)),
   (0.36, k(0, ship=[(Y, 180)], pilot=[(X, -6)], up=0.02)),
   (0.54, k(0, ship=[(Y, 270), (Z, -6)], pilot=[(X, 10)], up=0.08)),
   (0.72, k(0, ship=[(Y, 360)], pilot=[(X, 0)])),
 ],
}
INTERP = {'walk': 'LINEAR'}
