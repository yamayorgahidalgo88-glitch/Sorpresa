"""Recorta las piezas de la lámina del usuario (27-12): panel de modos, logos, botones de menú y pase, fondo de tienda.
Uso: python3.11 tools/ui_modos.py <carpeta con ico/top/btn/bot/fila/tie.png ya subidas de resolución (realesrgan)>  ->  bestiario/assets/ui/"""
import sys, os, cv2, numpy as np
D = sys.argv[1]; O = os.path.join(os.path.dirname(__file__), '../bestiario/assets/ui'); os.makedirs(O, exist_ok=True)
lee = lambda n: cv2.imread(f'{D}/{n}.png')
def recorta(im, polis, huecos=(), er=7, di=9, gc=True):
    """silueta a mano (polígono) afinada con GrabCut solo en el borde"""
    M = np.zeros(im.shape[:2], np.uint8)
    for p in polis: cv2.fillPoly(M, [np.int32(p)], 255)
    for p in huecos: cv2.fillPoly(M, [np.int32(p)], 0)
    k = lambda n: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * n + 1,) * 2)
    if gc:
        g = np.full(M.shape, cv2.GC_BGD, np.uint8); g[cv2.dilate(M, k(di)) > 0] = cv2.GC_PR_BGD; g[M > 0] = cv2.GC_PR_FGD; g[cv2.erode(M, k(er)) > 0] = cv2.GC_FGD
        cv2.grabCut(im, g, None, np.zeros((1, 65)), np.zeros((1, 65)), 4, cv2.GC_INIT_WITH_MASK); M = np.where((g == 1) | (g == 3), 255, 0).astype(np.uint8)
        M = cv2.morphologyEx(cv2.morphologyEx(M, cv2.MORPH_OPEN, k(3)), cv2.MORPH_CLOSE, k(3))
    M = cv2.GaussianBlur(M, (0, 0), 2.2).astype(np.float32); M = np.clip((M - 128) * 2.2 + 90, 0, 255)
    return np.dstack([im, M.astype(np.uint8)])
def pone(q, n, w, caja=True, cal=90):
    if caja: ys, xs = np.where(q[..., 3] > 8); q = q[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
    h = round(q.shape[0] * w / q.shape[1]); f = q.astype(np.float32); a = f[..., 3:] / 255; f[..., :3] *= a; f = cv2.resize(f, (w, h), interpolation=cv2.INTER_AREA); a = np.maximum(f[..., 3:] / 255, 1e-4); f[..., :3] /= a
    cv2.imwrite(f'{O}/{n}.webp', np.clip(f, 0, 255).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, cal]); print(n, w, h)
