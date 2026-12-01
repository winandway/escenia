#!/bin/bash
# Recodifica un video ya entregado al formato que ven bien todos los celulares y WhatsApp (C-COLOR-1, 1 dic 2026):
# H.264 yuv420p de rango limitado (tv), BT.709, +faststart. Pasa el rango completo (yuvj) a limitado sin cambiar
# cómo se ve, y deja el audio tal cual.
# Uso: recodificar-color.sh entrada.mp4 salida.mp4 [normal|whatsapp]
set -euo pipefail
entrada="$1"; salida="$2"; tipo="${3:-normal}"
if [ "$tipo" = "whatsapp" ]; then perfil=(-profile:v main -level:v 4.0 -crf 23); else perfil=(-profile:v high -level:v 4.1 -crf 17); fi
ffmpeg -v error -y -i "$entrada" -map 0:v:0 -map 0:a? \
  -vf "scale=in_range=auto:out_range=tv,format=yuv420p" \
  -c:v libx264 -preset slow "${perfil[@]}" -pix_fmt yuv420p \
  -color_range tv -colorspace bt709 -color_primaries bt709 -color_trc bt709 \
  -c:a copy -movflags +faststart "$salida"
