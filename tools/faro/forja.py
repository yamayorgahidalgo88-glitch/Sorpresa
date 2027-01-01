"""Forja de Faro Querencia: esculpe los modelos con campos de distancia y los guarda en faro/js/esculturas.js.
Uso: python3 forja.py [nombres...]   (sin nombres: todos)"""
import numpy as np, sys, json, base64, os, pickle, zlib
from multiprocessing import Pool
from skimage.measure import marching_cubes
import fast_simplification as fs
A = np.array
AQUI = os.path.dirname(os.path.abspath(__file__)); SAL = AQUI + '/../../faro/js/esculturas.js'; TMP = os.environ.get('FORJA_TMP', '/tmp/forja')
def rgb(h): return A([int(h[i:i+2], 16) / 255 for i in (1, 3, 5)])
def rot(r):
    x, y, z = r; cx, sx, cy, sy, cz, sz = np.cos(x), np.sin(x), np.cos(y), np.sin(y), np.cos(z), np.sin(z)
    return A([[1,0,0],[0,cx,-sx],[0,sx,cx]]) @ A([[cy,0,sy],[0,1,0],[-sy,0,cy]]) @ A([[cz,-sz,0],[sz,cz,0],[0,0,1]])
# --- formas: (función, color, hueso, caja) ---
def _p(f, c, h, cen, ext, r): 
    R = rot(r); cen = A(cen, float); e = np.abs(R) @ A(ext, float)
    return dict(f=lambda P: f((P - cen) @ R), c=rgb(c), h=h, lo=cen - e, hi=cen + e)
def E(c, cen, rad, r=(0,0,0), h=0):
    rad = A(rad if np.ndim(rad) else [rad]*3, float)
    def f(p):
        k0 = np.linalg.norm(p / rad, axis=1); k1 = np.linalg.norm(p / rad**2, axis=1); return k0 * (k0 - 1) / np.maximum(k1, 1e-6)
    return _p(f, c, h, cen, rad, r)
def C(c, a, b, ra, rb=None, h=0):
    a, b = A(a, float), A(b, float); rb = ra if rb is None else rb; ba = b - a; L = max(ba @ ba, 1e-9)
    def f(P):
        t = np.clip((P - a) @ ba / L, 0, 1); return np.linalg.norm(P - a - t[:, None] * ba, axis=1) - (ra + (rb - ra) * t)
    m = max(ra, rb); return dict(f=f, c=rgb(c), h=h, lo=np.minimum(a, b) - m, hi=np.maximum(a, b) + m)
def L(c, pts, r0, r1=None, h=0):
    r1 = r0 if r1 is None else r1; n = len(pts) - 1
    return [C(c, pts[i], pts[i+1], r0 + (r1-r0)*i/n, r0 + (r1-r0)*(i+1)/n, h) for i in range(n)]
def B(c, cen, half, rd=.03, r=(0,0,0), h=0):
    half = A(half, float)
    def f(p):
        q = np.abs(p) - half + rd; return np.linalg.norm(np.maximum(q, 0), axis=1) + np.minimum(q.max(1), 0) - rd
    return _p(f, c, h, cen, half, r)
def K(c, cen, r0, r1, hh, rd=.03, r=(0,0,0), h=0):
    def f(p):
        t = np.clip((p[:,1] + hh) / (2*hh), 0, 1); R = r0 + (r1 - r0) * t; s = np.cos(np.arctan2(abs(r0-r1), 2*hh))
        q = np.stack([(np.hypot(p[:,0], p[:,2]) - R) * s + rd, np.abs(p[:,1]) - hh + rd], 1); return np.linalg.norm(np.maximum(q, 0), axis=1) + np.minimum(q.max(1), 0) - rd
    m = max(r0, r1); return _p(f, c, h, cen, [m, hh, m], r)
def T(c, cen, R, r_, r=(0,0,0), h=0):
    return _p(lambda p: np.hypot(np.hypot(p[:,0], p[:,2]) - R, p[:,1]) - r_, c, h, cen, [R + r_, r_, R + r_], r)
def G(*pr, k=.06, rough=.8, emi=0, fur=0, ruido=None, tri=1500, menos=(), res=46, mancha=.05, grad=.0):
    o = []
    for p in pr: o += p if isinstance(p, list) else [p]
    return dict(p=o, k=k, rough=rough, emi=emi, fur=fur, ruido=ruido, tri=tri, menos=list(menos), res=res, mancha=mancha, grad=grad)
def par(f): return [x for s in (-1, 1) for y in [f(s)] for x in (y if isinstance(y, list) else [y])]
def smin(a, b, k):
    if k <= 0: return np.minimum(a, b)
    h = np.maximum(k - np.abs(a - b), 0) / k; return np.minimum(a, b) - h*h*k*.25
def onda(P, fr, s=0):  # ruido suave barato
    x, y, z = (P * fr + s).T; return (np.sin(x*1.7 + np.sin(y*1.3 + z)) * np.sin(y*1.9 + np.sin(z*1.1 + 2*x*.5)) + np.sin(z*2.1 + np.sin(x*1.5 - y)) * .7 + np.sin((x+y)*3.7 + z*2.9) * .3) / 2
def campo(g, P):
    d = g['p'][0]['f'](P)
    for p in g['p'][1:]: d = smin(d, p['f'](P), g['k'])
    for p in g['menos']: d = -smin(-d, p['f'](P), .02)
    if g['ruido']: d = d - onda(P, g['ruido'][1]) * g['ruido'][0]
    return d
def troceado(f, P, n=60000): return np.concatenate([f(P[i:i+n]) for i in range(0, len(P), n)])
def normal(f, V, e=.004):
    N = np.stack([f(V + d) - f(V - d) for d in np.eye(3) * e], 1); return N / np.maximum(np.linalg.norm(N, axis=1), 1e-9)[:, None]
def hornear(gs, suelo=True, huesos=None):
    sal = []; caja = [(np.min([p['lo'] for p in g['p']], 0) - .05, np.max([p['hi'] for p in g['p']], 0) + .05) for g in gs]
    def escena(P):
        d = P[:, 1] + .0 if suelo else np.full(len(P), 9.)
        for g, (lo, hi) in zip(gs, caja):
            if g['emi'] > .5: continue
            m = np.all((P > lo - .45) & (P < hi + .45), 1)
            if m.any(): d[m] = np.minimum(d[m], campo(g, P[m]))
        return d
    for g, (lo, hi) in zip(gs, caja):
        am = (g['ruido'][0] if g['ruido'] else 0) + g['k']*.3; lo, hi = lo - am, hi + am; h = max((hi - lo).max() / (g['res'] * 1.5), .0045)
        ax = [np.arange(lo[i], hi[i] + h, h) for i in range(3)]; P = np.stack(np.meshgrid(*ax, indexing='ij'), -1).reshape(-1, 3); f = lambda Q: campo(g, Q)
        D = troceado(f, P).reshape([len(a) for a in ax])
        if D.min() >= 0: print('vacío', g['p'][0]['c']); continue
        V, F, _, _ = marching_cubes(D, 0); V = V * h + lo
        if len(F) > g['tri']: V, F = fs.simplify(V.astype(np.float32), F.astype(np.int32), 1 - g['tri'] / len(F)); V = V.astype(float)
        for _ in range(2): V = V - normal(f, V) * np.clip(f(V), -h, h)[:, None]
        N = normal(f, V)
        fn = np.cross(V[F[:,1]] - V[F[:,0]], V[F[:,2]] - V[F[:,0]])
        if (fn * N[F[:,0]]).sum() < 0: F = F[:, ::-1]
        ds = np.stack([p['f'](V) for p in g['p']], 1); w = np.exp(-np.clip(ds - ds.min(1, keepdims=True), 0, 2) / max(g['k'] * .28, .004)); w /= w.sum(1, keepdims=True)
        col = w @ np.stack([p['c'] for p in g['p']]); col = col * (1 + onda(V, 5)[:, None] * g['mancha'])
        if g['grad']: t = (V[:,1:2] - lo[1]) / (hi[1] - lo[1]); col = col * (1 + (t - .5) * g['grad'])
        ao = np.zeros(len(V))
        for i, s in enumerate((.03, .07, .14, .26, .4)): ao += np.maximum(0, s - escena(V + N * s)) / s * (.34, .26, .2, .13, .07)[i]
        ao = np.clip(1 - ao * 1.05, .12, 1)
        W = np.zeros((len(V), len(huesos) if huesos else 1)); ww = np.exp(-np.clip(ds - ds.min(1, keepdims=True), 0, 2) / .05)
        for j, p in enumerate(g['p']): W[:, p['h']] += ww[:, j]
        W /= W.sum(1, keepdims=True)
        sal.append((V, F, N, col, ao, W, g))
    o = np.cumsum([0] + [len(s[0]) for s in sal]); V = np.concatenate([s[0] for s in sal]); F = np.concatenate([s[1] + o[i] for i, s in enumerate(sal)])
    cat = lambda f: np.concatenate([f(s) for s in sal]); b = lambda x: np.clip(np.round(x * 255), 0, 255).astype(np.uint8)
    lo, hi = V.min(0), V.max(0); q = np.round((V - lo) / (hi - lo) * 65535).astype(np.uint16); uno = lambda s, k: np.full(len(s[0]), float(s[6][k]))
    r = dict(n=len(V), i=F.size, lo=lo.round(5).tolist(), t=(hi - lo).round(5).tolist()); buf = [np.c_[q, np.zeros(len(q), np.uint16)].astype(np.uint16).tobytes(), np.c_[np.round(cat(lambda s: s[2]) * 127).astype(np.int8), np.zeros(len(V), np.int8)].tobytes(),
        np.c_[b(cat(lambda s: s[3])), b(cat(lambda s: uno(s, 'emi')))].tobytes(), np.c_[b(cat(lambda s: s[4])), b(cat(lambda s: uno(s, 'rough'))), b(cat(lambda s: uno(s, 'fur'))), np.zeros(len(V), np.uint8)].tobytes()]
    if huesos:
        W = cat(lambda s: s[5]); ix = np.argsort(-W, 1)[:, :4]; ix = np.pad(ix, ((0,0),(0,4-ix.shape[1]))); ws = np.take_along_axis(W, ix, 1); ws /= ws.sum(1, keepdims=True); ws = np.round(ws*255); ws[:,0] += 255 - ws.sum(1)
        buf += [ix.astype(np.uint8).tobytes(), ws.astype(np.uint8).tobytes()]; r['h'] = huesos
    assert len(V) < 65536; buf.append(F.astype(np.uint16).tobytes()); r['b'] = base64.b64encode(b''.join(buf)).decode(); return r

