# Alarga hacia abajo los fondos con suelo de baldosas: encuentra la perspectiva de la cuadrícula y sigue poniendo baldosas del propio dibujo.
# python3.11 tools/fondos/alarga.py <carpeta con nombre.png> <salida> [nombres]   (recortes ampliados ×2 con Real-ESRGAN)
import sys, os, numpy as np, cv2
from scipy.optimize import minimize
from scipy.ndimage import map_coordinates
E = .668   # medidas a ojo sobre la hoja de trabajo: filas (y) y columnas (x en la fila de referencia), se afinan solas
F = {'taller': dict(f=(131, 168, 220, 281), r=220, c=(130, 251, 375, 500), alto=1.54),
     'cavidad': dict(f=(132, 170, 221, 283), r=221, c=(115, 250, 370, 492), ys=(255, 330, 423), alto=1.54),
     'cavidadsin': dict(f=(138, 176, 225), r=225, c=(130, 252, 373, 495), alto=1.54),
     'zootaquilla': dict(f=(107, 136, 175, 226), r=226, c=(120, 248, 376, 505), no=((0, 90), (850, 934)), alto=1.54),
     'zoonoche': dict(f=(111, 146, 191, 255), r=191, c=(110, 248, 378, 505), alto=1.54),
     'zoopiscina': dict(f=(135, 184, 256), r=184, c=(107, 248, 376, 502), cb=(101, 352, 577, 826), ct=(180, 372, 562, 748), alto=1.54)}
# medidos a mano en el recorte ampliado: Y las dos últimas filas; cb/ct las 4 juntas verticales abajo del todo y en la primera fila; lados: por dónde sigue la nieve o la hierba (y desde el borde, x)
F.update({'refugiobosque': dict(Y=(847, 927), cb=(-50, 328, 707, 1085), ct=(100, 385, 668, 950), no=((0, 230), (680, 1022)), tex=(1,), alto=1.54, baja=(.95, .92, .9),
              hierba=(((0, 140), (50, 128), (110, 60), (165, -30)), ((0, 692), (40, 690), (100, 740), (150, 830), (215, 850), (290, 930), (360, 1040)))),
          'nievejuego': dict(Y=(846, 928), cb=(112, 352, 728, 953), ct=(217, 391, 673, 866), no=((0, 150), (860, 1022)), alto=1.54, aj=1, baja=(.94, .95, .98), duro=(868, 1022), tex=(0, 1), nieve=(((0, 118), (60, 105), (130, 40), (190, -40)),)),
          'campmerc': dict(Y=(846, 935), cb=(118, 332, 734, 942), ct=(204, 378, 681, 865), no=((0, 150), (820, 1022)), alto=1.54, aj=1, baja=(.86, .86, .92), tex=(0, 1), nieve=(((0, 128), (60, 110), (130, 40), (190, -40)),)),
          'valle': dict(Y=(880, 942), cb=(180, 383, 674, 878), ct=(266, 416, 636, 795), no=((0, 170), (890, 1020)), alto=1.54, aj=1, baja=(.94, .95, .98), nieve=(((0, 158), (60, 140), (140, 60), (210, -40)), ((0, 900), (60, 935), (120, 1050)))),
          'copasnieve': dict(Y=(876, 960), cb=(190, 462, 764, 995), ct=(257, 476, 711, 923), no=((880, 1020),), tex=(0, 1), alto=1.54, aj=1, baja=(.94, .95, .98), nieve=()),
          'circuito': dict(Y=(820, 913), cb=(40, 405, 612, 950), ct=(205, 437, 583, 815), no=((0, 195), (830, 1022)), tex=(0, 2), raya=1, alto=1.54, baja=(.95, .93, .95)),
          'sala': dict(Y=(822, 903), cb=(28, 270, 670, 965), ct=(192, 368, 615, 822), alto=1.8, baja=(.85, .82, .86)),
          'cripta': dict(Y=(825, 905), cb=(120, 415, 610, 835), ct=(261, 452, 573, 720), alto=1.54, baja=(.82, .85, .88)),
          'inframundo': dict(Y=(858, 942), cb=(-58, 340, 738, 1136), ct=(112, 392, 674, 956), no=((0, 190), (840, 1022)), tex=(1,), alto=1.54, baja=(.88, .85, .9)),
          'barpared': dict(Y=(835, 905), cb=(88, 370, 655, 920), ct=(223, 414, 614, 805), alto=1.8, baja=(.8, .78, .84)),
          'dianas': dict(Y=(823, 898), cb=(110, 415, 737, 1042), ct=(217, 456, 694, 926), alto=1.55, aj=1, baja=(.94, .95, .98))})
