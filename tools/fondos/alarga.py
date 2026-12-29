# Alarga hacia abajo los fondos con suelo de baldosas: encuentra la perspectiva de la cuadrícula y sigue poniendo baldosas del propio dibujo.
# python3.11 tools/fondos/alarga.py <carpeta con nombre.png> <salida> [nombres]   (recortes ampliados ×2 con Real-ESRGAN)
import sys, os, numpy as np, cv2
from scipy.optimize import minimize
from scipy.ndimage import map_coordinates
E = .668   # medidas a ojo sobre la hoja de trabajo: filas (y) y columnas (x en la fila de referencia), se afinan solas
F = {'taller': dict(f=(131, 168, 220, 281), r=220, c=(130, 251, 375, 500), alto=1.62),
     'cavidad': dict(f=(132, 170, 221, 283), r=221, c=(115, 250, 370, 492), ys=(255, 330, 423), alto=1.62),
     'cavidadsin': dict(f=(138, 176, 225), r=225, c=(130, 252, 373, 495), alto=1.62),
     'zootaquilla': dict(f=(107, 136, 175, 226), r=226, c=(120, 248, 376, 505), no=((0, 90), (850, 934)), alto=1.62),
     'zoonoche': dict(f=(111, 146, 191, 255), r=191, c=(110, 248, 378, 505), alto=1.62),
     'zoopiscina': dict(f=(135, 184, 256), r=184, c=(107, 248, 376, 502), cb=(101, 352, 577, 826), ct=(180, 372, 562, 748), alto=1.54)}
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
    H, W = im.shape[:2]; h, a, b, xv, s, o = p; T = int(W*d['alto']); g = cv2.cvtColor(im, cv2.COLOR_RGB2GRAY).astype(np.float32); val = cv2.GaussianBlur(g, (0, 0), 9)-cv2.GaussianBlur(g, (0, 0), 1.6)
    n = len(d['f']); ys = [h+1/(a-b*i) for i in range(n)]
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
    # color: el del suelo junto al borde, con la misma caída hacia los lados
    franja = A[H-26:H-6].mean(0); limpio = np.ones(W, bool)
    for j in range(-3, 7): limpio &= np.abs(np.arange(W)-(X(0, H-16)+(X(3, H-16)-X(0, H-16))/3*j if j < 0 or j > 3 else X(j, H-16))) > 16
    for x0, x1 in d.get('no', []): limpio[x0:x1] = False
    w = (np.arange(W)-W/2)/(W/2); G = np.stack([np.ones(W), w, w*w], 1); co = np.linalg.lstsq(G[limpio], franja[limpio], rcond=None)[0]; base = np.clip(G@co, 0, 255)
    rng = np.random.default_rng(7); out = np.zeros((T-y2+2, W, 3), np.float32); sua = np.clip((yy-y2)/(T-y2), 0, 1)
    baja = np.array(d.get('baja', (.9, .9, .94)), np.float32)
    for r in range(int(R.min()), int(R.max())+1):
        for j in range(int(J.min()), int(J.max())+1):
            q = (R == r) & (J == j)
            if not q.any(): continue
            col = base[xx[q].astype(int)]; f = 1
            if r <= 1:   # la fila que ya asoma: el color de cada baldosa es el suyo
                e = q & (yy > y2+16) & (yy < H-5) & (u > .12) & (u < .88)
                if e.sum() > 60: f = np.median(A[yy[e].astype(int), xx[e].astype(int)]/np.maximum(base[xx[e].astype(int)], 8), 0).clip(.93, 1.06)
            else: f = 1+rng.choice([-.035, -.02, 0, .02, .035])+rng.normal(0, .012)*np.array([-1, 0, 1])
            t = tex[int(rng.integers(3)) if r > 1 else min(2, max(0, j))]; fu = u[q] if rng.random() < .5 or r <= 1 else 1-u[q]
            cc = [np.clip(v[q]*N-.5, 0, N-1), np.clip(fu*N-.5, 0, N-1)]; tt = np.stack([map_coordinates(t[..., z], cc, order=1) for z in range(3)], 1)
            out[q] = col*f*tt*(1+(baja-1)*sua[q][:, None])
    R_ = np.zeros((T, W, 3), np.float32); R_[:H] = A; m = np.clip((yy-(H-22))/16, 0, 1)[..., None]; m[:max(0, H-22-y2+2)] = 0
    R_[y2-2:] = R_[y2-2:]*(1-m)+out*m
    lim = np.zeros((T, W, 3), np.float32); lim[y2-2:] = out; return np.clip(R_, 0, 255).astype(np.uint8), lim, y2
