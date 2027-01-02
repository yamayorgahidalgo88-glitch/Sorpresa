"""Anatomía y pelaje de cada especie. Proporciones tomadas de medidas reales de cada animal."""
from anatomia import *
def quad(b, P, rad, hoof=None, paw=None, bulge=1.):
    """Patas de cuadrúpedo: P = articulaciones (f,u) y separación; rad = radios en cada articulación."""
    fx, hx = P['fx'], P['hx']; v = lambda n, x: (x, P[n][0], P[n][1]); F = ['shoulder', 'elbow', 'knee', 'fet', 'toe']; H = ['hip', 'stifle', 'hock', 'hfet', 'htoe']
    for nm, J, x, par, rr in (('f', F, fx, 'chest', rad['f']), ('h', H, hx, 'hips', rad['h'])):
        for i in range(4):
            bn = f'{nm}{i + 1}.L'; b.bone(bn, v(J[i], x), v(J[i + 1], x), par if i == 0 else f'{nm}{i}.L')
            if i < 3: b.C(bn, v(J[i], x), v(J[i + 1], x), rr[i], rr[i + 1], k=P.get('lk', .05) if i == 0 else P.get('lk2', .03))
        b.E(f'{nm}2.L', v(J[2], x), (rr[2] * 1.14 * bulge, rr[2] * 1.2 * bulge, rr[2] * 1.3 * bulge), k=.03)         # rodilla / corvejón
        b.E(f'{nm}3.L', v(J[3], x), (rr[3] * 1.15, rr[3] * 1.2, rr[3] * 1.2), k=.02)
        t, q = P[J[4]], P[J[3]]
        if hoof: b.C(f'{nm}4.L', (x, q[0], q[1]), (x, (q[0] + t[0]) / 2, hoof * 1.1), rr[3] * .95, hoof * .8, k=.02); b.C(f'{nm}4.L', (x, t[0] - hoof * .25, hoof * 1.05), (x, t[0], hoof * .45), hoof * .86, hoof * 1.08, k=.008)
        if paw:
            w, l = paw; b.E(f'{nm}3.L', (x, q[0] + l * .25, w * .55), (w, l * .62, w * .62), k=.03)
            for j, o in enumerate((-.66, -.23, .23, .66)): b.E(f'{nm}4.L', (x + o * w * 1.05, t[0] - abs(o) * l * .28, w * .36), (w * .31, l * .3, w * .36), k=.012)
    return b
def spine(b, hips, chest, neck, poll, nose, tail, mid=None):
    a = lambda q: (0, *q); b.bone('root', a((0, 0)), a((.0, .2)), None); m = mid or ((hips[0] + chest[0]) / 2, (hips[1] + chest[1]) / 2)
    b.bone('hips', a(m), a(hips), 'root'); b.bone('chest', a(m), a(chest), 'root'); n = np.array(neck), np.array(poll); c = n[0] * .5 + n[1] * .5
    b.bone('neck1', a(neck), a(c), 'chest'); b.bone('neck2', a(c), a(poll), 'neck1'); b.bone('head', a(poll), a(nose), 'neck2')
    for i in range(len(tail) - 1): b.bone(f'tail{i + 1}', a(tail[i]), a(tail[i + 1]), f'tail{i}' if i else 'hips')
class Head:                                    # marco local: l = hacia el hocico, v = hacia la frente
    def __init__(s, b, o, pitch, sc=1): s.b, s.o, s.p, s.s = b, np.array(o, float), pitch, sc; a = np.radians(pitch); s.L, s.V = np.array([np.cos(a), np.sin(a)]), np.array([-np.sin(a), np.cos(a)])
    def w(s, x, l, v): q = s.o + (s.L * l + s.V * v) * s.s; return (x * s.s, q[0], q[1])
    def E(s, x, l, v, r, pitch=0, k=.03, bone='head', **kw): s.b.E(bone, s.w(x, l, v), np.array(r) * s.s, s.p + pitch, k * s.s, **kw); return s
    def C(s, a, b, ra, rb, k=.03, bone='head', **kw): s.b.C(bone, s.w(*a), s.w(*b), ra * s.s, rb * s.s, k * s.s, **kw); return s
    def eye(s, x, l, v, r, iris, lid=1.45): s.b.eyes.append((np.array(s.w(x, l, v)), r * s.s, iris)); s.E(x * .93, l, v, (r * lid, r * lid * 1.35, r * lid * 1.1), k=.025); s.E(x * 1.13, l, v, (r * .95, r * 1.08, r * .8), k=.008, cut=True); return s
    def local(s, p): q = p[:, 1:] - s.o; return p[:, 0] / s.s, q @ s.L / s.s, q @ s.V / s.s
def W(n, M, *names): return sum((M[:, i] for i, b in enumerate(n) if any(b.startswith(q) for q in names)), np.zeros(len(M)))
fur = lambda s=.006, l=.05, a=1.: dict(size=s, length=l, amp=a)

def cebra():
    b = Body('cebra', .0095); P = dict(shoulder=(.56, .93), elbow=(.43, .80), knee=(.47, .46), fet=(.46, .13), toe=(.52, 0), hip=(-.5, 1.07), stifle=(-.36, .80), hock=(-.66, .50), hfet=(-.60, .13), htoe=(-.54, 0), fx=.135, hx=.145)
    spine(b, (-.55, 1.1), (.5, 1.08), (.5, 1.12), (.98, 1.62), (1.3, 1.2), [(-.78, 1.2), (-.88, 1.02), (-.9, .8), (-.9, .55)], (0, 1.08))
    quad(b, P, dict(f=(.11, .088, .052, .036), h=(.15, .11, .055, .037)), hoof=.05)
    b.E('chest', (0, .36, 1.0), (.235, .36, .30), 4, .1).E('chest', (0, .42, 1.14), (.10, .28, .15), 6, .12).E('hips', (0, -.08, .95), (.255, .40, .275), -2, .12).E('hips', (0, -.5, 1.06), (.225, .27, .23), 8, .1)
    b.E('hips', (.09, -.6, 1.05), (.13, .17, .20), 20, .08).E('h1.L', (.135, -.50, .90), (.095, .17, .23), 20, .07).E('h2.L', (.145, -.47, .68), (.055, .07, .15), -55, .05).E('chest', (.14, .52, .98), (.085, .11, .22), 62, .07).E('f2.L', (.14, .44, .69), (.062, .07, .15), 90, .05).E('chest', (.08, .66, .93), (.09, .08, .13), 0, .07)
    b.C('neck1', (0, .52, 1.13), (0, .78, 1.38), .215, .155, .12, .62).C('neck2', (0, .76, 1.37), (0, .95, 1.6), .158, .115, .08, .62).C('neck1', (0, .62, 1.0), (0, .9, 1.38), .10, .07, .08, .7)
    h = Head(b, (.96, 1.62), -50); h.E(0, .10, -.01, (.098, .16, .115), k=.06).C((0, .12, -.03), (0, .42, -.015), .095, .062, .05, sx=.78).E(0, .47, -.03, (.062, .075, .066), k=.04).E(.055, .13, -.07, (.03, .12, .085), k=.05).E(0, .46, -.075, (.04, .055, .03), k=.025).C((0, .1, .07), (0, .42, .042), .04, .03, .03)
    h.E(.045, .505, -.005, (.016, .022, .014), k=.012, cut=True).C((.0, .535, -.055), (.06, .47, -.062), .006, .005, .01, cut=True).eye(.088, .175, .032, .021, '#2a1a10')
    for s_ in (1,): b.bone('ear.L', h.w(.06, .0, .075), h.w(.085, -.06, .24), 'head'); h.C((.055, .01, .07), (.08, -.045, .2), .03, .034, .02, 'ear.L', sx=.8).C((.08, -.045, .2), (.085, -.06, .25), .033, .012, .015, 'ear.L', sx=.8).C((.08, .01, .1), (.1, -.03, .21), .016, .02, .012, 'ear.L', cut=True)
    for i in range(36): t = i / 35; q = np.array([.46, 1.32]) * (1 - t) + np.array([.95, 1.74]) * t + np.array([-.03, .03]) * np.sin(t * 3.14); b.C('neck1' if t < .5 else 'neck2', (0, *q), (0, q[0] - .05 * (.5 + np.sin(t * 2.6)), q[1] + .065 * (.5 + np.sin(t * 2.6)) + .006 * (i % 3)), .024, .014, .014, .75)
    b.C('tail1', (0, -.74, 1.2), (0, -.86, 1.02), .04, .026, .05).C('tail2', (0, -.86, 1.02), (0, -.9, .8), .026, .022, .02).C('tail3', (0, -.9, .8), (0, -.91, .62), .035, .05, .02).C('tail3', (0, -.91, .62), (0, -.9, .46), .05, .012, .02)
    def paint(p, n, N, M, F, S):
        x, f, u = p.T; leg = np.minimum(1, W(N, M, 'f1', 'f2', 'f3', 'f4', 'h1', 'h2', 'h3', 'h4') * 2) * smooth(.84, .74, u); nk = W(N, M, 'neck'); hd = W(N, M, 'head', 'ear'); _, l, v = h.local(p); rump = smooth(-.18, -.6, f) * (1 - leg); ax = (f - .5) * .68 + (u - 1.1) * .73
        ph = (f + .09 * np.abs(x)) * 46 * (1 - rump) + rump * ((f + .18) * 30 + (u - .9) * 34 - 9); ph = ph * (1 - nk) + (ax * 58 + 23) * nk; hh = 27 * np.hypot(v * 1.5 + .01, np.abs(x) * 2.6) * 2.1 + l * 24; ph = ph * (1 - hd) + hh * hd + fbm(p, .22) * .8; wl = fbm(p, .16) * .7; sn = np.sin(ph) * (1 - leg) + np.sin((u + .12 * np.abs(f - np.where(f > 0, .46, -.55))) * 78 + wl + 1) * leg
        st = smooth(-.12, .22, sn + .16 + .10 * fbm(p, .03) + S * .10 - .5 * smooth(.78, .66, u) * smooth(.12, .0, np.abs(x)) * (1 - leg)); c = mix(hexc('#1d1714'), mix(hexc('#efe6d6'), hexc('#c9b291'), smooth(.3, 1.4, fbm(p, .4) + .5)), st); c = mix(c, hexc('#241c1a'), np.maximum(smooth(.37, .45, l) * hd, smooth(.095, .075, u)))
        return mix(c, hexc('#2b211c'), smooth(.72, .62, u) * W(N, M, 'tail3'))
    b.paint, b.detail, b.scale, b.tris = paint, fur(.005, .05, .8), .56, 5600; b.P = P; return b

