# Formato «Explicador»: una idea narrada paso a paso, en vertical y en horizontal

Nació el 1 dic 2026 con el video de la Propuesta 2 de Windoce a la tienda Bajaj de Ciudad del Este (Divoox en
Paraguay). Es para propuestas y presentaciones «como con manzanitas»: una voz del banco explica una idea, cada
frase trae su pantalla y las cifras saltan en grande con su fuente. Sale en 16:9 (1920×1080) y 9:16 (1080×1920)
del mismo plan, sin persona que hable (cuesta solo la voz: unos 19 ¢ por dos minutos).

## Las piezas

- `estacion/src/remotion/Explicador.tsx`: la plantilla (composición «Explicador»). Todo se mide contra el lado
  corto, así que el mismo momento se ve bien en los dos formatos.
- `estacion/src/explicador-plan.ts`: el plan y la hora de cada momento (prueba `pruebas/explicador.test.ts`).
- `estacion/src/explicador.ts`: los pasos.

```
npx tsx src/explicador.ts <plan.json> --paso voz        # paga la voz una sola vez; si el texto no cambia, la reusa
npx tsx src/explicador.ts <plan.json> --paso cuadros --en 0,2500,9000 [--formato 16x9]
npx tsx src/explicador.ts <plan.json> --paso armar      # los dos formatos, −14 LUFS, yuv420p rango tv (C-COLOR-1)
```

## El plan (fuera de git, junto al material del cliente)

`archivo`, `voz` (del banco; por defecto `neutra`), `letras_por_segundo`, `logo`, `musica`, `musica_volumen`,
`cola_ms`, `formatos`, `partes` (la voz por partes) y `momentos`. Cada momento lleva su `frase` literal (como
la dice la voz: las cifras en letras) y un `tipo`:

| tipo                     | Qué se ve                                                                                                                                                                                                                                                            |
| ------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `foto`                   | Foto a pantalla llena que se mueve, con `titulo`, `rotulo` (pin rojo) y `credito`; `imagen2` la parte en dos. Con `completa: true` la foto entra ENTERA (C-FOTO-COMPLETA), en un recuadro con su forma real, sobre la misma foto desenfocada, y el título va debajo. |
| `cifra`                  | Número que sube (`valor`, `decimales`, `sufijo`), `etiqueta` roja y `fuente` en chico.                                                                                                                                                                               |
| `titulo`                 | Una idea en letras grandes (`*palabra*` en rojo), con imagen opcional en una tarjeta; con `completa: true` la imagen entra entera, con su forma real.                                                                                                                |
| `suma`                   | Tarjetas que entran con su frase y un «+» entre ellas; `resultado` al final.                                                                                                                                                                                         |
| `telefono` / `telefonos` | Una o varias pantallas reales de la app en teléfonos, cada una con su etiqueta.                                                                                                                                                                                      |
| `mapa`                   | Mapa real (Natural Earth, dominio público) que se dibuja (`dibujar`), con país resaltado, punto con nombre, cifra o un signo que cambia («?» → «1.ª»). Los trazos salen de `mapa/hacer.py`.                                                                          |
| `proporcion`             | Diez íconos; los de moto se encienden («4 de cada 10»).                                                                                                                                                                                                              |
| `pasos`                  | Círculo de pasos que se encienden con su frase.                                                                                                                                                                                                                      |
| `linea`                  | Línea de tiempo por etapas.                                                                                                                                                                                                                                          |
| `barras`                 | Barras que suben con su frase (supuestos, con su aviso).                                                                                                                                                                                                             |
| `cierre`                 | Logo, foto del producto, frase final y créditos de las fotos en `pie`.                                                                                                                                                                                               |
| `descarga`               | Logo grande en una tarjeta oscura, título y el botón de Google Play (`imagen`) que late, con una mano que lo toca y el `subtitulo` debajo.                                                                                                                           |
| `contacto`               | El número para llamar, enorme y legible (`telefono`), en una píldora negra con borde del color de resalte, un círculo verde con el teléfono arriba y debajo quién atiende (`rotulo`) y su cargo (`rotulo2`). C-NUMERO-EN-PANTALLA.                                   |

