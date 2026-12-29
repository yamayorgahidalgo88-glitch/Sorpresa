# Marcos de la interfaz a partir de las láminas del usuario (fondo negro, textos pintados):
# python3.11 tools/ui_marcos.py final.webp menu.png modo.png   → bestiario/assets/ui/{fin_v,fin_d,menu_marco,modo_base}.webp
import sys, numpy as np, cv2
from PIL import Image
OUT = 'bestiario/assets/ui/'
def lee(f): return np.array(Image.open(f).convert('RGB')).astype(np.float32)
def liso(a, m):
    """rellena la máscara con una transición suave desde su borde (ecuación de Laplace, por escalas)"""
    m = m.astype(bool); ys, xs = np.where(m); y0, y1, x0, x1 = max(ys.min()-3, 0), ys.max()+4, max(xs.min()-3, 0), xs.max()+4
    r, k = a[y0:y1, x0:x1].copy(), m[y0:y1, x0:x1]; u = None
    for e in (16, 8, 4, 2, 1):
        h, w = r.shape[0]//e, r.shape[1]//e
        if h < 4 or w < 4: continue
        kk = cv2.resize(k.astype(np.float32), (w, h), interpolation=cv2.INTER_AREA) > 0
        bien = (~k).astype(np.float32); den = cv2.resize(bien, (w, h), interpolation=cv2.INTER_AREA)
        rr = cv2.resize(r*bien[..., None], (w, h), interpolation=cv2.INTER_AREA)/np.maximum(den, 1e-6)[..., None]
        v = np.where(kk[..., None], cv2.resize(u, (w, h)) if u is not None else r[~k].mean(0), rr).astype(np.float32)
        for _ in range(700):
            n = cv2.blur(v, (3, 3), borderType=cv2.BORDER_REPLICATE); v = np.where(kk[..., None], n, v)
        u = v
    r = np.where(k[..., None], u, r); b = a.copy(); b[y0:y1, x0:x1] = r; return b
def rect(a, *rs):
    m = np.zeros(a.shape[:2], np.uint8)
    for x0, y0, x1, y1 in rs: m[y0:y1, x0:x1] = 1
    return m
def alfa(a):
    mx = a.max(2); osc = (mx < 40).astype(np.uint8); n, lab = cv2.connectedComponents(osc, connectivity=4)
    fuera = np.isin(lab, np.unique(np.r_[lab[0], lab[-1], lab[:, 0], lab[:, -1]])) & (osc > 0)
    # el contorno azul marino se queda; lo negro puro de fuera, no
    al = np.where(fuera, np.clip((mx-9)/22, 0, 1), 1); return cv2.GaussianBlur(al.astype(np.float32), (0, 0), .6)
def guarda(a, n, caja, ancho):
    al = alfa(a); x0, y0, x1, y1 = caja; im = np.dstack([a.clip(0, 255), al*255])[y0:y1, x0:x1].round().astype(np.uint8)
    im = Image.fromarray(im, 'RGBA'); im = im.resize((ancho, round(im.height*ancho/im.width)), Image.LANCZOS); im.save(OUT+n+'.webp', quality=92, method=6); print(n, im.size)
if __name__ == '__main__':
    f, me, mo = sys.argv[1:4]
    F = lee(f)
    for n, dx in (('fin_v', 0), ('fin_d', 785)):
        a = F[:, dx:dx+(800 if not dx else 815)].copy()
        # título: la cara de la placa es un degradado vertical; se saca del trozo limpio de la izquierda
        ys = np.arange(196, 290); cara = np.median(a[196:290, 103:112], 1); c = [np.polyfit(ys, cara[:, k], 1) for k in range(3)]
        m = np.zeros(a.shape[:2], np.float32); m[180:293, 114:712] = 1
        for y in range(180, 293): m[y, 712:min(730, int((722 if n == 'fin_v' else 714)+(y-180)*.42))] = 1   # el borde de la placa va en diagonal
        m[190:306, 122:176] = 1; m[190:302, 682:724] = 1
        m = cv2.GaussianBlur(m, (0, 0), 1)[..., None]; Y = np.arange(a.shape[0])
        fila = np.stack([np.polyval(k, Y) for k in c], 1)[:, None]; a = a*(1-m)+fila*m
        # cuerpo: marcador y letras (de lado a lado), fila de botones (de arriba abajo) y Revancha (de lado a lado)
        def lados(y0, y1, x0, x1):
            i, d = a[y0:y1, x0-10:x0].mean(1), a[y0:y1, x1:x1+10].mean(1); t = np.linspace(0, 1, x1-x0)[None, :, None]; a[y0:y1, x0:x1] = i[:, None]*(1-t)+d[:, None]*t
        lados(322, 482, 278, 566); lados(604, 738, 238, 600)
        i, d = a[476:482, 60:775].mean(0), a[618:624, 60:775].mean(0); t = np.linspace(0, 1, 620-480)[:, None, None]; a[480:620, 60:775] = i*(1-t)+d*t
        guarda(a, n, (36, 24, 796, 768), 760)
    a = lee(me)
    tex = [(558, 126, 782, 190), (558, 264, 680, 332), (556, 396, 800, 456), (558, 530, 776, 590)]
    a = liso(a, rect(a, *tex)); guarda(a, 'menu_marco', (354, 6, 872, 684), 518)
    guarda(lee(mo), 'modo_base', (70, 26, 486, 430), 260)
