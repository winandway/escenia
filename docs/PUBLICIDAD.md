# Publicidad en Short: el anuncio vertical de un producto, con avatar que habla

> Pedido por Richard el 17 oct 2026: _«una sesión publicitaria… que yo pase cuatro, cinco, seis
> imágenes y que armemos un short con voz… una voz femenina… como un avatar que está hablando. No
> importa que esté fija en la imagen… que no sea muy caro… una carpeta donde van a ir todas las
> imágenes publicitarias, logo, productos, el avatar… se genera un short de 30, 40 segundos donde va a
> vender un producto… para proinshop.com… hacemos un prototipo y dependiendo del prototipo vemos el
> precio y desarrollamos el software»_.

## El prototipo (17 oct 2026): el generador de 1200 W de Pro In Shop

`publicidad/proinshop/trabajo/plan-generador/anuncio.mp4` (29,9 s, vertical). Costó **0,59 $**: la voz
2 centavos y la chica hablando 57 centavos (2 ¢ por segundo).

Cómo se ve: el logo arriba a la izquierda; el texto grande de cada momento en la caja roja de la marca
(«¿SE TE VA LA LUZ?», «1200 W», «MOTOR 3.5 HP · 4 TIEMPOS»…); la foto del producto en una tarjeta que
entra con un golpe y se sigue acercando; las cosas que se pueden encender entran una a una cuando se
dicen; subtítulos al estilo CapCut con la palabra en rojo; la chica hablando abajo a la izquierda (su
mano apunta al producto; ahí YouTube no tapa nada); música con bombo y bajo bajita, un golpe en cada
cambio de foto, y la tarjeta final en blanco con el logo, el Instagram, la web y «¡Pídelo hoy!».

## La carpeta del cliente

```
publicidad/<cliente>/          (fuera de git: es material del cliente)
  logo/        los logos
  productos/   las fotos de cada producto
  avatar/      la persona que habla, en PNG sin fondo
  plan-<producto>.json   lo que dice la voz y en qué palabra entra cada foto y cada texto
  trabajo/<plan>/        la voz, el avatar sin fondo y el anuncio terminado
```

## Cómo se arma (desde estacion/)

```
npx tsx src/publicidad.ts ../publicidad/proinshop/plan-generador.json --paso voz
npx tsx src/publicidad.ts ../publicidad/proinshop/plan-generador.json --paso avatar
npx tsx src/publicidad.ts ../publicidad/proinshop/plan-generador.json --paso armar
```

- **voz:** el texto con la voz femenina de ElevenLabs (o la de Richard); no pasa de 45 s.
- **avatar:** la chica sobre verde parejo → FlashTalk la hace hablar con esa voz (2 ¢/s) → se le quita
  el verde (`croma.ts`) y queda un video transparente. Sin `avatar` en el plan, el anuncio sale sin ella.
- **armar:** cada `frase` del plan tiene que ser literal de lo que dice la voz (las cifras quedan en
  número: «1200 vatios», «12 voltios»). Si una no está, no arma y dice cuál.

Piezas: `estacion/src/publicidad-plan.ts` (plan, tiempos y costo; pruebas en
`pruebas/publicidad.test.ts`), `estacion/src/publicidad.ts` (los pasos),
`estacion/src/remotion/Publicidad.tsx` y `publicidad-diseno.ts` (la plantilla, composición
«Publicidad»).

## En el panel: menú «Publicidad» (desde el 17 oct 2026)

Richard pide el anuncio desde el panel y la Mac lo arma sola. No hace falta escribir ningún plan.

1. En **Imágenes**, una carpeta por cliente con su logo (que el archivo se llame «logo», mejor sin
   fondo), las fotos del producto y la foto de la persona que habla.
2. En **Publicidad**: el nombre, lo que dice la voz (de 30 a 115 palabras; las cifras en número), el
   idioma, la voz del **banco de voces** (cada una con su botón para oírla antes de elegirla), las
   carpetas y la persona que habla (sus miniaturas salen al marcar las carpetas; «Sin persona» también
   vale). Lo escrito se guarda solo mientras se escribe.
3. La Mac lo toma: baja las imágenes, la IA del panel decide qué foto y qué texto grande van en cada
   frase, saca el color de la marca del logo, hace la voz, la persona hablando y el video, y lo sube.
4. En la lista: el video para verlo y el botón para descargarlo, lo que costó, «Armar otra vez» (otro
   plan con las mismas fotos; la voz y la persona ya pagadas se reutilizan) y «Quitar» en los tres
   puntos.

Si la foto de la persona no tiene fondo, sale recortada de cuerpo entero abajo a la izquierda (como en el
prototipo). Si trae su fondo, sale hablando dentro de un recuadro redondeado del color de la marca.

Antes de gastar, el panel calcula el anuncio entero (plan, voz y persona) contra el tope diario.

**Primer anuncio hecho desde el panel (17 oct 2026):** el generador de Pro In Shop con la voz venezolana
y la chica hablando, 29,9 s, en 7 minutos de punta a punta. Costó **0,6277 $**: plan 0,0115 $ + voz
0,0422 $ + persona 0,574 $. El color de la marca salió solo del logo.

Piezas: `compartido/publicidad.ts` (el pedido, el plan de la IA y el costo estimado),
`src/lib/publicidades.ts` y `src/lib/publicidad-ia.ts` (la fila y la IA), `src/app/publicidad/` (la
página), las rutas `/datos/publicidades` y `/datos/estacion/publicidades/*`,
`estacion/src/publicidades.ts` (la vuelta de la Mac) y `src/componentes/BancoDeVoces.tsx`.

## El banco de voces