def elefante():
    b = Body('elefante', .02); P = dict(shoulder=(.82, 1.9), elbow=(.68, 1.45), knee=(.76, .82), fet=(.74, .22), toe=(.84, 0), hip=(-.85, 1.95), stifle=(-.68, 1.3), hock=(-.88, .72), hfet=(-.86, .2), htoe=(-.76, 0), fx=.38, hx=.36, lk=.18, lk2=.1)
    spine(b, (-.95, 2.1), (.85, 2.2), (1.0, 2.25), (1.38, 2.62), (1.95, 2.2), [(-1.38, 2.2), (-1.5, 1.8), (-1.52, 1.4), (-1.5, 1.05)], (0, 2.1))
    quad(b, P, dict(f=(.33, .28, .225, .205), h=(.38, .30, .225, .20)), bulge=.94)
    for nm, t in (('f', P['toe']), ('h', P['htoe'])):
        x = P[nm + 'x']; b.C(f'{nm}3.L', (x, t[0] - .1, .24), (x, t[0] - .09, .07), .19, .225, .06)
        for a in (-50, -17, 17, 50): r = np.radians(a); b.E(f'{nm}4.L', (x + np.sin(r) * .215, t[0] - .09 + np.cos(r) * .215, .075), (.05, .05, .062), k=.015)
    b.E('chest', (0, .5, 1.98), (.60, .82, .78), 6, .25).E('hips', (0, -.35, 1.82), (.70, .85, .72), 0, .25).E('hips', (0, -.95, 2.02), (.52, .5, .60), 10, .25).E('chest', (0, .2, 2.5), (.22, .85, .22), 2, .3).E('h1.L', (.36, -.83, 1.55), (.25, .36, .52), 8, .2).E('chest', (.36, .78, 1.75), (.22, .32, .55), 12, .2)
    b.C('neck1', (0, .85, 2.25), (0, 1.3, 2.5), .55, .42, .25, .85)
    h = Head(b, (1.38, 2.6), -38); h.E(0, .1, .02, (.36, .40, .42), k=.2).E(.14, .0, .27, (.19, .24, .2), k=.16).E(.19, .2, -.18, (.15, .3, .24), k=.15).E(0, .4, .02, (.22, .28, .2), k=.15).E(0, .25, -.36, (.12, .22, .09), 10, k=.1)
    T = [(1.72, 2.36), (1.95, 2.0), (2.05, 1.55), (2.05, 1.1), (2.02, .7), (2.1, .38)]; rs = [.215, .185, .15, .12, .095, .075]; par = 'head'
    for i in range(5): n = f'trunk{i + 1}'; b.bone(n, (0, *T[i]), (0, *T[i + 1]), par); par = n; b.C(n, (0, *T[i]), (0, *T[i + 1]), rs[i], rs[i + 1], .07)
    b.E('trunk5', (0, 2.16, .36), (.03, .05, .025), k=.03).C('trunk5', (.025, 2.13, .33), (.025, 2.2, .28), .018, .02, .01, cut=True)
    h.C((.17, .5, -.12), (.2, .72, -.26), .085, .075, .06); b.tusk = [h.w(.2, .66, -.22), h.w(.235, .95, -.36), h.w(.24, 1.2, -.3), h.w(.2, 1.42, -.1)]; h.eye(.295, .32, .07, .034, '#4a2c12', 1.7)
    b.bone('ear.L', h.w(.33, -.02, .1), h.w(.85, -.35, -.05), 'head'); E0 = np.array(h.w(.34, -.02, .12))
    for dx, df, du, r in ((.14, -.16, .16, (.34, .34)), (.30, -.42, .06, (.44, .48)), (.27, -.40, -.36, (.34, .44)), (.18, -.27, -.74, (.19, .28))): b.E('ear.L', E0 + np.array([dx, df, du]), (.034, r[0], r[1]), 0, .07, yaw=-34, flow=(0, 0, -1))
    b.C('tail1', (0, -1.34, 2.25), (0, -1.5, 1.8), .09, .05, .15).C('tail2', (0, -1.5, 1.8), (0, -1.52, 1.4), .05, .035, .03).C('tail3', (0, -1.52, 1.4), (0, -1.5, 1.12), .035, .05, .03, .5).C('tail3', (0, -1.5, 1.12), (0, -1.48, .95), .05, .02, .03, .5)
    def paint(p, n, N, M, F, S):
        c = mix(hexc('#77706a'), hexc('#8f857a'), smooth(-1.6, 1.6, fbm(p, .5))); c = mix(c, hexc('#a08468'), smooth(.4, 1.6, fbm(p + 3, .9)) * .55); c = mix(c, hexc('#8a7156'), smooth(.7, .1, p[:, 2]) * .5); _, l, v = h.local(p); e = W(N, M, 'ear'); c = mix(c, hexc('#a98578'), e * smooth(.2, 1.2, fbm(p + 9, .25)) * .45); c = mix(c, hexc('#a7887c'), W(N, M, 'trunk1', 'head') * smooth(.5, 1.5, fbm(p + 5, .12)) * .4)
        return mix(mix(c, hexc('#b5a992'), W(N, M, 'f4', 'h4') * smooth(.16, .1, p[:, 2])), hexc('#2b2624'), W(N, M, 'tail3') * smooth(1.25, 1.1, p[:, 2]))
    b.skin = True; b.paint, b.detail, b.scale, b.tris = paint, dict(size=.03, length=.2, amp=1.1), .41, 6800; b.P = P; return b

def jirafa():
    b = Body('jirafa', .0155); P = dict(shoulder=(.62, 2.35), elbow=(.48, 2.05), knee=(.52, 1.12), fet=(.50, .25), toe=(.60, 0), hip=(-.55, 2.3), stifle=(-.38, 1.85), hock=(-.70, 1.12), hfet=(-.66, .25), htoe=(-.56, 0), fx=.19, hx=.19, lk=.1)
    spine(b, (-.6, 2.35), (.5, 2.65), (.62, 2.75), (1.55, 4.55), (2.0, 4.2), [(-.88, 2.38), (-1.0, 2.1), (-1.02, 1.75), (-1.0, 1.4)], (0, 2.45))
    quad(b, P, dict(f=(.17, .125, .082, .055), h=(.2, .14, .085, .055)), hoof=.085)
    b.E('chest', (0, .32, 2.38), (.36, .56, .55), 18, .2).E('chest', (0, .42, 2.85), (.15, .38, .2), 30, .25).E('hips', (0, -.2, 2.2), (.36, .5, .42), 16, .2).E('hips', (0, -.6, 2.3), (.3, .32, .32), 20, .18).E('h1.L', (.19, -.55, 1.98), (.125, .22, .33), 14, .1).E('chest', (.2, .58, 2.35), (.12, .17, .36), 20, .1).E('f2.L', (.19, .5, 1.85), (.085, .1, .26), 0, .08).E('h2.L', (.19, -.5, 1.6), (.075, .1, .24), 24, .08)
    b.C('neck1', (0, .62, 2.7), (0, .9, 3.25), .38, .25, .25, .66).C('neck1', (0, .9, 3.25), (0, 1.2, 3.9), .25, .175, .1, .72).C('neck2', (0, 1.2, 3.9), (0, 1.5, 4.5), .175, .135, .08, .78)
    h = Head(b, (1.53, 4.55), -32); h.E(0, .1, .0, (.125, .2, .14), k=.08).C((0, .15, -.02), (0, .52, -.045), .115, .07, .06, sx=.85).E(0, .58, -.06, (.066, .1, .07), k=.05).E(.06, .15, -.08, (.035, .15, .085), k=.06).E(0, .58, -.12, (.045, .07, .028), k=.03).E(0, .17, .11, (.055, .09, .06), k=.05).eye(.118, .2, .04, .027, '#2a1a10', 1.55).E(.045, .64, -.02, (.012, .026, .012), k=.01, cut=True).C((0, .67, -.1), (.06, .56, -.1), .007, .006, .012, cut=True)
    h.C((.055, .04, .12), (.075, -.05, .3), .035, .026, .03).E(.077, -.055, .32, (.034, .034, .034), k=.02)
    b.bone('ear.L', h.w(.11, -.02, .06), h.w(.3, -.1, .1), 'head'); h.C((.1, -.01, .06), (.2, -.06, .09), .03, .045, .03, 'ear.L').C((.2, -.06, .09), (.3, -.1, .11), .045, .01, .02, 'ear.L').C((.16, .01, .09), (.25, -.05, .11), .018, .018, .012, 'ear.L', cut=True)
    for i in range(26): t = i / 25; q = np.array([.42, 2.98]) * (1 - t) + np.array([1.44, 4.63]) * t + np.array([-.02, .03]) * np.sin(t * 3.14); b.C('neck1' if t < .5 else 'neck2', (0, *q), (0, q[0] - .07, q[1] + .05), .035, .02, .03, .7)
    b.C('tail1', (0, -.84, 2.4), (0, -1.0, 2.1), .05, .03, .08).C('tail2', (0, -1.0, 2.1), (0, -1.02, 1.75), .03, .024, .02).C('tail3', (0, -1.02, 1.75), (0, -1.0, 1.45), .03, .065, .02).C('tail3', (0, -1.0, 1.45), (0, -.98, 1.2), .065, .015, .02)
    def paint(p, n, N, M, F, S):
        u = p[:, 2]; q = p + .05 * np.stack([fbm(p + o, .25) for o in (0, 3, 6)], -1); hd = W(N, M, 'head', 'ear'); sc = .2; d1, d2, i, _ = cells(q * np.array([1.0, 1, .86]), sc, 4, .75); q2 = cells(q, .1, 5, .8); g = np.where(u > 3.6, q2[1] - q2[0], (d2 - d1)); legm = W(N, M, 'f2', 'h2') * smooth(1.75, 1.2, u); edge = smooth(.07, .15, g + .03 * S + .03 * fbm(p, .04)); pat = np.stack([((i * k) % 97) / 97 for k in (13, 29)], -1)
        br = mix(hexc('#8f4f22'), hexc('#b06b30'), pat[:, 0]); br = mix(br, hexc('#6f3a18'), smooth(.35, .0, d1) * .45); cream = mix(hexc('#ecd3a0'), hexc('#dcb877'), smooth(-1, 1, fbm(p, .5))); _, l, v = h.local(p); show = (1 - smooth(1.45, .95, u)) * (1 - hd * smooth(.1, .3, l)) * (1 - smooth(.25, .7, -n[:, 2]) * smooth(2.5, 2.1, u)); c = mix(cream, br, edge * show); c = mix(c, hexc('#8a7a68'), hd * smooth(.5, .66, l) * .7); horn = hd * smooth(.27, .31, v) * smooth(.15, .05, l); c = mix(c, hexc('#2a1c16'), np.maximum(horn, W(N, M, 'tail3') * smooth(1.75, 1.6, u))); top = smooth(.05, .025, np.abs(p[:, 0])) * W(N, M, 'neck') * smooth(.0, -.4, n[:, 1]); return mix(mix(c, hexc('#7a3f1c'), top * .9), hexc('#3c2e26'), smooth(.17, .14, u))
    b.paint, b.detail, b.scale, b.tris = paint, fur(.009, .07, .7), .40, 6000; b.P = P; return b

