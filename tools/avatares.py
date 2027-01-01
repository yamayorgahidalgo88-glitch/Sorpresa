# ANTIGUO (01-01): las fotos de perfil salen ahora de tools/fotos_caras.js + fotos_caras.py (la cara manda). De aquí solo se usa AJUSTE para los emoji. NO ejecutar: machaca las fotos nuevas.
if __name__ == '__main__': raise SystemExit('usa tools/fotos_caras.py')
# Fotos de perfil: recorta la cabeza de cada personaje de su imagen <tipo>_pose.webp -> assets/ava/<tipo>.webp (256x256)
# El personaje se ve ENTERO de cabeza (cuernos, pelo, sombrero…) con un margen alrededor; el recorte parte de lo más alto del personaje.
# AJUSTE[tipo] = (centro x, lado del cuadrado, arranque y) -> fracciones del recuadro del personaje (x: ancho, lado: ancho, y: alto)
import sys
from PIL import Image
AJUSTE = {
 'bushi': (.57, .86, 0), 'bolab': (.50, 1.0, 0), 'ogul': (.50, .98, 0), 'rogue': (.47, .88, 0),
 'osko': (.54, .94, 0), 'gloop': (.5, .55, 0), 'tanko': (.45, .88, 0), 'denton': (.52, .88, 0),
 'pomona': (.47, .92, 0), 'jess': (.48, .88, 0), 'ayew': (.50, .70, 0), 'paira': (.62, .92, .06),
 'jaspe': (.50, .80, 0), 'peipo': (.63, .76, 0), 'orion': (.57, .64, 0), 'sevora': (.64, .78, 0),
 'ankor': (.5, .95, 0), 'amonra': (.5, .98, 0), 'torvo': (.52, 1.0, .25), 'lumo': (.5, .98, 0), 'datura': (.5, .98, 0), 'puff': (.5, .95, 0), 'dionea': (.54, .98, .04), 'pyro': (.48, 1.0, 0), 'terrer': (.53, .8, 0), 'cali': (.5, .98, 0), 'plumbo': (.44, .84, 0), 'nimbo': (.5, 1.0, 0), 'serafo': (.5, .86, 0), 'nelu': (.5, .95, 0), 'kairo': (.49, .98, 0), 'rix': (.48, .92, 0), 'fix': (.50, .90, 0), 'istian': (.52, 1.12, 0), 'umbra': (.57, .90, 0), 'barny': (.265, .74, 0), 'duno': (.45, .80, 0), 'barwinn': (.50, .80, 0), 'cromwan': (.58, .74, .0), 'dirk': (.44, .62, 0), 'glop': (.54, .72, 0), 'artur': (.42, .8, .03), 'mauna': (.5, .62, 0), 'kogi': (.5, .92, .0), 'feiron': (.5, .8, .04), 'sise': (.5, .9, 0), 'maxer': (.5, .9, 0), 'dollix': (.47, 1.0, 0), 'willson': (.56, .95, 0), 'eiv': (.45, .72, 0), 'caros': (.6, .7, 0), 'baltor': (.52, .52, .12), 'cerbi': (.5, 1.0, 0), 'batisko': (.44, .66, .02), 'yuki': (.5, .95, 0), 'cryo': (.5, .85, 0), 'glacius': (.58, .74, 0), 'egis': (.5, .98, 0), 'syle': (.46, .92, 0), 'carl': (.52, .66, .0), 'treason': (.5, 1.1, 0), 'joki': (.445, .72, 0), 'gabriel': (.52, .98, 0),   # (usa barny_front)
}
base = sys.argv[1] if len(sys.argv) > 1 else 'bestiario/assets'
for t, (cx, sd, ty) in AJUSTE.items():
    im = Image.open(f'{base}/{t}_pose.webp').convert('RGBA'); x0, y0, x1, y1 = im.getchannel('A').point(lambda v: 255 if v > 20 else 0).getbbox()
    w, h = x1 - x0, y1 - y0; s = sd * w; X = x0 + cx * w; top = y0 + ty * h - .04 * s
    box = (round(X - s / 2), round(top), round(X + s / 2), round(top + s))
    out = Image.new('RGBA', (box[2] - box[0], box[3] - box[1]), (0, 0, 0, 0)); out.paste(im.crop((max(box[0], 0), max(box[1], 0), min(box[2], im.width), min(box[3], im.height))), (max(0, -box[0]), max(0, -box[1])))
    out.resize((256, 256), Image.LANCZOS).save(f'{base}/ava/{t}.webp', quality=90, method=6)
print('ok', len(AJUSTE))