Las cinco voces: la de Richard (clonada), la femenina de catálogo, la **venezolana** (chica joven de
Caracas, diseñada en ElevenLabs el 17 oct 2026; se lee con el modelo v3), la **neutra** (mujer joven sin
acento de ningún país, diseñada el 5 nov 2026 con Voice Design v3 y leída con v3; `ELEVENLABS_VOICE_ID_NEUTRA`),
que Richard eligió para los comerciales que corren en varios países, y la **paisa** (mujer joven de Medellín,
la «paisa 1» que le gustó el 5 nov; creada en la cuenta el 6 nov a partir de su vista previa con
`POST /v1/text-to-voice` y leída con v3; `ELEVENLABS_VOICE_ID_PAISA`). Desde el 29 nov 2026 hay una sexta voz, la primera de hombre: **venezolano**. Desde el mismo 29 nov es «Daniel» de la biblioteca de ElevenLabs (caraqueño de mediana edad, cálido y con energía, leído con v3; `ELEVENLABS_VOICE_ID_VENEZOLANO`). Richard pidió un acento venezolano real: «Paul», la primera, no sonaba venezolana. Se probaron Daniel, «Juan, presentador de pódcast» y «Rudy», y se quedó Daniel, la única descrita para anuncios con acento de Caracas. La usa el presentador del video del equipo de Yuswaldo (Divoox Guayana, `publicidad/divoox/yuswaldo/plan-equipo.json`). La clave de la Estación ya no tiene el permiso de diseñar voces (`voice_generation`), por eso se usó una voz de la biblioteca. El banco sale en Publicidad,
Comerciales y Nuevo video. Las muestras viven en el almacén del panel (`voces/<voz>.mp3`) y se rehacen
con `npx tsx src/muestras-voces.ts` desde `estacion/` (unos 2 centavos por voz).

## Anuncio largo con capturas: la bienvenida de QRBott (21 oct 2026)

Richard pidió un anuncio vertical de unos 90 segundos que se le manda al cliente cuando pide más
información: la chica venezolana explica todas las herramientas de QRBott una detrás de otra, con las
capturas del sistema bien de cerca, y cierra con las tres opciones para conocerlo («responde 1, 2 o 3»)
y la garantía de 30 días. El guion es el de Richard (el PDF «tomas del video de 90 segundos»).

Material en `publicidad/qrbott/` (fuera de git): `capturas/` (sacadas del PDF en su calidad original con
`pdfimages -j`), `avatar/` (la foto original, su recorte y las poses), `logo/`, `plan-bienvenida.json`.

Lo que el plan admite ahora (todo opcional; el anuncio de Pro In Shop sigue igual):

| Campo                          | Para qué                                                                                                                                                                                                           |
| ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `partes`                       | La voz por partes: cada una se hace y se guarda aparte; rehacer una sola no cambia las otras ni obliga a pagar de nuevo la persona de las demás.                                                                   |
| `maximo_seg`, `cola_ms`        | Lo largo que puede durar la voz (110 s aquí) y cuánto queda la tarjeta final.                                                                                                                                      |
| `tema: "oscuro"`               | Marcas con logo claro: el logo va sobre oscuro y el cierre también.                                                                                                                                                |
| momento `enfoque`              | La zona de la captura que se ve de cerca (fracciones de 0 a 1). La cámara viaja desde la imagen entera, o desde la zona anterior si es la misma captura.                                                           |
| momento `persona`              | Desde ese momento habla esa foto, de `medio` cuerpo (abajo a la izquierda) o de `cuerpo` completo (al centro, sin tarjeta). Cada tramo es su propio video de FlashTalk con su pedazo de voz; ninguno pasa de 35 s. |
| momento `sin_tarjeta`          | Ese momento va sin captura (la persona de cuerpo completo ocupa la pantalla).                                                                                                                                      |
| momento `sonido`               | El efecto de ese momento (caja registradora, cámara, teclado, reloj…), de `recursos/sfx*`.                                                                                                                         |
| momento `cifra`                | Un número que sube como contador (la utilidad neta).                                                                                                                                                               |
| momento `oscurecer`, `entrada` | La captura baja a oscuro («mientras tú duermes»); la tarjeta entra con golpe o barriendo de lado.                                                                                                                  |

Pasos (desde `estacion/`): `--paso voz`, `--paso verdes` (deja las figuras sobre verde para revisarlas
antes de pagar), `--paso avatar` y `--paso armar`.

**Quitar el fondo sin costo:** si la foto de la persona no es transparente, la Mac le quita el fondo con
su propio reconocimiento (`estacion/herramientas/quitar-fondo.swift`, Vision) y limpia el borde. Si la
foto traía el «tablero de cuadritos» pintado (no es transparencia de verdad), lo reconoce y borra lo que
quedó de él pegado a la persona (C-FONDO-3). Las poses nuevas (señalando, mostrando el número uno) salen
de la misma foto con Seedream edit (3 ¢ cada una).

**La portada de WhatsApp:** el primer cuadro ya trae el título completo y la persona quieta (WhatsApp lo
usa de miniatura).

## El video real del cliente de fondo: el agua de Pro In Shop (27 oct 2026)

Richard pasó dos videos grabados con el teléfono (el sistema de ósmosis inversa bajo el fregadero y la
prueba con un medidor: el agua del grifo marca rojo y la del sistema, verde) y pidió el video real con
un avatar hablando delante.

- **momento `video`** (`archivo`, `desde_s`, `velocidad` de 0,25 a 4): el video del cliente a pantalla
  completa en el diseño `pantalla` (o corriendo dentro del teléfono en el diseño `telefono`, desde el 6 nov
  2026), desde ese segundo y más rápido si hay tiempos muertos. Se pasa una vez
  a vertical 1080×1920 (girado si el teléfono lo grabó acostado) y sin sonido; su cuadro de ese segundo
  sirve de fondo difuminado y de miniatura.
- **`cierre.imagen`**: el producto sin fondo debajo de las líneas de la tarjeta final (aquí, el equipo
  recortado del folleto del cliente con la Mac), para que el cierre no quede vacío.
- **El avatar del cliente**: la asesora de Pro In Shop (camisa roja con cuello y puños negros, cuerpo sano;
  Richard no quiere avatares demasiado flacos). La IA escribe mal el nombre en la ropa («Pro In Ship»):
  se pide solo la diana y el nombre se borda después pegando el logo real (`asesora-*-logo.png`). Las
  poses con el logo no se voltean (el texto saldría al revés): a la derecha va la de frente con
  `apunta: "izquierda"`.

Plan `publicidad/proinshop/plan-agua.json`; costó 49 ¢ (voz 4 ¢ y la asesora 45 ¢), más 27 ¢ de
imágenes del avatar.

### La versión «demostración en vivo» (27 oct 2026, C-DEMO-1)

Richard: el comercial corto es una promo; para un producto que se demuestra hace falta la prueba entera,
sin cortes, con el sonido del agua y la chica narrando encima. Plan `plan-agua-demo.json` (1 min 47 s):

- La prueba corre de un solo momento con `video.sonido: 1`; los demás momentos de la prueba solo cambian
  el texto grande.
