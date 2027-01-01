# Fotos de perfil, PASO 2 de 2 (el 1 es tools/fotos_caras.js): recorta la CARA de cada personaje. Lo que manda es que se vea la cara grande, no que todos queden a la misma altura (usuario, 01-01). Uso: python3 tools/fotos_caras.py <carpeta> [nombres…]
# CARA[nombre] = (centro x, centro y, lado) en décimas del cuadro 240..1360 de la foto de 1600 px
import sys, os
from PIL import Image
CARA = {
 'amonra': (5.0, 6.1, 4.7),
 'ankor': (5, 5.85, 3.7), 'artur': (4.95, 6, 3.3), 'artur_heroe': (5.45, 6.1, 3.2), 'ayew': (4.75, 6.4, 3.2), 'ayew_remate': (5.2, 6.6, 3.9), 'baltor': (5.1, 6.15, 2.6), 'baltor_nieve': (4.95, 5.7, 3.6),
 'barny': (4.5, 7.3, 4), 'barny_grifo': (5, 7.2, 3.5), 'barwinn': (5, 7.2, 3.7), 'barwinn_herculeo': (5, 7.05, 3.6), 'batisko': (5, 7.25, 3.1), 'batisko_nieve': (5.05, 7, 3.4), 'bolab': (4.95, 8.6, 5.2),
 'bolab_chocolate': (5, 9, 5.5), 'bushi': (5.85, 7.7, 4.5), 'bushi_heroe': (5.7, 7.3, 3.8), 'cali': (5.2, 6.9, 4), 'carl': (4.9, 5.6, 3.9), 'carl_galactico': (5.1, 5.6, 3.9), 'caros': (5.75, 7.1, 3.7),
 'cerbi': (5.25, 9.7, 5.1), 'clomny': (5.3, 6.9, 4.2), 'clomny_zombi': (5.2, 6.7, 3.6), 'cromwan': (5.25, 6.5, 3.2), 'cromwan_trueno': (5.05, 6.5, 3.5), 'cryo': (5.2, 6.5, 3.6), 'cryo_superviviente': (5.2, 6.5, 3.4),
 'datura': (5.1, 6.6, 4), 'denton': (5.35, 6.4, 4), 'denton_mitico': (5.2, 6.5, 4), 'dionea': (5.3, 6.5, 4), 'dirk': (5.1, 6.5, 3.3), 'dirk_bandido': (5, 6.9, 3.6), 'dollix': (5.15, 6.5, 3.6),
 'dollix_helado': (5.1, 7.1, 3.6), 'duno': (5, 6.9, 3.3), 'duno_fuego': (4.95, 6.75, 3.5), 'egis': (5.05, 5.9, 3.2), 'eiv': (4.85, 7.7, 3.3), 'eiv_musical': (5.15, 7.5, 3.7), 'feiron': (5.25, 7.5, 4.2),
 'feiron_kraken': (5.2, 7, 4), 'fix': (5.3, 7.4, 4.5), 'gabriel': (4.95, 6.7, 3.9), 'gabriel_zombi': (5.05, 6.7, 3.9), 'glacius': (5.4, 6.1, 3.6), 'gloop': (5.05, 6.6, 3.6), 'gloop_dulce': (5.25, 7.3, 3.9),
 'glop': (5.05, 7.7, 3.9), 'glop_dulce': (5.1, 7.6, 4), 'istian': (5.05, 6.9, 3.7), 'istian_elfo': (5.1, 7.2, 4), 'jaspe': (5.2, 6.5, 3.9), 'jaspe_navidad': (5.2, 7.1, 4), 'jess': (5.1, 6.8, 3.5),
 'jess_serif': (5, 6.7, 4.1), 'joki': (5.4, 7.4, 3.9), 'kairo': (5, 6.4, 3.5), 'kairo_productor': (5, 6.4, 3.8), 'kogi': (5.1, 6.7, 3.2), 'kogi_lunar': (5.1, 6.9, 3.3), 'lumo': (5.2, 6.3, 4),
 'mauna': (5.15, 6.4, 3.9), 'mauna_musical': (5.25, 6.8, 4.2), 'maxer': (5.15, 6.6, 3.6), 'nelu': (4.75, 6.6, 3.9), 'nelu_ardiente': (5.05, 6.6, 3.9), 'nimbo': (5.4, 8.1, 3.8), 'ogul': (5.3, 7.2, 4.2),
 'orion': (5.25, 6.3, 3.4), 'orion_lava': (5.2, 6.7, 3.9), 'osko': (5, 6.6, 3.6), 'osko_fatuo': (5.05, 7.1, 3.9), 'paira': (5.8, 7.4, 3.4), 'paira_heroe': (5.5, 7.3, 3.5), 'peipo': (5.3, 7.2, 2.9),
 'peipo_heroe': (5.3, 6.9, 3.8), 'plumbo': (5.2, 9.1, 3.9), 'pomona': (5.2, 6.6, 4), 'pomona_justiciera': (5.3, 6.7, 4), 'puff': (5.3, 5.7, 4), 'pyro': (5.3, 6.8, 4.3), 'rix': (5.1, 3.9, 3.2),
 'rix_faraon': (5, 4.3, 4.1), 'rogue': (5, 6.7, 3.9), 'rogue_lava': (4.95, 6.7, 3.8), 'serafo': (5.1, 6.3, 3.6), 'sevora': (5.7, 7.2, 4.6), 'sevora_galactica': (5.1, 7, 4.4), 'sise': (4.95, 6, 2.8),
 'sise_chaman': (4.95, 6.9, 3.7), 'syle': (4.8, 6.8, 3.5), 'syle_zombi': (4.85, 6.9, 4), 'tanko': (4.85, 7.3, 3), 'tanko_cueva': (4.95, 7.6, 3.2), 'terrer': (5.3, 6.6, 4), 'torvo': (5.2, 8.3, 3.9),
 'treason': (5.2, 6.6, 4), 'treason_jeque': (4.95, 6.4, 3.8), 'umbra': (5, 6.9, 3.8), 'umbra_caballero': (5.05, 6.3, 3.6), 'willson': (4.95, 6.6, 3.6), 'willson_neolitico': (4.95, 6.6, 3.8), 'yuki': (5.2, 7.3, 3.9),
}
from multiprocessing import Pool
D, SOLO = sys.argv[1], sys.argv[2:]
def una(a):
    n, (cx, cy, l) = a; h = l / 2; im = Image.open(f'{D}/{n}.png').convert('RGBA').crop([round(240 * (1 - k % 2) + 112 * v) for k, v in enumerate((cx - h, cy - h, cx + h, cy + h))])
    im.putalpha(im.getchannel('A').point([max(0, v - 8) * 255 // 247 for v in range(256)]))
    im.resize((384, 384), Image.LANCZOS).save(f"bestiario/assets/ava/{'skin/' if '_' in n else ''}{n}.webp", quality=90, method=4)
if __name__ == '__main__': Pool(3).map(una, [x for x in CARA.items() if not SOLO or x[0] in SOLO]); print('ok')