def ajusta(im, d):
    H, W = im.shape[:2]; y0 = int(H*.62); g = cv2.cvtColor(im, cv2.COLOR_RGB2GRAY).astype(np.float32); valle = cv2.GaussianBlur(g, (0, 0), 9)-cv2.GaussianBlur(g, (0, 0), 1.6)
    Y = np.array(d['f'])/E+y0; X = np.array(d['c'])/E; yr = d['r']/E+y0; n = len(Y); k = np.arange(n)
    mejor = min(np.arange(-200, Y[0]-60, 2), key=lambda h: np.abs(1/np.polyval(np.polyfit(k, 1/(Y-h), 1), k)-(Y-h)).sum()) if n > 3 else None
    def pinta(p):   # p: horizonte, a, b (1/(y-h)=a-b·k), xv, paso, desfase
        h, a, b, xv, s, o = p; pts = []
        for i in range(n):
            y = h+1/(a-b*i)
            if y0 < y < H-2: xs = np.linspace(W*.22, W*.78, 160); pts.append((xs, np.full(160, y)))
        for j in range(4):
            ys = np.linspace(Y[-2]-20, H-4, 120); pts.append((xv+(ys-h)*s*(j+o), ys))
        return pts
    def coste(p):
        v = 0
        for xs, ys in pinta(p):
            q = cv2.remap(valle, xs.astype(np.float32)[None], np.float32(ys)[None], cv2.INTER_LINEAR, borderValue=0); v += np.clip(q, -4, 14).mean()
        return -v
    res = None
    for h in ([mejor] if mejor is not None else [])+[y0-x for x in (180, 260, 340, 420)]:
        q = np.polyfit(k, 1/(Y-h), 1); paso = np.diff(X).mean()/(yr-h)
        for xv in (W*.47, W*.5, W*.53):
            o = (X[0]-xv)/((yr-h)*paso); p = np.array([h, q[1], -q[0], xv, paso, o]); esc = np.array([30, q[1]*.03, -q[0]*.06, 14, paso*.03, .06])
            r = minimize(lambda z: coste(p+z*esc), np.zeros(6), method='Nelder-Mead', options=dict(maxiter=900, initial_simplex=np.vstack([np.zeros(6), np.eye(6)])))
            if res is None or r.fun < res[0]: res = (r.fun, p+r.x*esc)
    return res[1], pinta, res[0]