- Cada frase con su hora: `{ "texto": "Rojo. Míralo de cerca…", "desde_ms": 28500 }` (la hora del anuncio
  = el segundo del video donde el medidor se pone en rojo, más lo que dura la presentación).
- La asesora en el círculo de abajo durante la prueba; de cuerpo entero al presentar y al cerrar.
- `musica_volumen: 0.05`: la música casi no se oye; se oye el agua.

## Maggie y el comercial de franquicias sin marca (25 oct 2026)

**Maggie** es el nombre de la chica de los anuncios (la del moño, con más curvas, desde la tarjeta de
saldo); habla con la voz venezolana. Sus fotos viven en `publicidad/maggie/` (fuera de git): el look de
la tarjeta (`tarjeta-*.png`) y el de ejecutiva de ventas (`ejecutiva-*.png`: blazer negro, vestido vino
hasta la rodilla, tacones; poses señalando, presentando, segura con las manos juntas y de espaldas).

El comercial de franquicias (la «opción 2, directa» de Richard: tú, gancho en el primer segundo) **no
dice la marca**: crea expectativa y lleva a un formulario.

- **`logo: ""`**: el anuncio no muestra ninguna marca, ni arriba a la izquierda ni en el cierre. El cierre
  pone las líneas al centro y una flecha que late hacia abajo, donde está el botón del anuncio: «toca aquí
  abajo y llena el formulario» sirve igual para el formulario de Facebook que para un enlace a la web.
- Las pantallas de la app vienen con «SU MARCA» en la cabecera (la app sale con la marca del dueño de la
  franquicia). Traían su propio marco de teléfono: se recortan 66 px por lado para que no quede un teléfono
  dentro de otro.
- Música propia corporativa: `corporate-inspiring-piano-pulse-business.mp3` (piano en corcheas, pulso
  de bombo, bajo; `node scripts/musica-propia.mjs`).

Plan `publicidad/franquicias/plan-maggie-directa.json`, pantallas en `publicidad/franquicias/pantallas/`.

**Versión 2, con fotos (25 oct 2026):** Richard preparó una secuencia de fotos de cine (una por frase) en
vez de las pantallas de la app, porque el comercial pide socios con 50.000 a 100.000 dólares y tiene que
verse a esa altura. Plan `plan-maggie-fotos.json`, fotos en `publicidad/franquicias/fotos/` y el estudio
escena por escena en `ESTUDIO-IMAGENES-FRANQUICIAS.md`. Usa `trabajo_de` con el plan de la versión 1: la
misma voz y los mismos videos de Maggie, sin pagar de nuevo. Diseño `pantalla` (la foto a pantalla
completa y Maggie delante, más grande que antes y volteada para señalar la foto). Ese diseño es solo para
fotos: las capturas de software van enteras (C-PUBLICIDAD-ENTERA). Las fotos con logos de otras marcas,
cifras inventadas o promesas de ganancia («crecimiento garantizado», «ingresos recurrentes») no entran.

**Pausas y volumen (25 oct 2026, C-VOZ-PUBLICIDAD):** al juntar la voz por partes se recorta el silencio
de las puntas de cada parte, así la pausa entre escena y escena es como las de adentro de las frases
(`pausa_ms`, 150 por defecto; el comercial va con 120). La voz se sube a `voz_lufs` (−14, como suenan las
redes) solo con ganancia, sin efectos. Para rehacer solo la unión de una voz ya pagada: mover su
`voz.json` fuera de la carpeta de trabajo y correr `--paso voz` (no paga: las partes están guardadas).
Lo de antes queda en `anterior/`, y `--paso avatar` recorta de ahí los videos de la persona que dicen lo
mismo; solo paga los tramos que cambiaron por dentro.

## La tarjeta de saldo y el diseño «pizarra» (QRBott, 23 oct 2026)

Richard pidió el video de la tarjeta de saldo «como lo que ya estamos haciendo pero los fondos los vamos
a ir cambiando», la chica con el moño amarrado, otra ropa y las piernas un poco más gorditas, las
capturas «bien centradas en la pantalla del teléfono de forma vertical», y ella a un lado, unas veces
corta y otras alta, señalando la pantalla, y a veces de espaldas «como cuando uno está apuntando a una
pizarra».

- **`diseno: "pizarra"`**: un teléfono grande (660×1240) dibujado (marco oscuro, la isla y la hora arriba) con la captura
  entera y centrada en su pantalla. Va del lado contrario a la persona y cruza la pantalla deslizándose
  cuando ella cambia de lado; sin nadie, se queda al centro. Cada captura nueva entra subiendo un poco,
  como al cambiar de pantalla en una app. Nunca se acerca.
- **Ella va delante del teléfono y puede taparle un pedazo** (Richard, al ver la primera prueba con el
  teléfono más chico: «estirar un poquito más la pantalla… que el cuerpo de ella quede por arriba como si
  fuese una pizarra… eso no importa»). Su mano entra 110 px sobre el teléfono; la de espaldas, 170 px.
- **momento `persona.lado`** (`izquierda` o `derecha`): de qué lado está ella. La foto se voltea sola para
  que su mano apunte al teléfono (`apunta` dice hacia dónde apunta en la foto original; por defecto, a la
  derecha). `encuadre: "medio"` es la corta (880 px de alto) y `"cuerpo"` la alta (1300 px).
- **momento `persona.quieta`**: una foto quieta que no habla, para la pose de espaldas señalando la
  pantalla. Se mece despacio, respira, y un destello del color de la marca late donde su dedo toca el
  teléfono. No paga avatar; la voz sigue sonando como si explicara de cara a la pizarra.
- **Capturas de computadora**: una pantalla ancha no cabe derecha en un teléfono. Se recorta antes la
  parte que importa en una imagen aparte (la ventana de cobro, el recibo, el menú de la izquierda), entera.
- **Paso `cuadros`**: `npx tsx src/publicidad.ts <plan> --paso cuadros --en 0,300,900` deja cuadros
  sueltos (sin armar el video) en la carpeta de trabajo. Con todas las personas marcadas `quieta` en una
  copia del plan, se revisa la composición entera antes de pagar el avatar.

- **momento `senales`** (29 nov 2026, C-PIZARRA-2): hasta tres zonas de la captura, en fracciones de 0 a 1
  (`x`, `y`, `ancho`, `alto` y una `texto` corta), que se marcan una tras otra con un marco que late, una flecha y
  su etiqueta; la primera oscurece un poco lo demás. **momento `recorrido`**: la pantalla muestra un mapa dibujado
  donde una moto genérica avanza hasta el pin del cliente. Las usa el video del equipo de Yuswaldo
  (`publicidad/divoox/yuswaldo/plan-equipo-v2.json`), con el presentador señalando (`avatar/senala-1.png`).