Reglas: fotos reales con su crédito en pantalla (Wikimedia Commons con autor y licencia, o el material del propio
cliente), mapas reales, cifras solo de la investigación con su fuente, y las pantallas de la app sin montos que
no correspondan al país del video.

## Sin hueco de canción (C-SIN-HUECO, 2 dic 2026)

Hasta el 2 dic 2026 una parte de la voz podía ser `{ "silencio": 5, "cancion": …, "artista": … }`: la voz callaba y
arriba a la izquierda salía un recuadro negro para pegar la canción. Richard nunca pega nada ahí en estos videos, el
recuadro salía vacío y «se ve muy feo»: se quitó. El plan ya no admite esa parte (el error dice C-SIN-HUECO), la
plantilla no tiene recuadro y la voz va pegada de punta a punta (C-VOZ-PEGADA sin excepciones). La canción se nombra
con la voz y, si se quiere, con un momento `titulo` («La vida es un _carnaval_»). Prueba: `pruebas/explicador.test.ts`,
bloque «sin hueco de canción (C-SIN-HUECO)».

En el cierre, una imagen PNG (un producto recortado) se ve entera y una foto JPG llena la tarjeta.

Para Metricool (subida máxima de 10 MB) se hace una copia liviana con ffmpeg a unos 1,25 Mbps, con las mismas
marcas de color (yuv420p, rango tv, BT.709).

## Conversación con presentadores (2 dic 2026, propuesta Bajaj v2 con Camila y Juan)

- `presentadores` en el plan: cada uno con su foto de cuerpo completo sin fondo, su lado, su nombre, su rol y su voz
  del banco. Las `partes` pasan a ser líneas `{ "quien": 0, "texto": "…" }`; cada línea se hace con la voz de quien
  la dice y se guarda aparte (cambiar una no paga las otras); `pausa_turno_ms` es el silencio entre líneas.
- En pantalla (C-PRESENTADORA-1): los dos de cuerpo completo y grandes, uno a cada lado, delante de lo presentado;
  quien habla se ve un poco más cerca y quien escucha un poco atrás y más oscuro; respiran aunque estén quietos; su
  nombre aparece la primera vez que hablan. Lo presentado va al centro (horizontal) o arriba (vertical).
- El clip hablando de cada uno (`video`, FlashTalk sobre verde y croma) se agrega cuando se aprueba el guion.
- `presentadores_alto`: alto de los presentadores en el vertical (px sobre 1920; por defecto 900). `subtitulos_abajo`:
  los subtítulos van al pie, sobre las piernas, y dejan libre la foto de arriba. La zona de lo presentado se calcula
  entre los dos (C-EXPLICADOR-ZONA): las fotos y las pantallas del teléfono caben enteras y el presentador «medio»
  asoma la cabeza justo debajo, sin taparlas.
- **Fotos del lugar (C-FOTO-LUGAR):** el lugar del video se muestra solo con las fotos reales que entrega Richard;
  nunca con bancos de imágenes que «se parezcan». En el lanzamiento de Divoox, las tres de Puerto Ordaz / Ciudad
  Guayana.

### Uno a la vez y foto a pantalla completa (5 dic 2026, orden de Richard)

- `presentadores_centrados: true`: habla uno solo, en el centro y grande; el que escucha no aparece (C-UNO-A-LA-VEZ).
- `pantalla: true` en un momento `foto`: la foto va de fondo a pantalla completa, sin recuadro ni marco
  (C-FOTO-PANTALLA). Solo para fotos sin personas; con gente se usa `completa`.
