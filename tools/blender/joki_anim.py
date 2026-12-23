# Animaciones de Joki (joki_rig.py). Se describe dónde está la caja y dónde están las manos en el suelo; los brazos se calculan solos para que las manos no patinen.
# Ejes glTF: X = izquierda del personaje, Y = arriba, Z = delante. cab > 0: la caja se inclina hacia delante.
import math, numpy as np
X, Y, Z = (1, 0, 0), (0, 1, 0), (0, 0, 1)
HOM, MUN = (.225, .33, .0), (.355, .15, .02); PIV = np.array([0, .3, 0.])
def rot(ax, d):
    a = np.array(ax, float); a /= np.linalg.norm(a) + 1e-12; c, s = math.cos(math.radians(d)), math.sin(math.radians(d)); K = np.array([[0, -a[2], a[1]], [a[2], 0, -a[0]], [-a[1], a[0], 0]]); return np.eye(3) + s * K + (1 - c) * K @ K
def eje(R):   # matriz -> [(eje, grados)]
    c = max(-1, min(1, (np.trace(R) - 1) / 2)); d = math.degrees(math.acos(c)); v = np.array([R[2, 1] - R[1, 2], R[0, 2] - R[2, 0], R[1, 0] - R[0, 1]]); n = np.linalg.norm(v); return [(tuple(v / n), d)] if n > 1e-6 else []
def lleva(a, b):   # giro mínimo que lleva la dirección a a la b
    a, b = a / np.linalg.norm(a), b / np.linalg.norm(b); v = np.cross(a, b); n = np.linalg.norm(v); return rot(v, math.degrees(math.atan2(n, a @ b))) if n > 1e-9 else np.eye(3)
def p(caja=(0, 0, 0), cab=0, giro=0, lado=0, baja=0, cabeza=(), izq=(0, 0, 0), der=(0, 0, 0), mi=(), md=(), llave=0, ras=0):
    """caja: desplazamiento; cab/giro/lado: grados; baja: cuánto se mete el cuello (negativo = se estira); izq/der: dónde está cada mano respecto a su sitio (en el suelo); mi/md: giro de la mano; ras: rastas hacia fuera"""
    R = rot(Z, lado) @ rot(Y, giro) @ rot(X, cab); T = np.array(caja, float) + PIV - R @ PIV
    T[1] += max(0, -min((T + R @ np.array([a, 0, c]))[1] for a in (-.195, .195) for c in (-.15, .195)))   # la caja nunca se mete en el suelo
    d = {'loc': tuple(T), 'caja': eje(R), 'llave': [(Z, llave)], 'head': list(cabeza)}
    for b, f in (('cuello1', .3), ('cuello2', .35), ('head', .35)): d['loc:' + b] = (0, -baja * f, 0)
    for n, k, o, g in (('L', 1, izq, mi), ('R', -1, der, md)):
        S, W = np.array(HOM) * [k, 1, 1], np.array(MUN) * [k, 1, 1]; S1, W1 = T + R @ S, W + np.array(o) * [k, 1, 1]
        A = lleva(R @ (W - S), W1 - S1) @ R; e = np.linalg.inv(A) @ (W1 - S1) - (W - S); H = np.eye(3)
        for ax, q in g: H = rot(ax, q) @ H
        d['arm.' + n] = eje(np.linalg.inv(R) @ A); d['loc:arm.' + n] = tuple(np.linalg.inv(R) @ A @ e * .35); d['hand.' + n] = eje(np.linalg.inv(A) @ H); d['loc:hand.' + n] = tuple(e * .65)
        d['rasta.' + n] = [(Z, ras * k)]
    return d