- **momento `lento`** (29 nov 2026): la pantalla del teléfono se acerca despacio (de 1 a 1,08 en cuatro
  segundos), como una cámara sobre una foto real. Si varios momentos seguidos repiten la imagen, el movimiento
  sigue sin saltar. Las señales se acercan con la foto y no se desalinean. Solo para fotos: una captura de la
  app no lo lleva (C-PUBLICIDAD-ENTERA).
- **Lugares reales = fotos reales con licencia** (29 nov 2026, orden de Richard por Yuswaldo): una ciudad se
  muestra con fotos reales de Wikimedia Commons (u otra fuente con permiso de uso comercial), nunca con una
  imagen o un mapa hechos por IA, que inventan edificios y calles. El autor y la licencia van escritos en
  pequeño sobre la foto y en un `LICENCIAS.md` junto a las fotos. Ejemplo: Puerto Ordaz y San Félix en
  `publicidad/divoox/yuswaldo/graficos/fotos/`.
- **Mapas = OpenStreetMap** (29 nov 2026, reclamo de los dueños de Divoox): un mapa de una ciudad se dibuja con
  datos reales de OpenStreetMap con `estacion/herramientas/mapa-osm/` (negro y rojo, puentes reales, crédito
  «© OpenStreetMap» siempre visible). Ejemplo: `publicidad/divoox/yuswaldo/graficos/mapa.png`.
- **Ojo con `--paso cuadros`:** el 29 nov devolvió cuadros repetidos (varios PNG iguales). Para revisar la
  composición sin pagar, se arma el video entero con las personas `quieta` y se sacan cuadros con ffmpeg.

Plan `publicidad/qrbott/plan-tarjeta.json`, pantallas y recortes en `publicidad/qrbott/tarjeta/pantallas/`,
poses en `publicidad/qrbott/avatar/tarjeta-*.png` (cuatro con Seedream, 12 ¢). Candado C-PIZARRA-1.

## Cada anuncio con su armonía y su portada: el video de Cashea (QRBott, 22 oct 2026)

Richard: «todos los videos salen iguales… da la sensación de que ese video uno ya lo vio». Desde ese
día cada anuncio lleva su propia armonía y una portada en el primer cuadro:

- **`paleta`**: el fondo en degradado de dos colores con su dibujo (`puntos`, `lineas` o `ninguno`),
  en vez del verde y negro de siempre.
- **`portada`**: una o dos líneas de título grandes (la segunda en el color de la marca) y una etiqueta
  arriba a la derecha, quietas desde el cuadro 0 hasta `hasta_ms`: WhatsApp y las redes usan ese cuadro
  de miniatura.
- **El look de la persona**: la misma cara, otra ropa y otro peinado, hechos con Seedream edit desde su
  foto de referencia (3 ¢ por pose).
- **Otra música** y otro `acento`.
- En el diseño «teléfono», la tarjeta toma la forma de cada pantalla: una alta (celular) a la derecha,
  una ancha (computadora) arriba a lo ancho; siempre entera.

Registro para no repetir:

| Anuncio                         | Paleta                               | Acento  | Look de la chica                                           | Música             |
| ------------------------------- | ------------------------------------ | ------- | ---------------------------------------------------------- | ------------------ |
| Bienvenida QRBott (21 oct)      | verde y negro (sin paleta)           | #2ED66E | gorra de Venezuela, franela blanca, jeans                  | bombo y bajo       |
| Vende desde el celular (22 oct) | verde y negro (sin paleta)           | #2ED66E | la misma                                                   | bombo y bajo       |
| Cashea (22 oct)                 | morado #3b1470 → #12052a, líneas     | #A855F7 | sin gorra, pelo suelto, blusa lila, jeans blancos          | electrónica tech   |
| Tarjeta de saldo (23 oct)       | azul noche #0b2a4a → #030d1c, puntos | #F5B83D | moño alto, blusa mostaza, pantalón crema ancho, más curvas | salsa con metales  |
| Franquicias, Maggie (25 oct)    | carbón #1c1c20 → #050506, líneas     | #F20D20 | Maggie de ejecutiva: blazer negro, vestido vino, tacones   | corporativa propia |

## Comercial «Vende desde el celular» y el diseño «teléfono» (QRBott, 22 oct 2026)

**Lo que dijo Richard de la versión dos (abajo):** «se salían de la pantalla y el cliente no lo veía; el
último quedó mal hecho». Se quedó con la versión uno. Regla desde ese día: **cada pantalla se presenta
entera**; la chica habla de esa pantalla y sigue. El diseño «pantalla» no se vuelve a usar salvo que él
lo pida sabiendo esto.

Para las pantallas de celular (verticales) está el diseño `"telefono"`: la pantalla entera en una tarjeta
alta a la derecha (655×1115, con las esquinas redondeadas), quieta, que entra creciendo hasta su tamaño
y nunca más grande; la chica de medio cuerpo abajo a la izquierda, de cuerpo completo al empezar y al
cerrar; los subtítulos debajo de la tarjeta. La prueba «C-PUBLICIDAD-ENTERA» comprueba que cualquier
pantalla cabe completa en la tarjeta.

El comercial (guion de Richard acortado para que no tenga baches, 25 partes, ~1 min 55 s): plan
`publicidad/qrbott/plan-vende-celular.json`, pantallas en `publicidad/qrbott/celular/pantallas/`. Para
que vaya «violento», la voz se lleva a 13,5 letras por segundo (`letras_por_segundo`; los documentales
van a 11,6) y la pausa entre partes es de 120 ms (`pausa_ms`).

## Versión dos: las capturas a pantalla completa (QRBott, 21 oct 2026) — NO GUSTÓ

Richard se quedó con la primera versión y pidió otra igual donde el protagonista sea el software: la
captura ocupa toda la pantalla y hace su acercamiento, y la chica se mueve alrededor: grande al empezar,
solo la cabecita en un círculo abajo, de medio cuerpo señalando hacia la captura, pequeña de cuerpo
completo, o fuera de la pantalla; entra, sale y cambia de lado.

