# Esqueleto de Feirón (pulpo a la gallega monstruoso dentro de una cazuela, sobre un hornillo con 4 ruedas).
# Medidas del modelo (altura 1): ruedas en x ±0,28, z ±0,225, centro a 0,062 de alto (radio ~0,06);
# hornillo 0,12-0,2; cazuela hasta 0,5; cabeza del pulpo radio ~0,27 entre 0,5 y 0,8; tapa + pomo 0,76-1.
# Tentáculos: lóbulos alrededor a ±35, ±62, ±90, ±117 y ±152 grados (0 = delante), desde radio 0,25 hasta 0,5.
import numpy as np
ROOT = (0.0, 0.0, 0.0)
SECT = [35, 62, 90, 117, 152, -35, -62, -90, -117, -152]
def sname(a): return 'ten%s%d' % ('L' if a > 0 else 'R', abs(a))
BONES = {
 'cart':    ((0.0, 0.12, 0.0), (0.0, 0.45, 0.0), None),
 'body':    ((0.0, 0.5, 0.0), (0.0, 0.78, 0.0), 'cart'),
 'lid':     ((0.0, 0.78, 0.0), (0.0, 0.96, 0.0), 'body'),
}
for sx, s in ((0.28, 'L'), (-0.28, 'R')):
    for sz, f in ((0.225, 'F'), (-0.225, 'B')):
        BONES['wheel%s%s' % (f, s)] = ((sx, 0.062, sz), (sx + (0.08 if sx > 0 else -0.08), 0.062, sz), 'cart')
for a in SECT:
    r = np.radians(a)
    BONES[sname(a)] = ((0.25 * np.sin(r), 0.6, 0.25 * np.cos(r)), (0.45 * np.sin(r), 0.6, 0.45 * np.cos(r)), 'body')
def _ramp(v, a, b): return np.clip((v - a) / (b - a), 0, 1)
def octo_mask(C):
    c = C / 255.0; mx = c.max(1); mn = c.min(1); d = np.maximum(mx - mn, 1e-6); r, g, b = c.T
    h = np.where(mx == r, ((g - b) / d) % 6, np.where(mx == g, (b - r) / d + 2, (r - g) / d + 4)) * 60
    s = np.where(mx > 0, (mx - mn) / np.maximum(mx, 1e-6), 0)
    return ((h < 16) | (h > 335)) & (s > .25) & (mx > .5)
def weights_c(P, C):
    names = list(BONES); I = names.index; x, y, z = P[:, 0], P[:, 1], P[:, 2]
    W = np.zeros((len(P), len(names)))
    octo = octo_mask(C) & (y > 0.3)
    R = np.hypot(x, z); A = np.degrees(np.arctan2(x, z))
    # carro (hornillo + cazuela + asas + fuego)
    cart = ~octo
    W[cart, I('cart')] = 1
    # tapa y pomo (encima de la cabeza)
    lid = cart & (y > 0.74) & (R < 0.42)
    W[lid] = 0; W[lid, I('lid')] = 1
    # ruedas: cada una entera con su hueso
    for n in names:
        if not n.startswith('wheel'): continue
        h = np.array(BONES[n][0]); m = (np.abs(x) > 0.19) & (np.sign(x) == np.sign(h[0])) & (np.abs(z - h[2]) < 0.1) & (np.hypot(y - h[1], z - h[2]) < 0.072)
        W[m] = 0; W[m, I(n)] = 1
    # pulpo: cabeza con el cuerpo; tentáculos por sectores, mezclados suavemente
    W[octo] = 0
    k = _ramp(R, 0.24, 0.33) * _ramp(np.abs(A), 22, 32)   # la cara (delante) no se mueve con los tentáculos
    W[octo, I('body')] = 1 - k[octo]
    G = np.zeros((len(P), len(SECT)))
    for j, a in enumerate(SECT):
        da = (A - a + 180) % 360 - 180; G[:, j] = np.exp(-(da / 16.0) ** 2)
    G /= np.maximum(G.sum(1, keepdims=True), 1e-9)
    for j, a in enumerate(SECT):
        W[octo, I(sname(a))] = k[octo] * G[octo, j]
    # lo que toca el borde de la olla (y < 0,6 cerca del borde) se queda pegado a la olla: sin estirones en el borde
    anc = octo & (R > 0.2)
    rim = 1 - _ramp(y, 0.5, 0.62)
    W[anc] *= (1 - rim[anc, None]); W[anc, I('cart')] += rim[anc]
    # la tapa se une a la cabeza con una junta suave en su base
    lb = lid & (y < 0.83)
    jt = _ramp(y, 0.74, 0.83)
    W[lb] = 0; W[lb, I('lid')] = jt[lb]; W[lb, I('body')] = 1 - jt[lb]
    hb = octo & (y > 0.72) & (R < 0.3)
    W[hb] *= (1 - 0.3 * _ramp(y, 0.72, 0.8)[hb, None]); W[hb, I('lid')] += 0.3 * _ramp(y, 0.72, 0.8)[hb]
    z0 = W.sum(1) < 1e-6; W[z0, I('cart')] = 1
    W /= W.sum(1, keepdims=True)
    return names, W
