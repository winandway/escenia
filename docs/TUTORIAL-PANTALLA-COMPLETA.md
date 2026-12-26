# Tutorial de app a pantalla completa (regla C-PANTALLA-COMPLETA)

Regla de Richard del 26 dic 2026, para **todo tutorial de app de Divoox**. Sus palabras: «es la experiencia del
cliente, que se vea como se va a ver realmente en su teléfono… Una pantalla pequeñita, más pequeña que su pantalla
normal. ¿Para qué ponemos letras por los lados? Eso no es necesario… poner la pantalla completa, el video completo,
porque así todo el mundo lo hace».

## Cómo va el video

1. **La pantalla de la app llena todo el cuadro vertical**, de borde a borde. Sin teléfono dibujado, sin título, sin
   barra de avance y sin textos a los lados ni debajo.
2. La pantalla se graba a tamaño de celular real (390×693, que es 9:16) y se agranda al cuadro de 1080×1920. Si la
   proporción no calza, se rellena con el color de fondo de la propia pantalla, nunca con letras.
3. **Se conservan** el marcador que palpita sobre lo que se toca y el punto del toque antes de cambiar de pantalla.
4. **Qué app es:** solo una etiqueta chica del color de la app (rojo, cliente; azul, conductor) arriba, en la barra
   de estado, sin tapar botones.
5. **Subtítulos:** pequeños, sobre la parte baja de la pantalla, y solo si no tapan lo que se toca. Se prueban tres
   alturas; si ninguna queda libre, ese paso va sin subtítulos: la voz manda.
6. «Nombres y precios de ejemplo» va **una sola vez, en la portada**.
7. Una sola versión por video, MP4 de menos de 15 MB, yuv420p de rango limitado (C-COLOR-1).

## Cómo se hace (receta del piloto de Camiones)

El piloto son los dos tutoriales de Camiones (cliente y camionero), hechos desde la demostración navegable que Richard
aprobó. El trabajo vive en `encargos/divoox-camiones-tutorial/` (fuera de git):

- `scripts/guion.mts`: un bloque de voz por pantalla (qué recorrido y qué paso se ve mientras suena).
- `scripts/voz.mts` (desde `estacion/`): la voz «neutra» del banco, por bloques guardados por su texto. Cambiar una
  frase cuesta solo ese bloque (uno o dos centavos).
- `scripts/grabar.mjs`: abre la demostración con el navegador (Playwright), esconde lo de fuera de la pantalla y
  graba cuadro por cuadro. El latido del botón marcado sigue el reloj del video, así sale igual cada vez.
- `scripts/armar.mjs`: voz a −14 LUFS, música propia del motor muy baja, un «pop» en cada toque y la entrega final.
- `scripts/recorrer.mjs`: captura todos los pasos para revisarlos antes de grabar.

Cuesta unos treinta centavos por video de dos minutos y medio (solo la voz).

## Lo que no se hace

- No se rediseñan las pantallas: se graban tal cual.
- No se usa el formato de bloques (teléfono 3D) para estos tutoriales: achica y altera la pantalla.
- La voz no dice precios ni porcentajes, y no afirma que Divoox cobra o garantiza el pago.