**No costó nada nuevo:** usa la misma voz y los mismos quince videos de la chica de la primera versión
(`trabajo_de: "plan-bienvenida"` en `plan-bienvenida-v2.json`; los momentos con `persona` son los mismos).
Lo que cambia por momento es `vista_persona` (`grande`, `cuerpo`, `medio`, `cabeza` u `oculta`, y el
`lado`) y el `enfoque`, pensado en vertical: la zona tiene la forma de la pantalla y su tamaño decide el
acercamiento. El video sale como `plan-bienvenida-v2.mp4` en la carpeta de trabajo de la primera.

Para la cabecita, la Mac busca dónde está la cara en cada pose (`estacion/herramientas/cara.swift`,
Vision, gratis) y la centra en el círculo. Los subtítulos van del lado contrario a la persona.

## Lo que cuesta cada anuncio

| Con qué                                       | 30 segundos | 45 segundos |
| --------------------------------------------- | ----------- | ----------- |
| Voz venezolana + persona hablando (FlashTalk) | unos 0,65 $ | unos 0,97 $ |
| Voz + sin persona                             | unos 0,05 $ | unos 0,06 $ |

Incluye el plan de la IA del panel (1 o 2 centavos). El prototipo costó 0,5951 $ con la voz femenina y
0,6152 $ con la venezolana (voz 0,0422 $ + persona 0,573 $).

## Lo que falta

1. El precio de venta lo decide Richard.
2. Que la IA escriba también el texto a partir de las fotos y los datos del producto (hoy lo escribe él).

## Kipuu con Maggie y la voz neutra (5 nov 2026)

Comercial pagado para Colombia (y otros países) del almacenamiento en la nube de Kipuu, para empresas y
alcaldías. Plan `publicidad/kipuu/plan-comercial.json` (fuera de git), 41,6 s, diseño `telefono`.

- **La voz:** Richard probó tres voces paisas y prefirió una **neutra**, porque sirve en varios países sin
  rehacer el anuncio. Se diseñaron tres neutras con Voice Design v3 (`publicidad/kipuu/voces/`); eligió la 1, que
  quedó en el banco como `neutra`. La paisa 1 también le gustó y queda de reserva para una campaña solo de
  Colombia.
- **El look de Maggie:** blazer azul cobalto (el azul de Kipuu), blusa blanca, pantalón azul marino, tenis
  blancos y cola alta (`avatar/kipuu-frente-senalando-3.png` y `kipuu-presenta-3.png`). Seedream adelgaza a la
  persona: las dos primeras vueltas salieron flacas y la tercera, pidiendo su talla («US size 14, wide hips,
  full thick thighs»), salió como la Maggie de siempre. Nueve fotos, 27 ¢.
- **La armonía:** paleta `#0a1a4f` → `#020617` con líneas, acento `#1A5CFF`, música
  `electronic-tech-synth-minimal-curious-pulse.mp3`, portada «TUS ARCHIVOS / SEGUROS EN LA NUBE» con la etiqueta
  «PARA EMPRESAS». El logo de Kipuu trae el texto azul marino: se aclaró a blanco (`logo-kipuu-claro.png`) para
  el fondo oscuro.
- **Las capturas:** las pantallas de la app que mandó Richard y las tarjetas de los planes sacadas de la página
  de precios en vivo, en celular. Antes de sacarlas se lee la página: ese día ya estaba corregida (Equipo 5
  personas, Empresa 10) y una corrección encima la habría estropeado.
- **El precio de la competencia:** Google Workspace cobra por persona (14 dólares el plan de 2 TB, página
  oficial del 5 nov 2026), pero el anuncio dice «otras nubes»: Workspace trae correo y oficina, no solo archivos.
- **Ojo:** la vista previa con la persona `quieta` solo funciona en el diseño `pizarra`; en `telefono` el paso
  `cuadros` necesita los videos de la persona ya hechos.
- **Costó 1,05 $:** voz 6 ¢, Maggie hablando 72 ¢ y las nueve fotos del look 27 ¢. Archivos «Comercial Kipuu
  Maggie v1» (y su versión para WhatsApp y la miniatura) en `publicidad/kipuu/`.

### Versión 2: el data center de fondo (5 nov 2026)

Richard: el fondo de rayas se veía raro y había espacios vacíos; pidió un fondo de un solo color de la marca,
un data center con servidores encendidos detrás de Maggie y algo más impactante, para que la gente pague de una.

- **`paleta.foto`** (nuevo): una foto detrás de todo el anuncio, con un acercamiento lento y teñida con los colores
  de la paleta (más oscura abajo para leer). Con foto, ya no se pone detrás la captura difuminada. El cierre
  también la usa, con un brillo del color de la marca detrás del logo, y la primera línea (la dirección) va en
  una píldora del color de la marca: sobre la foto, el azul de Kipuu no se leía. Prueba en
  `pruebas/publicidad.test.ts` («la paleta admite una foto detrás de todo»), comprobada en rojo.
- El data center es una foto hecha con Seedream (`fondos/datacenter-1.png`, pasillo centrado de servidores con
  luces azules; 3 ¢ cada una, se hicieron dos). Paleta de un solo color `#0a1a4f` sin dibujo.
- Cierre más vendedor: «kipuu.com / Elige tu plan hoy / Desde US$4,99 al mes» con los equipos de Kipuu
  (computadora y celular de la portada de su página, sin fondo con la Mac) debajo. La portada dice
  «DESDE US$4,99 AL MES» en la etiqueta. Un texto nuevo, «¿ARCHIVOS REGADOS?», llena el hueco de arriba al
  principio.
- `trabajo_de: "plan-comercial"`: la misma voz y los mismos videos de Maggie; la versión 2 costó solo los 6 ¢ de
  las fotos del data center. Ojo: con `trabajo_de`, el video sale como `<nombre del plan>.mp4` en la carpeta de
  trabajo, no como `anuncio.mp4`.

## Kipuu: «tu nube no es un espejo» (6 nov 2026)

Richard pasó la grabación de pantalla de la copia de la cámara de Kipuu (21.177 fotos subiendo) y la guía
«Cómo funciona la copia de la cámara de Kipuu», y pidió un comercial corto y contundente: una nube espejo
solo guarda lo que cabe en el teléfono; Kipuu es un archivo que crece con los años.

- **El video dentro del teléfono:** el momento `video` ahora también corre dentro de la tarjeta del diseño
  `telefono` (antes ahí solo se veía su cuadro quieto). La regla vive en `videoEnTarjeta` y la fija su prueba
  (comprobada en rojo).