# =================== CRIATURAS (miran a +z) ===================
CAB, COLA, P1, P2, P3, P4, AI, AD = range(1, 9)
def H(cab, cola, patas=None, alas=None):
    o = [['raiz', [0,0,0]], ['cabeza', cab], ['cola', cola]]; patas = patas or [[0,0,0]]*4
    o += [['pata%d' % i, p] for i, p in enumerate(patas)]; alas = alas or [[0,0,0]]*2; return o + [['alaI', alas[0]], ['alaD', alas[1]]]
def cara(y, z, dx, r, iris, gi=.0, h=CAB, mejilla=None, lado=.25):
    o = [G(*par(lambda s: E('#17131c', [s*dx, y, z], [r*.86, r*1.06, r*.6], (0, s*lado, 0), h)), k=0, rough=.06, tri=420, res=60, mancha=0),
         G(*par(lambda s: E(iris, [s*dx*1.0 + s*r*.12, y - r*.34, z + r*.33], [r*.6, r*.5, r*.32], (0, s*lado, 0), h)), k=0, rough=.1, emi=.18, tri=260, res=60, mancha=0),
         G(*par(lambda s: E('#ffffff', [s*dx + r*.26 + s*r*.1, y + r*.42, z + r*.5], r*.25, h=h)), *par(lambda s: E('#ffffff', [s*dx - r*.26 + s*r*.1, y - r*.42, z + r*.55], r*.11, h=h)), k=0, rough=.1, emi=.75, tri=260, res=90, mancha=0)]
    return o
def boca(y, z, w, h=CAB, c='#4a2430', curva=.05): return G(L(c, [[x*w, y - curva*.5 + curva*abs(np.sin(x*np.pi))*-.55 + curva*x*x*.9, z - .09*w*x*x*4] for x in np.linspace(-1, 1, 17)], .0125, h=h), k=.006, rough=.6, tri=420, res=110, mancha=0)
def farolin():
    n, cr, os = '#e9673a', '#fff0da', '#3a2230'
    cuerpo = G(E(n, [0,.52,-.06], [.27,.27,.42]), E(n, [0,.56,.2], [.25,.27,.24]), E(cr, [0,.5,.33], [.17,.23,.16]), E(cr, [0,.38,0], [.16,.16,.34]),
        *[C(n, [x,.45,z], [x*1.05,.2,z+.02], .1, .075, h) for x, z, h in ((-.15,.24,P1),(.15,.24,P2),(-.16,-.3,P3),(.16,-.3,P4))], *[C(os, [x*1.05,.18,z+.02], [x*1.05,.06,z+.05], .07, .075, h) for x, z, h in ((-.15,.24,P1),(.15,.24,P2),(-.16,-.3,P3),(.16,-.3,P4))],
        C(n, [0,.68,.25], [0,.9,.34], .17, .16), k=.1, fur=1, tri=3600, res=76, grad=.15)
    cabeza = G(E(n, [0,1.06,.42], [.34,.29,.3], h=CAB), *par(lambda s: E(cr, [s*.2,.96,.53], [.17,.14,.17], h=CAB)), C(cr, [0,.97,.62], [0,.95,.82], .115, .05, CAB), *par(lambda s: [C(n, [s*.2,1.25,.38], [s*.3,1.56,.33], .115, .025, CAB)]), *par(lambda s: C(os, [s*.285,1.5,.34], [s*.305,1.58,.33], .04, .018, CAB)), E(n, [0,1.34,.45], [.07,.1,.06], (-.5,0,0), CAB),
        k=.07, fur=1, tri=3000, res=84, menos=par(lambda s: E(n, [s*.235,1.38,.46], [.045,.14,.06], (0,0,-s*.3), CAB)))
    oreja = G(*par(lambda s: E('#ffc9a8', [s*.235,1.36,.405], [.05,.13,.03], (0,0,-s*.3), CAB)), k=0, fur=.5, tri=200)
    cola = G(L(n, [[0,.55,-.42],[0,.62,-.62],[0,.82,-.78],[0,1.08,-.82],[0,1.3,-.74]], .1, .055, COLA), L(cr, [[0,1.3,-.74],[0,1.42,-.66]], .06, .045, COLA), k=.06, fur=1, tri=1100)
    farol = [G(T(os, [0,1.33,-.62], .075, .018, (1.57,0,0), COLA), K(os, [0,1.235,-.62], .12, .05, .035, .015, h=COLA), K(os, [0,.945,-.62], .1, .12, .025, .015, h=COLA), *[C(os, [.095*np.cos(a),.96,-.62+.095*np.sin(a)], [.085*np.cos(a),1.22,-.62+.085*np.sin(a)], .012, h=COLA) for a in np.arange(4)*np.pi/2+.78], k=.01, rough=.35, tri=1100, res=70),
             G(E('#ffd569', [0,1.08,-.62], [.082,.115,.082], h=COLA), k=0, emi=1, tri=300, mancha=0)]
    return [cuerpo, cabeza, oreja, cola, *farol, G(E('#2a1722', [0,.975,.865], [.05,.038,.035], h=CAB), k=0, rough=.15, tri=160), *cara(1.09, .67, .165, .088, '#b8591c'), boca(.9, .8, .06)], H([0,.9,.36], [0,.58,-.42], [[-.15,.42,.24],[.15,.42,.24],[-.16,.42,-.3],[.16,.42,-.3]])
def coralote():
    a, o, cr = '#3d86d0', '#2558a0', '#d8f2f4'
    pz = []
    for s in (-1, 1):
        h = AI if s < 0 else AD
        pz += [C(a, [s*.46,.4,.2], [s*.72,.44,.34], .085, .08, h), E(a, [s*.8,.5,.48], [.17,.16,.2], (0, s*.2, 0), h), C(o, [s*.71,.52,.6], [s*.66,.55,.83], .09, .03, h), C(o, [s*.89,.5,.6], [s*.8,.52,.85], .1, .03, h)]
    pat = [L(o, [[s*.42,.33,z],[s*.66,.4,z*1.3],[s*.82,.04,z*1.6]], .06, .028, (P1, P2, P3)[i]) for s in (-1, 1) for i, z in enumerate((.1, -.1, -.28))]
    cu = G(E(a, [0,.42,0], [.55,.28,.42]), E(cr, [0,.3,.1], [.44,.17,.36]), *par(lambda s: E(o, [s*.3,.58,-.1], [.1,.05,.08])), *par(lambda s: C(a, [s*.17,.62,.26], [s*.2,.82,.34], .06, .07)), k=.09, rough=.32, tri=3200, res=72, grad=.2)
    pin = G(*pz, k=.05, rough=.3, tri=2200, res=90); pa = G(*pat, k=.03, rough=.35, tri=1500, res=90)
    def rama(x0, y0, z0, dx, dz, l, c1, c2): 
        m = [x0+dx*.5, y0+l*.6, z0+dz*.5]; return [*L(c1, [[x0,y0,z0], m], .085, .065), *L(c1, [m, [x0+dx*1.2,y0+l,z0+dz]], .062, .05), *L(c2, [m, [x0-dx*.6,y0+l*1.08,z0-dz*.8]], .058, .05), E(c2, [x0+dx*1.2,y0+l*1.03,z0+dz], .07), E(c2, [x0-dx*.6,y0+l*1.11,z0-dz*.8], .065)]
    co = G(*rama(-.02,.62,-.12,.24,-.02,.62,'#ff6f86','#ffc2b8'), *rama(-.24,.58,-.1,-.16,.08,.42,'#ff8b6e','#ffd9b0'), *rama(.25,.58,-.12,.18,-.08,.4,'#f2608f','#ffc4d6'), k=.05, rough=.6, tri=2600, res=90, ruido=(.006, 22))
    return [cu, pin, pa, co, *cara(.86, .375, .2, .1, '#2aa7b8', h=0, lado=.1), boca(.44, .42, .1, 0, curva=.05), G(*par(lambda s: E('#ff9fb0', [s*.3,.46,.33], [.06,.035,.03], (0,s*.6,0))), k=0, tri=160)], H([0,.6,.2], [0,.6,-.1], [[0,.35,.1],[0,.35,-.1],[0,.35,-.28],[0,0,0]], [[-.48,.4,.2],[.48,.4,.2]])
