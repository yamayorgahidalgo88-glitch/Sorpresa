"""Personas: cuerpo, cara, pelo y ropa esculpidos con el mismo motor que los animales. x = lado, f = delante, u = arriba (metros)."""
from anatomia import *
HC, HS = np.array([0, .012, 1.638]), 1.2                                     # centro y escala de la cabeza (un poco grande: se ve mejor en el móvil)
class Persona(Body):
    def __init__(s, name, **o): super().__init__(name, .0062); s.cur, s.pat, s.o = 'piel', {}, o; s.solo = False
    def _put(s, p):
        p['mat'] = s.cur
        if s.solo: s.prims.append(p); return s
        return super()._put(p)
    def m(s, n, color=None, kind=None, b=None):                                # material actual: nombre, color, tejido y segundo color
        s.cur = n
        if color: s.pat[n] = (hexc(color), kind or 'liso', hexc(b) if b else None)
        return s
    @staticmethod
    def dist(p, q):
        d = Body.dist(p, q); return np.maximum(d, q['hem'] - p[..., 2]) if 'hem' in q else d     # bajo recto de faldas y batas
    def hem(s, z, n=1):
        for q in s.prims[-n:]: q['hem'] = z
        return s
    def one(s, f, *a, **k): s.solo = True; f(*a, **k); s.solo = False; return s   # pieza sin espejo
    def hE(s, x, f, u, r, pitch=0, k=.02, **kw): return s.E('head', HC + np.array([x, f, u]) * HS, np.array(r) * HS, pitch, k, **kw)
    def hC(s, a, b, ra, rb, k=.01, **kw): return s.C('head', HC + np.array(a) * HS, HC + np.array(b) * HS, ra * HS, rb * HS, k, **kw)
    def mats(s, p):                                                            # qué material toca en cada punto
        n = []; D = []
        for q in s.prims:
            if q['cut']: continue
            d = s.dist(p, q)
            if q['mat'] in n: i = n.index(q['mat']); D[i] = np.minimum(D[i], d)
            else: n.append(q['mat']); D.append(d)
        return n, np.stack(D, -1)
