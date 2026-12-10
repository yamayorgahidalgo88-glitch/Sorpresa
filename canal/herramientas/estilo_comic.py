#!/usr/bin/env python3
"""Filtro "novela gráfica": suaviza, posteriza los colores y añade líneas de tinta.

Acerca las imágenes semirrealistas de Pollinations al estilo de la BIBLIA.
Uso: python3 estilo_comic.py entrada.png salida.png [--intensidad 0..1]
  --intensidad 1.0 = filtro completo; 0.75 (por defecto) mezcla con el original
  para no perder detalle. Guarda antes el original (img/originales/).
"""
import argparse
from PIL import Image, ImageChops, ImageEnhance, ImageFilter, ImageOps


def comic(im, intensidad=0.6, niveles=5, umbral=30):
    im = im.convert("RGB")
    suave = im.filter(ImageFilter.MedianFilter(5)).filter(ImageFilter.ModeFilter(5))
    base = ImageOps.posterize(suave, niveles)
    base = ImageEnhance.Color(base).enhance(1.2)
    # líneas de tinta a partir de los bordes de la imagen suavizada
    # (se calculan sobre una versión desenfocada y se limpian los puntos sueltos)
    gris = ImageOps.grayscale(suave).filter(ImageFilter.GaussianBlur(1.5))
    bordes = gris.filter(ImageFilter.FIND_EDGES).point(lambda v: 255 if v > umbral else 0)
    bordes = bordes.filter(ImageFilter.MedianFilter(3)).filter(ImageFilter.MaxFilter(3))
    tinta = ImageOps.invert(bordes).filter(ImageFilter.GaussianBlur(0.6)).point(lambda v: max(v, 40))
    # mezcla el posterizado con el original suavizado para conservar volúmenes
    mezcla = Image.blend(suave, base, intensidad)
    return ImageChops.multiply(mezcla, tinta.point(lambda v: 255 - int((255 - v) * intensidad)).convert("RGB"))


if __name__ == "__main__":
    p = argparse.ArgumentParser()
    p.add_argument("entrada"); p.add_argument("salida")
    p.add_argument("--intensidad", type=float, default=0.75)
    a = p.parse_args()
    comic(Image.open(a.entrada), a.intensidad).save(a.salida)
    print(f"OK {a.salida}")