def oso():
    b = Body('oso', .0095); P = dict(shoulder=(.5, .82), elbow=(.38, .60), knee=(.47, .30), fet=(.47, .09), toe=(.63, 0), hip=(-.52, .80), stifle=(-.38, .52), hock=(-.66, .24), hfet=(-.58, .08), htoe=(-.40, 0), fx=.19, hx=.2, lk=.12, lk2=.06)
    spine(b, (-.55, .85), (.45, .9), (.55, .9), (.88, 1.0), (1.22, .84), [(-.84, .86), (-.94, .8)], (0, .88)); quad(b, P, dict(f=(.17, .135, .1, .08), h=(.2, .145, .095, .075)), paw=(.1, .17))
    b.E('chest', (0, .32, .82), (.30, .42, .33), 2, .14).E('chest', (0, .40, 1.03), (.17, .25, .17), 4, .16).E('hips', (0, -.1, .76), (.335, .46, .345), 0, .14).E('hips', (0, -.55, .82), (.29, .33, .30), 8, .14).E('h1.L', (.21, -.52, .62), (.13, .2, .25), 10, .1).E('chest', (.2, .46, .78), (.13, .18, .27), 12, .1)
    b.C('neck1', (0, .5, .92), (0, .74, .98), .27, .215, .14, .9).C('neck2', (0, .72, .98), (0, .88, 1.0), .215, .175, .1, .95)
    h = Head(b, (.88, 1.01), -20, 1.14); h.E(0, .06, .0, (.155, .16, .145), k=.07).E(.075, .07, -.045, (.075, .11, .09), k=.06).C((0, .17, -.035), (0, .33, -.045), .078, .056, .05).E(0, .355, -.02, (.036, .026, .025), k=.014).E(0, .3, -.098, (.042, .085, .024), k=.025).C((0, .37, -.085), (.062, .23, -.088), .006, .006, .012, cut=True).E(.014, .378, -.018, (.009, .012, .008), k=.005, cut=True).eye(.07, .175, .035, .0135, '#3a200e', 1.7)
    b.bone('ear.L', h.w(.11, -.02, .1), h.w(.14, -.05, .2), 'head'); h.E(.118, -.01, .135, (.056, .03, .06), k=.03, bone='ear.L').E(.122, .018, .14, (.034, .02, .036), k=.015, bone='ear.L', cut=True); b.C('tail1', (0, -.84, .88), (0, -.92, .81), .05, .035, .04)
    for nm in ('f', 'h'):
        t = P['toe' if nm == 'f' else 'htoe'][0]
        for o in (-.66, -.23, .23, .66): b.C(f'{nm}4.L', (P[nm + 'x'] + o * .105, t + .04 - abs(o) * .045, .045), (P[nm + 'x'] + o * .11, t + .1 - abs(o) * .045, .015), .012, .005, .008)
    def paint(p, n, N, M, F, S):
        c = mix(hexc('#4a2d1b'), hexc('#74492a'), smooth(-2.2, 2.2, fbm(p, .4) * .6 + S * .8)); c = mix(c, hexc('#a07444'), smooth(.7, 1.15, p[:, 2] + .06 * S) * smooth(-.15, .7, p[:, 1] + .05 * S) * (.5 + .15 * np.tanh(S))); _, l, v = h.local(p); hd = W(N, M, 'head'); c = mix(c, hexc('#a98258'), hd * smooth(.17, .26, l) * .75); c = mix(c, hexc('#2c1a10'), W(N, M, 'f3', 'h3', 'f4', 'h4', 'f2') * smooth(.5, .15, p[:, 2]) * .8); c = mix(c, hexc('#15100f'), hd * smooth(.335, .348, l) * smooth(-.055, -.04, v)); tip = np.zeros(len(p))
        for nm in ('f', 'h'): tip = np.maximum(tip, W(N, M, nm + '4') * smooth(.045, .06, p[:, 1] - P['toe' if nm == 'f' else 'htoe'][0] + .05 * np.abs(np.abs(p[:, 0]) - P[nm + 'x']) / .066))
        return mix(c, hexc('#d6c6a6'), tip * smooth(.06, .05, p[:, 2]))
    b.paint, b.detail, b.scale, b.tris = paint, fur(.0075, .06, 1.1), .66, 5800; b.P = P; return b

def zorro():
    b = Body('zorro', .0036); P = dict(shoulder=(.17, .29), elbow=(.125, .215), knee=(.145, .105), fet=(.145, .03), toe=(.19, 0), hip=(-.17, .30), stifle=(-.115, .205), hock=(-.215, .115), hfet=(-.19, .028), htoe=(-.145, 0), fx=.042, hx=.045, lk=.035, lk2=.015)
    spine(b, (-.17, .315), (.15, .32), (.18, .335), (.29, .42), (.43, .365), [(-.25, .32), (-.34, .27), (-.45, .215), (-.58, .2)], (0, .32)); quad(b, P, dict(f=(.036, .027, .0165, .0135), h=(.05, .032, .0165, .0135)), paw=(.021, .042))
    b.E('chest', (0, .11, .28), (.07, .14, .092), 4, .04).E('hips', (0, -.03, .292), (.063, .14, .071), -2, .04).E('hips', (0, -.17, .305), (.06, .09, .066), 8, .04).E('h1.L', (.045, -.165, .25), (.032, .055, .07), 18, .03).E('chest', (.04, .16, .28), (.03, .045, .075), 25, .03).E('chest', (0, .2, .285), (.052, .05, .07), 0, .04)
    b.C('neck1', (0, .18, .325), (0, .24, .375), .066, .058, .04, .95).C('neck2', (0, .24, .375), (0, .29, .415), .058, .05, .03)
    h = Head(b, (.285, .42), -20); h.E(0, .02, .0, (.05, .052, .043), k=.02).E(.032, .012, -.016, (.032, .045, .03), k=.022).C((0, .045, -.01), (0, .135, -.02), .03, .0125, .02).E(0, .145, -.014, (.0095, .008, .0075), k=.004).E(0, .105, -.034, (.0125, .034, .0065), k=.008).C((0, .146, -.03), (.026, .07, -.031), .002, .002, .004, cut=True).eye(.029, .058, .01, .0066, '#b87718', 1.5)
    b.bone('ear.L', h.w(.03, -.01, .035), h.w(.045, -.025, .11), 'head'); h.C((.03, -.005, .03), (.044, -.018, .085), .024, .015, .012, 'ear.L').C((.044, -.018, .085), (.047, -.022, .112), .0145, .003, .006, 'ear.L').C((.034, .018, .045), (.045, .002, .092), .0145, .005, .005, 'ear.L', cut=True)
    for i, (r0, r1) in enumerate(((.026, .046), (.046, .058), (.058, .03))): T = [(-.245, .318), (-.34, .27), (-.45, .215), (-.55, .2)]; b.C(f'tail{i + 1}', (0, *T[i]), (0, *T[i + 1]), r0, r1, .03)
    b.C('tail3', (0, -.55, .2), (0, -.60, .2), .03, .006, .02)
    def paint(p, n, N, M, F, S):
        o = mix(hexc('#a3481b'), hexc('#d6742f'), smooth(-1.3, 1.2, S + .5 * fbm(p, .06))); o = mix(o, hexc('#7d3a1c'), smooth(.3, .8, n[:, 2]) * W(N, M, 'chest', 'hips', 'neck1') * .4); _, l, v = h.local(p); hd = W(N, M, 'head'); w = mix(hexc('#efe4d4'), hexc('#cbb79f'), smooth(.2, 1.5, S)); lo = np.maximum(hd * smooth(-.008, -.02, v + .15 * (l - .09) - .02 * (np.abs(p[:, 0]) > .018)), W(N, M, 'neck', 'chest') * smooth(-.15, -.65, n[:, 2]) * smooth(.02, .1, p[:, 1])); lo = np.maximum(lo, hd * smooth(.07, .1, l) * smooth(.0, -.012, v)); c = mix(o, w, lo); leg = W(N, M, 'f2', 'f3', 'f4', 'h3', 'h4') * smooth(.2, .13, p[:, 2]); c = mix(c, hexc('#1f1715'), leg); ear = W(N, M, 'ear'); c = mix(c, hexc('#1d1514'), ear * smooth(.2, -.2, n[:, 1]) * .95); c = mix(c, w, ear * smooth(.3, .6, n[:, 1]) * .6)
        c = mix(c, hexc('#4a2415'), W(N, M, 'tail2', 'tail3') * smooth(.4, 1.5, S) * .5); c = mix(c, w, smooth(-.505, -.535, p[:, 1] + .012 * S) ); return mix(c, hexc('#120d0d'), hd * smooth(.1365, .139, l) * smooth(-.024, -.021, v))
    b.paint, b.detail, b.scale, b.tris = paint, fur(.0038, .034, 1.35), 1.28, 5200; b.P = P; return b

def capibara():
    b = Body('capibara', .0062); P = dict(shoulder=(.27, .33), elbow=(.2, .24), knee=(.24, .125), fet=(.24, .04), toe=(.30, 0), hip=(-.28, .34), stifle=(-.18, .22), hock=(-.33, .12), hfet=(-.29, .035), htoe=(-.21, 0), fx=.105, hx=.11, lk=.06, lk2=.03)
    spine(b, (-.28, .4), (.22, .41), (.27, .42), (.42, .49), (.63, .42), [(-.46, .36), (-.48, .33)], (0, .4)); quad(b, P, dict(f=(.085, .06, .037, .03), h=(.11, .068, .037, .03)), paw=(.042, .075))
    b.E('chest', (0, .16, .36), (.165, .26, .175), 3, .08).E('hips', (0, -.14, .36), (.185, .28, .185), 0, .08).E('hips', (0, -.3, .37), (.155, .17, .165), 0, .08).E('h1.L', (.11, -.26, .28), (.07, .12, .12), 15, .05).E('chest', (.1, .25, .33), (.065, .09, .12), 15, .05)
    b.C('neck1', (0, .26, .41), (0, .37, .46), .145, .125, .08, .88).C('neck2', (0, .36, .46), (0, .43, .49), .125, .11, .05, .9)
    h = Head(b, (.42, .495), -12, 1.06); h.E(0, .05, -.005, (.088, .11, .092), k=.04).E(0, .17, -.025, (.068, .12, .088), k=.05).E(0, .24, -.03, (.06, .045, .084), k=.025).E(.045, .08, -.05, (.045, .1, .06), k=.04).E(0, .15, -.085, (.045, .1, .03), k=.03).C((0, .285, -.07), (.056, .2, -.068), .0045, .004, .008, cut=True).E(.024, .288, .008, (.008, .009, .0125), k=.005, cut=True).eye(.071, .085, .052, .0135, '#2b1a10', 1.5)
    b.bone('ear.L', h.w(.065, -.03, .075), h.w(.08, -.055, .12), 'head'); h.E(.07, -.035, .088, (.014, .028, .03), 20, .015, 'ear.L').E(.08, -.03, .092, (.009, .018, .02), 20, .006, 'ear.L', cut=True); b.E('hips', (0, -.455, .36), (.03, .02, .03), k=.03)
    def paint(p, n, N, M, F, S): c = mix(hexc('#6e4a2b'), hexc('#a87c4e'), smooth(-2.6, 2.6, S + fbm(p, .2) * .4)); c = mix(c, hexc('#b88e5c'), smooth(-.1, -.8, n[:, 2]) * .5); _, l, v = h.local(p); hd = W(N, M, 'head'); c = mix(c, hexc('#4b3020'), hd * smooth(.17, .26, l) * .7); c = mix(c, hexc('#2a1c17'), hd * smooth(.272, .285, l) * smooth(-.045, -.02, v) * .8); return mix(c, hexc('#38261c'), W(N, M, 'f3', 'f4', 'h3', 'h4') * .75)
    b.paint, b.detail, b.scale, b.tris = paint, fur(.0042, .035, .9), .86, 4800; b.P = P; return b

