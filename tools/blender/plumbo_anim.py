# Animaciones de Plumbo (plumbo_rig.py). Es un juguete de una pieza: se mueve a saltitos con la peana entera, como una ficha que alguien lleva con la mano.
# Ejes glTF: X = izquierda del personaje, Y = arriba, Z = delante. cab > 0: morro hacia abajo.
import math, numpy as np
X, Y, Z = (1, 0, 0), (0, 1, 0), (0, 0, 1)
def rot(ax, d):
    a = np.array(ax, float); c, s = math.cos(math.radians(d)), math.sin(math.radians(d)); K = np.array([[0, -a[2], a[1]], [a[2], 0, -a[0]], [-a[1], a[0], 0]]); return np.eye(3) + s * K + (1 - c) * K @ K
def p(z=0, y=0, cab=0, lado=0, cabeza=(), arma=0, sube=0, resp=0):
    """z/y: desplazamiento; cab/lado: grados de la peana entera (se apoya en su borde, nunca se mete en el suelo); arma: retroceso; sube: grados del cañón; resp: respiración"""
    R = rot(Z, lado) @ rot(X, cab); T = np.array([0, 0, 0.])
    T[1] = max(0, -min((R @ np.array([a, 0, c]))[1] for a, c in ((-.62, -.4), (.62, -.4), (0, .47), (0, -1.22), (.4, .2), (-.4, .2), (.4, -1.0), (-.4, -1.0))))
    d = {'root': [(X, cab), (Z, lado)], 'loc': (0, T[1] + y, z), 'cuerpo': [], 'loc:cuerpo': (0, resp, 0), 'head': list(cabeza), 'loc:head': (0, resp * .5, -arma * .5), 'arma': [(X, -sube)], 'loc:arma': (0, 0, -arma)}
    return d
CLIPS = {
 # respira, mira a un lado y a otro por debajo del casco
 'idle': [
   (0.0, p()),
   (0.4, p(resp=.008, cabeza=[(Y, 5)])),
   (0.8, p(cabeza=[(Y, 9), (Z, -2)])),
   (1.2, p(resp=.008, cabeza=[(Y, 3)])),
   (1.6, p(cabeza=[(Y, -7), (Z, 2)])),
   (2.0, p(resp=.008, cabeza=[(Y, -9)])),
   (2.4, p()),
 ],
 # saltitos de ficha: se inclina, salta, cae de morro y se asienta
 'walk': [
   (0.0,  p(cab=3)),
   (0.10, p(cab=-9, y=.03)),
   (0.24, p(cab=-3, y=.17, lado=4, cabeza=[(X, -5)])),
   (0.36, p(cab=8, y=.06, lado=2, cabeza=[(X, 3)])),
   (0.44, p(cab=5, cabeza=[(X, 7)])),
   (0.54, p(cab=-2, lado=-2, cabeza=[(X, 2)])),
   (0.62, p(cab=3)),
 ],
 # básico: se pega a la mira medio segundo y dispara (sale a 0,5 s); el retroceso lo echa hacia atrás con la peana
 'attack': [
   (0.0,  p()),
   (0.16, p(cabeza=[(X, 5), (Z, 4)], arma=.0, sube=-1)),
   (0.48, p(cabeza=[(X, 6), (Z, 5)], sube=-1)),
   (0.54, p(z=-.10, cab=-11, cabeza=[(X, -7)], arma=.05, sube=5)),
   (0.66, p(z=-.12, cab=-4, cabeza=[(X, 4)], arma=.03, sube=2)),
   (0.78, p(z=-.08, cab=2, cabeza=[(X, 3)])),
   (1.0,  p()),
 ],
 # súper: apunta con calma (0,9 s), aguanta la respiración y suelta un disparo que lo levanta de la mesa
 'super': [
   (0.0,  p()),
   (0.18, p(cab=2, cabeza=[(X, 6), (Z, 6)], resp=.01)),
   (0.5,  p(cab=1, cabeza=[(X, 7), (Z, 6)], sube=-1)),
   (0.86, p(cab=2, cabeza=[(X, 7), (Z, 6)], sube=-1, resp=-.004)),
   (0.93, p(z=-.16, y=.05, cab=-20, cabeza=[(X, -11)], arma=.06, sube=8)),
   (1.05, p(z=-.22, y=.07, cab=-10, cabeza=[(X, -2)], arma=.04, sube=3)),
   (1.18, p(z=-.20, cab=5, cabeza=[(X, 8)])),
   (1.30, p(z=-.14, cab=-2, cabeza=[(X, 1)])),
   (1.55, p()),
 ],
 'cheer': [
   (0.0,  p()),
   (0.12, p(cab=4, cabeza=[(X, 6)])),
   (0.30, p(y=.2, cab=-10, lado=7, cabeza=[(X, -9)])),
   (0.46, p(cab=3, cabeza=[(X, 7)])),
   (0.64, p(y=.2, cab=-10, lado=-7, cabeza=[(X, -9)])),
   (0.80, p(cab=3, cabeza=[(X, 7)])),
   (1.0,  p()),
 ],
}
INTERP = {}