def suelo(im, p, d, k):
    """devuelve la imagen alargada: baldosas nuevas con la textura, las juntas y el color de las que ya hay"""
    H, W = im.shape[:2]; h, a, b, xv, s, o = p if p is not None else [0]*6; T = int(W*d['alto']); g = cv2.cvtColor(im, cv2.COLOR_RGB2GRAY).astype(np.float32); val = cv2.GaussianBlur(g, (0, 0), 9)-cv2.GaussianBlur(g, (0, 0), 1.6)
    ys = d['Y'] if 'Y' in d else [h+1/(a-b*i) for i in range(len(d['f']))]
    if 'ys' in d: ys = [y+int(H*.62) for y in d['ys']]
    def afina(y): c = range(int(y)-9, min(H-1, int(y)+10)); return max(c, key=lambda q: np.median(val[q, int(W*.25):int(W*.75)]))
    y1, y2 = afina(ys[-2]), afina(ys[-1]); yb, yt = H-5, y1+14; L = []
    for j in range(4):   # cada junta vertical, por separado
        xb, xt = (xv+(yb-h)*s*(j+o), xv+(yt-h)*s*(j+o)) if 'cb' not in d else (d['cb'][j], d['ct'][j]); yy = np.linspace(yt, yb, 60); m = None
        for db in range(-16, 17, 2):
            for dt in range(-16, 17, 2):
                xx = np.linspace(xt+dt, xb+db, 60); q = np.clip(cv2.remap(val, np.float32(xx)[None], np.float32(yy)[None], cv2.INTER_LINEAR), -4, 14).mean()-.004*(abs(db)+abs(dt))
                if m is None or q > m[0]: m = (q, xb+db, xt+dt)
        L.append(((m[1]-m[2])/(yb-yt), m[1]))
    X = lambda j, y: L[j][1]+(y-yb)*L[j][0]
    # punto de fuga según las juntas ya afinadas; las filas siguen desde las dos últimas
    M = np.array([[1, -l[0]] for l in L]); hx = np.linalg.lstsq(M, np.array([l[1]-l[0]*yb for l in L]), rcond=None)[0]; hh = hx[1]
    paso = 1/(y1-hh)-1/(y2-hh); fila = [y1, y2]
    while fila[-1] < T+5: fila.append(hh+1/max(1e-4, 1/(fila[-1]-hh)-paso))
    print(k, 'horizonte', round(hh), 'filas', np.round(fila).astype(int), flush=True)
    yy, xx = np.mgrid[y2-2:T, 0:W].astype(np.float32); lin = np.stack([X(j, yy) for j in range(4)]); an = (lin[3]-lin[0])/3
    U = np.where(xx < lin[0], (xx-lin[0])/an, np.where(xx < lin[1], (xx-lin[0])/(lin[1]-lin[0]), np.where(xx < lin[2], 1+(xx-lin[1])/(lin[2]-lin[1]), np.where(xx < lin[3], 2+(xx-lin[2])/(lin[3]-lin[2]), 3+(xx-lin[3])/an))))
    inv = 1/(np.array(fila)-hh); V = np.interp(yy, fila, np.arange(len(fila)))   # dentro de la fila, en perspectiva
    for r in range(len(fila)-1):
        q = (yy >= fila[r]) & (yy < fila[r+1]); V[q] = r+(inv[r]-1/(yy[q]-hh))/(inv[r]-inv[r+1])
    J, R = np.floor(U).astype(int), np.floor(V).astype(int); u, v = U-J, V-R; A = im.astype(np.float32)
    # textura de las tres baldosas enteras, sin su color
    N = 260; gu, gv = np.meshgrid((np.arange(N)+.5)/N, (np.arange(N)+.5)/N); tex = []
    for j in range(3):
        y = hh+1/(1/(y1-hh)*(1-gv)+1/(y2-hh)*gv); x = X(j, y)*(1-gu)+X(j+1, y)*gu; t = cv2.remap(A, np.float32(x), np.float32(y), cv2.INTER_CUBIC)
        c = slice(40, N-40); B = np.stack([np.ones(N*N), gu.ravel()-.5, gv.ravel()-.5], 1); m = np.zeros((N, N), bool); m[c, c] = True
        co = np.linalg.lstsq(B[m.ravel()], t[m], rcond=None)[0]; tex.append(t/np.maximum((B@co).reshape(N, N, 3), 8))
        if 'raya' in d and j == 0: liso = np.median(t[60:200, 150:230], (0, 1))
        if 'raya' in d and j == 1: raya = t/liso
    # color: el del suelo junto al borde, con la misma caída hacia los lados
    franja = A[H-26:H-6].mean(0); limpio = np.ones(W, bool)
    for j in range(-3, 7): limpio &= np.abs(np.arange(W)-(X(0, H-16)+(X(3, H-16)-X(0, H-16))/3*j if j < 0 or j > 3 else X(j, H-16))) > 16
    for x0, x1 in d.get('no', []): limpio[x0:x1] = False
    w = (np.arange(W)-W/2)/(W/2); G = np.stack([np.ones(W), w, w*w], 1); co = np.linalg.lstsq(G[limpio], franja[limpio], rcond=None)[0]; base = np.clip(G@co, 0, 255); q = np.where(limpio)[0]; base[:q[0]] = base[q[0]]; base[q[-1]:] = base[q[-1]]
    rng = np.random.default_rng(7); out = np.zeros((T-y2+2, W, 3), np.float32); sua = np.clip((yy-y2)/(T-y2), 0, 1)
    baja = np.array(d.get('baja', (.9, .9, .94)), np.float32)
    tono = {}
    for r in range(int(R.min()), int(R.max())+1):
        for j in range(int(J.min()), int(J.max())+1):
            q = (R == r) & (J == j)
            if not q.any(): continue
            col = base[xx[q].astype(int)]; f = 1
            if r <= 1:   # la fila que ya asoma: el color de cada baldosa es el suyo
                e = q & (yy > y2+16) & (yy < H-5) & (u > .12) & (u < .88)
                if 'hierba' not in d and e.sum() > 60: f = np.median(A[yy[e].astype(int), xx[e].astype(int)]/np.maximum(base[xx[e].astype(int)], 8), 0).clip(.93, 1.06); tono.setdefault(j % 2, []).append(f)
            else: f = 1+rng.choice([-.035, -.02, 0, .02, .035])+rng.normal(0, .012)*np.array([-1, 0, 1])
            if d.get('aj') and r > 1 and len(tono) == 2: f = np.mean(tono[(j+r-1) % 2], 0)*(1+rng.normal(0, .006))
            if 'hierba' in d: f = 1 if r <= 1 else 1+rng.choice([-.02, 0, .02])
            pinta = 'raya' in d and j == 1 and r > 1 and r % 2 == 0
            t = raya if pinta else tex[d['tex'][int(rng.integers(len(d['tex'])))]] if 'tex' in d and (r > 1 or j not in d['tex']) else tex[int(rng.integers(3)) if r > 1 else min(2, max(0, j))]; fu = u[q] if rng.random() < .5 or r <= 1 else 1-u[q]
            cc = [np.clip(v[q]*N-.5, 0, N-1), np.clip(fu*N-.5, 0, N-1)]; tt = np.stack([map_coordinates(t[..., z], cc, order=1) for z in range(3)], 1)
            out[q] = col*f*tt*(1+(baja-1)*sua[q][:, None])
    R_ = np.zeros((T, W, 3), np.float32); R_[y2-2:] = out
    for tipo in ('nieve', 'hierba'):
        for l, pts in enumerate(d.get(tipo, ())):
            Y_ = np.arange(H-22, T); xl = np.interp(Y_-H, *np.array([(-22, pts[0][1])]+list(pts), float).T); xl = cv2.GaussianBlur(xl.astype(np.float32)[None], (0, 0), 14, borderType=cv2.BORDER_REPLICATE)[0]; xl += pts[0][1]-xl[0]
            dd = (xl[:, None]-np.arange(W)[None])*(1 if l == 0 else -1); fila_ = cv2.GaussianBlur(A[H-30:H-8].mean(0)[None].astype(np.float32), (0, 0), 22)[0]; m = 1; z = R_[H-22:]
            if tipo == 'nieve': c = fila_[None]*(1-.05*np.clip((Y_-H)/200., 0, 1))[:, None, None]; al = np.clip(dd/16+.5, 0, 1)[..., None]*m; so = np.exp(-np.maximum(-dd, 0)/10)[..., None]*.10*m
            else:
                g_ = np.median(A[H-30:H-8, :90] if l == 0 else A[H-24:H-6, 760:960], (0, 1)); c = np.broadcast_to(g_, z.shape)*(1+.05*np.sin(np.arange(W)/70.+1)[None, :, None]); c = c*(1-.3*np.exp(-(dd-1)**2/5.)[..., None])*(1+.05*np.exp(-(dd-9)**2/30.)[..., None]); al = np.clip(dd+.5, 0, 1)[..., None]*m; so = np.exp(-np.maximum(-dd, 0)/9)[..., None]*.22*m
            R_[H-22:] = z*(1-so)*(1-al)+c*al
    # el tono del original justo en el borde pasa poco a poco al del suelo nuevo
    de = cv2.GaussianBlur((A[H-26:H-6].mean(0)-R_[H-26:H-6].mean(0))[None], (0, 0), 14, borderType=cv2.BORDER_REPLICATE)[0]; de = np.clip(de, -45, 45)
    if 'duro' in d: de[max(0, d['duro'][0]-30):d['duro'][1]] = 0
    R_[H-22:] += de[None]*np.exp(-np.maximum(np.arange(H-22, T)-H, 0)/75.)[:, None, None]; m = np.clip((np.arange(H)-(H-22))/16, 0, 1)[:, None, None]; R_[:H] = A*(1-m)+R_[:H]*m
    if 'duro' in d:   # algo que acaba justo en el borde: se deja entero y con su sombra debajo
        x0, x1 = d['duro']; R_[y2-2:H, x0:x1] = A[y2-2:H, x0:x1]; c = np.exp(-np.arange(T-H)/14.)[:, None, None]*np.clip((np.arange(W)-x0)/30., 0, 1)[None, :, None]; R_[H:] *= 1-c*np.array([.26, .2, .06])
    lim = np.zeros((T, W, 3), np.float32); lim[y2-2:] = out; return np.clip(R_, 0, 255).astype(np.uint8), lim, y2
