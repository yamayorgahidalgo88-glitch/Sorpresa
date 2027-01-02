"""Esqueleto común y animaciones como tabla de matrices (fila = postura, 15 huesos): la leen muchas personas a la vez en la tarjeta gráfica."""
import numpy as np, math, json, struct, sys
from personas import G, ALTO
B = G['v0']().bones; NB = list(B); H = {n: B[n][0] for n in NB}; PAR = {n: B[n][2] for n in NB}; sin = lambda t, o=0.: math.sin(2 * math.pi * (t + o))
def rx(a): c, s = math.cos(a), math.sin(a); return np.array([[1, 0, 0], [0, c, -s], [0, s, c]])      # + = levantar hacia delante lo que apunta a +f
def ry(a): c, s = math.cos(a), math.sin(a); return np.array([[c, 0, s], [0, 1, 0], [-s, 0, c]])
def rz(a): c, s = math.cos(a), math.sin(a); return np.array([[c, -s, 0], [s, c, 0], [0, 0, 1]])
def solve(q, loc=(0, 0, 0)):
    R, P = {}, {}
    for n in NB: L = q.get(n, np.eye(3)); p = PAR[n]; R[n] = L if p is None else R[p] @ L; P[n] = H[n] + np.array(loc) if p is None else P[p] + R[p] @ (H[n] - H[p])
    return [np.c_[R[n], P[n] - R[n] @ H[n]] for n in NB], R, P
ang = lambda d: math.atan2(d[1], -d[0])                                        # d = (u, f): ángulo desde abajo hacia delante
def leg(q, s, loc, f, u, pitch):
    """Tobillo en (f,u) relativo al reposo; pitch del pie; mantiene la rodilla hacia delante."""
    hp, kn, an = (H[x + s][1:] for x in ('leg', 'shin', 'foot')); a = hp + np.array(loc)[1:]; c = an + [f, u]; l1, l2 = np.hypot(*(kn - hp)), np.hypot(*(an - kn)); d = c - a; L = min(np.hypot(*d), (l1 + l2) * .9995); k = math.acos(np.clip((l1 * l1 + L * L - l2 * l2) / (2 * l1 * L), -1, 1)); aim = math.atan2(d[0], -d[1]); th = aim + k; K = a + l1 * np.array([math.sin(th), -math.cos(th)]); sh = math.atan2(c[0] - K[0], -(c[1] - K[1])); t0 = math.atan2(kn[0] - hp[0], -(kn[1] - hp[1])); s0 = math.atan2(an[0] - kn[0], -(an[1] - kn[1])); A, Bk = th - t0, sh - s0; q['leg' + s] = rx(A); q['shin' + s] = rx(Bk - A); q['foot' + s] = rx(pitch - Bk)
def arm(q, s, down, swing, elbow, inn=0.): m = 1 if s == '.L' else -1; q['arm' + s] = rx(swing) @ ry(m * down); q['fore' + s] = rx(elbow) @ rz(m * inn) @ ry(m * .12)
rows, clips = [], {}
def clip(n, k, fn):
    clips[n] = [len(rows), k]
    for i in range(k): q, loc = fn(i / k); rows.append(solve(q, loc)[0])
ST, DU = .66, .6; ease = lambda s: s * s * (3 - 2 * s)
def walk(t):
    q = {}; loc = (.012 * sin(t, .0), 0, -.022 + .014 * sin(2 * t, -.1)); q['root'] = rz(.07 * sin(t, .25)) @ ry(-.03 * sin(t)); q['spine'] = rx(-.03) @ rz(-.05 * sin(t, .25)); q['chest'] = rz(-.1 * sin(t, .25)); q['head'] = rz(.07 * sin(t, .25)) @ rx(.02)
    for s, o in (('.L', 0), ('.R', .5)):
        p = (t + o) % 1
        if p < DU: a = p / DU; f = ST * (.5 - a); e = max(0, (a - .62) / .38); pt = .28 * max(0, 1 - a / .14) - .62 * e ** 1.4; u = .075 * e ** 1.5 + .012 * max(0, 1 - a / .14); f += .045 * e
        else: a = (p - DU) / (1 - DU); f = ST * (-.5 + ease(a)) + .045 * (1 - a); u = .075 * (1 - a) ** 2 + .085 * math.sin(math.pi * a) + .012 * a; pt = -.62 * (1 - ease(min(1, a * 1.5))) + .28 * ease(max(0, a * 1.6 - .6))
        qq = q; leg(qq, s, loc, f, u, pt); q['leg' + s] = q['root'].T @ q['leg' + s]
        arm(q, s, .46, -.46 * sin(t + o, .22) - .02, .22 + .16 * max(0, -sin(t + o, .22)))
    return q, loc