B = lambda **k: p(**k)
def dos(v, **k): return dict(izq=v, der=v, **k)   # las dos manos a la vez
CLIPS = {
 # respira encogiendo y estirando el cuello, la llave da cuerda a tirones y tamborilea con una mano
 'idle': [
   (0.0, p()),
   (0.35, p(baja=.022, cabeza=[(Z, 3)], llave=-60, ras=-2)),
   (0.6, p(baja=.012, cabeza=[(Z, 4)], llave=-60, ras=1)),
   (0.95, p(baja=-.008, cabeza=[(Z, 1), (Y, -6)], llave=-120, ras=2, der=(0, .02, .01), md=[(X, -12)])),
   (1.15, p(baja=0, cabeza=[(Z, -2), (Y, -7)], llave=-120)),
   (1.3, p(baja=.01, cabeza=[(Z, -3), (Y, -7)], llave=-120, der=(0, .02, .01), md=[(X, -12)])),
   (1.5, p(baja=.022, cabeza=[(Z, -4), (Y, -4)], llave=-180, ras=-2)),
   (2.0, p(baja=.0, cabeza=[(Z, -2)], llave=-180, ras=1)),
   (2.4, p(llave=-180)),
 ],
 # apoya las manos delante, levanta la caja y la balancea entre los brazos; al caer se le encoge el cuello y las manos saltan otra vez adelante
 'walk': [
   (0.0,  p(caja=(0, 0, 0), cab=7, baja=.07, cabeza=[(X, 4)], ras=-3, **dos((0, .0, .10)))),
   (0.12, p(caja=(0, .055, .0), cab=2, baja=.03, cabeza=[(X, -2)], ras=0, **dos((-.03, 0, .06)))),
   (0.26, p(caja=(0, .115, .02), cab=-14, baja=-.025, cabeza=[(X, 10)], ras=5, **dos((-.05, 0, -.02)))),
   (0.38, p(caja=(0, .075, .03), cab=-13, baja=-.03, cabeza=[(X, 9)], ras=6, **dos((-.03, .05, -.06), mi=[(X, 12)], md=[(X, 12)]))),
   (0.48, p(caja=(0, 0, .02), cab=-3, baja=.06, cabeza=[(X, 5)], ras=0, **dos((0, .085, -.02), mi=[(X, 8)], md=[(X, 8)]))),
   (0.58, p(caja=(0, 0, .01), cab=5, baja=.11, cabeza=[(X, 2)], ras=-5, **dos((.01, .075, .06), mi=[(X, -14)], md=[(X, -14)]))),
   (0.68, p(caja=(0, 0, 0), cab=7, baja=.07, cabeza=[(X, 4)], ras=-3, **dos((0, .0, .10)))),
 ],
 # básico: la caja se da cuerda y tiembla, el cuello se mete dentro (empuja la bola) y la boca la escupe hacia delante; sale a ~0,3 s
 'attack': [
   (0.0,  p()),
   (0.08, p(caja=(0, .0, -.01), cab=-4, lado=3, baja=.05, llave=-90)),
   (0.15, p(caja=(0, .01, -.02), cab=-8, lado=-4, baja=.10, llave=-200, ras=-3)),
   (0.22, p(caja=(0, .02, -.035), cab=-13, lado=2, baja=.15, cabeza=[(X, 6)], llave=-320, ras=-5)),
   (0.31, p(caja=(0, .015, .05), cab=9, baja=-.05, cabeza=[(X, -8)], llave=-400, ras=7)),
   (0.42, p(caja=(0, .0, .025), cab=5, baja=.02, cabeza=[(X, 2)], llave=-430, ras=-3)),
   (0.6,  p(llave=-360)),
 ],
 # súper: se hunde en la caja, la llave gira como loca, salta como un muelle con los brazos en alto y cae dando un golpe (los mini Jokis salen a ~0,55 s)
 'super': [
   (0.0,  p()),
   (0.12, p(caja=(0, 0, 0), cab=3, lado=2, baja=.10, llave=-150, ras=-3)),
   (0.20, p(cab=3, lado=-3, baja=.14, llave=-330, ras=-4, **dos((.01, .01, 0)))),
   (0.28, p(cab=3, lado=3, baja=.16, llave=-520, ras=-4)),
   (0.36, p(cab=4, lado=-2, baja=.17, cabeza=[(X, 8)], llave=-720, ras=-6)),
   (0.48, p(caja=(0, .13, 0), cab=-7, baja=-.07, cabeza=[(X, -12)], llave=-900, ras=12, **dos((.05, .33, .06), mi=[(X, -40)], md=[(X, -40)]))),
   (0.60, p(caja=(0, .0, .01), cab=6, baja=.08, cabeza=[(X, 6)], llave=-990, ras=-6, **dos((.01, 0, .06)))),
   (0.74, p(caja=(0, .0, .0), cab=2, baja=-.02, cabeza=[(X, -3)], llave=-1050, ras=4, **dos((.01, 0, .06)))),
   (1.05, p(llave=-1080)),
 ],
 'cheer': [
   (0.0,  p()),
   (0.14, p(baja=.13, cab=4, ras=-4, llave=-60)),
   (0.32, p(caja=(0, .1, 0), cab=-4, baja=-.07, cabeza=[(Z, 9), (X, -6)], ras=9, llave=-180, izq=(.04, .26, .05), der=(0, .02, 0), mi=[(X, -30)])),
   (0.5,  p(baja=.10, cab=3, cabeza=[(X, 4)], ras=-4, llave=-240)),
   (0.68, p(caja=(0, .1, 0), cab=-4, baja=-.07, cabeza=[(Z, -9), (X, -6)], ras=9, llave=-330, der=(.04, .26, .05), izq=(0, .02, 0), md=[(X, -30)])),
   (0.86, p(baja=.07, cab=3, ras=-3, llave=-360)),
   (1.05, p(llave=-360)),
 ],
}
INTERP = {}
