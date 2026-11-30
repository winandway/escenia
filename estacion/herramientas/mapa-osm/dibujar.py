"""Dibuja el mapa de Ciudad Guayana en SVG con datos reales de OpenStreetMap.
Uso: python3 dibujar.py agua.json vias.json salida.svg ANCHO ALTO
"""
import json, math, sys

agua = json.load(open(sys.argv[1]))['elements']
vias = json.load(open(sys.argv[2]))['elements']
salida = sys.argv[3]
W, H = int(sys.argv[4]), int(sys.argv[5])

# Encuadre (lon oeste, lon este, lat centro): Puerto Ordaz al oeste, San Félix al este, Orinoco arriba.
LON0, LON1 = float(sys.argv[6]), float(sys.argv[7])
LATC = float(sys.argv[8])
K = math.cos(math.radians(LATC))
ESC = W / ((LON1 - LON0) * K)
LAT_TOP = LATC + (H / 2) / ESC
LAT_BOT = LATC - (H / 2) / ESC


def xy(lat, lon):
    return ((lon - LON0) * K * ESC, (LAT_TOP - lat) * ESC)


def anillos(ways):
    """Une segmentos de vías en anillos cerrados (multipolígonos)."""
    segs = [list(w) for w in ways if len(w) > 1]
    out = []
    while segs:
        a = segs.pop(0)
        cambio = True
        while a[0] != a[-1] and cambio:
            cambio = False
            for i, s in enumerate(segs):
                if s[0] == a[-1]:
                    a += s[1:]
                elif s[-1] == a[-1]:
                    a += s[::-1][1:]
                elif s[-1] == a[0]:
                    a = s[:-1] + a
                elif s[0] == a[0]:
                    a = s[::-1][:-1] + a
                else:
                    continue
                segs.pop(i)
                cambio = True
                break
        out.append(a)
    return out


def ruta(puntos, cerrar=True):
    p = [xy(la, lo) for la, lo in puntos]
    d = 'M' + ' L'.join(f'{x:.1f},{y:.1f}' for x, y in p)
    return d + (' Z' if cerrar else '')


def pts(geom):
    return [(round(g['lat'], 7), round(g['lon'], 7)) for g in geom]


agua_d = []
for e in agua:
    if e['type'] == 'way' and 'geometry' in e:
        agua_d.append(ruta(pts(e['geometry'])))
    elif e['type'] == 'relation':
        ws = [pts(m['geometry']) for m in e.get('members', []) if m.get('type') == 'way' and m.get('geometry')]
        for a in anillos(ws):
            agua_d.append(ruta(a))

ANCHO_VIA = {'motorway': 7, 'trunk': 7, 'primary': 5, 'secondary': 3}
vias_d, puentes = [], []
for e in vias:
    if e['type'] != 'way' or 'geometry' not in e:
        continue
    t = e.get('tags', {})
    hw = t.get('highway')
    nombre = t.get('name') or ''
    if t.get('bridge') not in (None, 'no') and nombre.startswith('Puente ') and hw in ('motorway', 'trunk', 'primary', 'secondary'):
        g = e['geometry']
        cx, cy = xy(sum(p['lat'] for p in g) / len(g), sum(p['lon'] for p in g) / len(g))
        if 0 < cx < W and 0 < cy < H:
            puentes.append((ruta(pts(g), False), nombre, e['id'], cx, cy))
    if hw in ANCHO_VIA:
        vias_d.append((ANCHO_VIA[hw], ruta(pts(e['geometry']), False)))

svg = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}">',
       f'<rect width="{W}" height="{H}" fill="#121212"/>']
for w, d in sorted(vias_d):
    svg.append(f'<path d="{d}" fill="none" stroke="#3b3b3b" stroke-width="{w * 0.6:.1f}" stroke-linecap="round" stroke-linejoin="round"/>')
svg.append('<path fill="#F20D20" fill-opacity=".9" fill-rule="evenodd" d="' + ' '.join(agua_d) + '"/>')
for d, nombre, *_ in puentes:
    svg.append(f'<path d="{d}" fill="none" stroke="#101010" stroke-width="13" stroke-linecap="butt"/>')
    svg.append(f'<path d="{d}" fill="none" stroke="#ffffff" stroke-width="7" stroke-linecap="butt"/>')
svg.append('</svg>')
open(salida, 'w').write('\n'.join(svg))

print('agua', len(agua_d), 'vias', len(vias_d), 'puentes', len(puentes))
for d, nombre, i, cx, cy in puentes:
    print('puente', i, nombre, f'{cx:.0f},{cy:.0f}')
for e in vias:
    if e['type'] == 'node':
        x, y = xy(e['lat'], e['lon'])
        print('lugar', e['tags'].get('place'), e['tags'].get('name'), f'{x:.0f},{y:.0f}', e['lat'], e['lon'])
print('lat', LAT_BOT, LAT_TOP)