- En los momentos que no son foto ni cierre (pantallas del teléfono, cifras, títulos) no sale ningún presentador: se ve
  una sola cosa a la vez.
- `letras_por_segundo: 0`: la voz se usa tal como la entrega ElevenLabs, sin frenarla ni acelerarla (C-VOZ-NATURAL).

### Planos, clips y subtítulos (2 dic 2026, v2 aprobada por Gerencia)

- Cada línea puede llevar `plano`: «dos» (los dos de cuerpo entero), «solo» (quien habla, entero y más cerca) o
  «medio» (de la cintura para arriba, corrido hacia su borde). Entre una línea y otra la cámara cambia con un golpe
  corto; quien escucha se gira hacia quien habla y asiente.
- `--paso presentadores`: cada línea con su clip (FlashTalk sobre verde, mejora a 1080p y croma), de a cuatro a la
  vez; quien escucha usa el primer cuadro de su clip. Unos 3,2 dólares para 2 minutos de conversación.
- La firma de cada línea de voz es quién, ritmo y texto: cambiar un plano no vuelve a pagar la voz.
- Subtítulos: una cifra dicha en palabras no se parte; las cifras y las barras salen ya completas (nunca un número
  a medias en una hoja de cuadros).

## Más vida en los anuncios con presentadores (6 dic 2026, Richard: «póngale más candela… un video más profesional»)

Nació con «Ya llegamos a Puerto Ordaz y San Félix» de Divoox (publicidad/divoox/ya-llegamos, fuera de git).

- **Fondos de color por momento (C-TONOS):** `fondo` en cada momento: `oscuro` (negro con rojo, el de siempre),
  `rojo`, `noche` (azul) o `claro` (blanco). El texto y el resalte cambian solos para que se lean: en rojo y en noche
  el resalte va en amarillo. El claro solo se acepta en «telefono», «titulo» y «descarga».
- **Lluvia de billetes:** `"lluvia": "dolares"` en un momento (por ejemplo, la cifra del regalo). Caen girando billetes
  verdes dibujados en la plantilla, sin costo.
- **Fotos con movimiento:** `"video": "animadas/<clip>.mp4"` en una foto de pantalla completa. El clip sale de la foto
  con Kling 2.5 Turbo Pro: 35 ¢ por 5 s, con `src/animar-imagen.ts --modelo kling`. Si el momento dura más que el clip,
  el clip va más despacio para no quedar en negro. Las fotos reales vienen de Wikimedia Commons, con licencia libre y
  su crédito en pantalla.
- **Momento «descarga»:**
  - va en medio del video;
  - lleva el logo grande en una tarjeta oscura, el título y el botón de Google Play (`imagen`), que late;
  - una mano toca el botón y el `subtitulo` va debajo.
- **Ninguna pantalla vacía (C-SIN-VACIO):**
  - en un plan con presentadores, un «titulo» sin `imagen` no pasa la validación;
  - con presentadores centrados, los momentos sin persona usan toda la pantalla hasta los subtítulos.
- **Gestos distintos (C-GESTOS-1):**
  - cada línea de un presentador lleva `gesto`, que va en inglés en la indicación de OmniHuman 1.5, junto con un
    pedido de buena sincronía de la boca;
  - la misma persona no repite gesto en el video;
  - tampoco repite uno de los videos anteriores: `historial_gestos` apunta a un archivo junto al plan, el de Divoox es
    publicidad/divoox/gestos-usados.json, y cada video nuevo le suma los suyos;
  - además conviene alternar poses: varias entradas en `presentadores` con el mismo nombre y otra foto (Camila con los
    brazos abiertos o con la mano en la cintura; Juan con los brazos abajo o con el teléfono). Cada entrada se cuenta
    como la misma persona para los gestos.
- **Cada frase con la persona a la vista:** con presentadores centrados, el que habla solo se ve en fotos y en el
  cierre. Para no pagar clips que no se ven, cada línea arranca sobre una foto de lugar y después corta al teléfono, la
  cifra o la lista.