def cuadra(q, n, w):   # logo centrado en un cuadrado
    ys, xs = np.where(q[..., 3] > 8); q = q[ys.min():ys.max() + 1, xs.min():xs.max() + 1]; h, a = q.shape[:2]; m = max(h, a); c = np.zeros((m, m, 4), np.uint8); c[(m - h) // 2:(m - h) // 2 + h, (m - a) // 2:(m - a) // 2 + a] = q; pone(c, n, w, False)
b = lee('btn')
pone(recorta(b, [[(200,27),(290,82),(300,76),(340,80),(355,90),(655,90),(770,200),(776,260),(776,620),(768,730),(670,816),(640,816),(620,822),(515,822),(505,816),(150,816),(42,705),(40,350),(25,335),(25,220),(78,175),(90,120),(180,30)]]), 'b_menu', 220)
pone(recorta(b, [[(1420,27),(1440,35),(1530,150),(1535,185),(1583,235),(1583,315),(1575,325),(1575,700),(1455,816),(1175,816),(1170,822),(1030,822),(1000,816),(985,816),(875,715),(868,600),(866,215),(1000,90),(1300,90),(1310,75)]]), 'b_pase', 220)
i = lee('ico')
def ico(n, y0, y1, polis, huecos=(), **k): s = lambda L: [[(x, y - y0) for x, y in p] for p in L]; cuadra(recorta(i[y0:y1].copy(), s(polis), s(huecos), **k), n, 180)
ico('m_entreno', 0, 336, [[(212,20),(240,45),(228,72),(236,102),(310,106),(345,140),(350,170),(368,185),(368,245),(350,256),(330,298),(290,306),(130,310),(80,290),(78,262),(45,258),(38,210),(45,170),(76,165),(90,125),(130,104),(196,102),(200,72),(184,45)]])
ico('m_torneo', 430, 750, [[(110,475),(160,463),(260,463),(312,475),(315,496),(360,496),(366,520),(355,590),(290,623),(242,650),(242,670),(258,692),(285,700),(292,732),(130,732),(135,700),(165,690),(178,668),(178,650),(130,622),(80,600),(52,540),(52,496),(108,496)]], [[(84,528),(108,526),(120,590),(96,572)],[(334,528),(312,526),(300,590),(326,570)]], er=5)
ico('m_draft', 1240, 1592, [[(185,1272),(205,1268),(390,1303),(400,1325),(352,1555),(335,1572),(165,1545),(120,1577),(105,1570),(24,1378),(28,1360),(150,1316),(170,1312)]])
ico('m_amistoso', 2100, 2380, [[(98,2120),(160,2150),(164,2175),(220,2170),(250,2163),(300,2172),(310,2155),(362,2120),(376,2124),(432,2228),(428,2242),(380,2282),(358,2268),(326,2310),(300,2330),(270,2342),(240,2366),(212,2362),(170,2340),(136,2320),(136,2300),(106,2272),(92,2282),(30,2246),(28,2220)]])
ico('m_historia', 2510, 2785, [[(95,2535),(150,2524),(205,2540),(234,2565),(265,2538),(320,2525),(384,2538),(390,2565),(405,2570),(430,2730),(420,2738),(262,2738),(245,2762),(220,2762),(205,2738),(45,2738),(38,2725),(66,2570),(84,2566)]])
t = lee('top'); H = 628
q = recorta(t[:H].copy(), [[(0,H),(0,600),(20,586),(60,545),(100,512),(188,486),(190,440),(198,403),(216,403),(300,434),(248,300),(312,155),(330,150),(455,232),(478,308),(545,274),(562,274),(608,298),(630,240),(750,100),(1028,25),(1042,25),(1250,112),(1262,130),(1345,290),(1400,283),(1415,283),(1480,315),(1500,240),(1620,163),(1635,165),(1700,295),(1642,440),(1660,425),(1745,403),(1758,470),(1752,486),(1820,503),(1860,530),(1905,575),(1943,606),(1943,H)]])
y = np.arange(H, dtype=np.float32)[:, None]; q[..., 3] = (q[..., 3] * np.clip((H - 6 - y) / 46, 0, 1)).astype(np.uint8); pone(q, 'p_arriba', 1000, False)
z = lee('bot')
a = recorta(z, [[(18,66),(88,92),(126,57),(228,108),(250,190),(262,178),(320,141),(345,190),(480,192),(545,208),(628,264),(18,264)]], gc=False)[20:264, 18:640]; pone(a, 'p_abajo_i', 330, False)
a = recorta(z, [[(1284,264),(1400,188),(1530,176),(1622,184),(1640,132),(1708,172),(1727,100),(1822,50),(1884,119),(1984,92),(1984,264)]], gc=False)[20:264, 1275:1984]; pone(a, 'p_abajo_d', 376, False)
# marco de fila: el extremo derecho (limpio) y su espejo; se usa como border-image
f = lee('fila')[10:378, 1690:1866]; f = np.hstack([f[:, ::-1], f]); m = np.zeros(f.shape[:2], np.uint8); h, w = m.shape; p = [(w-174,4),(w-100,4),(w-60,20),(w-18,60),(w-4,88),(w-4,h-88),(w-18,h-60),(w-60,h-20),(w-100,h-5),(w-174,h-5)]; r = p + [(w-1-x, yy) for x, yy in p[::-1]]; cv2.fillPoly(m, [np.int32(r)], 255); m = cv2.GaussianBlur(m, (0, 0), 1.6); pone(np.dstack([f, m]), 'fila', 176, False)
# tienda: arriba y abajo tal cual, el centro (liso) estirado hasta la forma de un móvil
if os.path.exists(f'{D}/tie.png'):
    s = lee('tie')[6:-6, 6:-6]; W = s.shape[1]; al = round(W / .462); A, B = 830, s.shape[0] - 420; c = cv2.resize(s[A:B], (W, al - A - (s.shape[0] - B)), interpolation=cv2.INTER_CUBIC); s = np.vstack([s[:A], c, s[B:]])
    for x, yy, sx, sy in ((0, 0, 1, 1), (W, 0, -1, 1), (0, al, 1, -1), (W, al, -1, -1)):   # esquinas redondeadas de la lámina: rellenar con lo de al lado
        R = 46; e = s[yy + sy * R if sy > 0 else yy - R, :]
        for j in range(R):
            n = int(R - (R * R - (R - j) ** 2) ** .5) + 6; fila = yy + j if sy > 0 else yy - 1 - j; src = s[fila, n if sx > 0 else W - 1 - n].copy(); s[fila, :n] = src if sx > 0 else s[fila, :n]
            if sx < 0: s[fila, W - n:] = src
    cv2.imwrite(f'{O}/tienda.webp', cv2.resize(s, (900, round(900 * al / W)), interpolation=cv2.INTER_AREA), [cv2.IMWRITE_WEBP_QUALITY, 84]); print('tienda', al)