def musgorro():
    p, pc = '#d0a877', '#e9cfa2'
    cu = G(E(p, [0,.42,0], [.5,.22,.56]), E(pc, [0,.32,.1], [.4,.15,.45]), *[C(p, [x,.34,z], [x*1.18,.1,z*1.15], .14, .15, h) for x, z, h in ((-.34,.36,P1),(.34,.36,P2),(-.34,-.34,P3),(.34,-.34,P4))], C(p, [0,.36,-.5], [0,.3,-.74], .09, .025, COLA), k=.08, rough=.75, tri=2400, res=64, ruido=(.006, 18))
    un = G(*[E('#f6ead0', [x*1.18+dx,.045,z*1.15+.13], [.035,.04,.05], h=h) for x, z, h in ((-.34,.36,P1),(.34,.36,P2)) for dx in (-.085,0,.085)], k=0, rough=.3, tri=420, res=70)
    cap = G(E('#8b6645', [0,.56,-.03], [.54,.3,.58]), T('#a88258', [0,.5,-.03], .5, .065), k=.05, rough=.6, tri=2000, res=64, menos=[B('#000000', [0,.1,0], [1,.34,1])], ruido=(.012, 9))
    mu = G(E('#6fae45', [0,.72,-.05], [.48,.25,.5]), E('#8ac653', [.2,.88,.08], [.22,.15,.2]), E('#5b9a3c', [-.2,.9,-.14], [.24,.17,.24]), E('#7dbb4a', [.16,.86,-.28], [.2,.14,.2]), E('#63a140', [-.22,.82,.22], [.18,.13,.18]), k=.07, rough=1, fur=.9, tri=3000, res=72, ruido=(.022, 13), mancha=.12)
    seta = lambda x, y, z, s: [G(C('#fbf1dc', [x,y,z], [x+.02*s,y+.24*s,z], .055*s, .04*s), k=.02, tri=220), G(E('#e0473c', [x+.02*s,y+.26*s,z], [.17*s,.12*s,.17*s]), k=0, rough=.25, tri=420, menos=[B('#000000', [x,y+.1*s,z], [1,.13*s,1])]), G(*[E('#fff8ee', [x+.02*s+.12*s*np.cos(a),y+.325*s,z+.12*s*np.sin(a)], .026*s) for a in (.3,1.6,2.9,4.1,5.3)], E('#fff8ee', [x+.02*s,y+.375*s,z], .035*s), k=0, tri=420, res=70)]
    fl = G(*[E('#ffd1e4', [-.24+.055*np.cos(a),1.1,-.02+.055*np.sin(a)], [.04,.02,.04]) for a in np.arange(5)*1.257], k=.01, tri=300, res=50)
    ca = G(E(p, [0,.68,.74], [.27,.25,.26], h=CAB), E(pc, [0,.59,.86], [.2,.13,.17], h=CAB), C(p, [0,.46,.45], [0,.62,.66], .15, .16), k=.08, rough=.7, tri=2000, res=64, ruido=(.004, 20))
    return [cu, un, cap, mu, *seta(.1,.98,-.06,1.1), *seta(.3,.9,-.2,.65), *seta(-.05,1.02,-.3,.6), fl, G(E('#ffd75e', [-.24,1.115,-.02], .026), k=0, tri=80), G(E('#6fae45', [0,.89,.7], [.2,.08,.17], h=CAB), E('#8ac653', [.06,.95,.72], [.08,.05,.08], h=CAB), k=.05, fur=.9, rough=1, tri=600, ruido=(.014, 15)), ca, *cara(.73, .935, .135, .08, '#6d8f2e'), boca(.6, 1.015, .1), G(*par(lambda s: E('#f0957c', [s*.19,.62,.935], [.045,.03,.03], (0,s*.5,0), CAB)), k=0, tri=140)], H([0,.55,.5], [0,.36,-.5], [[-.34,.34,.36],[.34,.34,.36],[-.34,.34,-.34],[.34,.34,-.34]])
def campanuz():
    c, cl, os, oro = '#b2714a', '#f3ddbb', '#54323a', '#f0b431'
    pp = ((-.15,.27,P1),(.15,.27,P2),(-.15,-.3,P3),(.15,-.3,P4))
    cu = G(E(c, [0,.82,-.04], [.25,.25,.44]), E(c, [0,.86,.24], [.22,.25,.2]), E(cl, [0,.7,.02], [.17,.17,.34]), *[C(c, [x,.74,z], [x*1.02,.4,z+(.02 if z>0 else -.05)], .1, .055, h) for x, z, h in pp], *[C(c, [x*1.02,.4,z+(.02 if z>0 else -.05)], [x,.14,z], .052, .045, h) for x, z, h in pp], C(c, [0,.95,.3], [0,1.34,.5], .15, .12), E(cl, [0,1.02,.42], [.11,.2,.1], (-.3,0,0)), C(cl, [0,.95,-.44], [0,1.06,-.56], .08, .04, COLA), k=.09, fur=.9, tri=3600, res=84, grad=.15)
    pz = G(*[C(os, [x,.1,z], [x,.05,z+.02], .055, .066, h) for x, z, h in pp], k=.02, rough=.35, tri=600, res=70)
    man = G(*[E('#ffe9c6', [s*(.235-.02*abs(z*2)),.9+dy,z], [.03,.035,.035]) for s in (-1,1) for z, dy in ((-.28,.03),(-.14,.08),(-.02,.0),(-.2,-.06),(.08,.07))], k=0, tri=700, res=80)
    ca = G(E(c, [0,1.46,.56], [.22,.2,.23], h=CAB), C(cl, [0,1.4,.72], [0,1.37,.87], .115, .085, CAB), *par(lambda s: [C(c, [s*.17,1.53,.48], [s*.4,1.58,.42], .07, .03, CAB)]), E(cl, [0,1.57,.68], [.07,.1,.05], h=CAB), k=.07, fur=.8, tri=2400, res=80)
    def ast(s): return L('#ecdcb9', [[s*.09,1.62,.5],[s*.17,1.82,.44],[s*.34,1.98,.42],[s*.5,2.16,.46]], .042, .024, CAB) + L('#ecdcb9', [[s*.17,1.82,.44],[s*.14,2.06,.46]], .034, .02, CAB) + L('#ecdcb9', [[s*.34,1.98,.42],[s*.32,2.2,.42]], .03, .02, CAB) + L('#ecdcb9', [[s*.34,1.98,.42],[s*.56,1.97,.46]], .03, .02, CAB)
    def camp(x, y, z, k): return [K(oro, [x,y,z], .075*k, .035*k, .06*k, .02*k, h=CAB), T(oro, [x,y-.055*k,z], .075*k, .016*k, h=CAB), E(oro, [x,y-.085*k,z], .025*k, h=CAB), C('#7b3b45', [x,y+.06*k,z], [x,y+.16,z], .01, h=CAB)]
    return [cu, pz, man, ca, G(*ast(-1), *ast(1), k=.03, rough=.55, tri=1800, res=90), G(*camp(-.56,1.83,.46,1), *camp(.56,1.83,.46,1), *camp(-.33,1.83,.43,.8), *camp(.33,1.83,.43,.8), k=.012, rough=.18, tri=2200, res=110, mancha=0),
        G(T('#d8434a', [0,1.1,.4], .145, .03, (-.45,0,0)), k=0, rough=.6, tri=500), G(K(oro, [0,.97,.57], .07, .03, .055, .02), T(oro, [0,.92,.57], .07, .015), k=.012, rough=.18, tri=500), G(E('#33202a', [0,1.415,.955], [.055,.042,.035], h=CAB), k=0, rough=.15, tri=160), *cara(1.49, .72, .15, .078, '#8a4b20', lado=.45), boca(1.325, .925, .05)], H([0,1.32,.48], [0,.95,-.44], [[-.15,.72,.27],[.15,.72,.27],[-.15,.72,-.3],[.15,.72,-.3]])
def nublino():
    b, az, cara_ = '#ffffff', '#cfe4fb', '#5d6c92'
    bol = [(0,.84,-.08,.4),(.28,.8,.08,.25),(-.28,.8,.08,.25),(.26,.78,-.3,.27),(-.26,.78,-.3,.27),(0,1.1,-.1,.27),(.2,1.04,-.2,.22),(-.2,1.04,.02,.22),(0,.95,-.46,.24),(.16,1.06,.1,.2)]
    lana = G(*[E(b, [x,y,z], r) for x,y,z,r in bol], *[E(az, [x,.6,z], [.2,.13,.2]) for x,z in ((.2,.05),(-.2,.05),(.16,-.28),(-.16,-.28),(0,-.1))], k=.05, rough=1, fur=.35, tri=4200, res=76, ruido=(.02, 9), mancha=.02)
    pa = G(*[C(cara_, [x,.55,z], [x,.34,z], .06, .055, h) for x,z,h in ((-.16,.1,P1),(.16,.1,P2),(-.16,-.28,P3),(.16,-.28,P4))], k=.01, rough=.6, tri=700, res=60)
    ca = G(E(cara_, [0,.9,.42], [.21,.22,.2], h=CAB), E('#7486ad', [0,.82,.55], [.13,.1,.11], h=CAB), *par(lambda s: E(cara_, [s*.27,.96,.37], [.14,.055,.07], (0,0,-s*.45), CAB)), k=.06, rough=.7, fur=.4, tri=1800, res=72)
    fl = G(E(b, [0,1.13,.4], .15, h=CAB), E(b, [.12,1.1,.38], .1, h=CAB), E(b, [-.12,1.1,.38], .1, h=CAB), E(b, [0,1.06,.5], [.1,.07,.07], h=CAB), k=.04, rough=1, fur=.35, tri=900, ruido=(.01, 12), mancha=0)
    go = G(*[C('#6cc4f5', [x,y,z], [x,y+.09,z], .035, .006) for x,y,z in ((.1,.26,-.1),(-.12,.16,-.16),(.02,.1,.04))], k=0, rough=.08, emi=.1, tri=420, res=70, mancha=0)
    return [lana, pa, ca, fl, go, *cara(.94, .575, .095, .068, '#9fd0ff'), boca(.79, .655, .05, c='#2e3654'), G(*par(lambda s: E('#ff9db5', [s*.145,.84,.555], [.04,.026,.025], (0,s*.5,0), CAB)), k=0, tri=140)], H([0,.9,.3], [0,.9,-.5], [[-.16,.55,.1],[.16,.55,.1],[-.16,.55,-.28],[.16,.55,-.28]])
def ventisol():
    a, cr, t, ro = '#f9b934', '#fff4d8', '#1f9a98', '#e85a48'
    cu = G(E(a, [0,.62,-.03], [.3,.33,.36]), E(cr, [0,.57,.14], [.22,.26,.22]), C(a, [0,.8,.12], [0,1.0,.2], .2, .19), k=.1, fur=.7, tri=2200, res=66, grad=.15)
    ca = G(E(a, [0,1.14,.22], [.27,.25,.25], h=CAB), *par(lambda s: E(cr, [s*.13,1.1,.37], [.1,.11,.07], h=CAB)), k=.06, fur=.7, tri=1500, res=60)
    pico = G(C(ro, [0,1.08,.44], [0,1.03,.64], .075, .018, CAB), C('#c9403a', [0,1.02,.43], [0,.985,.55], .045, .014, CAB), k=.015, rough=.25, tri=420)
    cres = G(*[E([t,'#2fb8ac','#54d0bd'][i], [0,1.43+.1*i-.03*i*i,.14-.15*i], [.035,.27-.03*i,.11], (-.25-.38*i,0,0), CAB) for i in range(3)], k=.05, rough=.5, tri=1100, res=70); var = G(L('#8a5a3a', [[0,1.34,.24],[0,1.68,.24]], .016, .01, CAB), k=0, tri=120)
    al = G(*[E(['#1f9a98','#2fb8ac','#136f78'][i], [s*(.3+.03*i),.68-.07*i,-.08-.13*i], [.055,.2-.02*i,.2], (.55+.15*i,0,s*.12), AI if s<0 else AD) for s in (-1,1) for i in range(3)], k=.05, rough=.55, fur=.4, tri=1900, res=80)
    co = G(*[E([t,'#2fb8ac',t][i+1], [i*.12,.66,-.56-.04*(1-abs(i))], [.07,.03,.26], (.45,-i*.35,0), COLA) for i in (-1,0,1)], k=.04, rough=.55, fur=.4, tri=800, res=60)
    pa = G(*[x for s,h in ((-1,P1),(1,P2)) for x in [C(ro, [s*.12,.36,0], [s*.13,.05,.02], .03, .026, h)] + [C(ro, [s*.13,.03,.02], [s*.13+dx,.02,.02+dz], .03, .02, h) for dx,dz in ((-.07,.12),(0,.15),(.07,.12),(0,-.08))]], k=.02, rough=.4, tri=1000, res=70)
    return [cu, ca, pico, cres, var, al, co, pa, *cara(1.19, .41, .125, .08, '#2b8a7e'), G(*par(lambda s: E('#ff9f6e', [s*.19,1.05,.385], [.045,.03,.025], (0,s*.5,0), CAB)), k=0, tri=140)], H([0,1.0,.18], [0,.64,-.34], [[-.12,.36,0],[.12,.36,0],[0,0,0],[0,0,0]], [[-.27,.82,0],[.27,.82,0]])