# adornos copiados del propio dibujo: (caja de donde sale, centro x, base y, escala, espejo), en las medidas del recorte ampliado
P = {'taller': [((6, 1040, 156, 1150), 905, 1350, 1.55, 1), ((6, 1040, 156, 1150), 8, 1430, 1.9, 0)],
     'cavidad': [((62, 1024, 170, 1115), 912, 1400, 1.7, 1), ((62, 1024, 170, 1115), 14, 1430, 2, 0)],
     'cavidadsin': [((790, 984, 904, 1060), 915, 1320, 1.7, 0), ((790, 984, 904, 1060), 22, 1430, 2.1, 1)]}
TINTE = {'circuito': (1.22, 1.02, .86), 'inframundo': (.72, .5, .55)}
P.update({'inframundo': [((0, 765, 118, 920), None, 1140, 1.75, 1, 'campmerc'), ((0, 765, 118, 920), 0, 1240, 1.6, 0, 'campmerc')],
          'copasnieve': [((0, 798, 170, 922), None, 1400, 1.5, 1), ((0, 798, 170, 922), 0, 1500, 1.8, 0)],
          'circuito': [((0, 798, 170, 922), 0, 1140, 1.45, 0, 'copasnieve'), ((0, 798, 170, 922), None, 1150, 1.45, 1, 'copasnieve')],
          'refugiobosque': [((100, 906, 226, 988), 95, 1500, 1.9, 0), ((828, 806, 1022, 992), None, 1480, 1.45, 0)],
          'nievejuego': [((915, 850, 1020, 1000), None, 1450, 1.6, 0, 'valle'), ((915, 850, 1020, 1000), 0, 1560, 1.8, 1, 'valle')],
          'campmerc': [((0, 765, 118, 920), None, 1470, 1.6, 1), ((0, 765, 118, 920), 0, 1560, 2, 0)],
          'valle': [((915, 850, 1020, 1000), None, 1450, 1.6, 0), ((0, 795, 82, 950), 0, 1550, 2, 0)]})