def idle(t):
    q = {}; loc = (.014 * sin(t), 0, -.008 + .003 * sin(3 * t)); q['spine'] = ry(-.02 * sin(t)); q['chest'] = rx(.012 * sin(3 * t)); look = .45 * (ease(min(1, max(0, t * 6 - .8))) - ease(min(1, max(0, t * 6 - 2.4)))) - .35 * (ease(min(1, max(0, t * 6 - 3))) - ease(min(1, max(0, t * 6 - 4.8)))); q['neck'] = rz(look * .4); q['head'] = rz(look * .6) @ rx(.03 * sin(2 * t))
    for s in ('.L', '.R'): leg(q, s, loc, .0, 0, 0); arm(q, s, .47, -.02 + .02 * sin(t), .2 + .02 * sin(2 * t))
    return q, loc
def cheer(t):
    j = max(0, math.sin(4 * math.pi * t)); q = {}; loc = (0, 0, -.03 + .07 * j)
    for s, o in (('.L', 0), ('.R', .12)): leg(q, s, loc, 0, max(0, .05 * j), -.3 * j); m = 1 if s == '.L' else -1; q['arm' + s] = ry(-m * (1.45 + .22 * sin(2 * t, o))); q['fore' + s] = ry(-m * (.35 + .25 * sin(2 * t, o)))
    q['head'] = rx(.15); return q, loc
def sit(t, drive=False, k=1.):
    q = {}; q['root'] = rx(.10); q['chest'] = rx(-.05)
    for s in ('.L', '.R'): q['leg' + s] = rx(1.38); q['shin' + s] = rx(-1.22); q['foot' + s] = rx(.05); arm(q, s, .42 if not drive else .55, .55 if not drive else .95, .75 if not drive else .55, -.25 if not drive else .12)
    q['head'] = rz(.3 * sin(t)) @ rx(-.02 + .03 * sin(2 * t)); return q, (0, 0, .0)
clip('walk', 30, walk); clip('idle', 72, idle); clip('cheer', 24, cheer); clip('sit', 24, sit); clip('drive', 24, lambda t: sit(t, True))
ROWS = np.array(rows, 'f4'); META = dict(bones=len(NB), rows=len(rows), clips=clips, stride=ST / DU)
def empaquetar(W, out):
    bf = bytearray(); man = dict(META, people={})
    def put(a, pad=4):
        while len(bf) % pad: bf.append(0)
        o = len(bf); bf.extend(a if isinstance(a, bytes) else a.tobytes()); return [o, len(bf) - o]
    X = ROWS.copy(); C = np.array([[1, 0, 0], [0, 0, 1], [0, 1, 0]], 'f4'); X = np.stack([C @ X[..., :3] @ C, ], 0)[0], (X[..., 3] @ C.T); M = np.concatenate([X[0], X[1][..., None]], -1); man['anim'] = put(M.reshape(len(rows), -1).astype('f2'))      # a ejes de three: y arriba, z delante
    for key in [*G, *(k + '_lejos' for k in G if k[0] == 'v')]:
        sp, _, far = key.partition('_'); L = np.load(f"{W}/{sp}_listo{'_lejos' if far else ''}.npz"); f = L['f']; co = np.c_[f.ravel(), np.round(L['uv'].reshape(-1, 2) * 65535)].astype('i8'); u, inv = np.unique(co, axis=0, return_inverse=True); i = u[:, 0]; order = [NB.index(n) for n in L['N']]; Mw = np.zeros((len(L['v']), len(NB))); Mw[:, order] = L['M']; top = np.argsort(-Mw, 1)[:, :4]; w = np.take_along_axis(Mw, top, 1); w = np.round(w / w.sum(1, keepdims=True) * 255); w[:, 0] += 255 - w.sum(1)
        v, n = L['v'][:, [0, 2, 1]], L['n'][:, [0, 2, 1]]; s = ALTO[sp]; uv = u[:, 1:].astype('u2'); uv[:, 1] = 65535 - uv[:, 1]; idx = inv.reshape(-1, 3).astype('u2')                                                                                   # el cambio de ejes ya invierte el giro dos veces
        man['people'][key] = dict(n=len(u), scale=s, skirt=sp in ('ortiga', 'v2', 'v7'), pos=put(np.round(v[i] * 16000).astype('i2')), nor=put(np.c_[np.round(n[i] * 127), np.zeros(len(i))].astype('i1')), uv=put(uv), bone=put(top[i].astype('u1')), wei=put(w[i].astype('u1')), idx=put(idx), **({} if far else dict(color=put(open(f'{W}/{sp}_color.webp', 'rb').read()), normal=put(open(f'{W}/{sp}_normal.webp', 'rb').read()))))
    while len(bf) % 4: bf.append(0)
    J = json.dumps(man, separators=(',', ':')).encode(); J += b' ' * (-len(J) % 4); open(out, 'wb').write(struct.pack('<4sII', b'glTF', 2, 28 + len(J) + len(bf)) + struct.pack('<II', len(J), 0x4E4F534A) + J + struct.pack('<II', len(bf), 0x004E4942) + bf); print('gente', (28 + len(J) + len(bf)) // 1024, 'KB')
if __name__ == '__main__': empaquetar(sys.argv[1], sys.argv[2])
