#!/bin/bash
# Difumina el borde de abajo y los hombros de una persona en video transparente (WebM con alfa), para que un busto
# de selfie no se vea con los hombros cortados en recto (Richard, 30 nov 2026, video de Yuswaldo). La cabeza no se
# toca: los lados solo se desvanecen por debajo del 55 % del alto.
# Uso: difuminar-busto.sh entrada.webm salida.webm [fraccion-abajo=0.28] [fraccion-lados=0.14]
set -euo pipefail
entrada="$1"; salida="$2"; abajo="${3:-0.28}"; lados="${4:-0.14}"
ffmpeg -v error -y -c:v libvpx-vp9 -i "$entrada" -filter_complex \
  "[0:v]format=rgba,geq=r='r(X,Y)':g='g(X,Y)':b='b(X,Y)':a='alpha(X,Y)*clip((H-Y)/(${abajo}*H),0,1)*if(lt(Y,0.55*H),1,clip(min(X,W-X)/(${lados}*W),0,1))'[v]" \
  -map "[v]" -c:v libvpx-vp9 -pix_fmt yuva420p -auto-alt-ref 0 -b:v 0 -crf 24 "$salida"