# adornos copiados del propio dibujo: (caja de donde sale, centro x, base y, escala, espejo), en las medidas del recorte ampliado
P = {'taller': [((6, 1040, 156, 1150), 905, 1400, 1.55, 1), ((6, 1040, 156, 1150), 8, 1490, 1.9, 0)],
     'cavidad': [((62, 1024, 170, 1115), 912, 1400, 1.7, 1), ((62, 1024, 170, 1115), 14, 1500, 2, 0)],
     'cavidadsin': [((790, 984, 904, 1060), 915, 1320, 1.7, 0), ((790, 984, 904, 1060), 22, 1430, 2.1, 1)]}
def adorna(r, im, k):
    r = r.astype(np.float32)
    for (x0, y0, x1, y1), cx, by, e, esp in P.get(k, []):
        z = im[y0:y1, x0:x1].copy(); h, w = z.shape[:2]; m = np.full((h, w), cv2.GC_PR_FGD, np.uint8); m[:4] = m[-4:] = cv2.GC_BGD; m[:, -4:] = cv2.GC_BGD
        if x0 > 0: m[:, :4] = cv2.GC_BGD
        cv2.grabCut(z[..., ::-1].copy(), m, None, np.zeros((1, 65)), np.zeros((1, 65)), 8, cv2.GC_INIT_WITH_MASK); al = np.isin(m, (1, 3)).astype(np.uint8)
        n, l, st, _ = cv2.connectedComponentsWithStats(al); al = (l == 1+np.argmax(st[1:, 4])).astype(np.uint8); al = cv2.morphologyEx(cv2.copyMakeBorder(al, 9, 9, 9, 9, cv2.BORDER_REPLICATE), cv2.MORPH_CLOSE, cv2.getStructuringElement(2, (9, 9)))[9:-9, 9:-9]
        c, _ = cv2.findContours(al, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE); al = cv2.drawContours(np.zeros((h, w), np.uint8), c, -1, 255, -1); al = cv2.copyMakeBorder(al, 0, 0, 0, 0, cv2.BORDER_CONSTANT)
        if esp: z, al = z[:, ::-1], al[:, ::-1]
        ys = np.where(al.max(1))[0]; z, al = z[ys[0]:ys[-1]+1], al[ys[0]:ys[-1]+1]
        z = cv2.resize(z, None, fx=e, fy=e, interpolation=cv2.INTER_CUBIC); al = cv2.GaussianBlur(cv2.resize(al, (z.shape[1], z.shape[0]), interpolation=cv2.INTER_CUBIC), (0, 0), 6).astype(np.float32); al = cv2.GaussianBlur(np.clip((al-150)*5, 0, 255), (0, 0), 1); h, w = al.shape
        X0, Y0 = int(cx-w/2), int(by-h); s = np.zeros(r.shape[:2], np.float32); cv2.ellipse(s, (int(cx), int(by-h*.1)), (int(w*.56), int(h*.17)), 0, 0, 360, 1, -1); s = cv2.GaussianBlur(s, (0, 0), 11)[..., None]
        r *= 1-s*np.array([.42, .42, .26])
        a0, a1, b0, b1 = max(0, X0), min(r.shape[1], X0+w), max(0, Y0), min(r.shape[0], Y0+h); A = al[b0-Y0:b1-Y0, a0-X0:a1-X0, None]/255.; r[b0:b1, a0:a1] = r[b0:b1, a0:a1]*(1-A)+z[b0-Y0:b1-Y0, a0-X0:a1-X0]*A
    return np.clip(r, 0, 255).astype(np.uint8)
if __name__ == '__main__':
    C, O, *N = sys.argv[1:]
    for k, d in F.items():
        if N and k not in N: continue
        im = cv2.imread(f'{C}/{k}.png')[..., ::-1].copy()
        if os.path.exists(f'{C}/{k}.npy'): p = np.load(f'{C}/{k}.npy')
        else: p = ajusta(im, d)[0]; np.save(f'{C}/{k}.npy', p)
        r, lim, y2 = suelo(im, p, d, k); r = adorna(r, im, k); cv2.imwrite(f'{O}/{k}_l.png', r[..., ::-1])
        if k == 'zoopiscina':   # el minijuego necesita el agua más abajo: más cielo por arriba y menos suelo
            N_ = int(r.shape[0]*.21); f = cv2.GaussianBlur(r[:3].mean(0, keepdims=True).astype(np.float32), (0, 0), 60); t = np.linspace(1, 0, N_)[:, None, None]
            c = np.clip(f*(1-t*np.array([.35, .2, .04])), 0, 255); s = np.concatenate([c, r]).astype(np.float32)[:r.shape[0]]; cv2.imwrite(f'{O}/{k}j_l.png', s[..., ::-1])