def brasilo():
    n, v = '#3b2f43', '#5a4560'
    pp = ((-.27,.24,P1),(.27,.24,P2),(-.25,-.3,P3),(.25,-.3,P4))
    cu = G(E(n, [0,.33,-.02], [.28,.22,.46]), E('#8a4a4a', [0,.25,.03], [.2,.14,.38]), L(n, [[0,.33,-.4],[.05,.27,-.68],[.16,.24,-.92],[.16,.34,-1.14]], .17, .06, COLA), *[C(n, [x*.75,.28,z], [x*1.25,.16,z+.04], .095, .075, h) for x,z,h in pp], *[E(v, [x*1.35,.06,z+.09], [.1,.05,.11], h=h) for x,z,h in pp], k=.08, rough=.5, tri=3200, res=84, ruido=(.005, 20))
    ca = G(E(n, [0,.52,.6], [.31,.23,.28], h=CAB), E('#8a4a4a', [0,.42,.68], [.24,.12,.2], h=CAB), *par(lambda s: E(v, [s*.2,.67,.62], [.12,.11,.11], h=CAB)), C(n, [0,.36,.34], [0,.46,.5], .2, .2), k=.08, rough=.45, tri=2200, res=70, ruido=(.004, 20))
    gr = G(*[E('#ff7a22', [x,y,z], [rx,.03,rz]) for x,y,z,rx,rz in ((0,.54,.16,.07,.06),(.1,.51,-.02,.06,.07),(-.09,.52,-.06,.07,.05),(0,.53,-.24,.06,.06),(.16,.43,.14,.05,.06),(-.17,.42,.1,.05,.06),(.17,.41,-.2,.05,.06),(-.17,.4,-.24,.05,.05))], k=.01, rough=.4, emi=.95, tri=1100, res=80, mancha=0)
    ll = G(*[C(c, [0,y,z], [0,y+l,z-l*.35], r, .012) for c,y,z,l,r in (('#ff5a1e',.53,.2,.2,.065),('#ff8a2a',.54,.06,.27,.075),('#ff5a1e',.53,-.1,.24,.07),('#ff8a2a',.51,-.25,.17,.055))], *[C(c, [.16,y,-1.14], [.16+d,y+l,-1.16], r, .012, COLA) for c,y,l,r,d in (('#ff5a1e',.36,.34,.1,0),('#ffb02e',.35,.24,.075,.05),('#ffd24a',.34,.16,.07,-.04))], k=.04, rough=.5, emi=1, tri=1500, res=90, mancha=0)
    return [cu, ca, gr, ll, *cara(.69, .7, .2, .1, '#ff8a2a', lado=.35), boca(.45, .875, .15, c='#1f1420', curva=.06), G(*par(lambda s: E('#ff8a5e', [s*.23,.5,.8], [.045,.028,.025], (0,s*.6,0), CAB)), k=0, emi=.3, tri=140), G(*par(lambda s: E('#1f1420', [s*.05,.55,.872], .013, h=CAB)), k=0, tri=90)], H([0,.42,.4], [0,.32,-.42], [[-.2,.28,.24],[.2,.28,.24],[-.19,.28,-.3],[.19,.28,-.3]])
def guijon():
    g, c2, cl, cr = '#8c95a8', '#6e7690', '#b4bccb', '#4fd8cf'
    pp = ((-.24,.3,P1),(.24,.3,P2),(-.25,-.32,P3),(.25,-.32,P4))
    bl = lambda c,x,y,z,a,b,d,r,h=0: B(c, [x,y,z], [a,b,d], .07, r, h)
    cu = G(bl(g,0,.64,-.04,.35,.28,.46,(.1,.1,.06)), bl(cl,.1,.84,.02,.24,.15,.28,(.2,.4,.1)), bl(c2,-.16,.8,-.24,.2,.17,.2,(-.2,.3,-.2)), bl(c2,0,.46,.04,.3,.13,.38,(0,.1,0)), *[bl(c2,x,.24,z,.11,.22,.12,(0,.2*np.sign(x),0),h) for x,z,h in pp], *[bl(g,x*1.03,.07,z+.03,.13,.07,.145,(0,0,0),h) for x,z,h in pp], bl(c2,0,.66,-.56,.07,.07,.1,(.5,0,0),COLA), k=.06, rough=.9, tri=3800, res=84, ruido=(.013, 8), mancha=.1, grad=.2)
    ca = G(bl(g,0,.74,.6,.25,.23,.22,(.1,0,0),CAB), bl(cl,0,.62,.78,.19,.13,.13,(.1,0,0),CAB), *par(lambda s: bl(c2,s*.25,.95,.5,.06,.1,.05,(-.2,0,-s*.35),CAB)), bl(c2,0,.92,.72,.2,.04,.06,(.2,0,0),CAB), k=.05, rough=.9, tri=2200, res=72, ruido=(.009, 10), mancha=.08)
    cs = lambda x,y,z,l,r,rx,rz,h=0: K([cr,'#8df3e6','#35b9c4'][int(abs(x*100))%3], [x,y,z], r, r*.12, l, .008, (rx,0,rz), h)
    cri = G(cs(0,.9,.89,.17,.065,.45,0,CAB), cs(.01,.8,.93,.08,.045,.7,0,CAB), cs(.16,1.08,0,.2,.07,0,-.3), cs(.02,1.1,-.1,.25,.08,-.1,.05), cs(-.14,1.04,-.2,.17,.065,-.3,.35), cs(.07,1.0,-.3,.13,.05,-.6,-.1), cs(-.09,1.0,.1,.12,.045,.3,.3), k=.01, rough=.08, emi=.3, tri=1400, res=100, mancha=.1)
    mus = G(E('#77b04a', [-.2,.95,.02], [.13,.05,.14]), E('#8ac653', [.24,.82,.22], [.1,.07,.1]), E('#77b04a', [.3,.7,-.24], [.07,.1,.1]), k=.03, rough=1, fur=.8, tri=700, ruido=(.012, 15))
    return [cu, ca, cri, mus, *cara(.77, .805, .135, .078, '#35c9c0', lado=.2), boca(.585, .915, .08, c='#3a4056')], H([0,.72,.42], [0,.66,-.5], [[-.24,.42,.3],[.24,.42,.3],[-.25,.42,-.32],[.25,.42,-.32]])
def lunabu():
    i, o, l, am = '#4a4791', '#332f6e', '#d3cdf6', '#f5b942'
    cu = G(E(i, [0,.54,-.02], [.35,.43,.32]), E(l, [0,.47,.13], [.25,.32,.22]), k=.08, fur=1, tri=2200, res=64, grad=.2)
    pl = G(*[E('#a59ee0', [x,y,.335-.25*x*x-(.47-y)**2*.9], [.045,.05,.018], (-.1,x,0)) for y,xs in ((.6,(-.1,0,.1)),(.5,(-.15,-.05,.05,.15)),(.4,(-.1,0,.1)),(.3,(-.05,.05))) for x in xs], k=.005, fur=.5, tri=1000, res=70)
    ca = G(E(i, [0,1.07,.02], [.38,.32,.32], h=CAB), *par(lambda s: E(l, [s*.155,1.07,.25], [.18,.19,.1], (0,s*.25,0), CAB)), *par(lambda s: C(i, [s*.22,1.3,.02], [s*.36,1.55,-.02], .1, .02, CAB)), E(o, [0,1.3,.22], [.06,.14,.07], (-.5,0,0), CAB), k=.05, fur=1, tri=2800, res=76)
    al = G(*par(lambda s: [E([i,o,'#272458'][j], [s*(.34+.015*j),.56-.1*j,-.04-.07*j], [.075,.27-.02*j,.2-.02*j], (.15+.12*j,0,s*.16), AI if s<0 else AD) for j in range(3)]), k=.04, fur=.9, tri=1700, res=74)
    pico = G(C(am, [0,1.03,.36], [0,.95,.43], .05, .014, CAB), k=0, rough=.25, tri=200); pa = G(*[C(am, [s*.13+dx*.4,.1,.06], [s*.13+dx,.035,.26], .055, .03, P1 if s<0 else P2) for s in (-1,1) for dx in (-.07,0,.07)], k=.02, rough=.4, tri=700, res=60)
    an = G(T('#fff0a8', [0,1.66,0], .2, .03, (.12,0,0), CAB), k=0, emi=1, rough=.3, tri=600, mancha=0); es = G(*[E('#fff6c8', [s*x,y,z], .014, h=h) for s,x,y,z,h in ((1,.37,.72,.12,AD),(-1,.37,.66,.14,AI),(1,.395,.52,.08,AD),(-1,.4,.48,.06,AI),(1,.15,1.37,.13,CAB),(-1,.19,1.36,.1,CAB))], k=0, emi=.9, tri=400, res=130)
    cola = G(*[E(o, [x,.26,-.34], [.06,.03,.17], (.5,0,0), COLA) for x in (-.08,0,.08)], k=.03, fur=.7, tri=400)
    return [cu, pl, ca, al, pico, pa, an, es, cola, *cara(1.09, .325, .155, .115, '#f0b431', lado=.25)], H([0,.9,0], [0,.34,-.26], [[-.13,.12,.1],[.13,.12,.1],[0,0,0],[0,0,0]], [[-.32,.78,0],[.32,.78,0]])