- **Manos dentro del cuadro (C-MANOS-ADENTRO):**
  - el lienzo de cada presentador para OmniHuman mide 1200 × 1536 (antes 896 de ancho, y al abrir los brazos las
    manos salían cortadas);
  - la indicación de cada línea pide las manos dentro del cuadro y cerca del cuerpo. Los gestos se escriben así:
    a la altura del pecho, codos pegados. Nada de «abre los brazos de par en par».
- **Si la voz promete un número, el número sale (C-NUMERO-EN-PANTALLA):** si una línea dice «el número que ves en
  pantalla» (o parecido), el plan no pasa sin un momento `contacto` con su `telefono`, o sin un momento que ya escriba
  el número. El número va en la tarjeta de contacto, nunca en rojo sobre una foto clara.
- **Cada línea arranca con su propio cuadro:** el primer cuadro de cada línea sale de su mismo clip
  (`linea-N-inicio-*.png`), para que la persona no aparezca chiquita en una esquina al cambiar de turno.
- **La firma del video armado incluye la plantilla:** si cambia la plantilla, el video se vuelve a armar aunque los
  datos sean los mismos.

## Personaje entero, sin recuadro (C-PERSONAJE-ENTERO, 6 dic 2026)

Orden de Richard: queda PROHIBIDO para siempre el personaje (o quien va en la moto) metido en un recuadro con
borde de color: el recuadro le cortaba la cabeza a la gente. Formato único:

1. El personaje va COMPLETO y GRANDE, de cuerpo entero (cabeza, piernas y pies), parado en la parte de abajo del
   cuadro. Campo `personaje` del momento: una imagen sin fondo; una foto con `completa: true` hace lo mismo y entra
   entera (su fondo es la misma foto desenfocada a pantalla completa). Sin marco, sin borde.
2. El logo va arriba y el texto justo debajo del logo, sin tapar al personaje. Los subtítulos van encima de su cabeza.
3. El fondo es a pantalla completa: la `imagen` de un título es el fondo (foto real con su crédito; una pantalla de
   la app también), nunca una tarjeta. En el cierre, una foto JPG es el fondo y un producto PNG va entero abajo.

Candado: `pruebas/explicador-personaje.test.ts` falla si la plantilla vuelve a tener una tarjeta de imagen con borde
(overflow oculto + borde de color), si la caja del personaje se sale del cuadro o si el plan trae el plano «medio»
(de la cintura para arriba). La caja se calcula en `cajaPersonaje` (`explicador-tipos.ts`). Las pantallas de teléfono
con marco no se usan en videos con personaje: la pantalla de la app va de fondo.

## Comerciales por ciudad (7 dic 2026, Divoox Valencia y Maracay)

- Molde: `publicidad/divoox/valencia-maracay/` (fuera de git): una carpeta por ciudad con su plan, sus fotos reales de
  Commons (créditos en `fotos/LICENCIAS.md`) y su versión con el cierre del regalo (`plan-*-regalo.json`).
- Las líneas que se repiten entre ciudades se reusan gratis: se copian `trabajo/<archivo>/voz/linea-N` y
  `hablando/linea-N*` de la otra ciudad antes de correr los pasos. Solo se pagan la primera y la última línea.
- Para rehacer el clip de una línea: se aparta `hablando/linea-N*` y se vuelve a correr `--paso presentadores`; el
  armado lo nota solo (C-CLIP-FRESCO).
- El cierre puede ir sobre blanco con el logo para fondo claro (`fondo: "claro"`), y en el cierre se ve quien habla
  (C-CIERRE-CON-GENTE).
- Las pantallas de la app son capturas reales que saca la sesión de Divoox con el tabulador de esa ciudad. Una ciudad
  sin zona abierta lleva las pantallas de otra con el precio y el destino tapados, y no se publica hasta que abra.