- **Los dibujos** (espejo, archivo que crece y las barras de cinco años contra el teléfono de 128 GB) se
  dibujan gratis con HTML en la Mac y quedan en `publicidad/kipuu/graficos/`.
- **Sin nombres de la competencia:** la misma guía dice que iCloud con «Optimizar» y Google Fotos con
  «Liberar espacio» pueden guardar más que el teléfono; el anuncio habla de «una nube espejo».
- Plan `publicidad/kipuu/plan-copia.json`, guion `publicidad/kipuu/guion-copia.md`.
- **Una grabación de pantalla del iPhone es más alta que 9:16:** al pasarla a 1080×1920 se corta arriba y abajo
  y se perdía el título. Se recorta antes con ffmpeg justo debajo de la barra de la hora
  (`crop=1320:2347:0:150` para 1320×2868) y así se ve entera dentro del teléfono.
- Richard aprobó el guion y los dibujos a la primera. Salió de 30 s y costó 54 ¢ (voz 5 ¢, Maggie 50 ¢).

## Kipuu de verano: la oficina con los rayos a la nube (6 nov 2026)

El comercial «espejo» salió espectacular, pero se confundía con los otros dos: el mismo data center y la misma
Maggie de blazer azul. Richard pidió otra chica, más joven, con falda y más de verano, en una oficina normal con
varias personas detrás con el teléfono en la mano, y unos rayos que suben de los teléfonos a una nube mientras ella
habla. «Que se diferencie y que venda»: es para una campaña en Facebook con varios comerciales.

- **`paleta.rayos`** (nuevo): `{ desde: [[x, y], …], nube: [x, y] }`. `desde` es cada teléfono en fracciones de la
  FOTO de fondo (se mueve con su acercamiento lento: `puntoEnPantalla`); `nube` es el centro de la nube en
  fracciones de la PANTALLA (por defecto arriba en el centro, `[0.5, 0.075]`). Cada cable brilla, una luz sube por
  él con una fotito en la punta, cada segundo y medio chispea un rayo en zigzag y la nube se enciende cuando le llega
  algo. Va encima de la foto y debajo de todo lo demás. En el cierre no va la nube (chocaba con el logo): los cables
  llegan al logo. Para sacar los puntos: recortar la franja de los teléfonos con una cuadrícula y leerlos.
- **El cierre conserva la foto también en el tema claro** (`cierreConFoto`); la dirección va en su píldora con letra
  blanca y las otras líneas llevan un halo blanco para leerse sobre la oficina.
- Pruebas en `pruebas/publicidad.test.ts` («los rayos de los teléfonos a la nube»), comprobadas en rojo.
- **La chica nueva** (`publicidad/kipuu/verano/chica-base-2.png`): unos 24 años, pelo suelto ondulado con mechas
  caramelo, blusa blanca sin mangas, falda lápiz azul rey, tacones nude. Se usó la foto ORIGINAL de Seedream para
  todas las apariciones. **Ojo: cada retoque con Seedream edit le estropea la cara** (las poses señalando le
  achicaron los ojos y la versión de falda coral le dejó un ojo medio cerrado y la barriga fea; Richard: «es
  horrible»). Si hace falta otra pose, mejor pedirla de cero y elegir la que tenga la cara bonita, no retocar.
- **La armonía:** oficina soleada (`verano/oficina-1.png`, cinco personas con el teléfono encendido, techo con
  tragaluz libre para la nube), tema claro con el logo de siempre, paleta `#e0f2fe` → `#0b2a6f`, música
  `corporate-inspiring-piano-pulse-business.mp3`, portada «¿TU NUBE BORRA / TUS FOTOS?» con la etiqueta «EN KIPUU
  SE QUEDAN». Misma voz y mismo guion que el «espejo» (`trabajo_de: "plan-copia"`).
- **El corto de 16 s (gratis):** se cortó el video terminado, sin producir de nuevo. Se dejaron tres partes de la
  voz (el espejo, «tus fotos se suben solas…» y el cierre) y se cortó entre palabras, con los tiempos de
  `voz.json` de la carpeta de trabajo. El audio lleva fundidos de 30 ms en cada unión y un soplido encima para
  tapar el salto de la música. Ojo: la imagen nueva entra unos cuadros después de la primera palabra. Por eso el
  video de la última parte arranca 0,12 s más tarde que su audio y se congela su primer cuadro (`tpad`); si no,
  se cuelan tres cuadros del gráfico anterior. Archivo «Comercial Kipuu Verano 16s» (y su versión de WhatsApp).

## Kipuu para empresas: descarga la app y pruébala gratis (6 nov 2026)

Richard pidió un comercial para empresas grandes que guardan muchos datos en equipo y que, por primera vez,
termine mandando a descargar la app (Windows, Mac o Android) y a probarla gratis antes de elegir un plan. Lo
escribimos nosotros después de leer la página y los Docs. Guion y lo comprobado en `publicidad/kipuu/guion-empresas.md`.
Plan `publicidad/kipuu/plan-empresas.json`.

- **Presentadora:** americana, rubia, ojos azules, unos 26 años, vestido rojo ajustado (`empresas/natural-c3.png`,
  la foto original). Antes se probó una latina de vestido verde esmeralda; a Richard le pareció fea y mayor. Su
  vestido verde destapó C-CROMA-ROPA (la tela detrás va azul cuando la ropa es verde). Para que no salga gruesa:
  «hourglass figure, slim defined waist, flat stomach, curvy hips, US size 6 to 8, not skinny».
- **La primera rubia parecía una muñeca** (`empresas/americana-b2.png`): el prompt pedía «stunningly beautiful»,
  «big open eyes», «glossy hair» y «magazine quality, 8k», y salió una cara de Barbie. Richard: «se ve muy muñeca,
  muy IA… es un error grave». Se rehízo con una foto que parece de verdad: «realistic candid photograph of a real
  person, 85mm, soft window light», «not a model and not a doll», piel con poros y unas pecas, ojos de tamaño
  normal, sonrisa un poco asimétrica, «unretouched, no CGI, no plastic skin». Con «about 30 years old» salieron
  mayores; con 26 quedó bien. Rehacerla costó 36 ¢ de fotos (dos tandas de seis) y 72 ¢ de FlashTalk.