def adorna(r, im, k):
    r = r.astype(np.float32)
    for (x0, y0, x1, y1), cx, by, e, esp, *de in P.get(k, []):
        if de: im = cv2.imread(f'{sys.argv[1]}/{de[0]}.png')[..., ::-1]
        z = im[y0:y1, x0:x1].copy(); z = np.clip(z*np.array(TINTE.get(k, (1, 1, 1))), 0, 255).astype(np.uint8); h, w = z.shape[:2]; m = np.full((h, w), cv2.GC_PR_FGD, np.uint8); m[:4] = m[-4:] = cv2.GC_BGD
        if x1 < im.shape[1]: m[:, -4:] = cv2.GC_BGD
        if x0 > 0: m[:, :4] = cv2.GC_BGD
        cv2.grabCut(z[..., ::-1].copy(), m, None, np.zeros((1, 65)), np.zeros((1, 65)), 8, cv2.GC_INIT_WITH_MASK); al = np.isin(m, (1, 3)).astype(np.uint8)
        n, l, st, _ = cv2.connectedComponentsWithStats(al); al = (l == 1+np.argmax(st[1:, 4])).astype(np.uint8); al = cv2.morphologyEx(cv2.copyMakeBorder(al, 9, 9, 9, 9, cv2.BORDER_REPLICATE), cv2.MORPH_CLOSE, cv2.getStructuringElement(2, (9, 9)))[9:-9, 9:-9]
        c, _ = cv2.findContours(al, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE); al = cv2.drawContours(np.zeros((h, w), np.uint8), c, -1, 255, -1); al = cv2.copyMakeBorder(al, 0, 0, 0, 0, cv2.BORDER_CONSTANT)
        if esp: z, al = z[:, ::-1], al[:, ::-1]
        ys = np.where(al.max(1))[0]; z, al = [cv2.copyMakeBorder(q[ys[0]:ys[-1]+1], 9, 9, 0, 0, b_) for q, b_ in ((z, cv2.BORDER_REPLICATE), (al, cv2.BORDER_CONSTANT))]
        z = cv2.resize(z, None, fx=e, fy=e, interpolation=cv2.INTER_CUBIC); al = cv2.GaussianBlur(cv2.resize(al, (z.shape[1], z.shape[0]), interpolation=cv2.INTER_CUBIC), (0, 0), 6).astype(np.float32); al = cv2.GaussianBlur(np.clip((al-150)*5, 0, 255), (0, 0), 1); h, w = al.shape
        cx = w/2-2 if cx == 0 else r.shape[1]-w/2+2 if cx is None else cx; X0, Y0 = int(cx-w/2), int(by-h); s = np.zeros(r.shape[:2], np.float32); cv2.ellipse(s, (int(cx), int(by-h*.15)), (int(w*.56), int(h*.17)), 0, 0, 360, 1, -1); s = cv2.GaussianBlur(s, (0, 0), 11)[..., None]
        r *= 1-s*(np.array([.34, .27, .1]) if 'nieve' in F[k] else np.array([.42, .42, .26]))
        a0, a1, b0, b1 = max(0, X0), min(r.shape[1], X0+w), max(0, Y0), min(r.shape[0], Y0+h); A = al[b0-Y0:b1-Y0, a0-X0:a1-X0, None]/255.; r[b0:b1, a0:a1] = r[b0:b1, a0:a1]*(1-A)+z[b0-Y0:b1-Y0, a0-X0:a1-X0]*A
    return np.clip(r, 0, 255).astype(np.uint8)