def tortuga():
    b = Body('tortuga', .0085); P = dict(shoulder=(.36, .33), elbow=(.40, .25), knee=(.42, .15), fet=(.42, .05), toe=(.49, 0), hip=(-.34, .32), stifle=(-.36, .24), hock=(-.39, .15), hfet=(-.39, .05), htoe=(-.34, 0), fx=.3, hx=.28, lk=.05, lk2=.05)
    spine(b, (-.3, .35), (.3, .35), (.44, .35), (.72, .48), (.90, .46), [(-.56, .25), (-.68, .16)], (0, .35)); quad(b, P, dict(f=(.105, .098, .09, .088), h=(.11, .1, .09, .088)))
    for nm in ('f', 'h'):
        t, x = P['toe' if nm == 'f' else 'htoe'][0], P[nm + 'x']; b.C(f'{nm}3.L', (x, t - .06, .1), (x, t - .055, .035), .09, .1, .03)
        for a in (-45, -15, 15, 45): r = np.radians(a); b.E(f'{nm}4.L', (x + np.sin(r) * .1, t - .055 + np.cos(r) * .1, .028), (.02, .032, .022), k=.008)
    b.E('chest', (0, 0, .36), (.44, .58, .40), 0, .02).E('chest', (0, 0, .28), (.47, .61, .13), 0, .09).E('chest', (0, 0, .18), (.38, .52, .09), 0, .04)
    b.C('neck1', (0, .4, .32), (0, .58, .38), .085, .07, .05).C('neck2', (0, .58, .38), (0, .73, .47), .07, .062, .04); h = Head(b, (.72, .48), -6); h.E(0, .05, .0, (.062, .085, .058), k=.03).E(0, .125, -.01, (.045, .05, .045), k=.025).E(.03, .05, -.02, (.035, .06, .035), k=.02).C((0, .172, -.022), (.05, .07, -.024), .004, .003, .006, cut=True).E(.012, .17, .008, (.004, .006, .004), k=.003, cut=True).eye(.049, .088, .016, .0125, '#1c130c', 1.5)
    b.C('tail1', (0, -.52, .25), (0, -.68, .15), .045, .012, .05); hexs = [(0, a) for a in (-.36, -.18, 0, .18, .36)] + [(s_ * .25, a) for s_ in (-1, 1) for a in (-.27, -.09, .09, .27)] + [(.56 * np.sin(t), .70 * np.cos(t)) for t in np.linspace(.14, 6.14, 24)]; HT = cKDTree(np.array(hexs)); sh = lambda p: smooth(-.03, .0, .0 + .028 - Body.dist(p, dict(t='E', c=np.array([0, 0, .36]), r=np.array([.44, .58, .40]), M=np.eye(3)))) * smooth(.2, .25, p[:, 2]); shb = lambda p: np.maximum(sh(p), smooth(.035, .01, Body.dist(p, dict(t='E', c=np.array([0, 0, .28]), r=np.array([.47, .61, .13]), M=np.eye(3)))))
    def scut(p): q = p[:, :2] * (1 + .62 * np.clip(.75 - p[:, 2], 0, .5))[:, None]; d, i = HT.query(q + .006 * np.stack([fbm(p, .05), fbm(p + 4, .05)], -1), k=2); return d[:, 0], d[:, 1] - d[:, 0], i[:, 0]
    def paint(p, n, N, M, F, S):
        d, g, i = scut(p); c = mix(hexc('#3b3022'), hexc('#6f5c3c'), smooth(.0, .13, d + .012 * fbm(p, .04))); c = mix(c, hexc('#8c7850'), smooth(.3, 1.3, np.sin(d * 190 + fbm(p, .05))) * .3); c = mix(c, hexc('#1d1711'), smooth(.02, .004, g)); sk = mix(hexc('#575243'), hexc('#7e7660'), smooth(-1, 1, fbm(p, .08))); a, b2, _, _ = cells(p, .028, 3); sk = mix(sk, hexc('#35312a'), smooth(.16, .03, b2 - a) * .8); return mix(sk, c, shb(p))
    b.hfun = lambda p: shb(p) * (.010 * smooth(0, .022, scut(p)[1]) + .0012 * np.sin(scut(p)[0] * 190)) + (1 - shb(p)) * .006 * smooth(0, .25, (lambda c: c[1] - c[0])(cells(p, .028, 3))); b.paint, b.detail, b.scale, b.tris = paint, dict(size=.02, length=.03, amp=.25), .82, 5200; b.P = P; return b

def flamenco():
    b = Body('flamenco', .0052); a = lambda q: (0, *q); b.bone('root', a((0, 0)), a((0, .2))); b.bone('chest', a((-.05, .72)), a((.16, .78)), 'root'); b.bone('hips', a((-.05, .72)), a((-.22, .70)), 'root')
    N_ = [(.14, .80), (.26, .90), (.27, 1.03), (.19, 1.14), (.16, 1.26), (.23, 1.36)]; par = 'chest'
    from scipy.interpolate import CubicSpline; cs = CubicSpline(np.arange(6), np.array(N_)); rr = lambda t: .0235 + .026 * np.exp(-t * 1.5)
    for i in range(5):
        n = f'neck{i + 1}'; b.bone(n, a(N_[i]), a(N_[i + 1]), par); par = n
        for j in range(6): t0, t1 = i + j / 6, i + (j + 1) / 6; b.C(n, a(cs(t0)), a(cs(t1)), rr(t0), rr(t1), .05 if i + j == 0 else .012)
    b.bone('head', a(N_[5]), a((.36, 1.34)), 'neck5'); b.E('chest', (0, .02, .74), (.105, .18, .115), 18, .05).E('hips', (0, -.12, .72), (.095, .18, .095), 8, .05).C('hips', (0, -.22, .70), (0, -.36, .655), .055, .012, .05)
    b.bone('wing.L', (.07, .1, .79), (.1, -.26, .71), 'chest'); b.E('wing.L', (.08, -.04, .755), (.034, .21, .092), 12, .035).C('wing.L', (.085, -.14, .74), (.045, -.37, .675), .045, .01, .03, .6)
    h = Head(b, (.235, 1.365), -22); h.E(0, .03, .0, (.027, .045, .031), k=.02).C((0, .06, -.002), (0, .105, -.012), .022, .0185, .015).C((0, .1, -.01), (0, .135, -.05), .0195, .016, .01).C((0, .135, -.05), (0, .132, -.088), .016, .004, .01).C((0, .175, -.045), (.02, .065, -.016), .0012, .0012, .002, cut=True).eye(.0235, .045, .007, .0052, '#e8c33a', 1.25)
    x = .045; J = [(-.03, .68), (.03, .56), (-.05, .33), (-.02, .03), (.06, 0)]
    for i in range(4): b.bone(f'h{i + 1}.L', (x, *J[i]), (x, *J[i + 1]), 'hips' if i == 0 else f'h{i}.L')
    b.C('h1.L', (x, *J[0]), (x, *J[1]), .045, .022, .03).C('h2.L', (x, *J[1]), (x, *J[2]), .021, .0095, .01).E('h2.L', (x, *J[2]), (.0155, .0165, .02), k=.008).C('h3.L', (x, *J[2]), (x, *J[3]), .0095, .0088, .005).C('h4.L', (x, -.02, .014), (x, .085, .007), .0095, .006, .006).C('h4.L', (x, -.02, .012), (x + .04, .06, .007), .008, .006, .012).C('h4.L', (x, -.02, .012), (x - .03, .06, .007), .008, .006, .012).E('h4.L', (x + .004, .03, .006), (.032, .035, .0055), k=.006)
    def paint(p, n, N, M, F, S):
        c = mix(hexc('#e8788a'), hexc('#f9b9b6'), smooth(-.9, 1.2, fbm(p, .12) + .5 * S)); w = W(N, M, 'wing'); c = mix(c, hexc('#e2475f'), w * smooth(-.6, 1.1, S + fbm(p, .05)) * .75); c = mix(c, hexc('#2a2023'), smooth(-.27, -.33, p[:, 1]) * smooth(.60, .66, p[:, 2]) * (p[:, 2] < .8)); c = mix(c, hexc('#f4a0a4'), W(N, M, 'neck') * .5); _, l, v = h.local(p); hd = W(N, M, 'head'); c = mix(c, hexc('#f3d9cf'), hd * smooth(.058, .068, l)); c = mix(c, hexc('#1b1517'), hd * smooth(-.034, -.046, v + .1 * (l - .13)) * smooth(.08, .1, l)); return mix(c, mix(hexc('#d9687a'), hexc('#c04a60'), smooth(.0, 1, fbm(p, .02))), np.minimum(1, W(N, M, 'h2', 'h3', 'h4') * 1.3) * smooth(.57, .53, p[:, 2]))
    b.feather = .03; b.paint, b.detail, b.scale, b.tris = paint, fur(.006, .05, .8), .78, 4600; b.P = dict(J=J, x=x, biped=True); return b

