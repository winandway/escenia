# Reescribe un renglón ENTERO de una captura de app (caja x0 y0 x1 y1) con la letra de la app (Montserrat), a la
# misma altura de mayúscula y del mismo color. Sirve cuando cambiar-renglon.py no separa las palabras (renglones
# cortos como un nombre). Nació el 30 nov 2026: «Carlos Vera» suena igual que la marca vetada (C-MARCA-1).
# La caja sale de `swift cajas-texto.swift <captura>`.
# Uso: python3 -I reescribir-renglon.py <entrada.png> <salida.png> <x0> <y0> <x1> <y1> "<texto>" [color hex] [tamaño px]
import sys
from collections import Counter
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

FUENTE = Path(__file__).resolve().parent.parent / "recursos" / "fuentes" / "Montserrat_400Regular.ttf"

entrada, salida = sys.argv[1], sys.argv[2]
x0, y0, x1, y1 = map(int, sys.argv[3:7])
nuevo = sys.argv[7]
color_forzado = sys.argv[8] if len(sys.argv) > 8 else None
tam_forzado = int(sys.argv[9]) if len(sys.argv) > 9 else None

im = Image.open(entrada).convert("RGB")
px = im.load()
caja = [(x, y) for y in range(y0, y1) for x in range(x0, x1)]
fondo = Counter(px[p] for p in caja).most_common(1)[0][0]


def tinta(c):
    return sum(abs(a - b) for a, b in zip(c, fondo)) > 60


puntos = [p for p in caja if tinta(px[p])]
if not puntos:
    raise SystemExit("No hay texto en esa caja.")
color = Counter(px[p] for p in puntos).most_common(1)[0][0]
if color_forzado:
    color = tuple(int(color_forzado[i : i + 2], 16) for i in (0, 2, 4))
# Altura de mayúscula: la primera letra (las columnas del comienzo con tinta).
xi = min(p[0] for p in puntos)
primera = [p[1] for p in puntos if p[0] <= xi + 6]
arriba, base = min(primera), max(primera)
prueba = ImageFont.truetype(str(FUENTE), 200)
bh = prueba.getbbox("H", anchor="ls")
tam = tam_forzado or round(200 * (base - arriba + 1) / (bh[3] - bh[1]))
d = ImageDraw.Draw(im)
d.rectangle((x0 - 2, y0 - 2, x1 + 4, y1 + 2), fill=fondo)
d.text((xi, base + 1), nuevo, font=ImageFont.truetype(str(FUENTE), tam), fill=color, anchor="ls")
im.save(salida)
print(f"{Path(salida).name}: «{nuevo}» letra {tam} px, color {color}, fondo {fondo}")