def velamar():
    a, o, cr = '#2f7fb8', '#1d5585', '#eafaf8'
    al = [x for s,h in ((-1,AI),(1,AD)) for x in (E(a, [s*.36,.92,.04], [.3,.055,.32], (0,s*.15,s*.12), h), E(a, [s*.66,.98,-.06], [.28,.035,.19], (0,s*.45,s*.22), h), E(o, [s*.9,1.05,-.17], [.14,.022,.085], (0,s*.6,s*.25), h))]
    cu = G(E(a, [0,.9,.06], [.3,.15,.46]), *al, E(cr, [0,.83,.1], [.24,.1,.38]), *par(lambda s: [C(a, [s*.17,.89,.44], [s*.15,.84,.66], .06, .035)]), L(a, [[0,.9,-.36],[0,.91,-.7],[0,.96,-1.02],[0,1.06,-1.3]], .07, .016, COLA), k=.1, rough=.25, tri=4200, res=100, grad=.1)
    al2 = G(E('#ff9274', [0,1.1,-1.34], [.02,.12,.09], (-.5,0,0), COLA), E('#ffb48e', [0,1.03,-1.4], [.02,.06,.11], (.3,0,0), COLA), E('#ff9274', [0,1.05,-.22], [.02,.08,.13], (-.4,0,0)), k=.03, rough=.4, tri=600, res=70)
    pu = G(*[E('#7ef0ec', [x,.985+abs(x)*.14-abs(z)*.12,z], [.035,.02,.035], h=h) for x,z,h in ((.28,.12,AD),(-.28,.12,AI),(.42,0,AD),(-.42,0,AI),(.58,-.06,AD),(-.58,-.06,AI),(.3,-.1,AD),(-.3,-.1,AI))], *[E('#7ef0ec', [0,y,z], [.045-.006*j,.02,.045], ) for j,(y,z) in enumerate(((1.05,.12),(1.045,-.0),(1.02,-.12)))], k=0, emi=.9, rough=.3, tri=900, res=110, mancha=0)
    return [cu, al2, pu, *cara(.965, .4, .17, .078, '#7ef0ec', h=0, lado=.35), boca(.83, .495, .1, 0, c='#1d3f5c', curva=.05), G(*par(lambda s: E('#ff9fb0', [s*.235,.9,.42], [.035,.022,.03], (0,s*.7,0))), k=0, tri=140)], H([0,.9,.2], [0,.9,-.36], None, [[-.16,.92,.04],[.16,.92,.04]])
def visita(c, c2, pelo):
    def f():
        pi = '#f6c9a2'; bo = '#3a4a5c'
        return [G(K(c, [0,.42,0], .24, .11, .26, .05), *par(lambda s: C(c, [s*.13,.58,0], [s*.25,.36,.06], .065, .055, AI if s<0 else AD)), k=.04, rough=.45, tri=1100, res=56), G(*par(lambda s: E(pi, [s*.26,.32,.07], .05, h=AI if s<0 else AD)), E(pi, [0,.84,.02], [.18,.17,.17], h=CAB), k=.01, rough=.7, tri=800), G(*par(lambda s: C(bo, [s*.08,.2,0], [s*.08,.05,.02], .06, .065, P1 if s<0 else P2)), *par(lambda s: E(bo, [s*.08,.05,.06], [.065,.05,.1], h=P1 if s<0 else P2)), k=.03, rough=.35, tri=600),
            G(E(c, [0,.9,-.04], [.215,.2,.2], h=CAB), C(c, [0,1.06,-.06], [0,1.12,-.14], .09, .03, CAB), k=.05, rough=.45, tri=900, menos=[E(c, [0,.84,.17], [.15,.15,.16], h=CAB)]), G(E(pelo, [-.05,.965,.13], [.09,.045,.05], (0,0,.3), CAB), E(pelo, [.07,.965,.13], [.07,.04,.05], (0,0,-.3), CAB), k=.03, tri=260), G(*[E(c2, [0,y,.215-.14*(y-.3)], .022) for y in (.35,.45,.55)], k=0, rough=.3, tri=200, res=60),
            G(*par(lambda s: E('#17131c', [s*.065,.84,.175], [.02,.028,.014], h=CAB)), k=0, rough=.1, tri=140), G(*par(lambda s: E('#f08f80', [s*.11,.795,.155], [.025,.016,.012], h=CAB)), k=0, tri=120), boca(.785, .18, .03)], H([0,.7,0], [0,0,0], [[-.08,.24,0],[.08,.24,0],[0,0,0],[0,0,0]], [[-.13,.58,0],[.13,.58,0]])
    return f

# =================== EDIFICIOS Y ADORNOS ===================
mad, madc, mado = '#9b6a42', '#c08d5c', '#6f4a30'
def piedras(rnd, n, R, tam, cs, y=0, z0=0): return [B(cs[i%len(cs)], [R*np.cos(a), y + tam*.25, z0 + R*np.sin(a)], A([1,.7,.9])*tam*rnd.uniform(.75,1.2), tam*.45, rnd.uniform(-.5,.5,3)) for i, a in enumerate(np.linspace(0, 2*np.pi, n, endpoint=False))]
def suelo(c, c2, R=1.02, alt=.09, n=(.02, 4), **k): return G(E(c, [0,-.02,0], [R,alt,R]), E(c2, [.3,.0,.25], [R*.5,alt*.9,R*.4]), E(c2, [-.35,.0,-.2], [R*.45,alt*.9,R*.4]), k=.1, tri=1100, res=60, ruido=n, **k)
def duna():
    z = -.62; r = np.random.RandomState(1)
    tela = [E(['#ef5d43','#fff1dd'][i%2], [-.52+.13*i+.065*0,1.02-.045*abs(i-4)**1.2*.5,z+.02], [.075,.045,.36], (.28,0,0)) for i in range(9)]
    return [suelo('#f3d693', '#f8e2ab', rough=.95, mancha=.05), G(E('#ecc981', [-.62,.05,-.5], [.42,.26,.34]), E('#f3d693', [.62,.04,-.42], [.36,.22,.34]), E('#f0cf8b', [.05,.02,-.8], [.6,.2,.25]), k=.16, rough=.95, tri=900, ruido=(.012, 9)),
        G(*tela, k=.02, rough=.75, tri=2400, res=100, mancha=.02), G(*[C(mad, [x,.05,zz], [x*.97,1.0-(.13 if zz>-.6 else 0),zz], .035, .03) for x in (-.5,.5) for zz in (-.9,-.36)], *[C(madc, [-.56,y,-.9+dz], [.56,y,-.9+dz], .024) for y,dz in ((.97,0),)], k=.01, rough=.8, tri=900, res=70),
        G(B('#4fb0b8', [0,.14,-.6], [.34,.05,.2], .045), B('#fff1dd', [-.2,.2,-.62], [.1,.05,.14], .045, (0,0,.1)), k=.01, fur=.4, tri=700), G(*[C('#ff7f6b', [.62,.16,.34], [.62+.14*np.cos(a),.1,.34+.14*np.sin(a)], .05, .02) for a in np.arange(5)*1.257], k=.04, rough=.8, tri=500, ruido=(.004, 40)),
        G(*[C(['#ffd9c4','#ffb59c'][i%2], [-.66,.1,.42], [-.66+.13*np.sin(a),.13,.42+.15*np.cos(a)], .02, .035) for i,a in enumerate(np.linspace(-1.1,1.1,7))], k=.015, rough=.35, tri=500, res=50), G(*[L('#87a84f', [[.78+dx,.05,-.1+dz],[.78+dx*2,.24,-.1+dz*2],[.78+dx*3.6,.34,-.1+dz*3.6]], .016, .004) for dx,dz in ((.03,0),(-.03,.02),(0,-.03),(.02,.03))], k=.01, tri=420, res=60),
        G(C('#e8dcc4', [-.2,.09,.78], [.28,.12,.86], .045, .03), C('#e8dcc4', [.06,.1,.82], [.14,.2,.74], .025, .012), k=.03, rough=.85, tri=320)]
def laguna():
    r = np.random.RandomState(2)
    return [G(E('#efdcae', [0,-.02,0], [1.04,.13,1.0]), k=.1, rough=.95, tri=1500, res=64, ruido=(.015, 5), menos=[E('#c9b07a', [0,.16,.06], [.8,.2,.74])]), G(K('#1f9fb8', [0,.045,.06], .8, .8, .02, .01), k=0, rough=.03, emi=.12, tri=500, mancha=.12),
        G(*piedras(r, 15, .9, .12, ['#9aa4b4','#b4bccb','#828c9e']), k=.02, rough=.9, tri=2600, res=90, ruido=(.006, 14), mancha=.1), G(*[E('#4faa5c', [x,.08,z], [s,.014,s]) for x,z,s in ((-.4,.42,.17),(-.2,.58,.11),(.48,-.3,.14))], k=.0, rough=.4, tri=500, res=80),
        G(*[E('#ff9fc4', [x+.06*np.cos(a),.14,z+.06*np.sin(a)], [.055,.02,.03], (0,-a,.6)) for x,z in ((-.4,.42),(.48,-.3)) for a in np.arange(7)*.9], k=.008, rough=.5, tri=1000, res=110), G(E('#ffd75e', [-.4,.15,.42], .028), E('#ffd75e', [.48,.15,-.3], .028), k=0, emi=.3, tri=160, res=90),
        G(*[L('#5d9c49', [[x,.02,z],[x+.02,.5*s,z],[x+.06*s,.95*s,z]], .02, .008) for x,z,s in ((-.62,-.62,1),(-.5,-.72,.8),(-.72,-.48,.7),(.6,-.68,.9),(.72,-.56,.7))], *[L('#7db85a', [[x,.02,z],[x-.08,.4,z+.03],[x-.2,.6,z+.06]], .024, .005) for x,z in ((-.6,-.66),(.64,-.62),(-.45,-.74))], k=.01, rough=.7, tri=1500, res=90),
        G(*[C('#7b4a2e', [x+.04*s,.74*s,z], [x+.05*s,.92*s,z], .045) for x,z,s in ((-.62,-.62,1),(-.5,-.72,.8),(.6,-.68,.9))], k=0, rough=.9, fur=.5, tri=420, res=70), G(B(madc, [.0,.2,-.82], [.3,.03,.13], .02), B(madc, [0,.2,-.66], [.3,.03,.025], .02), *[C(mad, [x,-.02,-.76], [x,.26,-.76], .035) for x in (-.25,.25)], k=.005, rough=.85, tri=700)]
