# Mapa real de OpenStreetMap (C-LUGAR-REAL)

Dibuja el mapa de una ciudad con datos reales de OpenStreetMap, en negro y rojo de Divoox. Nada lo dibuja una IA.

1. `bash bajar.sh` en una carpeta de trabajo con `agua.txt` y `vias.txt` (consultas de Overpass: agua, vías
   principales, puentes y nombres de lugares). Reintenta con espera creciente en cuatro servidores públicos,
   porque suelen estar llenos. Deja `agua.json` y `vias.json` (cada uno trae `osm3s.timestamp_osm_base`, la
   fecha exacta de los datos).
2. `python3 -I dibujar.py agua.json vias.json salida.svg ANCHO ALTO LON_OESTE LON_ESTE LAT_CENTRO` dibuja el
   agua en rojo, las vías en gris y los puentes con nombre «Puente …» en blanco. Imprime dónde caen los puentes
   y los lugares, para poner los rótulos encima con HTML.
3. Los rótulos y el crédito «© OpenStreetMap» van en un HTML aparte (ejemplo:
   `publicidad/divoox/yuswaldo/graficos/mapa-osm.html`) y se toma la captura con Chrome sin ventana.

Datos © colaboradores de OpenStreetMap, licencia ODbL: el crédito es obligatorio y va siempre visible.