def mesa(C, O):
    """el mapa venía apaisado: se alarga la mesa con el pergamino, que es liso, y se queda en vertical"""
    a = cv2.imread(f'{C}/mapa.png'); W = a.shape[1]; cv2.imwrite(f'{O}/mapa_l.png', np.concatenate([a[150:490], cv2.resize(a[490:640], (W, 1400), interpolation=cv2.INTER_CUBIC), a[640:]]))
def castillo(C, O, N=200):
    """la lámina 12 venía apaisada y con la punta de la torre cortada: más cielo por arriba y la punta acabada"""
    A = cv2.imread(f'{C}/fortaleza_ancha.png')[:, 213:1835].astype(np.float32); W = A.shape[1]; c = 1024.7-213; an = 22.; alt = 68
    f = A[:3].mean(0); x = np.arange(W); q = np.abs(x-c) > 60; q &= (x > 60); f = np.stack([np.interp(x, x[q], f[q, z]) for z in range(3)], 1); f = cv2.GaussianBlur(f[None], (0, 0), 50, borderType=cv2.BORDER_REPLICATE)
    t = np.linspace(1, 0, N)[:, None, None]; r = f*(1-t*np.array([.05, .2, .35])); y0 = A[1:3].mean(0)
    for i in range(alt):
        e = 1-(i+.5)/alt; xx = c+(x-c)/e; d = np.abs(x-c)-an*e-2.5; al = np.clip(.5-d, 0, 1)[:, None]; fila = np.stack([np.interp(np.clip(xx, c-an-1.5, c+an+1.5), x, y0[:, z]) for z in range(3)], 1); r[N-1-i] = r[N-1-i]*(1-al)+fila*al
    r = np.concatenate([r, A]); r[N-4:N+4, int(c)-40:int(c)+40] = cv2.GaussianBlur(r[N-8:N+8, int(c)-40:int(c)+40], (0, 0), 1.2)[4:12]; cv2.imwrite(f'{O}/fortaleza_l.png', np.clip(r, 0, 255).astype(np.uint8))