def musgo():
    r = np.random.RandomState(3)
    return [suelo('#6fa94a', '#82bd55', rough=1, fur=.8, mancha=.1), G(K('#8a5f3e', [0,.42,-.58], .4, .34, .42, .08), *[C('#8a5f3e', [.3*np.cos(a),.2,-.58+.3*np.sin(a)], [.62*np.cos(a),.03,-.58+.5*np.sin(a)], .13, .05) for a in (.4,1.1,2.0,2.8,-.3,3.5)], k=.12, rough=.95, tri=2400, res=70, ruido=(.018, 9), mancha=.14, menos=[E('#4a2f22', [0,.3,-.16], [.2,.27,.3])]),
        G(E('#3a241c', [0,.3,-.42], [.21,.27,.1]), k=0, rough=1, tri=260), G(K('#d8b27c', [0,.845,-.58], .31, .31, .015, .01), k=0, rough=.9, tri=240), G(T('#b08a58', [0,.858,-.58], .2, .012), T('#b08a58', [0,.858,-.58], .1, .012), k=0, tri=500, res=70),
        G(E('#72b347', [-.2,.86,-.66], [.24,.1,.2]), E('#8ac653', [.24,.82,-.5], [.18,.14,.18]), E('#63a140', [-.36,.6,-.5], [.1,.24,.16]), E('#72b347', [.36,.45,-.66], [.1,.22,.18]), E('#8ac653', [0,.66,-.24], [.25,.08,.08]), k=.06, rough=1, fur=.9, tri=1700, res=70, ruido=(.02, 14), mancha=.12),
        *[x for a,b,c,s in ((-.66,.04,-.16,1.2),(-.78,.04,.02,.8),(.7,.04,-.2,1),(.1,.86,-.62,.8)) for x in (G(C('#fbf1dc', [a,b,c], [a,b+.2*s,c], .05*s, .035*s), k=0, tri=180), G(E('#e0473c' if s!=1 else '#f0a23c', [a,b+.2*s,c], [.15*s,.11*s,.15*s]), k=0, rough=.25, tri=380, menos=[B('#000000', [a,b+.06*s,c], [.5,.13*s,.5])]), G(*[E('#fff8ee', [a+.1*s*np.cos(t),b+.265*s,c+.1*s*np.sin(t)], .02*s) for t in (.3,1.6,2.9,4.1,5.3)], k=0, tri=220, res=70))],
        G(*[L('#5aa043', [[x,.04,z],[x+.12*np.cos(t),.24,z+.12*np.sin(t)],[x+.3*np.cos(t),.2,z+.3*np.sin(t)]], .035, .006) for x,z in ((.72,.18),(-.7,.46)) for t in np.arange(6)*1.047], k=.015, rough=.7, tri=1400, res=100)]
def nube():
    b, az = '#ffffff', '#d5e6fb'; pos = [(-.72,-.42,.26),(-.48,-.7,.3),(-.1,-.82,.34),(.34,-.76,.32),(.68,-.48,.28),(.88,-.1,.2),(-.9,-.06,.2),(-.84,.3,.15),(.84,.28,.16)]
    return [suelo('#eef6ff', '#ffffff', rough=1, n=(.03, 6), mancha=.02), G(*[E(b, [x,.16,z], [r,r*.85,r]) for x,z,r in pos], *[E(b, [x*.9,.3+r*.5,z*.95], r*.7) for x,z,r in pos[:5]], *[E(az, [x,.02,z], [r*1.05,r*.4,r*1.05]) for x,z,r in pos], k=.07, rough=1, tri=4200, res=92, ruido=(.018, 9), mancha=.02),
        G(C(madc, [.3,.1,-.66], [.3,1.55,-.66], .035, .024), C(madc, [.3,1.42,-.66], [.58,1.42,-.66], .018), k=.01, tri=360, res=70), G(*[K(['#ef5d43','#fff1dd'][i%2], [.46+.115*i,1.36-.012*i,-.66], .115-.014*i, .103-.014*i, .058, .008, (0,0,1.57)) for i in range(5)], k=0, rough=.7, tri=1100, res=80), G(E('#f0b431', [.3,1.58,-.66], .05), k=0, rough=.2, tri=120),
        G(*[T(['#ff8f86','#ffcf6b','#8fdc9c','#7cc8f5','#b9a0f0'][i], [-.3,.3,-.76], .62-.05*i, .027, (1.57,0,0)) for i in range(5)], k=.008, rough=.5, emi=.12, tri=2600, res=90, mancha=0, menos=[B('#000000', [-.3,-.35,-.76], [1,.5,.3])]), G(*[C('#7ccaf5', [x,y,z], [x,y+.07,z], .026, .005) for x,y,z in ((-.6,.5,.1),(.66,.56,.02),(.1,.62,-.5))], k=0, rough=.1, emi=.2, tri=240, res=130)]
def brasa():
    r = np.random.RandomState(5); cs = ['#4d4048','#5d4d55','#3d3239']
    lava = [[-.06,.1,-.3],[.05,.1,-.02],[-.16,.1,.22],[-.02,.1,.48],[.2,.08,.74]]
    return [suelo('#57484f', '#66555b', rough=.95, mancha=.1, n=(.025, 6)), G(K(cs[0], [0,.42,-.6], .62, .2, .44, .08), B(cs[1], [-.45,.16,-.5], [.24,.2,.2], .1, (.2,.5,.1)), B(cs[2], [.48,.18,-.52], [.22,.24,.2], .1, (-.2,.3,.2)), B(cs[1], [.24,.4,-.4], [.16,.22,.14], .08, (.1,.5,.3)), k=.07, rough=.95, tri=3200, res=80, ruido=(.03, 6), mancha=.12, menos=[E('#2a2026', [0,.95,-.6], [.17,.2,.17]), E('#2a2026', [0,.22,-.16], [.2,.22,.26])]),
        G(E('#ff8a2a', [0,.82,-.6], [.17,.035,.17]), E('#ffb02e', [0,.14,-.34], [.15,.08,.1]), k=0, emi=1, tri=420, mancha=.15), G(L('#ff6a1e', lava, .055, .045), L('#ff6a1e', [lava[1],[.3,.1,.12],[.5,.09,.2]], .035, .025), L('#ff6a1e', [lava[2],[-.42,.1,.34]], .035, .02), k=.03, emi=.95, rough=.5, tri=1100, res=76, mancha=.25),
        G(*piedras(r, 11, .88, .13, cs), k=.02, rough=.95, tri=1800, res=90, ruido=(.012, 10), mancha=.1), G(*[K(['#ff9b57','#ffc07a','#f0693a'][i%3], [x,y,z], s, s*.1, l, .008, (a,0,b)) for i,(x,y,z,s,l,a,b) in enumerate(((.68,.22,-.1,.07,.22,0,-.25),(.78,.16,0,.05,.15,.2,-.5),(.6,.15,-.02,.045,.13,.3,.1),(-.72,.2,.02,.06,.18,.1,.3),(-.62,.14,.1,.045,.12,.4,-.1)))], k=.01, rough=.1, emi=.4, tri=1000, res=100)]
def palmera():
    o = [G(L('#a87a4f', [[-.14,0,0],[-.1,.4,0],[.0,.85,0],[.16,1.3,0]], .12, .07), *[T('#8a6140', [-.14+.3*t**1.6,1.3*t,0], .115-.045*t, .014, (0,0,-.25*t)) for t in np.linspace(.08,.95,11)], k=.02, rough=.9, tri=1700, res=90)]; hojas = []
    for j, (n, r0, y0, c1, c2) in enumerate(((7,.78,1.36,'#3f9a4c','#62b85a'),(5,.55,1.44,'#62b85a','#8ad06a'))):
        for i in range(n):
            a = i*2*np.pi/n + j*.5; d = A([np.cos(a),0,np.sin(a)]); q = A([-d[2],0,d[0]]); P = lambda t: A([.16,y0,0]) + d*r0*t + A([0,.24*np.sin(t*2.2)-.38*t*t,0]); pr = L(c1, [P(t) for t in (0,.35,.7,1)], .022, .008)
            for t in np.linspace(.22,.98,8):
                w = .2*np.sin(t*2.75)+.05
                for s in (-1,1): pr.append(C(c2, P(t), P(t) + q*s*w + d*w*.6 + A([0,-w*.35,0]), .03, .013))
            hojas.append(G(*pr, k=.02, rough=.55, tri=420, res=70))
    return o + hojas + [G(*[E('#6e4427', [.16+.1*np.cos(a),1.27,.1*np.sin(a)], .075) for a in (.5,2.4,4.4)], k=0, rough=.6, tri=420), G(E('#7db85a', [-.14,.02,0], [.34,.05,.34]), k=0, fur=.8, tri=220, ruido=(.015,9))]
def charca():
    r = np.random.RandomState(6)
    return [G(E('#8a7a5c', [0,-.03,0], [.78,.1,.74]), k=0, tri=400, res=40), G(K('#25a8c0', [0,.055,0], .62, .62, .02, .01), k=0, rough=.03, emi=.12, tri=400, mancha=.12), G(*piedras(r, 13, .67, .14, ['#a4adbc','#8d97a8','#bcc4d0']), k=.02, rough=.9, tri=2300, res=86, ruido=(.007,14), mancha=.1),
        G(E('#4faa5c', [.22,.085,.2], [.16,.014,.16]), E('#62b85a', [-.1,.085,.33], [.1,.014,.1]), k=0, rough=.4, tri=300, res=60), G(*[E('#ffb0cf', [.22+.065*np.cos(a),.15,.2+.065*np.sin(a)], [.06,.022,.035], (0,-a,.6)) for a in np.arange(7)*.9], *[E('#ffd3e4', [.22+.03*np.cos(a),.17,.2+.03*np.sin(a)], [.05,.02,.03], (0,-a,1.0)) for a in np.arange(5)*1.257], k=.008, rough=.5, tri=900, res=70), G(E('#ffd75e', [.22,.18,.2], .028), k=0, emi=.3, tri=90),
        G(*[L('#5d9c49', [[x,.05,z],[x+.03,.35*s,z],[x+.1,.6*s,z]], .02, .006) for x,z,s in ((-.5,-.36,1),(-.42,-.46,.8),(-.56,-.24,.7))], k=.01, tri=420, res=60), G(L('#b98a58', [[-.3,.1,-.5],[-.3,.56,-.5],[-.14,.62,-.38]], .05), k=.02, rough=.8, tri=420), G(C('#a6e6f2', [-.1,.6,-.34], [-.05,.1,-.22], .022, .035), k=0, rough=.05, emi=.25, tri=160)]