- **Con la voz paisa (6 nov 2026):** con la cara nueva ya armada, Richard pidió una voz paisa o mexicana. Se usó la
  paisa 1 (ya le había gustado) y quedó en el banco. Voz 7 ¢ y la presentadora otra vez 71 ¢: la boca sigue al
  audio, así que cambiar la voz obliga a rehacerla. La versión con la voz neutra quedó guardada como
  «Comercial Kipuu Empresas voz neutra» para campañas fuera de Colombia. El comercial con la paisa dura 41,6 s.
- **Costó 1,17 $:** fotos 39 ¢ (siete presentadoras y dos salas), voz 7 ¢ y la presentadora hablando 72 ¢. Dura
  41,7 s. Archivos «Comercial Kipuu Empresas» (y su versión de WhatsApp y la miniatura). Ese día fal.ai tuvo
  FlashTalk en fila veinte minutos sin arrancar: se canceló el pedido (no se cobra si no corrió) y se volvió a mandar.
- **Fondo:** sala de juntas de vidrio con seis personas en sus laptops (`empresas/sala-1.png`); los rayos suben de
  las seis laptops a la nube. Música `beat-kick-bass-driving-pulse-neutral.mp3`, tema claro, portada «¿PAGAS LA
  NUBE / POR PERSONA?» con la etiqueta «KIPUU PARA EMPRESAS».
- **Las pantallas:** recortes de la página en celular (`pantallas/empresas/`): la comparación de 10 personas con
  2 TB (Kipuu 24,99 contra 140 y 150, de la propia página de precios), la de descargas, la de funciones, la de
  «todo esto viene en cada plan» y la de seguridad.
- **El cierre:** tres tarjetas dibujadas (Windows, Mac, Android) con «Descargar» (`empresas/descargas.png`) y
  «kipuu.com · Gratis 14 días con 10 GB · Sin tarjeta · Descárgala hoy». La prueba es de 14 días o 10 GB, lo que
  llegue primero: la voz dice las dos cosas. iPhone no se nombra («muy pronto» en la página).

## Kipuu: los cambios de la campaña del 7 nov 2026 (prueba en México, Colombia, Chile e hispanos de EE. UU.)

La sesión de campaña pasó el PDF «Kipuu-Cambios-Videos_1» con el segundo exacto de cada cambio. Se hicieron con
`--paso armar`: la misma voz y las mismas presentadoras ya pagadas. Después, para dejarlos al 100 %, se rehicieron
dos frases de la voz y los tramos de presentadora que las dicen (abajo). **Costó 0,36 $ en total.** Los cuatro quedaron en
Descargas como `Kipuu-1-Pagas.mp4`, `Kipuu-2-Seguros.mp4`, `Kipuu-3-Borra.mp4` y `Kipuu-4-Espejo.mp4` (1080×1920),
cada uno con su versión «(WhatsApp)» de 720×1280.

Lo nuevo en el motor (todo opcional: un plan que no lo pide sale igual que antes):

| Campo del plan    | Para qué                                                                                                                                                                                                                        |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `etiqueta_fija`   | Una etiqueta blanca quieta arriba a la derecha todo el anuncio (menos el cierre, que ya la dice): «14 DÍAS GRATIS · SIN TARJETA». Cada « · » parte un renglón para no chocar con la nube. Con ella, la portada no pone la suya. |
| `tarjeta_opaca`   | La tarjeta de cada momento entra ya entera (crece un poco, sin fundido). Con el fundido, un cuadro a mitad de la entrada la dejaba «lavada».                                                                                    |
| momento `ficha`   | De uno a tres datos con su ícono (`servidor`, `candado`, `escudo`, `nube`) en una tarjeta blanca arriba, un dato por renglón: «Datacenters en EE. UU. · Cifrado AES-256». Va en vez del texto grande y de las etiquetas.        |
| `cierre.insignia` | La insignia oficial de una tienda debajo de la primera línea del cierre, tal cual, y su línea legal chiquita abajo. Con insignia, el producto del cierre va más bajo (600 px) para que quepa todo.                              |
| `entrada_persona` | `"directa"`: la persona aparece ya completa en su sitio, con un rebote suave (diseños «centro» y «teléfono»). Deslizándose desde el borde (lo de siempre) se veía cortada en los primeros cuadros.                              |

Y dos arreglos que valen para todos los anuncios:

- **El título fantasma (C-PORTADA-1):** el texto del momento que empieza mientras la portada está en pantalla
  espera a que la portada se haya ido (`entradaTrasPortada`). Antes entraba debajo y se veía transparente detrás.
- **Cada versión guarda su persona aparte (C-PERSONAS-1):** con `trabajo_de`, la persona se guarda en
  `personas-<plan>.json`; el armado revisa que la persona guardada sea la del plan (foto y tiempos) y, si no, para
  y pide `--paso avatar`. Antes la versión de verano pisó a la Maggie del espejo.

**La insignia de Google Play:** `publicidad/kipuu/google-play/disponible-en-google-play.png`, la insignia en
español bajada de la página oficial de insignias de Google Play (su fuente y sus reglas en `FUENTE.md` de esa
carpeta). Reglas: en el idioma de la campaña, sin cambiarle nada (ni sombra, ni brillo, ni color, ni proporción),
más de 28 px de alto y un aire alrededor de un cuarto de su alto (C-INSIGNIA-1).

Video por video:

1. **«¿Pagas la nube por persona?»** (`plan-empresas.json`, a la web): la captura de precios quedó solo con la
   tabla (Kipuu 24,99, Google 140, Dropbox 150) y debajo la línea grande «Ahorras más de $115 al mes», en el
   verde del precio de la página (`pantallas/empresas/corte-empresa10-ahorro.png`, dibujada gratis con HTML); la
   etiqueta fija «14 DÍAS GRATIS · SIN TARJETA». Los 30 días para recuperar lo borrado se quedan: lo dicen la
   página de seguridad de Kipuu en español y su guía de Docs «papelera y versiones» (comprobado con curl el 7 nov 2026).
2. **«Tus archivos seguros en la nube»** (`plan-comercial-v2.json`, a la web): sin el título fantasma; la ficha
   «Datacenters en EE. UU. · Cifrado AES-256» en vez de las etiquetas «Empresas · Alcaldías»; la voz ahora dice
   «Ideal para empresas y equipos que cuidan su información» (parte 4 rehecha); en el cierre, «14 días gratis ·
   Sin tarjeta» debajo del precio. Dura 41,5 s.
