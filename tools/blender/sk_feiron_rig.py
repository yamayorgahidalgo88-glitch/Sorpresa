# Skin Feirón Kraken: como feiron_rig.py (vale feiron_anim.py) pero con el pulpo verde azulado, gorro de capitán y sus ruedas.
import numpy as np
ROOT = (0.0, 0.0, 0.0)
SECT = [35, 62, 90, 117, 152, -35, -62, -90, -117, -152]
def sname(a): return 'ten%s%d' % ('L' if a > 0 else 'R', abs(a))
BONES = {
 'cart':    ((0.0, 0.12, 0.0), (0.0, 0.45, 0.0), None),
 'body':    ((0.0, 0.5, 0.0), (0.0, 0.78, 0.0), 'cart'),
 'lid':     ((0.0, 0.78, 0.0), (0.0, 0.96, 0.0), 'body'),
}
for sx, s in ((0.25, 'L'), (-0.25, 'R')):
    for sz, f in ((0.165, 'F'), (-0.21, 'B')):
        BONES['wheel%s%s' % (f, s)] = ((sx, 0.085, sz), (sx + (0.08 if sx > 0 else -0.08), 0.085, sz), 'cart')
for a in SECT:
    r = np.radians(a)
    BONES[sname(a)] = ((0.25 * np.sin(r), 0.6, 0.25 * np.cos(r)), (0.45 * np.sin(r), 0.6, 0.45 * np.cos(r)), 'body')
def _ramp(v, a, b): return np.clip((v - a) / (b - a), 0, 1)
def teal_mask(C):
    c = C / 255.0; mx = c.max(1); mn = c.min(1); d = np.maximum(mx - mn, 1e-6); r, g, b = c.T
    h = np.where(mx == r, ((g - b) / d) % 6, np.where(mx == g, (b - r) / d + 2, (r - g) / d + 4)) * 60
    s = np.where(mx > 0, (mx - mn) / np.maximum(mx, 1e-6), 0)
    return (h > 145) & (h < 200) & (s > .45) & (mx > .3)
def weights_c(P, C):
    names = list(BONES); I = names.index; x, y, z = P[:, 0], P[:, 1], P[:, 2]
    W = np.zeros((len(P), len(names)))
    R = np.hypot(x, z); A = np.degrees(np.arctan2(x, z))
    teal = teal_mask(C)
    hat = (y > 0.775) & (R < 0.23) & ~teal
    nozzle = (z > 0.2) & (np.abs(x) < 0.11) & (y < 0.63)
    octo = ~hat & ~nozzle & ((y > 0.57) | (teal & (y > 0.3)))
    cart = ~octo
    W[cart, I('cart')] = 1
    W[hat] = 0; W[hat, I('lid')] = 1
    for n in names:
        if not n.startswith('wheel'): continue
        h = np.array(BONES[n][0]); m = (np.abs(x) > 0.17) & (np.sign(x) == np.sign(h[0])) & (np.hypot(y - h[1], z - h[2]) < 0.102) & (y < 0.19) & ~((y > 0.155) & (np.hypot(y - h[1], z - h[2]) > 0.085))
        W[m] = 0; W[m, I(n)] = 1
    W[octo] = 0
    k = _ramp(R, 0.22, 0.31) * _ramp(np.abs(A), 22, 32)
    W[octo, I('body')] = 1 - k[octo]
    G = np.zeros((len(P), len(SECT)))
    for j, a in enumerate(SECT):
        da = (A - a + 180) % 360 - 180; G[:, j] = np.exp(-(da / 16.0) ** 2)
    G /= np.maximum(G.sum(1, keepdims=True), 1e-9)
    for j, a in enumerate(SECT):
        W[octo, I(sname(a))] = k[octo] * G[octo, j]
    anc = octo & (R > 0.2)
    rim = 1 - _ramp(y, 0.54, 0.66)
    W[anc] *= (1 - rim[anc, None]); W[anc, I('cart')] += rim[anc]
    hb = octo & (y > 0.72) & (R < 0.26)
    W[hb] *= (1 - 0.3 * _ramp(y, 0.72, 0.8)[hb, None]); W[hb, I('lid')] += 0.3 * _ramp(y, 0.72, 0.8)[hb]
    z0 = W.sum(1) < 1e-6; W[z0, I('cart')] = 1
    W /= W.sum(1, keepdims=True)
    return names, W