def hoguera():
    r = np.random.RandomState(7)
    return [G(E('#5c4d46', [0,-.03,0], [.62,.08,.62]), k=0, tri=320, ruido=(.01,9)), G(*piedras(r, 10, .5, .125, ['#9aa4b4','#b4bccb','#828c9e']), k=.015, rough=.9, tri=1800, res=76, ruido=(.007,14), mancha=.1), G(*[C('#7a5136', [.34*np.cos(a),.06,.34*np.sin(a)], [-.06*np.cos(a),.42,-.06*np.sin(a)], .075, .06) for a in np.arange(5)*1.257], k=.01, rough=.95, tri=1000, ruido=(.008,18)), G(E('#ff7a22', [0,.1,0], [.24,.06,.24]), k=0, emi=.9, tri=220, mancha=.25, ruido=(.02,16)),
        G(C('#a87a4f', [-.82,.12,.1], [-.66,.12,.5], .1), k=0, rough=.9, tri=320, ruido=(.006,15)), G(E('#e0c090', [-.63,.12,.575], [.085,.085,.03], (0,.38,0)), k=0, tri=140)]
def flores():
    r = np.random.RandomState(8); cs = ['#ff6f86','#ffcf4a','#b18bea','#ff9f5a','#ffffff','#6fb4f5']; o = [G(E('#7a5a42', [0,-.02,0], [.74,.1,.74]), k=0, tri=400, ruido=(.02,9)), G(*[E(['#4f9a45','#62ad4f'][i%2], [.42*np.cos(a)*(i%3+1)/3,.1,.42*np.sin(a)*(i%3+1)/3], [.17,.12,.17]) for i,a in enumerate(np.arange(11)*2.4)], k=.06, rough=.9, fur=.6, tri=1500, res=64, ruido=(.025,14), mancha=.12)]; tal, pet, cen = [], [[] for _ in cs], []
    for i in range(15):
        R, a = .62*np.sqrt((i+.5)/15), i*2.4; x, z, y = R*np.cos(a), R*np.sin(a), .34+.24*r.rand()*(1.3-R); tal.append(C('#4f9a45', [x*.85,.05,z*.85], [x,y,z], .016)); cen.append(E('#ffb52e' if i%6!=1 else '#a8632e', [x,y+.025,z], [.045,.035,.045]))
        for t in np.arange(6)*1.047: pet[i%6].append(E(cs[i%6], [x+.075*np.cos(t),y+.015,z+.075*np.sin(t)], [.06,.02,.04], (0,-t,.25)))
    return o + [G(*tal, k=.005, tri=600, res=80), G(*cen, k=0, tri=700, res=90)] + [G(*p, k=.008, rough=.55, tri=420, res=110, mancha=.03) for p in pet] + [G(*piedras(r, 14, .74, .085, ['#c9b79a','#dbcbb0']), k=.01, rough=.9, tri=1200, res=90)]
def rocas():
    b = lambda c,x,y,z,a,h,d,r: B(c, [x,y,z], [a,h,d], .09, r)
    return [G(b('#8f99ab',-.2,.3,-.06,.34,.42,.32,(.1,.4,.12)), b('#a9b2c1',.28,.18,.16,.26,.26,.24,(.2,.2,-.2)), b('#7d879b',-.48,.14,.3,.18,.2,.18,(0,.6,.2)), b('#9aa4b6',.1,.14,-.42,.24,.2,.18,(0,.2,.1)), k=.04, rough=.92, tri=3000, res=80, ruido=(.02,7), mancha=.12, grad=.25), G(*[K(['#4fd8cf','#8df3e6','#35b9c4'][i%3], p, s, s*.1, l, .01, (a,0,c)) for i,(p,s,l,a,c) in enumerate((([.16,.6,-.16],.1,.38,-.1,-.2),([.02,.72,-.1],.075,.27,0,.1),([.34,.46,-.18],.065,.24,-.2,-.5),([.5,.34,.0],.05,.16,.1,-.7),([-.5,.4,.16],.06,.2,.2,.5)))], k=.01, rough=.06, emi=.32, tri=1100, res=90, mancha=.1),
        G(E('#77b04a', [-.24,.7,-.02], [.24,.07,.2]), E('#8ac653', [-.4,.5,.16], [.1,.16,.12]), E('#77b04a', [.28,.42,.22], [.17,.05,.14]), k=.04, rough=1, fur=.85, tri=900, ruido=(.018,14), mancha=.1)]
def campanas():
    oro, ro = '#f0b431', '#c9453b'; o = [G(*par(lambda s: [C(ro, [s*.58,0,0], [s*.5,1.25,0], .075, .06), C(ro, [s*.54,.3,-.22], [s*.53,.6,0], .035), C(ro, [s*.54,.3,.22], [s*.53,.6,0], .035)]), C(ro, [-.72,1.28,0], [.72,1.28,0], .06), C('#a83a33', [-.55,1.02,0], [.55,1.02,0], .035), k=.02, rough=.55, tri=1700, res=80), G(*[B('#2f6f78', [s*.36,1.43+.0*i,0], [.42,.035,.2], .03, (0,0,-s*.28)) for i,s in enumerate((-1,1))], E('#f0b431', [0,1.56,0], .06), k=.02, rough=.5, tri=900, res=70)]
    for x, k in ((-.3,.85),(0,1.15),(.3,.95)): y = .78; o.append(G(K(oro, [x,y,0], .13*k, .07*k, .1*k, .04*k), T(oro, [x,y-.09*k,0], .135*k, .022*k), E(oro, [x,y+.1*k,0], [.07*k,.04*k,.07*k]), C('#8a6a2a', [x,y-.1*k,0], [x,y-.16*k,0], .03*k), C('#7a5136', [x,y+.1*k,0], [x,1.02,0], .014), k=.025, rough=.16, tri=900, res=60, mancha=.02))
    return o + [G(*[E('#9aa4b4', [s*.58,.02,0], [.16,.08,.16]) for s in (-1,1)], k=0, tri=300, ruido=(.012,12)), G(*[E(['#ff6f86','#ffcf4a'][i%2], [s*.58+.13*np.cos(a),.1,.13*np.sin(a)], .035) for s in (-1,1) for i,a in enumerate((.5,1.6,2.6))], k=0, tri=320, res=90)]
def faro():
    r = np.random.RandomState(9); bl, ro, os = '#fdf3e4', '#e2513a', '#2b3c4e'; o = [G(*piedras(r, 13, .98, .25, ['#8f99ab','#a9b2c1','#7d879b']), *piedras(r, 9, .62, .3, ['#9aa4b6','#8f99ab'], .1), k=.05, rough=.92, tri=3400, res=84, ruido=(.018,7), mancha=.12)]
    R = lambda y: .56 - .09*(y-.25)
    for i in range(6): y = .55+.44*i; o.append(G(K([bl,ro][i%2], [0,y,0], R(y-.22), R(y+.22), .225, .012), k=0, rough=.55, tri=620, res=60, mancha=.035, ruido=(.003,16), menos=[B('#000000', [0,.55,.6], [.15,.3,.2], .1)] if i == 0 else ()))
    o += [G(K(os, [0,3.0,0], .36, .52, .08, .03), K(os, [0,3.1,0], .53, .53, .03, .02), T(os, [0,3.36,0], .49, .018), *[C(os, [.49*np.cos(a),3.1,.49*np.sin(a)], [.49*np.cos(a),3.36,.49*np.sin(a)], .014) for a in np.arange(14)*.4488], k=.008, rough=.35, tri=3000, res=100),
        G(K('#fff0b0', [0,3.38,0], .25, .25, .25, .05), k=0, emi=1, tri=420, mancha=0), G(*[C(os, [.29*np.cos(a),3.12,.29*np.sin(a)], [.29*np.cos(a),3.66,.29*np.sin(a)], .018) for a in np.arange(8)*.785], T(os, [0,3.4,0], .29, .014), k=.005, rough=.3, tri=1000, res=70), G(K(ro, [0,3.82,0], .44, .1, .17, .04), T('#b63d2c', [0,3.66,0], .42, .03), E(ro, [0,4.0,0], .1), k=.03, rough=.4, tri=1000), G(C('#f0b431', [0,4.0,0], [0,4.34,0], .018), C('#f0b431', [-.2,4.26,0], [.2,4.26,0], .016), C('#f0b431', [.2,4.26,0], [.3,4.26,0], .05, .005), E('#f0b431', [0,4.35,0], .035), k=.005, rough=.2, tri=500, res=80),
        G(B('#7a4a32', [0,.56,.47], [.15,.3,.05], .04), *[C('#5d3826', [x,.3,.52], [x,.82,.52], .008) for x in (-.07,0,.07)], k=0, rough=.8, tri=420), G(E('#f0b431', [.1,.55,.54], .024), k=0, rough=.2, tri=90), G(*[B('#c9cfd8', [.17*np.cos(a),.66+.24*np.sin(a),.52], [.05,.035,.05], .02, (0,0,a)) for a in np.linspace(0,np.pi,7)], *[B('#c9cfd8', [s*.19,.3+.12*j,.52], [.04,.055,.05], .02) for s in (-1,1) for j in range(3)], k=.004, rough=.9, tri=1000, res=70), G(*[B('#b4bccb', [0,.2-.08*j,.72+.15*j], [.24+.03*j,.06,.12], .03) for j in range(3)], k=.01, rough=.9, tri=420)]
    vent = [(0,1.55,.0),(0,2.4,.0),(1.9,1.1,0),(-1.9,1.95,0)]
    for a, y, _ in vent: d = R(y); c = [d*np.sin(a), y, d*np.cos(a)]; o += [G(B('#ffdf8a', c, [.07,.11,.03], .03, (0,a,0)), k=0, emi=.85, tri=120, mancha=0), G(T('#c9cfd8', c, .12, .025, (1.57,0,0)) if a == 0 else B('#c9cfd8', A(c)*[.985,1,.985], [.1,.14,.025], .03, (0,a,0)), k=0, tri=260)]
    x, z = -.78, .18  # casita del farero
    o += [G(B('#f6e6cd', [x,.5,z], [.34,.3,.36], .03), k=0, rough=.8, tri=420, ruido=(.004,15)), G(*[B(['#d9573f','#c94a36','#e0664a'][(i+j)%3], [x+s*(.07+.1*j),.985-.085*j,z-.38+.127*i], [.07,.022,.07], .018, (0,0,-s*.72)) for s in (-1,1) for j in range(4) for i in range(7)], k=.006, rough=.6, tri=3200, res=90), G(B('#f6e6cd', [x,.82,z], [.2,.14,.35], .02), k=0, tri=200), G(B('#b4705a', [x-.2,1.02,z-.16], [.06,.16,.06], .015), B('#8a5244', [x-.2,1.19,z-.16], [.08,.025,.08], .01), k=0, tri=260), G(B('#ffdf8a', [x-.02,.55,z+.36], [.1,.1,.02], .02), k=0, emi=.85, tri=100, mancha=0), G(B('#7a4a32', [x-.02,.55,z+.375], [.012,.11,.015], .006), B('#7a4a32', [x-.02,.55,z+.375], [.11,.012,.015], .006), B('#7a4a32', [x-.02,.43,z+.4], [.13,.03,.05], .02), k=0, tri=300), G(*[E(['#ff6f86','#ffcf4a','#ffffff'][i%3], [x-.12+.05*i,.49,z+.41], .032) for i in range(5)], k=0, tri=300, res=60)]
    return o