if __name__ == '__main__':
    C, O, *N = sys.argv[1:]
    if 'fortaleza' in N: castillo(C, O)
    if 'mapa' in N: mesa(C, O)
    for k, d in F.items():
        if N and k not in N: continue
        im = cv2.imread(f'{C}/{k}.png')[..., ::-1].copy()
        if 'Y' in d: p = None
        elif os.path.exists(f'{C}/{k}.npy'): p = np.load(f'{C}/{k}.npy')
        else: p = ajusta(im, d)[0]; np.save(f'{C}/{k}.npy', p)
        r, lim, y2 = suelo(im, p, d, k); r = adorna(r, im, k); cv2.imwrite(f'{O}/{k}_l.png', r[..., ::-1])
        if k == 'dianas':
            N_ = 190; c0 = cv2.GaussianBlur(r[:4].mean(0, keepdims=True).astype(np.float32), (0, 0), 60); t = np.linspace(1, 0, N_)[:, None, None]
            cv2.imwrite(f'{O}/{k}_l.png', np.concatenate([np.clip(c0*(1-t*np.array([.4, .22, .05])), 0, 255), r]).astype(np.uint8)[..., ::-1])
        if k == 'zoopiscina':   # el minijuego necesita el agua más abajo: más cielo por arriba y menos suelo
            N_ = int(r.shape[0]*.21); f = cv2.GaussianBlur(r[:3].mean(0, keepdims=True).astype(np.float32), (0, 0), 60); t = np.linspace(1, 0, N_)[:, None, None]
            c = np.clip(f*(1-t*np.array([.35, .2, .04])), 0, 255); s = np.concatenate([c, r]).astype(np.float32)[:r.shape[0]]; cv2.imwrite(f'{O}/{k}j_l.png', s[..., ::-1])
    if 'barpared' in N:   # más techo, para que el letrero no quede bajo el texto del minijuego
        a = cv2.imread(f'{O}/barpared_l.png'); cv2.imwrite(f'{O}/barpared_l.png', np.concatenate([cv2.resize(a[:6], (a.shape[1], 150), interpolation=cv2.INTER_LINEAR), a[:-150]]))