def cuerpo(nombre, piel='#e0a67e', pelo='#4a2f22', corte='corto', arriba=('#f2695c', 'liso', None), manga=.5, abajo=('#35506f', 'vaquero', None), pierna='largo', zapato='#5a3a28', gorro=None, mujer=False, ancho=1., barriga=0., iris='#5a3a22', extra=(), cana=0, barba=False, chaqueta=None):
    b = Persona(nombre, corte=corte, barba=barba, mujer=mujer, cana=cana, iris=hexc(iris)); w = ancho
    b.m('piel', piel); b.pat['labio'] = (hexc(piel) * ([.86, .58, .58] if mujer else [.88, .68, .65]) + [.03, 0, 0], 'labio', None); b.pat['ojo'] = (np.ones(3), 'ojo', None); b.pat['pelo'] = (hexc(pelo), 'pelo', None)
    S, E, WR, HA = (.15 * w ** .6, -.005, 1.385), (.305, -.015, 1.185), (.43, .035, .985), (.475, .055, .905); hip, kn, an, toe = (.088, 0, .90), (.096, .012, .49), (.1, -.015, .085), (.118, .15, .03)
    for n, p, q, par in (('root', (0, 0, .95), (0, 0, 1.0), None), ('spine', (0, 0, 1.03), (0, 0, 1.2), 'root'), ('chest', (0, 0, 1.2), (0, 0, 1.44), 'spine'), ('neck', (0, -.01, 1.45), (0, 0, 1.55), 'chest'), ('head', (0, 0, 1.56), (0, 0, 1.8), 'neck'), ('arm.L', S, E, 'chest'), ('fore.L', E, WR, 'arm.L'), ('hand.L', WR, HA, 'fore.L'), ('leg.L', hip, kn, 'root'), ('shin.L', kn, an, 'leg.L'), ('foot.L', an, toe, 'shin.L')): b.bone(n, p, q, par)
    at = lambda p, q, t: tuple(np.array(p) * (1 - t) + np.array(q) * t)
    # ---- cabeza ----
    r_ = np.random.default_rng(sum(map(ord, nombre)) * 7); ja, na, pa = 1 + (r_.random(3) - .5) * [.16, .5, .6]          # cada cara es distinta: mandíbula, nariz y pómulos
    b.hE(0, -.012, .022, (.073, .092, .088)).hE(0, .02, -.04, ((.056 if not mujer else .053) * ja, .064, .07 * (2 - ja)), k=.03).hE(0, .062, -.096, (.022 if not mujer else .017, .016, .015), k=.03).hE(.034, .05, -.034, (.026 * pa ** .5, .026, .026), k=.025).hE(.018, .066, .024, (.032, .02, .013), k=.02)
    if not mujer: b.hE(.045, .018, -.072, (.016, .03, .02), k=.03)
    b.hE(.0315, .1, .001, (.019, .019, .0125), k=.014, cut=True)
    b.hC((0, .083, .008), (0, .1 + .005 * na, -.028), .0075, .0115 * na ** .5, k=.014).hE(.0105 * na ** .4, .091, -.033, (.0078 * na ** .5, .0115, .0078), k=.008)
    b.m('ojo').hE(.0315, .0705, .0, (.0172,) * 3, k=.002).m('piel').hE(.0315, .0715, .0095, (.0192, .0175, .0105), 8, k=.003).hE(.0315, .0705, -.0125, (.0182, .0165, .0085), k=.003)
    b.m('labio').hC((.004, .0808, -.0645), (.021, .0725, -.0668), .0042, .0018, k=.003).hC((0, .0795, -.0712), (.0165, .0725, -.0692), .005, .002, k=.003)
    b.m('piel').hE(.0745, -.006, -.006, (.0085, .019, .028), 12, k=.006).hE(.079, -.002, -.004, (.006, .01, .016), 12, k=.004, cut=True); b.C('neck', (0, -.018, 1.42), (0, -.008, 1.575), .056 if not mujer else .048, .054 if not mujer else .046, k=.03)
    # ---- manos ----
    d = np.array(HA) - np.array(WR); d /= np.linalg.norm(d); a = np.array([.3, .95, 0.]); a -= a @ d * d; a /= np.linalg.norm(a); W_ = np.array(WR); b.C('fore.L', E, WR, .041, .0265, k=.02); b.C('hand.L', W_, W_ + d * .05, .025, .027, k=.02)
    for j, l in ((-1.5, .060), (-.5, .074), (.5, .078), (1.5, .070)): o = W_ + d * .058 + a * j * .0145; c = np.array([-.018, 0, 0]); b.C('hand.L', o, o + d * l * .55 + c * .2, .0105, .0098, k=.006); b.C('hand.L', o + d * l * .55 + c * .2, o + d * l + c, .0098, .0078, k=.004)
    b.C('hand.L', W_ + d * .02 + a * .018, W_ + d * .06 + a * .044, .0125, .0085, k=.01)
    # ---- torso ----
    b.m('arriba', *arriba[:2], arriba[2]) if not chaqueta else b.m('camisa', *arriba[:2], arriba[2])
    bu = .0 if not mujer else 1.
    b.E('chest', (0, -.005, 1.3), (.158 * w, .108, .165), k=.06).E('spine', (0, .0, 1.12), ((.136 - .016 * bu) * w, .1, .14), k=.07).E('root', (0, -.002, .985), ((.15 + .012 * bu) * w, .112, .1), k=.06).E('chest', (.07 * w, -.014, 1.405), (.1, .052, .034), k=.05, roll=-16)
    if mujer: b.E('chest', (.06, .062, 1.285), (.056, .046, .055), k=.045)
    else: b.E('chest', (.065 * w, .062, 1.33), (.07, .03, .05), k=.06)
    if barriga: b.E('spine', (0, .05 + barriga * .03, 1.08), (.13 * w, .09 + barriga * .05, .12), k=.07)
    b.C('arm.L', S, E, .061, .049, k=.04)
    if manga > .5: b.C('fore.L', E, at(E, WR, min(.97, (manga - .5) * 2)), .051, .039 if manga > .9 else .046, k=.02)
    elif manga < .45: b.prims[-2:] = []; b.C('arm.L', S, at(S, E, manga * 2), .063, .058, k=.04); b.m('piel').C('arm.L', at(S, E, manga * 1.6), E, .047, .041, k=.004)
    c = b.pat['camisa' if chaqueta else 'arriba']; b.m('cuello'); b.pat['cuello'] = (c[0] * .86, 'liso', None); b.E('neck', (0, -.008, 1.445), (.072, .068, .018), 14, .008).m('piel').E('neck', (0, .0, 1.468), (.055, .05, .03), 14, .01)
    if chaqueta:                                                               # abierta por delante: se ve la camisa
        b.m('chaqueta', *chaqueta[:2], chaqueta[2]); L = chaqueta[3] if len(chaqueta) > 3 else .93; b.E('chest', (.082 * w, -.012, 1.29), (.098 * w, .125, .175), k=.012).E('spine', (.084 * w, -.008, 1.12), (.078 * w, .125, .16), k=.03).C('root', (.084 * w, -.004, 1.05), (.094 * w, -.004, L), .1, .118 if L < .85 else .104, k=.03, sx=.92).hem(L - .07, 2).E('chest', (0, -.06, 1.25), (.14 * w, .072, .2), k=.02).E('root', (0, -.05, 1.0), (.12 * w, .085, .1), k=.03)
        b.C('arm.L', S, E, .07, .056, k=.03).C('fore.L', E, at(E, WR, .93), .057, .047, k=.02).C('chest', (.03, .1, 1.24), (.07, .03, 1.45), .012, .018, k=.008)
    # ---- piernas ----
    b.m('abajo', *abajo[:2], abajo[2])
    if pierna == 'falda': b.C('root', (0, 0, 1.03), (0, .0, .60), .125 * w, .2, k=.03, sx=1.1).hem(.6).m('piel').C('leg.L', hip, kn, .072, .05, k=.02).C('shin.L', kn, an, .05, .031, k=.02).E('shin.L', (.098, -.03, .36), (.036, .042, .1), k=.03)
    else:
        b.E('root', (0, -.008, .93), (.148 * w, .112, .085), k=.03).E('root', (.07, -.055, .89), (.075, .065, .075), k=.05)
        if pierna == 'largo': b.C('leg.L', hip, kn, .087, .062, k=.03).C('shin.L', kn, (an[0], an[1], .1), .062, .052, k=.02).E('shin.L', (.098, -.02, .36), (.046, .05, .1), k=.03).E('shin.L', (.1, -.005, .085), (.056, .062, .028), k=.008)
        else: b.C('leg.L', hip, at(hip, kn, .85), .088, .077, k=.03).m('piel').C('leg.L', at(hip, kn, .6), kn, .057, .05, k=.004).C('shin.L', kn, an, .05, .032, k=.02).E('shin.L', (.098, -.03, .36), (.04, .045, .1), k=.03).E('leg.L', (.096, .03, .49), (.036, .032, .04), k=.02)
    b.m('cinto', '#3b2a20', 'cuero'); 
    if pierna != 'falda' and chaqueta: b.E('root', (0, 0, .995), (.151 * w, .118 + barriga * .02, .014), k=.004)
    b.m('zapato', zapato, 'cuero').C('foot.L', (.101, -.02, .075), (.108, .03, .055), .043, .042, k=.02).E('foot.L', (.113, .07, .035), (.045, .105, .036), 0, .02, yaw=-6).E('foot.L', (.101, -.035, .045), (.039, .045, .045), k=.02).m('suela', '#e9e0cf' if sum(hexc(zapato)) > 1.1 else '#2a211d', 'liso').E('foot.L', (.11, .035, .008), (.05, .142, .013), 0, .004, yaw=-6)
    # ---- pelo ----
    b.m('pelo'); cap = lambda g=0: b.hE(0, -.024, .036, (.081 + g, .091 + g, .086 + g), 10, k=.006)
    if corte == 'corto': cap(.002).hE(0, .045, .088, (.055, .035, .022), -14, k=.02).hE(.07, .0, .01, (.0095, .018, .03), k=.006)
    if corte == 'rizado': cap(.016).hE(.045, .0, .07, (.045, .07, .045), k=.03).hE(0, -.02, .105, (.045, .06, .045), k=.03).hE(.06, -.05, .02, (.04, .05, .06), k=.03).hE(0, .045, .095, (.055, .04, .03), k=.03)
    if corte == 'largo': cap(.006).hE(.065, -.025, -.03, (.026, .055, .085), 0, k=.025).hE(0, -.085, -.06, (.072, .035, .11), 0, k=.04).hE(.05, -.04, -.115, (.038, .05, .07), 0, k=.04).hE(.035, .05, .07, (.045, .034, .03), -25, k=.02)
    if corte == 'mono': cap(.003).hE(0, -.075, .115, (.038, .04, .036), k=.012).hE(.035, .045, .072, (.042, .03, .025), -25, k=.02)
    if corte == 'coleta': cap(.003).hE(.035, .045, .072, (.042, .03, .025), -25, k=.02).hC((0, -.1, .05), (0, -.155, .0), .02, .032, k=.02).hC((0, -.155, .0), (0, -.14, -.13), .032, .01, k=.02)
    if corte == 'trenza': cap(.004).hE(.035, .045, .07, (.042, .03, .025), -25, k=.02); [b.one(b.hE, .07 + .012 * i, -.01 + .012 * i, -.06 - .032 * i, (.021 - i * .0012, .019, .022), 20 * (-1) ** i, k=.006) for i in range(7)]
    if barba: b.hE(0, .03, -.072, (.058, .056, .05), k=.012).hC((0, .088, -.0505), (.026, .072, -.066), .0062, .005, k=.006).m('labio').hC((0, .0865, -.066), (.016, .08, -.066), .0062, .003, k=.003); b.m('pelo')
    # ---- gorros ----
    if gorro:
        t, c, c2 = gorro; b.m('gorro', c, {'paja': 'paja', 'lana': 'punto', 'piloto': 'cuero'}.get(t, 'liso'))
        if t == 'paja': b.hE(0, -.015, .078, (.15, .165, .0085), 6, k=.012).hE(0, -.02, .115, (.088, .1, .062), 6, k=.02).m('cinta', c2).hE(0, -.02, .094, (.092, .104, .013), 6, k=.003)
        if t == 'visera': b.hE(0, -.018, .07, (.086, .098, .075), 4, k=.01).hE(0, .1, .066, (.062, .06, .008), -14, k=.01).m('cinta', c2).hE(0, -.018, .147, (.012, .012, .006), k=.003)
        if t == 'lana': b.hE(0, -.02, .068, (.088, .1, .088), 10, k=.01).m('cinta', c2, 'punto').hE(0, -.014, .05, (.093, .104, .02), 12, k=.006).hE(0, -.045, .16, (.03, .03, .028), k=.004)
        if t == 'farera': b.hE(0, -.02, .088, (.09, .1, .05), 8, k=.01).hE(0, -.03, .125, (.102, .112, .028), 10, k=.02).m('cinta', c2).hE(0, -.014, .07, (.089, .1, .014), 8, k=.003).m('visera', '#22303f', 'cuero').hE(0, .088, .062, (.056, .05, .007), -22, k=.006).m('oro', '#e2b04a', 'metal').hE(0, .088, .093, (.014, .006, .014), k=.002)
        if t == 'piloto': b.hE(0, -.02, .04, (.085, .097, .092), 8, k=.01).hE(.073, .004, -.035, (.014, .03, .05), k=.012).m('goma', '#2a2422', 'cuero').hE(0, -.014, .067, (.088, .1, .01), 10, k=.003).m('oro', '#cf9c45', 'metal').hE(.035, .077, .083, (.029, .015, .025), 28, k=.004).m('vidrio', '#9fdbe2', 'vidrio').hE(.035, .084, .086, (.0225, .0125, .0188), 28, k=.002)
        if t == 'dama': b.hE(0, -.02, .094, (.21, .215, .0085), 4, k=.014).hE(0, -.022, .125, (.084, .095, .05), 4, k=.02).m('cinta', c2).hE(0, -.022, .104, (.088, .1, .014), 4, k=.003); [b.one(b.hE, .075 + .018 * i, .03 - .05 * i, .13 + .018 * i, (.014, .05, .026), 50 + 14 * i, k=.006) for i in range(3)]
    for x in extra:
        if x == 'mochila': b.m('mochila', '#4f7d5b', 'tela').E('chest', (0, -.165, 1.25), (.125, .075, .17), k=.02).E('chest', (0, -.225, 1.18), (.085, .035, .08), k=.01).m('correa', '#3b2a20', 'cuero').C('chest', (.09, .1, 1.2), (.1, .07, 1.4), .014, .014, k=.004).C('chest', (.1, .07, 1.4), (.095, -.07, 1.44), .014, .014, k=.004).C('spine', (.1, .09, 1.19), (.125, -.05, 1.08), .013, .012, k=.004)
        if x == 'bolso': b.m('bolso', '#a5693b', 'cuero'); b.one(b.E, 'root', (-.19, .01, .92), (.035, .09, .075), k=.01); [b.one(b.C, 'chest', *q, .0095, .0095, k=.003) for q in (((-.17, .04, 1.0), (-.03, .125, 1.22)), ((-.03, .125, 1.22), (.1, .065, 1.44)), ((-.17, -.03, 1.0), (-.03, -.125, 1.25)), ((-.03, -.125, 1.25), (.1, -.05, 1.45)))]
        if x == 'camara': b.m('camara', '#25272b', 'metal').E('chest', (0, .15, 1.16), (.042, .024, .03), k=.004).one(b.C, 'chest', (0, .16, 1.16), (0, .195, 1.16), .02, .022, k=.003); b.m('correa', '#8a3a30', 'cuero').C('chest', (.035, .135, 1.18), (.085, .06, 1.43), .007, .007, k=.003)
        if x == 'panuelo': b.m('panuelo', '#f3e4c2', 'cuadros', '#d9654f').E('neck', (0, .0, 1.462), (.08, .078, .026), 10, .01).E('chest', (0, .09, 1.415), (.035, .02, .045), 20, .015)
        if x == 'bufanda': b.m('panuelo', '#e2b04a', 'punto').E('neck', (0, .0, 1.468), (.088, .084, .034), 8, .012); b.one(b.C, 'chest', (.045, .095, 1.44), (.07, .125, 1.24), .026, .03, k=.01)
        if x == 'gafas': b.m('montura', '#2b2220', 'metal').hC((.0115, .094, .002), (.0195, .094, -.0135), .0026, .0026, k=.001); P = [(.0325 + .0195 * np.cos(t), .0945 - .006 * abs(np.cos(t)) * (np.cos(t) > 0), .0005 + .0165 * np.sin(t)) for t in np.linspace(0, 2 * np.pi, 13)]; b.prims[-2:] = []; [b.hC(p, q, .0028, .0028, k=.001) for p, q in zip(P, P[1:])]; b.hC((0, .1, .004), (.013, .096, .004), .0026, .0026, k=.001).hC((.052, .0885, .003), (.078, .0, .008), .0026, .0026, k=.001)
        if x == 'fonendo': b.m('goma2', '#2f6f72', 'liso').C('chest', (.055, .115, 1.3), (.075, .05, 1.455), .0085, .0085, k=.003).C('chest', (.055, .115, 1.3), (.0, .135, 1.2), .0085, .0085, k=.003).m('oro', '#c9ced2', 'metal').E('chest', (0, .14, 1.185), (.018, .01, .018), k=.002)
        if x == 'collar': b.m('perlas', '#f6efe6', 'vidrio'); [b.E('chest', (np.sin(t) * .068, .062 + np.cos(t) * .045, 1.432 - np.cos(t) * .035), (.0105,) * 3, k=.001) for t in np.linspace(.12, 1.7, 7)]
    return b