def barca():
    m, ro = '#a9683c', '#e2513a'; casco = lambda e, y: E(m, [0,.34+y,0], [.42-e,.4-e*.6,.88-e])
    return [G(casco(0,0), k=0, rough=.6, tri=1800, res=76, menos=[B('#000000', [0,.84,0], [1,.5,1]), casco(.07,.06)]), G(*[E(ro, [s*.4,.335,0], [.035,.035,.8]) for s in (-1,1)], k=0, tri=10) if False else G(*[L(ro, [[s*.42*np.sqrt(max(0,1-(z/.9)**2)),.35,z] for z in np.linspace(-.88,.88,11)], .035) for s in (-1,1)], k=.02, rough=.4, tri=900, res=70), G(B(madc, [0,.26,-.3], [.34,.025,.09], .02), B(madc, [0,.26,.28], [.33,.025,.09], .02), k=0, tri=260), G(C(mad, [0,.1,.08], [0,1.65,.08], .035, .024), C(mad, [0,.46,.08], [0,.5,-.68], .024), k=.01, tri=420, res=70),
        G(*[C('#fff4e0' if i%3 else '#f0a23c', [.03*np.sin(t*3),.56+.96*t,.03], [.1*np.sin((1-t)*2.2),.56+.96*t,.0-.62*(1-t)**.9], .024) for i,t in enumerate(np.linspace(0,1,21))], k=.05, rough=.85, tri=1100, res=70, mancha=.02), G(*[C('#2f8f95', [-.02,.56+.8*t,.14], [-.06*np.sin((1-t)*2.2),.5+.8*t,.16+.56*(1-t)], .02) for t in np.linspace(0,1,17)], k=.05, rough=.85, tri=700, res=60, mancha=.02), G(T('#fff4e0', [.0,.42,-.82], .1, .035, (1.3,0,0)), k=0, tri=360), G(C('#2b3c4e', [0,.34,.82], [0,.62,.86], .02), K('#2b3c4e', [0,.8,.86], .08, .02, .035, .01), K('#2b3c4e', [0,.62,.86], .07, .08, .02, .01), k=.01, rough=.3, tri=420), G(E('#ffd569', [0,.7,.86], [.055,.07,.055]), k=0, emi=1, tri=160), G(E('#ef5d43', [0,1.72,.02], [.015,.06,.12], (.2,0,0)), k=0, tri=120)]
def escollo(v):
    def f():
        r = np.random.RandomState(20+v); cs = ['#7f8a9c','#98a2b3','#6a7488']; n = 4+v
        return [G(*[B(cs[i%3], [.28*np.cos(i*2.3)*(i>0),.16+(.34 if i==0 else .05)*r.uniform(.8,1.2),.28*np.sin(i*2.3)*(i>0)], [.2+.1*r.rand(),(.5 if i==0 else .28)*r.uniform(.8,1.1),.2+.1*r.rand()], .08, r.uniform(-.4,.4,3)) for i in range(n)], k=.05, rough=.85, tri=1500, res=64, ruido=(.022,7), mancha=.12, grad=.3), G(E('#6fae62', [.12,.1,.3], [.2,.07,.12]), E('#5b9a55', [-.28,.09,.12], [.12,.06,.18]), k=.04, rough=1, tri=300, ruido=(.012,14)), G(E('#eef3f5', [0,.66+.06*v,0], [.15,.045,.13]), k=0, tri=160, ruido=(.014,14))]
    return f
def troncos(): return [G(C(mad, [-.36,.06,-.1], [.36,.06,-.16], .1), C('#8a5f3e', [-.34,.06,.13], [.34,.07,.1], .105), C(madc, [-.3,.23,0], [.32,.23,-.02], .095), C(mad, [.1,.28,0], [.18,.42,.05], .03, .02), k=.01, rough=.9, tri=1200, ruido=(.007,16), mancha=.1), G(*[E('#efd5a2', [s*x,y,z], [.03,.08,.08]) for s,x,y,z in ((1,.435,.06,-.165),(1,.42,.07,.1),(1,.395,.23,-.02),(-1,.435,.06,-.1),(-1,.42,.06,.13),(-1,.375,.23,0))], k=0, tri=600, res=70), G(T('#d9c39a', [-.15,.13,0], .2, .018, (0,0,1.57)), T('#d9c39a', [.17,.13,0], .2, .018, (0,0,1.57)), k=0, tri=600, res=60)]
def muelle(): return [G(*[B([mad,madc,'#ad7a4e'][i%3], [-.42+.14*i,.2,0], [.062,.03,.5], .018, (0,.02*((i*7)%5-2),0)) for i in range(7)], k=0, rough=.85, tri=1300, res=80), G(*[C(mado, [x,-.3,z], [x,.42,z], .06) for x in (-.44,.44) for z in (-.42,.42)], k=0, tri=420), G(*[T('#e8dcc4', [x,.32,z], .065, .018) for x in (-.44,.44) for z in (-.42,.42)], k=0, tri=600, res=70), G(C('#2b3c4e', [.44,.4,-.42], [.44,.95,-.42], .025), K('#2b3c4e', [.44,1.2,-.42], .11, .02, .05, .01), K('#2b3c4e', [.44,.96,-.42], .09, .1, .02, .01), k=.01, rough=.35, tri=500), G(E('#ffd569', [.44,1.07,-.42], [.07,.09,.07]), k=0, emi=1, tri=180)]
def balsa(): return [G(*[C([mad,madc][i%2], [-.4+.16*i,.06,-.42], [-.4+.16*i,.06,.42], .08) for i in range(6)], k=.01, rough=.9, tri=1100, ruido=(.006,16)), G(C('#e8dcc4', [-.48,.13,-.24], [.48,.13,-.24], .025), C('#e8dcc4', [-.48,.13,.24], [.48,.13,.24], .025), k=0, tri=260)]
def arbusto(): return [G(*[E(['#4f9a45','#63ad4f','#3f8a42'][i%3], [x,y,z], s) for i,(x,y,z,s) in enumerate(((0,.26,0,.3),(.26,.2,.08,.22),(-.25,.2,-.04,.23),(.05,.2,.25,.2),(0,.44,-.05,.2)))], k=.06, rough=.95, fur=.9, tri=900, res=50, ruido=(.035,12), mancha=.15, grad=.5), G(*[E('#ff8fa3', [.3*np.cos(a)*(.6+.4*(i%2)),.32+.12*(i%3),.3*np.sin(a)*(.6+.4*(i%2))], .032) for i,a in enumerate(np.arange(9)*2.4)], k=0, tri=420, res=80)]
def piedra(): return [G(B('#98a2b3', [0,.1,0], [.24,.17,.2], .09, (.2,.3,.1)), B('#828c9e', [.22,.05,.12], [.13,.11,.12], .06, (0,.5,.2)), k=.03, rough=.92, tri=420, ruido=(.02,8), mancha=.12), G(E('#77b04a', [-.02,.25,0], [.14,.04,.12]), k=0, rough=1, fur=.8, tri=120, ruido=(.01,14))]
MOD = {f.__name__: f for f in (farolin, coralote, musgorro, campanuz, nublino, ventisol, brasilo, guijon, lunabu, velamar, duna, laguna, musgo, nube, brasa, palmera, charca, hoguera, flores, rocas, campanas, faro, barca, troncos, muelle, balsa, arbusto, piedra)}
MOD |= {'visita0': visita('#f6b52e','#8a5a2a','#6a3f2a'), 'visita1': visita('#e2513a','#fff1dd','#2f2430'), 'visita2': visita('#2f8f95','#f0b431','#c9793a'), 'escollo0': escollo(0), 'escollo1': escollo(1), 'escollo2': escollo(2)}
def uno(n):
    x = MOD[n](); gs, hs = x if isinstance(x, tuple) else (x, None); r = hornear(gs, suelo=n not in ('barca','muelle','nublino','velamar'), huesos=hs); pickle.dump(r, open(f'{TMP}/{n}.pkl', 'wb')); return n, r['n'], r['i'] // 3
if __name__ == '__main__':
    os.makedirs(TMP, exist_ok=True); pide = sys.argv[1:] or list(MOD)
    with Pool(4) as p:
        for n, v, t in p.imap_unordered(uno, pide, chunksize=1): print(n, v, 'vértices', t, 'triángulos', flush=True)
    todo = {n: pickle.load(open(f'{TMP}/{n}.pkl', 'rb')) for n in MOD if os.path.exists(f'{TMP}/{n}.pkl')}
    with open(SAL, 'w') as f: f.write('// Generado por tools/faro/forja.py. No editar a mano.\nexport default ' + json.dumps(todo, separators=(',', ':')).replace('},"', '},\n"') + ';\n')
    print(len(todo), 'modelos', os.path.getsize(SAL) // 1024, 'KB')
