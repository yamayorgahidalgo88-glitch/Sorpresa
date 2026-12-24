# Adornos de cara para «El control de la puerta» (gafas, bigote, tirita…): imágenes transparentes que se ponen encima de la gente del usuario.
# Todas en el mismo marco: 1 unidad de lado, centro (0; 1,5); los ojos están en x = ±0,155, z = 1,565.   python3 historia_adornos.py <carpeta temporal>
import bpy, sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import casino_props as c, nieves_modelos as nm
from casino_props import *
from PIL import Image
def parche(): m = C('#1a1822'); ball(.155, -.43, 1.555, .125, m, (1.05, .4, 1)); line([(-.46, -.36, 1.78), (.02, -.455, 1.66), (.30, -.43, 1.52), (.46, -.36, 1.44)], .016, m)
def perilla_(): m = C('#3a2214'); ball(0, -.42, 1.24, .075, m, (1.1, .6, 1.2)); ball(0, -.43, 1.17, .05, m, (.9, .6, 1.3))
def bigote_(): m = C('#3a2214'); dos(lambda s: [ball(s * (.05 + i * .05), -.45 + i * .016, 1.40 - .009 * i * i, .058 - i * .010, m, (1.2, .7, .8)) for i in range(4)])
L = {'gafas': gafas, 'gafas_sol': gafas_sol, 'bigote': bigote_, 'perilla': perilla_, 'cicatriz': cicatriz, 'tirita': tirita, 'nariz': nariz_roja, 'parche': parche}
h = nm.h; o = Image.new('RGBA', (256 * len(L), 256))
for i, (n, f) in enumerate(L.items()):
    bpy.ops.wm.read_factory_settings(use_empty=True); h.sc = bpy.context.scene; h.FOG = None; h._m.clear(); nm.PARTES.clear(); f(); nm.luces(1); nm.cic(32)
    s = h.sc; k = bpy.data.cameras.new('c'); k.type = 'ORTHO'; k.ortho_scale = 1; q = bpy.data.objects.new('c', k); q.location = (0, -8, 1.5); q.rotation_euler = (1.5708, 0, 0); s.collection.objects.link(q); s.camera = q; s.render.film_transparent = True; s.render.resolution_x = s.render.resolution_y = 256; s.render.filepath = sys.argv[1] + f'/ad_{n}.png'; bpy.ops.render.render(write_still=True); o.paste(Image.open(s.render.filepath), (i * 256, 0))
o.save(nm.A + 'historia/adornos.webp', quality=90, method=6); print('adornos', list(L))