G = dict(
  nara=lambda: cuerpo('nara', '#a86a45', '#2b1d1a', 'trenza', ('#f0e6d2', 'rayas', '#2f5377'), .95, ('#2f4a68', 'vaquero', None), 'largo', '#6b4226', ('farera', '#d85c4b', '#f6efe0'), True, iris='#3b2416', chaqueta=('#274a72', 'tela', None, .9)),
  tomasin=lambda: cuerpo('tomasin', '#efc09c', '#b8562a', 'rizado', ('#e9b94a', 'cuadros', '#c98a2b'), .95, ('#6d6350', 'tela', None), 'largo', '#57402f', None, iris='#4c7a5a', chaqueta=('#f2f0ea', 'tela', None, .72), extra=('gafas', 'fonendo')),
  bruna=lambda: cuerpo('bruna', '#74482f', '#1d1412', 'corto', ('#e8d9b8', 'liso', None), .95, ('#7d6a48', 'tela', None), 'largo', '#4a3020', ('piloto', '#7d4a2b', None), True, iris='#2e1c12', chaqueta=('#a8602c', 'cuero', None, .97), extra=('bufanda',)),
  ortiga=lambda: cuerpo('ortiga', '#ecccb9', '#cfc9d2', 'mono', ('#5d2a58', 'liso', None), .95, ('#4c2149', 'tela', None), 'falda', '#2c1a2a', ('dama', '#3b2145', '#3f8f6a'), True, iris='#4a6a7a', chaqueta=('#6e3468', 'tela', None, .9), extra=('collar',)),
  v0=lambda: cuerpo('v0', '#eab992', '#4a2f22', 'corto', ('#dd5b4d', 'flores', '#fbe9c8'), .42, ('#d8c7a0', 'tela', None), 'corto', '#8a5a35', ('paja', '#dcb567', '#b5483c'), barriga=.9, ancho=1.08, extra=('camara',)),
  v1=lambda: cuerpo('v1', '#8a5838', '#1c1413', 'rizado', ('#1f8f8c', 'liso', None), .42, ('#3f5d86', 'vaquero', None), 'largo', '#e6e1d8', ('visera', '#e0604f', '#f6efe0'), extra=('mochila',)),
  v2=lambda: cuerpo('v2', '#d69c6e', '#5b3320', 'mono', ('#f0b93f', 'liso', None), .42, ('#f0b93f', 'flores', '#fff3da'), 'falda', '#b0532f', None, True, extra=('bolso',)),
  v3=lambda: cuerpo('v3', '#c08458', '#241a1c', 'largo', ('#a658a8', 'rayas', '#f0dff0'), .7, ('#33506f', 'vaquero', None), 'largo', '#efe7dc', None, True),
  v4=lambda: cuerpo('v4', '#f1c9ab', '#c8943f', 'corto', ('#3b78b8', 'cuadros', '#dfe9f2'), .95, ('#5a5f52', 'tela', None), 'largo', '#57402f', ('visera', '#274a72', '#e2b04a'), barba=True, ancho=1.05),
  v5=lambda: cuerpo('v5', '#5d3a28', '#171112', 'corto', ('#f2ead9', 'rayas', '#1f8f8c'), .42, ('#b98d54', 'tela', None), 'corto', '#3a2a22', ('paja', '#e6c684', '#1f8f8c'), extra=('bolso',)),
  v6=lambda: cuerpo('v6', '#eebd98', '#a8452a', 'coleta', ('#5a9e52', 'liso', None), .42, ('#e8dcc2', 'tela', None), 'corto', '#d4604f', None, True, iris='#4f7a5a', extra=('mochila',)),
  v7=lambda: cuerpo('v7', '#d4a37c', '#b9b4b0', 'mono', ('#ef8fa0', 'punto', None), .95, ('#4d4a63', 'tela', None), 'falda', '#4a3430', None, True, ancho=1.08, cana=1, extra=('gafas', 'panuelo')))