def pinguino():
    b = Body('pinguino', .0062); a = lambda q: (0, *q); b.bone('root', a((0, 0)), a((0, .1))); b.bone('hips', a((-.01, .34)), a((-.03, .1)), 'root'); b.bone('chest', a((-.01, .34)), a((.01, .68)), 'hips'); b.bone('neck1', a((.01, .68)), a((.01, .78)), 'chest'); b.bone('head', a((.01, .78)), a((.2, .86)), 'neck1')
    b.E('hips', (0, 0, .25), (.165, .175, .22), 0, .08).E('chest', (0, .015, .46), (.168, .175, .26), 0, .1).C('chest', (0, .0, .62), (0, .01, .74), .125, .085, .08).C('neck1', (0, .01, .72), (0, .015, .84), .085, .074, .05).C('hips', (0, -.11, .14), (0, -.22, .035), .07, .02, .07, 1.3)
    h = Head(b, (.015, .855), 6); h.E(0, .02, .005, (.068, .082, .066), k=.04).C((0, .08, .0), (0, .15, -.004), .03, .0125, .025).C((0, .15, -.004), (0, .195, -.018), .0115, .004, .012).C((0, .2, -.02), (.02, .08, -.016), .0016, .0016, .003, cut=True).eye(.0555, .052, .018, .0085, '#3b2413', 1.3)
    b.bone('wing.L', (.14, .0, .64), (.245, -.02, .30), 'chest'); b.C('wing.L', (.145, .0, .64), (.205, -.005, .48), .035, .055, .03, .42).C('wing.L', (.205, -.005, .48), (.25, -.03, .27), .055, .022, .008, .36); x = .075; J = [(-.01, .14), (.0, .1), (-.01, .06), (-.005, .03), (.1, .0)]
    for i in range(4): b.bone(f'h{i + 1}.L', (x, *J[i]), (x, *J[i + 1]), 'hips' if i == 0 else f'h{i}.L')
    b.C('h2.L', (x, 0, .13), (x, .0, .05), .055, .04, .04).E('h3.L', (x, .03, .026), (.045, .07, .025), k=.02)
    for o in (-.034, 0, .034): b.C('h4.L', (x + o * .5, .04, .022), (x + o * 1.15, .125 - abs(o) * .5, .012), .017, .011, .01).C('h4.L', (x + o * 1.15, .125 - abs(o) * .5, .013), (x + o * 1.25, .155 - abs(o) * .5, .004), .007, .002, .004)
    def paint(p, n, N, M, F, S):
        x_, f, u = p.T; dk = mix(hexc('#1b2029'), hexc('#3a434f'), smooth(-1, 1.6, S + fbm(p, .05))); wh = mix(hexc('#f3efe6'), hexc('#d8d2c6'), smooth(0, 1.6, S)); c = mix(wh, mix(hexc('#454f5c'), hexc('#6a7682'), smooth(-1, 1.3, S)), smooth(.035, -.01, f - .2 * np.maximum(0, np.abs(x_) - .1) + .01 * S)); hd = np.maximum(W(N, M, 'head'), smooth(.755, .775, u + .18 * np.maximum(0, -f))); _, l, v = h.local(p); band = smooth(.022, .008, np.abs(f - .005 - .04 * np.maximum(0, .7 - u))) * smooth(.45, .55, u) * smooth(.78, .76, u) * (1 - W(N, M, 'wing')); c = mix(c, dk, band); c = mix(c, hexc('#f0b12e'), smooth(.56, .74, u) * smooth(.06, .1, f) * .75 * (1 - hd)); c = mix(c, dk, hd); ear = smooth(1.15, .8, np.hypot((l + .01) / .04, (v + .038) / .042)) * smooth(.035, .05, np.abs(x_)); c = mix(c, hexc('#f5a623'), ear); c = mix(c, hexc('#e0793a'), W(N, M, 'head') * smooth(.085, .095, l) * smooth(-.004, -.012, v)); w = W(N, M, 'wing'); c = mix(c, mix(dk, wh, smooth(.2, -.2, n[:, 0] * np.sign(x_))), smooth(.35, .7, w)); return mix(c, hexc('#26221f'), smooth(.065, .045, u) * smooth(.02, .2, W(N, M, 'h3', 'h4')))
    b.feather = .014; b.paint, b.detail, b.scale, b.tris = paint, fur(.004, .025, .6), .74, 4200; b.P = dict(J=J, x=x, biped=True, squat=True); return b
# ---------- criaturas de leyenda: nacen de un cruce y tienen cuerpo propio ----------
def plumabara():
    """Capibara × flamenco: cuerpo bajo y ancho, cresta, alas cortas y abanico de plumas."""
    b = capibara(); b.name = 'plumabara'; h = Head(b, (.42, .495), -12, 1.06)
    for i in range(6): t = i / 5; h.C((0, .07 - .15 * t, .08), (0, .02 - .25 * t, .2 + .07 * np.sin(t * 2.6)), .016, .025, .012, sx=.45).C((0, .02 - .25 * t, .2 + .07 * np.sin(t * 2.6)), (0, -.06 - .27 * t, .245 + .07 * np.sin(t * 2.6)), .025, .006, .01, sx=.45)
    b.bone('wing.L', (.13, .17, .47), (.21, -.2, .44), 'chest'); b.E('wing.L', (.162, .08, .445), (.026, .13, .075), 8, .025, yaw=8)
    for row, (n_, L0, r0, off) in enumerate(((7, .24, .021, 0), (5, .13, .024, .014))):
        for i in range(n_): t = i / (n_ - 1); a = np.array([.176 + off, .09 - .04 * t, .505 - .115 * t]); e = a + np.array([.03, -L0 * (1 - .3 * t), -.02 - .07 * t]); b.C('wing.L', a, e, r0 * .8, r0, .006, .42).C('wing.L', e, e + np.array([.006, -.045, -.014]), r0, .004, .005, .42)
    for i in range(5):
        t = i / 4 * 1.15; d = np.array([np.sin(t) * .24, -.13, .05 + np.cos(t) * .23]); a = np.array([np.sin(t) * .03 + (1e-3 if i else 0), -.43, .41]); b.C('tail1', a, a + d, .018, .034, .012).C('tail1', a + d, a + d * 1.28, .034, .007, .01)
    def paint(p, n, N, M, F, S):
        _, l, v = h.local(p); hd = W(N, M, 'head'); wg, tl = W(N, M, 'wing'), W(N, M, 'tail') * smooth(-.44, -.5, p[:, 1]); cr = hd * smooth(.105, .13, v) * smooth(.018, .012, np.abs(p[:, 0])); c = mix(hexc('#c9584f'), hexc('#ee9684'), smooth(-2.4, 2.4, S + fbm(p, .2) * .6)); c = mix(c, hexc('#f6d8c2'), smooth(.1, -.7, n[:, 2]) * .85); c = mix(c, hexc('#f3c9b2'), hd * smooth(.1, .26, l) * .7); c = mix(c, hexc('#3a2023'), hd * smooth(.272, .285, l) * smooth(-.045, -.02, v) * .85); c = mix(c, hexc('#8a3a3c'), W(N, M, 'f3', 'f4', 'h3', 'h4') * .7)
        bar = smooth(-.1, .5, np.sin(p[:, 1] * 150 + p[:, 2] * 60)) * .18; w = mix(hexc('#d9463f'), hexc('#f79d86'), smooth(-.1, .2, p[:, 1]) * .8 + bar); w = mix(w, hexc('#2c2529'), smooth(-.13, -.19, p[:, 1]) * .92); c = mix(c, w, wg); r = np.hypot(p[:, 0], p[:, 2] - .41); f = mix(hexc('#d9504f'), hexc('#ffc9a8'), smooth(.1, .2, r)); f = mix(f, hexc('#f0b340'), smooth(.215, .235, r)); f = mix(f, hexc('#1f8f8c'), smooth(.03, .018, np.abs(r - .262))); c = mix(c, f, tl); return mix(c, mix(hexc('#e35d55'), hexc('#f0b340'), smooth(.17, .25, v)), cr)
    b.paint, b.tris = paint, 6200; return b

def musgon():
    """Zorro × oso: fuerte y bajo, orejas de punta, astas de rama con brotes, lomo de musgo y cola enorme."""
    b = oso(); b.name = 'musgon'; P = b.P; h = Head(b, (.88, 1.01), -20, 1.14); T = [(-.80, .88), (-1.02, .86), (-1.28, .95), (-1.46, 1.16)]
    for i, (r0, r1) in enumerate(((.09, .17), (.17, .2), (.2, .09))): b.bone(f'tail{i + 1}', (0, *T[i]), (0, *T[i + 1]), f'tail{i}' if i else 'hips'); b.C(f'tail{i + 1}', (0, *T[i]), (0, *T[i + 1]), r0, r1, .08)
    b.C('tail3', (0, *T[3]), (0, -1.5, 1.32), .09, .015, .04)
    h.C((.11, -.01, .12), (.15, -.045, .24), .062, .036, .03, 'ear.L').C((.15, -.045, .24), (.162, -.06, .32), .036, .006, .015, 'ear.L').C((.125, .035, .14), (.155, .0, .27), .034, .01, .012, 'ear.L', cut=True).C((.0, .2, -.02), (0, .38, -.03), .05, .034, .03)
    for a, c, r0, r1 in (((.055, .02, .12), (.09, -.07, .30), .026, .022), ((.09, -.07, .30), (.20, -.10, .46), .022, .017), ((.20, -.10, .46), (.22, -.04, .62), .017, .008), ((.09, -.07, .30), (.11, .07, .42), .018, .008), ((.15, -.085, .39), (.29, -.13, .46), .015, .007), ((.20, -.10, .46), (.15, -.18, .58), .014, .007)): h.C(a, c, r0, r1, .012)
    for q in ((.22, -.04, .63), (.11, .07, .43), (.29, -.13, .47), (.15, -.18, .59), (.16, -.10, .44)): h.E(*q, (.04, .03, .022), 20, .01).E(q[0] + .025, q[1] + .01, q[2] - .018, (.03, .024, .016), -10, .01)
    def paint(p, n, N, M, F, S):
        x, f, u = p.T; _, l, v = h.local(p); hd = W(N, M, 'head'); ear, tl = W(N, M, 'ear'), W(N, M, 'tail'); c = mix(hexc('#5b2f1b'), hexc('#a85a2b'), smooth(-2, 2, fbm(p, .35) * .6 + S * .8)); cream = mix(hexc('#ead9bd'), hexc('#c5ab86'), smooth(.1, 1.5, S)); lo = np.maximum(hd * smooth(.0, -.05, v) * smooth(-.05, .05, l), W(N, M, 'chest', 'neck') * smooth(-.1, -.6, n[:, 2]) * smooth(.1, .5, f)); lo = np.maximum(lo, hd * smooth(.17, .25, l)); c = mix(c, cream, np.clip(lo, 0, 1)); c = mix(c, hexc('#1e1512'), W(N, M, 'f2', 'f3', 'h3', 'f4', 'h4') * smooth(.52, .25, u) * .92); c = mix(c, hexc('#1c1413'), ear * smooth(.2, -.2, n[:, 1]) * .9); c = mix(c, cream, smooth(1.12, 1.24, u + .03 * S) * tl)
        mo = smooth(.25, .75, n[:, 2] + .28 * fbm(p, .16) + .06 * S) * W(N, M, 'chest', 'hips', 'neck1', 'tail1') * smooth(.72, .9, u); mc = mix(hexc('#3f5a25'), hexc('#90a84a'), smooth(-1.6, 1.8, noise(p, .02) + .8 * fbm(p, .09))); c = mix(c, mc, np.clip(mo, 0, 1) * .94); d, _, i, _ = cells(p, .13, 8, .9); c = mix(c, np.where((i % 3 == 0)[:, None], hexc('#f3e3ec'), hexc('#f0b94a')), ((d < .13) & (mo > .6) & (i % 2 == 0)) * 1.); c = mix(c, hexc('#15100f'), hd * smooth(.335, .348, l) * smooth(-.055, -.035, v) * (v < .1))
        an = hd * smooth(.165, .2, v) * (1 - ear) * smooth(.2, .15, l); bark = mix(hexc('#4a3526'), hexc('#8c6d4b'), smooth(-1.2, 1.2, noise(p * np.array([1, 1, .3]), .012))); lf = np.zeros(len(p))
        for q in ((.235, -.035, .622), (.122, .075, .42), (.30, -.125, .462), (.162, -.175, .58), (.172, -.095, .43)): lf = np.maximum(lf, smooth(.058, .045, np.sqrt((np.abs(x) / 1.14 - q[0]) ** 2 + (l - q[1]) ** 2 * 1.3 + (v - q[2]) ** 2 * 2)))
        c = mix(c, mix(bark, mix(hexc('#55762c'), hexc('#a3b94e'), smooth(-1, 1, noise(p, .03))), lf), an); tip = np.zeros(len(p))
        for nm in ('f', 'h'): tip = np.maximum(tip, W(N, M, nm + '4') * smooth(.045, .06, f - P['toe' if nm == 'f' else 'htoe'][0] + .05 * np.abs(np.abs(x) - P[nm + 'x']) / .066))
        return mix(c, hexc('#d6c6a6'), tip * smooth(.06, .05, u))
    b.paint, b.detail, b.scale, b.tris = paint, fur(.0075, .075, 1.3), .66, 7000; return b