3. **«¿Tu nube borra tus fotos?»** (`plan-verano.json`, a Google Play): la tarjeta del espejo entra ya opaca, la
   presentadora entra ya completa (`entrada_persona: "directa"`, revisado cuadro por cuadro del segundo 4 al 6) y
   el cierre dice «Descárgalo gratis», la insignia de Google Play y «14 días gratis, sin tarjeta», sin precio. La
   voz del final ahora dice «Descárgalo gratis en Google Play: catorce días gratis, sin tarjeta» y el cierre entra
   cuando dice «Descárgalo». Dura 31,5 s.
4. **«¿Tu nube es un espejo?»** (`plan-copia.json`, a Google Play): la misma voz nueva, el mismo cierre y la misma
   entrada de la presentadora que el 3, para que la comparación entre los dos sea justa. Dura 31,5 s.

**Lo que costó (0,36 $):** la parte 6 de la voz del 3 y el 4 (1,1 ¢) y su tramo final de presentadora en los dos
(5,3 ¢ cada uno); la parte 4 de la voz del 2 (0,6 ¢) y dos tramos de Maggie (7,2 ¢ el de esa frase y 16,4 ¢ uno de
8,2 s que no se pudo recortar gratis de lo ya pagado); y la transcripción para comprobar las dos frases (0,1 ¢).
Ese tramo de 8,2 s ya no se volvería a pagar (13 nov 2026, C-RECORTE-1): la voz de después se había corrido
153 ms y el tramo traía al final el arranque de la frase siguiente; ahora cada trozo de voz se busca con su propio
desfase y lo que asoma de la frase vecina en las puntas (hasta 250 ms) no se exige. Con el audio real de ese día
cuadran los tramos 5, 6 y 7, y solo el 4 (el de la frase que sí cambió) se paga.
Cambiar la voz del 2 también cambió la de la versión 1 (`plan-comercial.json`, retirada): comparten carpeta, así
que su plan quedó con la misma frase.

## Cara real con cuerpo (29 nov 2026, Yuswaldo)

Cuando el cliente manda solo una foto de su cara (selfie de busto) y quiere salir de cuerpo: el busto animado tal cual
se ve como un parche y no gusta. Seedream edit hace un cuerpo creíble pero cambia la cara. Por eso se usan las dos
cosas: el cuerpo de Seedream (con la foto del cliente y la del presentador como referencias) y encima la cabeza
ORIGINAL sin fondo, alineada por orejas y ojos, con solo el cuello debajo de la quijada (borde suave), quitando lo
verde o del color de su camisa, y la cabeza generada borrada al color del fondo para que no se asome. El cuello de
la camisa generada va por delante. Se compara la cara con la foto ANTES de pagar FlashTalk.

Herramienta: `estacion/herramientas/cabeza-sobre-cuerpo.mts` (uso en su cabecera). Además pasa la piel del cuerpo
(cuello y brazos) al tono de su cara, rellena con su piel el hueco entre la quijada y el cuello de la camisa, y quita
de la cabeza los puntos de pared (claros o grises) debajo de la barbilla. Sin eso, a los lados del cuello quedaba una
franja naranja y un brillo claro (lo vio Richard el 29 nov 2026): mirar SIEMPRE el cuello de cerca antes de animar.

**Costura invisible (30 nov 2026):** el borde de la foto en el cuello se come 4 puntos por lado (traía halo), y dentro
del cuello de la camisa lo que su cuello no tapa se llena con SU cuello prolongado fila por fila (el color de 6 a 14
puntos hacia adentro de su borde, con sombra que crece hacia la camisa); donde su cuello ya no llega, sigue la fila de
arriba y se suaviza fuerte. La camisa solo cuenta si es negra Y sin color (la sombra marrón del cuello generado se
colaba por delante como si fuera camisa). Comparar el cuello a 2x antes de pagar FlashTalk.
Además (Gerencia, 30 nov noche): el relleno liso de la V del pecho se veía plástico, así que lleva el grano fino de SU
cuello (la foto menos su versión suavizada a 1,4; con más se copian sus arrugas) más un grano leve y una sombra hacia
la tela. Y el borde verdoso o celeste de su camisa original se quita bajo la barbilla (dejaba un filo celeste junto
al cuello de la camisa nueva).
Manos y brazos (Richard, 30 nov noche: «se le cae la pintura de la piel»): multiplicar cada canal solo en los puntos
que parecían piel dejaba los brillos grises y blanquecinos a parches. Ahora cada punto guarda su luz y toma el color de
la cara (75 %) con un poco del suyo, dentro de una zona de piel con borde suave. OJO: la zona suavizada se saca con
`extractChannel(0)`; sin eso, sharp devolvía varios canales, la zona salía corrida y teñía la pared (hay un error
explícito si vuelve a pasar).

## Busto de selfie sin hombros cortados (30 nov 2026, Yuswaldo)

Cuando el presentador es la selfie de busto del cliente, la foto corta los hombros en recto. Después de
`--paso avatar`, se pasa cada WebM de `personas.json` por `estacion/herramientas/difuminar-busto.sh` (abajo y hombros
se desvanecen; la cabeza no se toca) y luego `--paso armar`. Guardar el original como `*-sin-difuminar.webm`.

## Comerciales de Valencia con ritmo (9 dic 2026)

- Armador: `publicidad/divoox/videos-realistas/scripts/comercial2.py` (fuera de git, con el material). Cada comercial va por secciones: gancho, deseo, solución con la app, la persona de 3 a 5 s y el cierre. Los cortes caen al compás de la música, la voz va pegada y los textos grandes entran con un salto.
- El celular se dibuja de frente: la captura va dentro de la pantalla, con las esquinas redondeadas, la isla, el reflejo y la sombra. No se pega una captura inclinada sobre la foto de un teléfono; Richard la rechazó.
- Las capturas pasan por un filtro antes de entrar: se borran los precios y los íconos de vespa se cambian por la moto roja de calle.
- Motos rojas con el logo y conductores de uniforme: se hacen con Seedream edit a partir de las fotos de `Compartido-Macs/videos-divoox/materiales/`, y Kling las anima hacia adelante. Seedream a veces dibuja el marco de un teléfono alrededor de la foto: hay que recortarlo.
- Música: salsa movida de la biblioteca libre. Nada de son cubano. Las llaves de ElevenLabs no tienen permiso de música.
- Costo: unos 0,65 USD por comercial.