LARGO = dict(nara=5200, tomasin=5600, bruna=5200, ortiga=5600)
ALTO = dict(nara=.540, tomasin=.562, bruna=.540, ortiga=.558, v0=.540, v1=.558, v2=.513, v3=.522, v4=.567, v5=.558, v6=.495, v7=.491)

def pintar(b, p, n, F):
    """Color y relieve de cada punto de la piel."""
    N, D = b.mats(p); I = D.argmin(1); col = np.zeros((len(p), 3)); H = np.zeros(len(p)); q = (p - HC) / HS; ax = np.abs(q[:, 0]); g = fbm(p, .05); fine = noise(p, .006); St = None
    for i, nm in enumerate(N):
        s = I == i
        if not s.any(): continue
        c, kind, c2 = b.pat[nm]; P = p[s]; k = np.repeat(c[None], s.sum(), 0); h = np.zeros(s.sum()); ang = np.arctan2(P[:, 0], P[:, 1] + .02)
        sleeve = np.abs(P[:, 0]) > .2; v = np.where(sleeve, -np.abs(P[:, 0]) * .62 + P[:, 2] * .78, P[:, 2]); u = np.where(sleeve, np.abs(P[:, 0]) * .78 + P[:, 2] * .62, ang * .15)
        if kind == 'rayas': k = mix(k, c2, smooth(-.15, .15, np.sin(v * 2 * np.pi / .052)))
        if kind == 'cuadros': k = mix(mix(k, c2, .55 * smooth(-.1, .1, np.sin(v * 2 * np.pi / .07))), c2, .55 * smooth(-.1, .1, np.sin(u * 2 * np.pi / .07)))
        if kind == 'flores':
            a, e, idx, pts = cells(P, .062, 4, .6); r = P - pts[idx]; pet = a < .30 + .07 * np.cos(5 * np.arctan2(r[:, 0] + r[:, 1], r[:, 2])); k = mix(k, c2, pet * 1.); k = mix(k, hexc('#e8a93a'), (a < .11) * 1.); lf = cells(P, .05, 9, .8)[0]; k = mix(k, hexc('#3f7f56'), ((lf < .17) & ~pet) * .9)
        if kind in ('liso', 'rayas', 'cuadros', 'flores', 'tela', 'vaquero', 'punto'):
            fold = (1 - np.abs(noise(P * [1, 1, .55], .075))) ** 3 * .5 + .5 * (1 - np.abs(noise(P * [1, 1, 1.6], .05, 3))) ** 4; j = np.zeros(len(P))          # arrugas: más en codos, cintura, corvas y tobillos
            for c0, r0 in (((.305, -.03, 1.185), .09), ((.096, -.03, .49), .1), ((.1, 0, .13), .07), ((.088, .07, .88), .08), ((.13, .03, 1.38), .08)): j = np.maximum(j, np.exp(-(((np.abs(P[:, 0]) - c0[0]) ** 2 + (P[:, 1] - c0[1]) ** 2 + (P[:, 2] - c0[2]) ** 2) / r0 ** 2)))
            j = np.maximum(j, np.exp(-((P[:, 2] - 1.03) / .05) ** 2) * (np.abs(P[:, 0]) < .2)); h += fold * (.0022 + .0075 * j); k = k * (1 + .12 * (fold - .42) * (.5 + j))[:, None]; h += .0004 * noise(P, .0045)
        if kind == 'vaquero': tw = np.sin((P[:, 0] + P[:, 2] * 1.3 + P[:, 1]) * 900); k = k * (1 + .07 * tw + .13 * noise(P, .02))[:, None]; fade = np.exp(-((P[:, 2] - .66) / .13) ** 2) * smooth(.0, .07, P[:, 1]); k = mix(k, k * 1.45 + .06, fade * .6); seam = np.abs(P[:, 1] + .005) < .0035; k = mix(k, hexc('#c98f45') * .9, seam * (np.sin(P[:, 2] * 700) > 0) * .8)
        if kind == 'tela': k = k * (1 + .02 * noise(P, .012) + .04 * np.sin(P[:, 2] * 1100) * np.sin((P[:, 0] + P[:, 1]) * 1100))[:, None]
        if kind == 'punto': rib = np.sin(np.where(nm == 'cinta', ang * 46, u * 480)); h += .0022 * rib; k = k * (1 + .1 * rib + .06 * np.sin(v * 420))[:, None]
        if kind == 'cuero': cr = cells(P, .012, 2)[0]; h += .0006 * cr; k = k * (1 + .16 * noise(P, .05) - .1 * cr)[:, None]; k = mix(k, k * 1.5 + .05, .35 * smooth(.6, 1.6, noise(P, .03, 4)))
        if kind == 'paja': wv = np.sin(ang * 90) * np.sin((np.hypot(P[:, 0], P[:, 1]) + P[:, 2]) * 560); h += .0013 * wv; k = k * (1 + .17 * wv + .1 * noise(P, .02))[:, None]
        if kind == 'metal': k = k * (1 + .25 * n[s][:, 2] + .08 * noise(P, .01))[:, None]
        if kind == 'vidrio': k = mix(k, [1, 1, 1], .6 * smooth(.45, .9, n[s] @ np.array([-.35, .55, .75]))) * (.75 + .25 * n[s][:, 2:])
        if kind == 'pelo':
            f = F[s] * 0 + [0, -.35, -1.]; cu = b.o['corte'] == 'rizado'
            if nm == 'pelo' and cu: a, e, *_ = cells(P, .027, 5); h += .012 * (1 - a) ** 1; k = k * (.72 + .42 * (1 - a))[:, None]; sz = .006
            else: sz = .0045
            f[:, 0] += np.sign(P[:, 0]) * .3; f[:, 1] += smooth(1.72, 1.82, P[:, 2]) * -.9; t = strands(P, n[s], f, sz, .09, 9); big = strands(P, n[s], f, .014, .12, 7); k = k * (1 + .24 * t + .2 * big)[:, None]; k = mix(k, k * 1.35 + .05, .5 * smooth(.3, 1, n[s][:, 2]) * smooth(0, 1.2, big)); h += .0016 * t + .0035 * big
            if b.o['cana']: k = k * .95
        if kind == 'labio': k = k * (1 + .08 * noise(P * [3, 1, 1], .008))[:, None]
        if kind == 'ojo':
            Q = q[s]; d = np.stack([ax[s] - .0305, Q[:, 2] + .0005], -1); r = np.hypot(d[:, 0], d[:, 1]); ir = b.o['iris']; k = np.repeat(np.array([[.93, .92, .90]]), len(P), 0) * (1 - .25 * smooth(.008, .016, np.abs(d[:, 0])))[:, None]; k = mix(k, ir * .45, smooth(.0094, .0086, r)); k = mix(k, ir * (1.25 - .5 * smooth(0, .007, d[:, 1]))[:, None], smooth(.0082, .0074, r)); k = mix(k, [.02, .02, .02], smooth(.0046, .004, r)); gl = np.hypot(Q[:, 0] * np.sign(Q[:, 0]) - .0305 + .003 * np.sign(Q[:, 0]), d[:, 1] - .0035); k = mix(k, [1, 1, 1], smooth(.0025, .0018, gl)); k = k * (1 - .45 * smooth(.003, .0095, d[:, 1]))[:, None]
        if nm == 'piel':
            Q, A = q[s], ax[s]; head = P[:, 2] > 1.53; G_ = lambda x, f, u, r: np.exp(-((A - x) ** 2 + (Q[:, 1] - f) ** 2 + (Q[:, 2] - u) ** 2) / r ** 2) * head; k = k * (1 + .012 * g[s] + .01 * fine[s])[:, None]; red = .34 * G_(.042, .07, -.034, .022) + .32 * G_(0, .105, -.03, .012) + .3 * G_(.078, 0, 0, .03) + .22 * np.exp(-((np.abs(P[:, 0]) - .5) / .045) ** 2); k = k * (1 - red[:, None] * [.02, .30, .32]); k = k * (1 - .30 * G_(.0315, .088, .013, .010) - .14 * G_(.0315, .085, -.016, .011))[:, None]
            lash = np.exp(-(((Q[:, 2] - .0012 + ((A - .0315) * 22) ** 2 * .018) / .0021) ** 2)) * (np.abs(A - .0315) < .0185) * (Q[:, 1] > .07) * head; k = mix(k, [.07, .04, .035], np.clip(lash * (1. if b.o['mujer'] else .75), 0, 1)); hr = b.pat['pelo'][0] * .75
            by = .0265 - ((A - .031) * 30) ** 2 * .0065 + (A - .03) * .08; brow = smooth(.0052 if not b.o['mujer'] else .0036, .0022, np.abs(Q[:, 2] - by)) * smooth(.0125, .016, A) * smooth(.053, .046, A) * (Q[:, 1] > .05) * head; k = mix(k, hr, brow * .88)
            if not b.o['mujer']: st = smooth(-.045, -.07, Q[:, 2]) * smooth(0, .04, Q[:, 1]) * head; k = mix(k, k * .8 + hr * .05, .5 * st)
            no = np.exp(-(((A - .0075) / .0035) ** 2 + ((Q[:, 2] + .0385) / .0028) ** 2)) * (Q[:, 1] > .088) * head; k = mix(k, k * .35, no); h += .0003 * fine[s]; kn_ = np.exp(-((np.linalg.norm(P - np.array([0, 0, 0]), axis=1) * 0 + P[:, 2] - .49) / .03) ** 2); k = k * (1 - .08 * kn_)[:, None]
        col[s], H[s] = k, h
    srt = np.sort(D, 1); edge = np.exp(-((srt[:, 1] - srt[:, 0]) / .006) ** 2); soft = np.isin(I, [i for i, n_ in enumerate(N) if n_ in ('ojo', 'labio')]) | ((np.abs(q[:, 2]) < .03) & (q[:, 1] > .06) & (p[:, 2] > 1.53) & np.isin(I, [i for i, n_ in enumerate(N) if n_ == 'piel'])); return col * (1 - .30 * edge * ~soft)[:, None], H