def cuellosol():
    """Cebra × jirafa: patas largas, cuello alto, cuernos en espiral y una crin que parece arder."""
    b = Body('cuellosol', .0115); P = dict(shoulder=(.56, 1.25), elbow=(.43, 1.07), knee=(.47, .62), fet=(.46, .16), toe=(.52, 0), hip=(-.5, 1.36), stifle=(-.36, 1.04), hock=(-.66, .66), hfet=(-.60, .16), htoe=(-.54, 0), fx=.135, hx=.145, lk=.06); N0, N1, N2 = (.5, 1.42), (.82, 1.95), (1.12, 2.46)
    spine(b, (-.55, 1.4), (.5, 1.4), N0, N2, (1.42, 2.08), [(-.78, 1.5), (-.9, 1.3), (-.93, 1.05), (-.93, .78)], (0, 1.38)); quad(b, P, dict(f=(.115, .09, .054, .038), h=(.155, .112, .057, .039)), hoof=.054)
    b.E('chest', (0, .36, 1.31), (.235, .36, .30), 6, .1).E('chest', (0, .42, 1.46), (.11, .28, .16), 14, .12).E('hips', (0, -.08, 1.25), (.245, .40, .26), 4, .12).E('hips', (0, -.5, 1.35), (.22, .27, .23), 8, .1).E('hips', (.09, -.6, 1.33), (.13, .17, .20), 20, .08).E('h1.L', (.135, -.5, 1.18), (.095, .17, .24), 20, .07).E('h2.L', (.145, -.47, .92), (.056, .07, .17), -55, .05).E('chest', (.14, .52, 1.28), (.085, .11, .22), 62, .07).E('f2.L', (.137, .45, .9), (.05, .062, .2), 0, .08).E('chest', (.08, .66, 1.23), (.09, .08, .13), 0, .07)
    b.C('neck1', (0, *N0), (0, *N1), .22, .135, .13, .64).C('neck2', (0, *N1), (0, *N2), .135, .105, .08, .72).C('neck1', (0, .62, 1.3), (0, .9, 1.9), .11, .07, .09, .7)
    h = Head(b, (1.13, 2.48), -46, 1.02); h.E(0, .10, -.01, (.098, .16, .115), k=.06).C((0, .12, -.03), (0, .42, -.015), .095, .062, .05, sx=.78).E(0, .47, -.03, (.062, .075, .066), k=.04).E(.055, .13, -.07, (.03, .12, .085), k=.05).E(0, .46, -.075, (.04, .055, .03), k=.025).eye(.083, .15, .03, .0205, '#b8801f', 1.55).E(.033, .515, -.012, (.012, .02, .014), k=.01, cut=True).C((0, .53, -.065), (.05, .43, -.062), .006, .005, .01, cut=True)
    for i in range(9): t = i / 9; a = lambda t: (.05 + .05 * t + .016 * np.sin(t * 13), .03 - .16 * t + .016 * np.cos(t * 13), .1 + .40 * t); h.C(a(t), a(t + 1 / 9), .03 * (1 - t * .75), .03 * (1 - (t + 1 / 9) * .75), .006)
    b.bone('ear.L', h.w(.06, -.03, .07), h.w(.16, -.08, .2), 'head'); h.C((.07, -.03, .07), (.125, -.06, .15), .024, .038, .02, 'ear.L').C((.125, -.06, .15), (.165, -.085, .24), .038, .007, .015, 'ear.L').C((.10, -.015, .1), (.15, -.05, .2), .016, .008, .01, 'ear.L', cut=True)
    for i in range(17): t = i / 16; q = np.array([.30, 1.58]) * (1 - t) + np.array([1.05, 2.56]) * t + np.array([.035, -.035]) * np.sin(t * 3.14); L_ = .16 + .09 * np.sin(t * 3.0) + .03 * (i % 2); d = np.array([-.86, .5]) * (1 - t * .5) + np.array([-.1, .5]) * t * .5; d /= np.hypot(*d); m = q + d * L_ * .55; e = q + d * L_ + np.array([-.02, .05]); bn = 'chest' if t < .12 else 'neck1' if t < .55 else 'neck2'; b.C(bn, (0, *q), (0, *m), .05, .036, .03, .55).C(bn, (0, *m), (0, *e), .036, .006, .015, .6)
    for i, (r0, r1) in enumerate(((.045, .035), (.035, .05), (.05, .065))): T = [(-.74, 1.5), (-.9, 1.3), (-.93, 1.05), (-.93, .8)]; b.C(f'tail{i + 1}', (0, *T[i]), (0, *T[i + 1]), r0, r1, .04)
    b.C('tail3', (0, -.93, .8), (0, -.9, .58), .065, .008, .03)
    ax = lambda f: 1.58 + (f - .30) * 1.31 - .08 * np.sin(np.clip((f - .3) / .75, 0, 1) * 3.14)
    def paint(p, n, N, M, F, S):
        x, f, u = p.T; hd = W(N, M, 'head', 'ear'); leg = np.minimum(1, W(N, M, 'f1', 'f2', 'f3', 'f4', 'h1', 'h2', 'h3', 'h4') * 2) * smooth(1.12, .98, u); nk = W(N, M, 'neck'); _, l, v = h.local(p); ph = (f + .12 * np.abs(x) + .25 * (u - 1.3)) * 31 * (1 - nk) + ((f - .5) * .55 + (u - 1.4) * .83) * 30 * nk; ph = ph * (1 - hd) + (l * 30 + 9 * v) * hd + fbm(p, .22) * 1.1; sn = np.sin(ph) * (1 - leg) + np.sin(u * 44 + fbm(p, .16)) * leg
        st = smooth(.1, .42, sn + .1 * S + .1 * fbm(p, .03)); gold = mix(hexc('#b9692a'), hexc('#e3a44d'), smooth(-1.6, 1.6, fbm(p, .35) + .4 * S)); cream = hexc('#f6e6c4'); c = mix(gold, cream, st * .95); rim = smooth(.0, .1, sn) * smooth(.26, .14, sn); c = mix(c, hexc('#6a3315'), rim * .6); c = mix(c, cream, smooth(-.35, -.85, n[:, 2]) * (1 - leg) * .8); c = mix(c, hexc('#3d1f16'), np.maximum(hd * smooth(.38, .46, l), smooth(.34, .2, u) * leg) * .92)
        up = ((u - ax(f)) * .61 + .0) * smooth(1.15, 1.05, f) * smooth(.14, .26, f); mane = smooth(.07, .05, np.abs(x)) * smooth(.015, .04, up) * W(N, M, 'neck', 'chest', 'head'); fl = mix(hexc('#a32a16'), hexc('#f0762a'), smooth(.02, .11, up + .008 * S)); fl = mix(fl, hexc('#ffd25a'), smooth(.1, .2, up + .01 * S)); c = mix(c, fl, mane); tc = W(N, M, 'tail2', 'tail3') * smooth(1.25, 1.05, u); c = mix(c, mix(hexc('#ffd25a'), hexc('#b8321a'), smooth(.62, .98, u + .02 * S)), tc); hn = hd * smooth(.13, .16, v) * smooth(.07, .04, l) * (1 - W(N, M, 'ear')) * smooth(.02, .035, np.abs(x)); c = mix(c, mix(hexc('#4a2a1a'), hexc('#f3c766'), smooth(-.3, .5, np.sin(v * 130 + l * 30))), hn); return mix(c, hexc('#2a1712'), smooth(.1, .08, u))
    b.paint, b.detail, b.scale, b.tris = paint, fur(.0055, .055, .9), .46, 7000; b.P = P; return b

# ---------- guardianes: uno por isla, despiertan cuando la fauna vuelve ----------
def hipomora():
    """Guardián de Juncalera: hipopótamo enorme con una charca de nenúfares a cuestas."""
    b = Body('hipomora', .0165); P = dict(shoulder=(.78, 1.0), elbow=(.62, .74), knee=(.68, .42), fet=(.66, .13), toe=(.80, 0), hip=(-.82, 1.05), stifle=(-.60, .74), hock=(-.84, .40), hfet=(-.80, .13), htoe=(-.66, 0), fx=.38, hx=.38, lk=.2, lk2=.08)
    spine(b, (-.9, 1.1), (.75, 1.1), (.95, 1.15), (1.38, 1.3), (2.05, .95), [(-1.38, 1.15), (-1.5, .9)], (0, 1.05)); quad(b, P, dict(f=(.26, .22, .175, .15), h=(.30, .235, .17, .15)), paw=(.18, .26))
    b.E('chest', (0, .42, 1.0), (.60, .78, .60), 2, .2).E('hips', (0, -.25, .92), (.70, .92, .60), 0, .2).E('hips', (0, -.92, 1.06), (.52, .46, .54), 8, .2).E('h1.L', (.36, -.84, .86), (.24, .34, .38), 8, .15).E('chest', (.36, .72, .92), (.22, .32, .42), 10, .15).E('chest', (0, .2, 1.42), (.34, .9, .2), 0, .25)
    b.C('neck1', (0, .8, 1.15), (0, 1.15, 1.24), .50, .44, .25, .95).C('neck2', (0, 1.12, 1.24), (0, 1.4, 1.28), .44, .36, .18, .95); [b.C('neck1', (.0, f, .74), (.30, f - .05, .96), .075, .05, .07) for f in (.98, 1.12)]
    h = Head(b, (1.38, 1.32), -22, 1.1); h.E(0, .04, -.02, (.29, .32, .27), k=.15).C((0, .15, -.05), (0, .5, -.07), .22, .2, .12, sx=1.05).E(0, .68, -.08, (.33, .22, .2), k=.12).E(.18, .72, -.04, (.15, .17, .16), k=.08).E(0, .42, -.24, (.26, .42, .11), k=.09).E(.17, .16, -.12, (.13, .2, .16), k=.1)
    h.E(.13, .8, .10, (.045, .055, .04), 30, .03).E(.13, .84, .12, (.02, .03, .02), 30, .008, cut=True).C((0, .9, -.17), (.27, .58, -.2), .012, .012, .02, cut=True).C((.27, .58, -.2), (.25, .22, -.16), .012, .009, .02, cut=True).E(.16, .1, .2, (.075, .09, .07), k=.05).eye(.2, .14, .2, .033, '#6a4a1c', 1.5)
    b.bone('ear.L', h.w(.17, -.12, .2), h.w(.24, -.2, .34), 'head'); h.E(.2, -.16, .28, (.05, .03, .07), 10, .03, 'ear.L').E(.205, -.135, .29, (.03, .02, .045), 10, .012, 'ear.L', cut=True); b.C('tail1', (0, -1.36, 1.15), (0, -1.5, .84), .07, .035, .08)
    L = [(0, .1, .24, 1), (.32, -.2, .19, .9), (-.30, -.32, .22, .9), (.05, -.62, .2, .95), (.30, .48, .17, .9), (-.28, .4, .18, .9)]; top = lambda x, f: 1.585 - .42 * x * x - .11 * (f + .05) ** 2
    for x, f, r, _ in L: b.E('chest' if f > 0 else 'hips', (x + 1e-5, f, top(x, f) + .03), (r, r, .026), -14 * (f + .05), .012, roll=-45 * x)
    for x, f, r in ((.0, .1, .085), (.05, -.62, .07), (-.28, .4, .06)):
        for j in range(6): a = j * 1.047; b.C('chest' if f > 0 else 'hips', (x + 1e-5, f, top(x, f) + .07), (x + 1e-5 + np.cos(a) * r, f + np.sin(a) * r, top(x, f) + .15), .026, .036, .01, .7)
    for x, f, t in ((.44, -.62, .34), (.36, -.78, .46), (.2, -.9, .38), (.46, .1, .3), (.40, .68, .36), (.16, .72, .28)): z = top(x, f) - .06; B_ = 'chest' if f > 0 else 'hips'; b.C(B_, (x, f, z), (x + .05, f - .04, z + t), .034, .024, .02).E(B_, (x + .055, f - .045, z + t + .05), (.036, .036, .085), k=.012)
    def paint(p, n, N, M, F, S):
        x, f, u = p.T; _, l, v = h.local(p); hd = W(N, M, 'head'); c = mix(hexc('#5f5560'), hexc('#84727a'), smooth(-1.4, 1.5, fbm(p, .45))); c = mix(c, hexc('#c48d86'), np.clip(smooth(-.1, -.75, n[:, 2]) * .8 + hd * smooth(.45, .75, l) * .45, 0, .9)); a, d2, _, _ = cells(p, .05, 2); c = mix(c, hexc('#3f3740'), smooth(.012, .002, d2 - a) * .5); up = u - top(x, f); back = W(N, M, 'chest', 'hips') * smooth(.55, .8, n[:, 2] + .15 * fbm(p, .12)) * (np.abs(f + .1) < 1.05); c = mix(c, mix(hexc('#35512a'), hexc('#7f9a45'), smooth(-1.2, 1.4, fbm(p, .07))), back * smooth(1.25, 1.42, u) * .92)
        lily = np.zeros(len(p)); vein = np.zeros(len(p))
        for a_, b_, r, _ in L: q = np.hypot(np.abs(x) - abs(a_), f - b_) if a_ else np.hypot(x, f - b_); lily = np.maximum(lily, (q < r * 1.02) * smooth(.014, .03, up)); vein = np.maximum(vein, (q < r) * smooth(.75, 1, np.cos(np.arctan2(f - b_, np.abs(x) - abs(a_)) * 9)))
        c = mix(c, mix(hexc('#4f9a4b'), hexc('#a4cf6a'), vein * .7), lily); fl = np.zeros(len(p)); bk = np.clip(W(N, M, 'chest', 'hips') * 1.5 - .3, 0, 1) * (f < .95)
        for a_, b_, r in ((.0, .1, .14), (.05, -.62, .12), (.28, .4, .11)): fl = np.maximum(fl, (np.hypot(np.abs(x) - a_, f - b_) < r) * smooth(.062, .075, up) * bk)
        c = mix(c, mix(hexc('#ffe9f1'), hexc('#ff8fbb'), smooth(.17, .07, up)), fl); reed = np.zeros(len(p)); cob = reed.copy()
        for a_, b_, t in ((.44, -.62, .34), (.36, -.78, .46), (.2, -.9, .38), (.46, .1, .3), (.40, .68, .36), (.16, .72, .28)): near = (np.hypot(np.abs(x) - a_ - .03, f - b_ + .02) < .085) * (u > top(a_, b_) + .03); reed = np.maximum(reed, near); cob = np.maximum(cob, near * (u > top(a_, b_) - .06 + t - .03))
        c = mix(c, mix(hexc('#4e7a2c'), hexc('#9dbb52'), smooth(0, .3, up)), reed); c = mix(c, hexc('#7a4a25'), cob); tip = np.maximum(smooth(.06, .05, u) * W(N, M, 'f4', 'h4') * smooth(.0, .1, n[:, 1]), 0); return mix(c, hexc('#cbb9a6'), tip * .8)
    b.skin = True; b.paint, b.detail, b.scale, b.tris = paint, dict(size=.03, length=.15, amp=.7), 1.05, 8000; b.P = P; return b

def rinobab():
    """Guardián de Tambor: rinoceronte de piel como tierra seca con un baobab en el lomo."""
    b = Body('rinobab', .0175); P = dict(shoulder=(.82, 1.25), elbow=(.66, .95), knee=(.72, .55), fet=(.70, .16), toe=(.84, 0), hip=(-.78, 1.32), stifle=(-.56, .95), hock=(-.84, .56), hfet=(-.80, .16), htoe=(-.66, 0), fx=.30, hx=.30, lk=.18, lk2=.07)
    spine(b, (-.85, 1.35), (.8, 1.4), (1.0, 1.42), (1.48, 1.3), (2.2, .78), [(-1.26, 1.4), (-1.42, 1.1), (-1.46, .8)], (0, 1.35)); quad(b, P, dict(f=(.25, .205, .145, .125), h=(.29, .215, .145, .125)), paw=(.155, .22))
    b.E('chest', (0, .5, 1.28), (.48, .68, .55), 2, .18).E('hips', (0, -.18, 1.18), (.56, .8, .52), 0, .2).E('hips', (0, -.85, 1.34), (.44, .42, .48), 8, .16).E('chest', (0, .82, 1.68), (.24, .42, .22), 4, .18).E('h1.L', (.28, -.8, 1.12), (.21, .32, .42), 8, .12).E('chest', (.30, .76, 1.15), (.19, .28, .42), 10, .12)
    for f, t in ((.36, 1), (-.52, -1)): b.C('chest' if f > 0 else 'hips', (.2, f, 1.78), (.54, f + .04 * t, 1.25), .035, .04, .09).C('chest' if f > 0 else 'hips', (.53, f + .04 * t, 1.25), (.40, f + .1 * t, .86), .04, .03, .09)
    b.C('neck1', (0, .9, 1.42), (0, 1.26, 1.38), .40, .31, .2, .85).C('neck2', (0, 1.24, 1.38), (0, 1.48, 1.3), .31, .25, .12, .9); [b.C('neck1', (0, f, 1.0), (.27, f + .06, 1.3), .07, .05, .05) for f in (1.06, 1.2)]
    h = Head(b, (1.48, 1.34), -36, 1.06); h.E(0, .06, -.02, (.2, .26, .21), k=.1).C((0, .1, -.05), (0, .62, -.08), .18, .135, .1).E(0, .7, -.11, (.145, .14, .135), k=.07).E(.1, .25, -.1, (.1, .24, .12), k=.08).E(0, .78, -.17, (.1, .07, .06), k=.04).C((0, .84, -.2), (.13, .6, -.2), .011, .01, .015, cut=True).E(.09, .78, -.04, (.022, .032, .025), k=.015, cut=True).eye(.17, .28, .05, .026, '#4a2c12', 1.7)
    H_ = [((0, .66, .04), (0, .74, .26), .1, .07), ((0, .74, .26), (0, .72, .5), .07, .04), ((0, .72, .5), (0, .62, .7), .04, .009), ((0, .4, .08), (0, .44, .24), .075, .045), ((0, .44, .24), (0, .42, .36), .045, .01)]; [h.C(p, q, r, t, .02) for p, q, r, t in H_]
    b.bone('ear.L', h.w(.14, -.08, .12), h.w(.22, -.16, .34), 'head'); h.C((.14, -.08, .13), (.19, -.13, .25), .035, .06, .02, 'ear.L', sx=.7).C((.19, -.13, .25), (.21, -.16, .36), .06, .012, .02, 'ear.L', sx=.7).C((.16, -.04, .16), (.2, -.1, .29), .018, .03, .01, 'ear.L', cut=True)
    b.C('tail1', (0, -1.24, 1.42), (0, -1.42, 1.1), .07, .035, .08).C('tail2', (0, -1.42, 1.1), (0, -1.46, .8), .035, .05, .03)
    R = lambda *q: b.C('hips', q[0], q[1], q[2], q[3], q[4] if len(q) > 4 else .05); R((0, -.3, 1.55), (0, -.3, 1.95), .24, .25, .12); R((0, -.3, 1.95), (0, -.3, 2.5), .25, .13, .1)
    for a in range(6): t = a * 1.047 + .3; R((1e-3 + np.cos(t) * .16, -.3 + np.sin(t) * .16, 1.76), (1e-3 + np.cos(t) * .46, -.3 + np.sin(t) * .52, 1.60), .08, .035, .06)
    BR = [(.0, .42, .28), (.4, .2, .32), (.38, -.24, .24), (.05, -.45, .3)]; 
    for x, f, z in BR: m = (x * .5 + 1e-5, -.3 + f * .5, 2.5 + z * .35); e = (x + 1e-5, -.3 + f, 2.5 + z); R((1e-5, -.3, 2.42), m, .1, .065, .05); R(m, e, .065, .03, .03); R(m, (x * 1.25 + 1e-5, -.3 + f * .7, 2.56 + z * 1.3), .04, .02, .02); [b.E('hips', (e[0] + dx, e[1] + dy, e[2] + .05 + dz), (.17, .17, .085), 0, .03) for dx, dy, dz in ((0, 0, .04), (.1, .08, 0), (-.05, -.1, .0))]
    def paint(p, n, N, M, F, S):
        x, f, u = p.T; _, l, v = h.local(p); hd = W(N, M, 'head'); c = mix(hexc('#8d6f54'), hexc('#b9946c'), smooth(-1.5, 1.5, fbm(p, .5))); a, d2, i, _ = cells(p + .03 * np.stack([fbm(p + o, .15) for o in (0, 3, 6)], -1), .17, 4); cr = smooth(.03, .006, d2 - a); c = mix(c, hexc('#4a3426'), cr * .85 * (1 - hd * .6)); c = mix(c, hexc('#d9b98a'), smooth(.3, .95, n[:, 2]) * (1 - cr) * .4); c = mix(c, hexc('#6a4c36'), smooth(.5, .1, u) * .55); hn = hd * np.maximum(smooth(.1, .17, v) * (np.abs(x) < .16) * (l > .3), 0); c = mix(c, mix(hexc('#3d3029'), hexc('#cdb893'), smooth(.12, .6, v + .03 * fbm(p, .04))), hn)
        tr = W(N, M, 'hips', 'chest') * smooth(1.68, 1.8, u) * (np.hypot(x, f + .3) < .95) * (f < .5); bark = mix(hexc('#6d5140'), hexc('#b08e70'), smooth(-1.1, 1.3, fbm(p * np.array([1, 1, .25]), .06))); c = mix(c, bark, tr); g = np.zeros(len(p))
        for x_, f_, z_ in BR: g = np.maximum(g, smooth(.33, .25, np.sqrt((np.abs(x) - x_) ** 2 + (f + .3 - f_) ** 2 + ((u - 2.57 - z_) * 1.9) ** 2)))
        leaf = mix(hexc('#4c6b28'), hexc('#a9bf52'), smooth(-1.1, 1.2, noise(p, .05) + .8 * n[:, 2])); c = mix(c, leaf, g * (u > 2.55)); return mix(c, hexc('#3b2c22'), W(N, M, 'tail2') * smooth(1.0, .85, u) * .9)
    b.skin = True; b.paint, b.detail, b.scale, b.tris = paint, dict(size=.035, length=.1, amp=.9), .95, 8500; b.P = P; return b

def ciervobrasa():
    """Guardián de Ceniza: gran ciervo de obsidiana con astas de brasa y melena de humo."""
    b = Body('ciervobrasa', .0125); P = dict(shoulder=(.56, 1.28), elbow=(.43, 1.08), knee=(.47, .62), fet=(.46, .16), toe=(.53, 0), hip=(-.52, 1.34), stifle=(-.37, 1.02), hock=(-.68, .66), hfet=(-.61, .16), htoe=(-.54, 0), fx=.14, hx=.145, lk=.06); N0, N1, N2 = (.5, 1.44), (.82, 1.82), (1.02, 2.18)
    spine(b, (-.55, 1.4), (.5, 1.4), N0, N2, (1.42, 1.9), [(-.78, 1.5), (-.9, 1.4)], (0, 1.38)); quad(b, P, dict(f=(.13, .095, .055, .037), h=(.165, .115, .057, .038)), hoof=.054)
    b.E('chest', (0, .36, 1.28), (.24, .38, .34), 6, .1).E('chest', (0, .42, 1.5), (.12, .3, .16), 10, .12).E('hips', (0, -.1, 1.28), (.225, .42, .26), 2, .12).E('hips', (0, -.52, 1.36), (.22, .27, .23), 8, .1).E('h1.L', (.135, -.52, 1.18), (.1, .18, .25), 20, .07).E('h2.L', (.145, -.48, .9), (.056, .075, .17), -55, .05).E('chest', (.14, .54, 1.28), (.088, .12, .23), 62, .07)
    b.C('neck1', (0, *N0), (0, *N1), .25, .17, .13, .7).C('neck2', (0, *N1), (0, *N2), .17, .12, .08, .75)
    for i in range(22): t = (i * .618) % 1; s_ = ((i % 3) - 1) * .09; q = np.array([.66, 1.22]) * (1 - t) + np.array([1.0, 1.86]) * t; b.C('neck1' if t < .6 else 'neck2', (s_ + 1e-5, q[0] - .06, q[1] + .03), (s_ * 1.3 + 1e-5, q[0] + .02, q[1] - .2), .055, .012, .035, .8)
    h = Head(b, (1.02, 2.2), -40, 1.02); h.E(0, .08, -.01, (.1, .15, .11), k=.06).C((0, .1, -.03), (0, .4, -.03), .088, .056, .05, sx=.85).E(0, .44, -.035, (.055, .07, .055), k=.04).E(.05, .12, -.065, (.035, .11, .075), k=.05).E(0, .5, -.02, (.036, .024, .028), k=.015).E(.026, .5, -.018, (.011, .016, .011), k=.008, cut=True).C((0, .5, -.07), (.05, .4, -.065), .006, .005, .01, cut=True).eye(.085, .14, .03, .0225, '#ff9a2a', 1.5)
    w_ = lambda x, d, e: (x, .766 * d - .643 * e, .643 * d + .766 * e); J_ = [(.05, .0, .10), (.17, -.16, .26), (.36, -.26, .46), (.50, -.20, .72), (.50, -.04, .98), (.40, .08, 1.16)]; R_ = (.044, .038, .034, .029, .023, .009)
    for i in range(5): h.C(w_(*J_[i]), w_(*J_[i + 1]), R_[i], R_[i + 1], .012)
    for a_, c_, r_ in (((.07, -.03, .14), (.13, .26, .22), .026), ((.15, -.14, .24), (.24, .14, .44), .025), ((.36, -.26, .46), (.36, .02, .66), .024), ((.38, -.26, .48), (.62, -.40, .62), .022), ((.50, -.20, .72), (.70, -.26, .92), .02), ((.50, -.12, .85), (.38, -.34, 1.02), .018), ((.50, -.04, .98), (.62, .06, 1.16), .017)): m_ = tuple((p + q) / 2 + o for p, q, o in zip(a_, c_, (0, .0, -.03))); h.C(w_(*a_), w_(*m_), r_, r_ * .72, .012).C(w_(*m_), w_(*c_), r_ * .72, .006, .006)
    b.bone('ear.L', h.w(.08, -.03, .06), h.w(.22, -.1, .12), 'head'); h.C((.08, -.03, .06), (.16, -.06, .1), .024, .042, .02, 'ear.L', sx=.9).C((.16, -.06, .1), (.24, -.1, .14), .042, .008, .015, 'ear.L', sx=.9).C((.12, -.02, .085), (.2, -.06, .125), .016, .012, .008, 'ear.L', cut=True); b.C('tail1', (0, -.76, 1.48), (0, -.9, 1.36), .05, .03, .05)
    def paint(p, n, N, M, F, S):
        x, f, u = p.T; _, l, v = h.local(p); hd = W(N, M, 'head'); ear = W(N, M, 'ear'); c = mix(hexc('#211d22'), hexc('#4a4248'), smooth(-1.8, 2, S + fbm(p, .3) * .8)); c = mix(c, hexc('#85797a'), np.clip(W(N, M, 'neck', 'chest') * smooth(.55, .8, f) * smooth(1.05, 1.3, u) * (1 - hd) * (.55 + .2 * np.tanh(S)), 0, .8)); q = p + .05 * np.stack([fbm(p + o, .14) for o in (0, 3, 6)], -1); a, d2, _, _ = cells(q, .21, 7); w = d2 - a; zone = np.clip(W(N, M, 'chest', 'hips') * smooth(1.15, 1.3, u) + W(N, M, 'f1', 'h1') * .9 + W(N, M, 'f3', 'h3', 'f4', 'h4') * .9, 0, 1) * (1 - hd); g1 = smooth(.03, .012, w) * zone; c = mix(c, hexc('#b3301a'), smooth(.055, .02, w) * zone * .75); c = mix(c, mix(hexc('#ff6a1e'), hexc('#ffd257'), smooth(.016, .004, w)), g1)
        hu = u - 2.2; an = hd * smooth(.13, .17, hu) * (1 - ear) * (np.abs(x) > .03); t = smooth(.15, 1.1, hu + .05 * fbm(p, .05)); hot = mix(hexc('#3a2420'), hexc('#e0481c'), smooth(.0, .5, t)); hot = mix(hot, hexc('#ffc24a'), smooth(.45, 1, t)); c = mix(c, hot, an); c = mix(c, hexc('#141114'), hd * smooth(.47, .49, l)); c = mix(c, hexc('#a8989a'), ear * smooth(.2, .6, n[:, 1]) * .6); return mix(c, hexc('#ff8a2c'), smooth(.07, .02, u) * .75)
    b.paint, b.detail, b.scale, b.tris = paint, fur(.006, .07, 1.0), 1.0, 8500; b.P = P; return b

def mamutclara():
    """Guardián de Banquisa: mamut de pelo largo blanco con colmillos de hielo en arco."""
    b = elefante(); b.name = 'mamutclara'; b.h = .0215; b.prims = [q for q in b.prims if not q['bone'].startswith('ear')]; h = Head(b, (1.38, 2.6), -38); E0 = np.array(h.w(.36, -.06, .1))
    b.E('ear.L', E0 + np.array([.05, -.1, -.05]), (.035, .13, .18), 0, .05, yaw=-25); h.E(0, -.12, .34, (.24, .26, .24), k=.14); b.E('chest', (0, .62, 2.72), (.3, .45, .28), 0, .25).E('hips', (0, -.75, 2.3), (.5, .55, .4), 14, .2)
    r = np.random.RandomState(4)
    for i in range(30): f = -1.15 + 2.1 * i / 29; z = 1.55 - .1 * np.cos(f * 2); x = .60 - .16 * abs(f) ** 2; bn = 'chest' if f > 0 else 'hips'; b.C(bn, (x, f, z), (x * .96, f - .06 + r.rand() * .08, z - .48 - r.rand() * .16), .12, .02, .07, .7)
    for i in range(8): f = .95 + .07 * i; b.C('neck1', (.18 - .01 * i, f, 1.95 + .03 * i), (.14, f + .02, 1.48 + .05 * i), .12, .02, .07)
    for i in range(7): a = i / 6 * 2 - 1; h.C((a * .17 + 1e-5, -.05, .52), (a * .25 + 1e-5, .26, .44 - .04 * abs(a)), .065, .015, .04)
    for nm, t in (('f3.L', .74), ('h3.L', -.86)): x = .38 if t > 0 else .36; [b.C(nm, (x + np.cos(k) * .17, t + np.sin(k) * .17, .62), (x + np.cos(k) * .23, t + np.sin(k) * .23, .2), .07, .015, .04) for k in np.arange(0, 6.2, .9)]
    b.tusk = [h.w(.2, .66, -.24), h.w(.42, 1.25, -.72), h.w(.52, 1.85, .1), h.w(.14, 1.62, .55)]
    def paint(p, n, N, M, F, S):
        x, f, u = p.T; _, l, v = h.local(p); c = mix(hexc('#a9b6c0'), hexc('#f1f1ea'), smooth(-2.6, 1.5, S * .9 + fbm(p, .35) * .7)); c = mix(c, hexc('#7f93a5'), smooth(1.45, 1.0, u) * W(N, M, 'chest', 'hips') * .5); c = mix(c, hexc('#fbfbf8'), smooth(.35, .9, n[:, 2]) * .7); tk = W(N, M, 'trunk'); c = mix(c, hexc('#8d8a93'), tk * .75 * smooth(-1, .6, S + .3)); c = mix(c, hexc('#8fd0e6'), W(N, M, 'chest', 'hips', 'neck1') * smooth(.9, 1.5, fbm(p + 4, .25)) * .45); c = mix(c, hexc('#8a7f86'), W(N, M, 'ear') * .5); return mix(c, hexc('#5f6a78'), W(N, M, 'f4', 'h4') * smooth(.16, .08, u) * .8)
    b.skin = False; b.paint, b.detail, b.scale, b.tris = paint, fur(.034, .42, 1.1), .8, 9000; return b

ALL = dict(capibara=capibara, flamenco=flamenco, cebra=cebra, tortuga=tortuga, zorro=zorro, jirafa=jirafa, pinguino=pinguino, oso=oso, elefante=elefante, plumabara=plumabara, musgon=musgon, cuellosol=cuellosol, hipomora=hipomora, rinobab=rinobab, ciervobrasa=ciervobrasa, mamutclara=mamutclara)
