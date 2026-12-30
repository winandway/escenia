# Candados — lo que ya funciona y cómo se protege

Cada candado tiene su prueba automática en `pruebas/`. Si alguien rompe la
pieza, la prueba se pone en rojo antes de que llegue a producción.

| Candado       | Qué protege                                                                                                                                           | Dónde vive                                                                          | Prueba                                                        |
| ------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- | ------------------------------------------------------------- |
| C-MODELOS-1   | Ningún modelo de IA fuera de la lista puede correr, ni desde Ajustes                                                                                  | `compartido/modelos.ts` (`asegurarModelo`, `asegurarModeloVoz`)                     | `pruebas/modelos.test.ts`                                     |
| C-GASTO-1     | Tope de gasto diario; sin valor válido el tope es $0                                                                                                  | `src/lib/presupuesto.ts`                                                            | `pruebas/sesion-presupuesto.test.ts`                          |
| C-OPINION-1   | No se aprueba un guion sin la opinión de Richard (≥ 40 letras)                                                                                        | `src/app/guiones/[id]/acciones.ts` + `OPINION_MINIMA`                               | `pruebas/guion.test.ts` (inserción)                           |
| C-VARIEDAD-1  | Aviso si un guion se parece a uno reciente o repite estructura 3 veces                                                                                | `src/lib/variedad.ts`                                                               | `pruebas/variedad.test.ts`                                    |
| C-SUBT-1      | Letras → palabras con tiempos exactos, escenas sin huecos                                                                                             | `compartido/subtitulos.ts`                                                          | `pruebas/subtitulos.test.ts`                                  |
| C-SESION-1    | Sesión con huella en la base; cerrar sesión la mata en el servidor; 5 intentos por IP / 15 min                                                        | `src/lib/sesion.ts`, `src/lib/clave.ts`                                             | `pruebas/sesion-presupuesto.test.ts`, `pruebas/clave.test.ts` |
| C-BORRADOR-1  | Ningún formulario pierde lo escrito; contraseñas nunca se guardan                                                                                     | `src/componentes/useBorrador.ts`                                                    | `pruebas/borrador.test.tsx`                                   |
| C-ESTACION-1  | Solo la Mac con el secreto exacto toma trabajos                                                                                                       | `src/lib/estacion-auth.ts`                                                          | `pruebas/escudos.test.ts`                                     |
| C-PILOTO-1    | Publicar en Caprichoso TV está cerrado (`PUBLICACION_PERMITIDA`); producir y revisar sus videos sí                                                    | `compartido/tematicas/index.ts`                                                     | `pruebas/escudos.test.ts`                                     |
| C-PROMPT-1    | El prompt no lleva temas concretos y exige no inventar datos                                                                                          | `src/lib/prompt.ts`                                                                 | `pruebas/escudos.test.ts`                                     |
| C-PODCAST-1   | El invitado solo sabe su ficha; la leyenda dice la verdad (IA, ficción o real); topes de minutos                                                      | `compartido/podcast.ts`, `src/lib/podcast.ts`                                       | `pruebas/podcast*.test.ts*`                                   |
| C-COMERCIAL-3 | Un comercial con «revisar» no gasta hasta «Armar el video»; solo se cambian imágenes de la lista de la Mac; un solo trabajo; sale también en vertical | `src/lib/comerciales.ts`, `compartido/comerciales.ts`, `estacion/src/produccion.ts` | `pruebas/comerciales.test.ts` (C-COMERCIAL-3)                 |
| C-LATIDO-2    | El latido de la Estación se escribe a lo sumo cada 5 minutos (antes, cada 3 s: 28.332 filas en un día)                                                | `src/lib/estacion-estado.ts`                                                        | `pruebas/estacion-estado.test.ts`                             |
| C-PODCAST-3   | El estudio dice que no graba («Abrir en el estudio», la línea de Pantalay)                                                                            | `src/app/podcast/Estudio.tsx`                                                       | `pruebas/podcast-estudio.test.tsx`                            |
| C-PODCAST-4   | Mia se mueve con calma: escuchando no cambia, pensar tras 1,2 s, mínimo 6 s, gestos de la IA (1 cada 25 s)                                            | `compartido/podcast-poses.ts`, `compartido/podcast.ts` (`gesto`)                    | `pruebas/podcast-poses.test.ts`, `pruebas/podcast.test.ts`    |
| C-PODCAST-5   | La casa de Mia detrás y su micrófono delante, que nunca le tapa la cara en ninguna de las siete poses                                                 | `compartido/podcast-avatares.ts` (`escenario`)                                      | `pruebas/podcast-avatares.test.ts`                            |
| C-PODCAST-6   | La cabeza de Mia se mueve sola (asiente, se inclina, mira) y el cambio de pose sin doble imagen                                                       | `compartido/podcast-cabeza.ts` + `scripts/podcast-cabeza.ts`                        | `pruebas/podcast-cabeza.test.ts`                              |

| C-RANGO-1 | Los videos del almacén se sirven por rangos (206) para que el reproductor funcione y se pueda saltar | `src/lib/rango.ts` + `datos/archivos/[...clave]` | `pruebas/rango.test.ts` |

| C-LICENCIA-1 | Solo entran fotos con licencia libre para uso comercial (CC BY, CC BY-SA, CC0, dominio público); NC/ND se rechazan | `compartido/licencias.ts` + `estacion/src/fotos.ts` | `pruebas/licencias.test.ts` |

| C-MINIA-1 | El primer cuadro de todo video es una imagen comercial con cara, marca y gancho; nunca negro ni solo letras. Es la miniatura que WhatsApp, Facebook y TikTok muestran al compartir | proceso de producción (docs/CONSEJOS-DIVOOX.md) | revisión del primer cuadro antes de entregar |

| C-CAMPANA-1 | Los anuncios de Divoox apuntan **directo a Google Play**; nunca a una página web con varias opciones (se necesitaban 2 o 3 clics y el enlace ya no se puede cambiar con la campaña andando) | proceso de campañas (docs/METRICAS-FACEBOOK.md) | revisión al crear cada campaña y su enlace final |

| C-FOTO-COMPLETA | La foto entra entera (nunca se corta la cabeza de nadie) y su recuadro tiene la forma real del archivo | `estacion/src/explicador.ts` + `Explicador.tsx` (`completa`, `aspecto`) | `pruebas/explicador.test.ts` |
| C-UNO-A-LA-VEZ | Habla uno solo: el que escucha no aparece, y en las pantallas del teléfono no sale nadie | `estacion/src/remotion/Explicador.tsx` (`presentadores_centrados`, `oculto`) | `pruebas/explicador.test.ts` |
| C-FOTO-PANTALLA | La foto va de fondo a pantalla completa, sin recuadro ni marco (solo fotos sin personas) | `estacion/src/remotion/Explicador.tsx` (`pantalla`) | `pruebas/explicador.test.ts` |
| C-MANOS-ADENTRO | Las manos del presentador no se salen del cuadro: lienzo ancho (1200) y la indicación pide manos dentro y cerca del cuerpo | `estacion/src/explicador-plan.ts` (`LIENZO_PRESENTADOR`, `indicacionGesto`) | `pruebas/explicador-gestos.test.ts` |
| C-NUMERO-EN-PANTALLA | Si la voz dice «el número que ves en pantalla», el plan trae el número a la vista (momento `contacto` con `telefono`) | `estacion/src/explicador-plan.ts` (`PROMETE_NUMERO`, validación del plan) | `pruebas/explicador-gestos.test.ts` |
| C-VOZ-NATURAL | Con `letras_por_segundo: 0` la voz se usa tal como la entrega ElevenLabs, sin frenarla | `estacion/src/voz.ts` | `pruebas/explicador.test.ts` |
| C-FOTO-LUGAR | El lugar del video se muestra solo con las fotos reales que entrega Richard, nunca con bancos de imágenes | planes de video (`plan-*.json`) | revisión del plan antes de armar |

| C-IMAGEN-1 | Solo corre el modelo de imagen permitido (~$0.03) y nada por encima de $0.05, ni como respaldo | `compartido/modelos.ts` (`asegurarModeloImagen`) + `estacion/src/imagenes.ts` | `pruebas/modelos.test.ts` |

## Fallos encontrados y cómo se arreglaron

### 25 sep 2026 — La Estación fallaba con «404 voz.mp3» (C-EMPAQUE-1)

- **Cómo se veía:** el trabajo llegaba a «armando el video» y moría con
  `Received a status code of 404 while downloading .../public/t1/voz.mp3`.
- **Causa real:** Remotion **copia** la carpeta `publicDir` en el momento de
  empaquetar. La Estación empaquetaba una vez al arrancar, y la voz se
  escribía después: para Remotion ese archivo no existía.
- **Arreglo:** `renderizar()` empaqueta en cada trabajo con la carpeta pública
  de ESE trabajo (`cache/public/t<id>/`, con `voz.mp3` y sus `clips/`). Los
  clips se guardan en un caché aparte (`cache/clips/`) y se enlazan al trabajo.
- **Commit:** ver `git log --grep=C-EMPAQUE-1`.
- **Cómo se comprueba:** aprobar un guion con la Estación encendida y ver el
  trabajo llegar a «hecho» con su MP4 en `estacion/out/t<id>/`.
- **No tocar:** no volver a un `bundle()` global «para ahorrar tiempo».

### 25 sep 2026 — La subida de la voz al panel daba 500 (C-SUBIDA-1)

- **Cómo se veía:** el trabajo llegaba al 99 % («subiendo voz y subtítulos») y
  fallaba con «El panel respondió 500 en /datos/estacion/archivos».
- **Causa real:** el almacén (R2) exige conocer el largo del cuerpo; el stream
  que entrega Next no lo trae (`Provided readable stream must have a known length`).
- **Arreglo:** `archivos/route.ts` lee el cuerpo entero con `req.arrayBuffer()`
  (tope 40 MB) antes de `bucket.put`.
- **Cómo se comprueba:** un trabajo llega a «hecho» y en la página del guion
  suena el reproductor de la voz (`/datos/archivos/guiones/<id>/voz-….mp3` → 200).
- **No tocar:** no volver a pasar `req.body` directo al almacén.

### 25 sep 2026 — gitleaks bloqueaba el push por el `_worker.js` publicado

- **Cómo se veía:** `husky - pre-push script failed`, «leaks found: 7», todos en
  `_worker.js` de la rama `yapanel-build`.
- **Causa real:** el paquete compilado de Next trae `previewModeSigningKey`,
  `previewModeEncryptionKey` y `encryptionKey`, valores que Next genera al azar
  en cada build. No son secretos nuestros y cambian con cada publicación.
- **Arreglo:** `.gitleaks.toml` excluye solo la ruta `^_worker\.js$`. Todo lo
  demás se sigue escaneando (ningún secreto real vive en el repo: van en el
  panel de YaDominios y en `estacion/.env`, que está en `.gitignore`).
- **No tocar:** no ampliar esa lista blanca a otras rutas.

## Canario en vivo

`https://escenia.sitios.dev/datos/salud` responde `{estado, piezas}` con
`variables`, `base`, `almacen`, `anthropic`, `turnstile`, `estacion`. Un
`error` en cualquiera devuelve 503.

## Cómo se comprueban en rojo

`npm run test` corre todo. Para verificar que un candado de verdad protege,
se rompe a propósito (por ejemplo, quitar `asegurarModelo` en `generador.ts`
no rompe la prueba porque la prueba es del candado mismo: para eso la prueba
llama directamente a `asegurarModelo("claude-opus-5")` y espera el error).

## Lo que NO hay que tocar

- `schema.sql` corre en cada publicación: nunca `DROP`, solo `IF NOT EXISTS`.
- Rutas de backend siempre en `/datos/*`, nunca `/api/*` (YaDominios Cloud).
- Los MP4 no se suben al almacén: 512 MB gratis / 5 GB pagos se llenarían en días.

## C-VOZ-1 — La voz pedida por el guion es la que suena (26 sep 2026)

- **Qué se rompía / cómo se veía:** Richard pidió poder narrar algunos videos con
  una voz femenina. El riesgo de una segunda voz es que, si su id falta en la Mac,
  el video salga en silencio con la otra voz y nadie se entere hasta verlo.
- **Causa real:** antes había un solo `ELEVENLABS_VOICE_ID` y, si faltaba, la
  Estación caía sin aviso a la voz de prueba del sistema.
- **Qué se hizo:** el guion lleva `voz` (`richard` | `femenina`, en
  `compartido/guion.ts`; la IA no la elige: `esquemaGuionGenerado` no la tiene).
  El panel la muestra en «Quién narra» (crear y editar). La Estación resuelve el
  id con `elegirIdDeVoz` (`compartido/voces.ts`) ANTES de la primera llamada a
  ElevenLabs: si falta el id de la voz pedida, el trabajo falla con el nombre de
  la variable, sin gastar. Sin `ELEVENLABS_API_KEY` sigue la voz de prueba del
  sistema (masculina o femenina según el guion).
- **Cómo se comprueba:** `pruebas/voces.test.ts` (comprobada en rojo el 26 sep
  2026 metiendo un fallback a propósito). En vivo: crear un guion con «Voz
  femenina», producirlo y oír la voz; y el arranque de la Estación dice
  `Voz: ElevenLabs (mi voz: sí · femenina: sí)`.
- **Qué NO tocar:** no volver a leer `config.ELEVENLABS_VOICE_ID` directo en
  `voz.ts`; no meter `voz` en `esquemaGuionGenerado` (rompe el formato que se le
  exige a Claude).

## C-VOZ-5 — Cifras en pantalla, letras en la voz (28 sep 2026)

- **Qué se rompía / cómo se veía:** en el video de Luis Miguel (trabajo 20) el
  primer Short se tituló «Mil novecientos ochenta y seis» y los subtítulos
  decían «ochenta y cinco ganó». El prompt pedía los números en letras en la
  narración (por la voz), y como el conversor de la Estación (C-VOZ-2) ya
  resuelve eso, el texto escrito quedaba feo en pantalla y en los títulos.
- **Qué se hizo:** (1) el prompt pide cifras en todos los campos (1985, 14
  años, 250.000, 15%, $22; rangos 1925-2003); (2) `emparejarConLetras`
  (`compartido/numeros.ts`) empareja cada palabra escrita con las palabras que
  la voz dice por ella, y `generarVoz` arma los subtítulos con la palabra
  escrita y los tiempos de lo dicho. Si no cuadra, se dejan las de la voz.
- **Cómo se comprueba:** `pruebas/numeros.test.ts` («empareja cada cifra…»);
  en vivo, un guion con «1985» en la narración muestra «1985» en el subtítulo
  y el título del Short no sale en letras.
- **Qué NO tocar:** el conversor a letras sigue delante de la voz; solo cambió
  lo que se muestra. El prompt no debe volver a pedir «números en letras».

## C-ENTREGA-2 — Los créditos de un video con cien fotos caben en la entrega (2 oct 2026)

- **Qué se rompió / cómo se veía:** el primer video con el ritmo nuevo (146
  imágenes) se armó completo y falló en el último paso: «El panel respondió 400
  en /datos/estacion/archivos…». La lista de créditos viajaba en la dirección
  de la petición, con tope de 4.000 letras, y con cien fotos no cabía.
- **Qué se hizo:** la ficha del archivo (`meta`, con los créditos) viaja ahora
  en una cabecera (`x-escenia-meta`, en base64) con tope de 60.000 letras
  (`compartido/meta.ts`). La ruta del panel lee la cabecera y, si no viene, el
  parámetro viejo. La producción no se perdió: se retomó la entrega
  (C-ENTREGA-1).
- **Cómo se comprueba:** `pruebas/meta.test.ts` (150 créditos pasan enteros).
- **Qué NO tocar:** no devolver la ficha a la dirección de la petición.

## C-IMAGEN-6 — La foto con rótulo es de quien dice el rótulo (2 oct 2026)

- **Qué se vio al revisar el primer video con planos:** una miniatura de
  YouTube con el letrero «MIX 2025» de otro canal, un dibujo de un fan sacado
  de Pinterest, y una foto de una galería de «famosos en la alfombra roja» que
  no se podía saber de quién era, las tres con el rótulo «Romeo Santos».
- **Qué se hizo:** `elegirCandidata` (`compartido/fotosweb.ts`) ordena las
  candidatas por señales: primero la foto de un medio cuya dirección NOMBRA a
  la persona buscada («…/romeo-santos.jpeg»); YouTube, Pinterest y arte de fans
  quedan «de segunda» y solo entran si no hay otra. Además, el archivo de caché
  de las fotos se escribe en fila (`estacion/src/serie.ts`): al pedir de a tres
  se pisaban y se perdía de dónde salió cada foto.
- **Cómo se comprueba:** `pruebas/fotosweb.test.ts` (bloques C-IMAGEN-6) y
  `pruebas/serie.test.ts`. Al revisar un video: cada foto con rótulo se coteja
  con su página de origen en `cache/fotos-web/consultas.json`.
- **Para corregir una foto de un video ya armado:**
  `npx tsx src/cambiar-foto.ts <trabajo> <foto.jpg> "<búsqueda nueva>"` y
  después `rearmar.ts`.
- **Qué NO tocar:** la IA no puede reconocer a una persona por la cara: la
  única comprobación válida es la fuente (el nombre en la dirección o un texto
  visible en la propia imagen). Una foto con rótulo y sin fuente clara se cambia.

## C-GUION-3 — A la IA se le exige un formato simple, sin opcionales (5 oct 2026)

- **Qué se rompió y cómo se veía:** al pedir un guion (cualquier temática), la
  API respondió «Schema is too complex» y no se escribía ninguno.
- **Causa real:** el formato que se le exigía a la IA era el mismo del guion
  guardado: 16 campos opcionales, varios dentro de listas que van dentro de
  otras listas (escenas → planos, escenas → diagrama → objetos). La API admite
  24 opcionales, pero además tiene un tope de complejidad que no publica, y esa
  combinación lo pasó. Contar opcionales (C-ESTILOS-1) no alcanzó para verlo
  venir. (Dato que salió al mirar el formato: la librería no le manda a la API
  las listas cerradas de valores; las pone como texto de ayuda y las valida
  después. O sea que el problema eran los opcionales, no las listas.)
- **Qué se hizo:** dos formatos. `compartido/guion-ia.ts` tiene el que se le
  exige a la IA (`esquemaGuionDeLaIA`): ni un opcional ni un campo de dos
  tipos; lo que no aplica va vacío. El ícono es texto libre, para no rechazar
  un guion porque la IA escribió «bodega» en vez de «deposito». Y
  `guionDesdeLaIA` lo pasa al guion de verdad: quita los vacíos, recorta lo
  largo sin cortar palabras, lleva cada ícono al dibujo que existe
  (`iconoDeDiagrama`), y un «diagrama» sin objetos queda como frase en grande.
  El guion guardado (`esquemaGuionGenerado`) no cambió.
- **Segunda parte, el mismo día:** con el formato ya aceptado, el primer plan
  de una grabación se rechazó porque la IA dejó `foto_de` vacío. La librería no
  le manda a la API las listas cerradas de valores (van como texto de ayuda) y
  las comprueba después: un valor fuera de lista tumbaba el guion entero. Ahora
  en `esquemaGuionDeLaIA` todo es texto, y `parteValida`, `tipoVisualValido` y
  `tipoDePlanoValido` llevan cada valor al válido más cercano.
- **Cómo se comprueba:** `pruebas/estilos.test.ts` (bloques C-GUION-3 y
  C-ESTILOS-1) y `pruebas/generador.test.ts`. **En vivo**, que es lo que
  manda: `estacion/node_modules/.bin/tsx scripts/crear-guion-remoto.ts < tema.json`
  tiene que dejar un borrador.
- **Comprobado en rojo:** con un opcional de vuelta en el formato de la IA, la
  prueba falla.
- **Qué NO tocar:** no agregar `.optional()`, `.nullable()`, uniones ni
  `z.enum` a `esquemaGuionDeLaIA`. Un campo nuevo entra obligatorio y
  vacío cuando no aplica, y se limpia en `guionDesdeLaIA`.
- **Lección:** el tope de la API no se puede medir desde aquí. Todo cambio en
  ese formato se prueba pidiendo un guion de verdad, el mismo día.

## C-PRESENTADOR-1 — El formato Presentador no le corta la cabeza ni le tapa la cara (5 oct 2026)

- **Qué se agregó:** el formato donde Richard sale grabado encima de los
  gráficos. Guía: [PRESENTADOR.md](PRESENTADOR.md).
- **Qué se rompió en la primera prueba y cómo se veía:** el presentador salía
  **sin cabeza**: el recorte empezaba en el cuello.
- **Causa real:** para saber qué espacio ocupa la figura se usaba el filtro
  `cropdetect` de ffmpeg, que decide por el promedio de cada fila. Una fila
  donde solo está la cabeza es casi toda negra, así que la daba por vacía.
- **Qué se hizo:** `quitarCroma` (`estacion/src/croma.ts`) mide el recuadro con
  el filtro `bbox` (cualquier punto de la figura cuenta) en toda la grabación,
  y `recorteDeFigura` toma el mayor, con margen, y nunca recorta por abajo. La
  cadena lleva `format=yuva420p,alphaextract,format=gray` (sin eso, ffmpeg no
  arranca).
- **Lo que vigila (`pruebas/presentador.test.ts`):** el recorte incluye la
  cabeza y llega hasta abajo; solo se quita un croma verde o azul parejo (un
  fondo negro va en ventana); cada escena empieza donde él dice sus primeras
  palabras y ninguna se pierde; abre en grande, va a la esquina y en la opinión
  se queda en grande; los ruidos de la transcripción no entran como palabras.
- **Comprobado en rojo** el 5 oct 2026 (tres fallos metidos a propósito).
- **Comprobado de punta a punta** con una grabación sintética (un muñeco sobre
  verde y la voz de la Mac): transcripción real, croma, video largo y Short, con
  fondo de Neón y de Cómic. **Falta probarlo con una grabación de Richard**: el
  borrado del verde con imagen real se rehízo después: ver C-CROMA-1.
- **Qué NO tocar:** no acelerar ni recortar pausas de la voz grabada sin cortar
  igual el video (se desfasa la boca); no volver a `cropdetect`.

## C-GRABACIONES-1 — Subir una grabación desde el panel: no se pierde, no se duplica, no se borra (5 oct 2026)

- **Qué se agregó:** la página **Grabaciones** del panel. Richard sube un video
  suyo hablando y la Estación lo convierte sola en un video del formato
  Presentador. Guía: [PRESENTADOR.md](PRESENTADOR.md).
- **Cómo funciona (lo que no hay que cambiar sin pensar):**
  - El archivo sube **por trozos de 8 MB** (multipart del almacén; el mínimo es
    5 MB por trozo y el panel acepta hasta 10). Un video no cabe en una sola
    petición.
  - La dirección en el almacén la arma el panel (`grabaciones/<fecha>-<azar>.<ext>`)
    y **se lee de la base** en cada trozo: el navegador nunca manda una ruta.
  - Sube quien tenga **sesión, desde el propio panel**, o la Estación con su
    secreto (`src/lib/permiso-subida.ts`).
  - La Estación solo ve grabaciones **terminadas de subir**, y las toma de a una.
    Una «tomada» sin señales por 40 minutos vuelve a la fila.
  - Con el plan nace **un** guion aprobado y **un** trabajo. El pedido del plan
    se hace una sola vez (sin reintentos automáticos: cuesta dinero), y si
    igual llega dos veces, `registrarPlan` reclama la grabación antes de crear
    nada: el segundo pedido devuelve el mismo guion.
  - Lo que falla queda **escrito en la grabación**, en palabras normales, con el
    botón «Intentar otra vez». Un error técnico de la IA no se le muestra crudo.
  - «Quitar» cambia el estado a `quitada`: no se borra ni la fila, ni el
    archivo, ni el guion, ni los videos.
- **Canario:** pieza `grabaciones` en `/datos/salud`. En rojo si falta la tabla
  o si, con la Mac encendida, hay una grabación esperando hace más de tres horas.
- **Lo que vigilan las pruebas** (`pruebas/grabaciones.test.ts`,
  `pruebas/permiso-subida.test.ts`): una subida a medias no se entrega; el plan
  duplicado no crea otro guion; la clave no usa el nombre del archivo; quitar
  no borra; al seguir una subida cortada no se repiten los trozos que ya
  llegaron; con la sesión cerrada no se insiste; sin sesión o desde otro sitio
  no se sube nada; las temáticas del Presentador no salen en «Nuevo video».
- **Comprobado en rojo** el 5 oct 2026: nueve fallos metidos a propósito, uno
  por uno; todos tumbaron su prueba. (El de la subida a medias tiene dos
  guardas —la consulta y la toma— y la prueba cae cuando se quitan las dos.)
- **Comprobado en local** con el panel empaquetado: subida desde el navegador de
  un archivo de 20 MB en tres trozos, toma por la Estación, bajada por rangos
  (206 y 416), avance, error corto y canario.
- **Comprobado en vivo** el 5 oct 2026, versión `1eb4b9f`: una grabación
  sintética de 19 MB (un muñeco sobre verde con la voz de la Mac) subida al
  panel real en tres trozos con `subir-grabacion.ts`; la Estación la tomó a los
  veinte segundos, la bajó, la transcribió (110 palabras), el panel armó el plan
  (guion 10, trabajo 31) y salió el video largo, un Short, los textos y dos
  miniaturas. Dos minutos y medio en total y menos de cinco centavos. Se
  revisaron cuadros del largo y del Short. Después la prueba se sacó de las
  listas con `scripts/retirar-prueba-remota.ts` (no borra nada).
- **Lo que NO se pudo comprobar en vivo:** la subida desde el navegador con la
  sesión de Richard (se probó en local con el mismo paquete que se publica; en
  vivo, sin sesión, las rutas responden 401 y la página manda a «Entrar»), y el
  borrado del verde con una grabación real suya.
- **Qué NO tocar:** no subir `TAMANO_PARTE` por encima de 10 MB ni bajarlo de 5;
  no dejar que el navegador mande la clave del almacén; no volver a ponerle
  reintentos automáticos al pedido del plan; no convertir «Quitar» en un borrado.

## C-IMAGENES-1 y C-COMERCIAL-1 — La biblioteca de imágenes y el comercial de un cliente (5 oct 2026)

- **Qué se agregó:** el menú **Imágenes** (carpetas con logos, capturas y PDF, muchos
  archivos de una vez) y el menú **Comerciales** (un video publicitario con el texto
  del cliente, nuestra voz, sus imágenes, en español o inglés). Guía:
  [COMERCIALES.md](COMERCIALES.md).
- **Lo que no puede pasar, y lo que lo vigila (`pruebas/comerciales.test.ts`):**
  - En el video de un cliente **no entra una foto de internet**: el plan prohíbe
    «foto» y «stock», `planComercialLimpio` los quita si la IA los pone igual, y en la
    producción `dejarSoloFiguras` deja solo las imágenes del cliente y los datos.
  - Una imagen que la IA pide y **no existe** no entra (`buscarImagenPorNombre`
    devuelve `null`); una que escribe distinto («pro in shop horizontal») sí se
    encuentra.
  - El **mismo nombre** en la misma carpeta reemplaza al anterior (se aparta, no se
    borra); «Quitar» no borra nada.
  - En **inglés** la voz recibe el texto tal cual: «100» y «here» no se tocan
    (`textoParaLaVoz`); en español siguen las cifras en letras y la H muda.
  - Un comercial da **un** guion aunque el plan se pida dos veces; sale sin canal, sin
    marca y sin Shorts (`producir` con `sinShorts` y `canal`/`marca` nulos).
- **Comprobado en rojo** el 5 oct 2026: diez fallos metidos a propósito, uno por uno.
- **Comprobado en vivo** el 5 oct 2026 con el material real de Andreea Blidar (16 logos
  PNG, un PDF de 19 capturas, el texto en inglés de su gig de logos): subida desde la
  Mac con `subir-imagenes.ts` y `pedir-comercial.ts`, plan de la IA con 11 imágenes y
  2 diagramas, video de 58 segundos con la voz femenina en inglés, miniatura con su logo.
  Lo que salió mal en la primera pasada y se arregló en la segunda: «Paso 2 de 4» en
  español dentro del video en inglés (ahora `idioma` en las props de la plantilla); la
  voz frenada con la regla de letras por segundo del español; la portada oscura del PDF
  ofrecida como captura (`paginaVacia`); la miniatura en español y sin el logo del
  cliente (`mensajePublicacion` con idioma y `logoDelCliente`); dos logos montados al
  cambiar de plano; las escenas de imágenes sin su título.
- **Qué NO tocar:** no volver a permitir «foto» en un comercial; el formato de un
  comercial se valida en el código (la tabla no lleva CHECK sobre `formato`).

## C-COMERCIAL-2 — La voz de un comercial lee el texto del cliente una vez, entero y en orden (5 oct 2026)

- **Qué se rompió y cómo se veía:** en el segundo comercial de Andreea Blidar (gig
  de páginas web, guion 15, trabajo 39) la voz decía **dos veces** «an AI-powered
  online store»: la IA, al repartir el texto en escenas, repitió el final de la
  escena 5 como escena 6 entera. De paso, la captura del punto de venta seguía en
  pantalla mientras la voz ya hablaba de la tienda con IA, y un plano «dato» decía
  «Live in minutes», una promesa que el texto del cliente no hace.
- **La causa real:** el plan del comercial confiaba en que la IA copiara el texto
  («`narracion` NO se escribe: se COPIA»), pero nada lo comprobaba. Una frase
  repetida pasa el esquema sin problema, y la voz lee lo que llega.
- **Qué se hizo:** `alinearNarracion` en `src/lib/plan-comercial.ts`, que
  `planComercialLimpio` aplica cuando recibe el texto del cliente (`generador.ts`
  se lo pasa). Recorre el texto original palabra por palabra y vuelve a pegar cada
  escena a su trozo: una escena que **repite** lo ya dicho sale (sus planos pasan a
  la anterior, así la imagen entra donde la voz nombra la cosa); lo que la IA **se
  saltó** se devuelve a la escena anterior; una escena **reescrita** sale y su texto
  lo recoge la siguiente; si la primera no arranca con la primera palabra, lo que
  falta se le pone delante. Garantía: las narraciones juntas son exactamente el
  texto del cliente. El aviso «tramos quietos» de la Estación señalaba el número de
  escena del filtro (solo diagramas en neón), no el real: ahora guarda el índice
  original (`produccion.ts`).
- **Cómo se comprueba:** `pruebas/comerciales.test.ts`, bloque C-COMERCIAL-2:
  escena repetida fuera y sus imágenes en la anterior; texto saltado o reescrito
  vuelve palabra por palabra; primera escena incompleta; y sin texto no se toca
  nada (las grabaciones no pasan por aquí).
- **Comprobado en rojo** el 5 oct 2026: con la alineación apagada fallan las cuatro.
- **Comprobado en vivo** el 5 oct 2026: el guion 15 se corrigió a mano en la base
  (escena repetida fuera, capturas ancladas a su frase, «Goes live» en vez de «Live
  in minutes») y se volvió a producir con «Reintentar» desde la Mac.
- **Qué NO tocar:** la alineación es por palabras exactas (sin quitar puntuación ni
  mayúsculas): así una frase con una coma distinta cuenta como reescrita y se
  reemplaza por la del cliente, que es lo que se quiere. No «arreglar» el texto del
  cliente en el plan: se lee tal cual lo mandó.

## C-ESTILOS-2 — El estilo de un trabajo lo manda el panel, no la lista local de la Estación (6 oct 2026)

- **Qué se rompió y cómo se veía:** la primera historia de música en Cómic (guion 18, Shakira)
  salió en clásico, con fotos reales en vez de las personas dibujadas. La temática nueva
  `historias-musica` (estilo ilustrado) se publicó en el panel, pero la Estación llevaba horas
  corriendo con el código anterior: no la conocía y cayó al estilo por defecto.
- **La causa real:** la Estación decidía el estilo con `estiloDeTematica` de SU copia de la
  lista de temáticas; una temática nueva exige reiniciarla, y nadie lo hizo.
- **Qué se hizo:** la ruta `siguiente` del panel manda `estilo` con cada trabajo, y la Estación
  usa `estiloDelTrabajo` (`compartido/tematicas`): el formato de una grabación o un comercial
  manda; después, el estilo del panel; y solo si el panel es viejo, la lista local. Además
  avisa en el registro cuando no conoce la temática («reiníciala»).
- **Cómo se comprueba:** `pruebas/estilos.test.ts`: una temática desconocida con estilo del
  panel sale en ese estilo; sin estilo del panel, la lista local; el formato de Richard manda.
- **Comprobado en vivo** el 6 oct 2026: se reinició la Estación y se volvió a producir el
  guion 18 (trabajo 55) en Cómic.
- **Qué NO tocar:** al agregar una temática, igual se reinicia la Estación cuando esté quieta
  (para los prompts y reglas locales); el estilo ya no depende de eso.

## C-ESTACION-2 — Un trabajo que la Estación toma y abandona vuelve a la fila en 3 minutos (6 oct 2026)

- **Qué se rompió y cómo se veía:** el trabajo 49 («De Cero a Reina») quedó «tomado» con
  paso «tomado» y sin avance: la Estación lo tomó justo cuando se la reinició. El siguiente
  de la fila (el 50) pasó por delante y el 49 se iba a quedar colgado dos horas.
- **La causa real:** la ruta `siguiente` solo devolvía a la fila los trabajos tomados hace
  más de 2 horas; uno recién tomado y abandonado no entraba en esa regla.
- **Qué se hizo:** `devolverTrabajosPerdidos` en `src/lib/estacion-estado.ts`: vuelve a
  «pendiente» el tomado hace más de 2 horas y también el que se quedó en «tomado» sin dar un
  paso en 3 minutos. La ruta `siguiente` la llama en cada vuelta.
- **Cómo se comprueba:** `pruebas/estacion-estado.test.ts`, bloque C-ESTACION-2: cuatro
  trabajos sembrados (tomado sin paso hace 5 min, tomado con avance hace 5 min, tomado hace 3 h,
  tomado sin paso hace 1 min): vuelven el primero y el tercero.
- **Comprobado en rojo** el 6 oct 2026: sin la regla de los 3 minutos la prueba falla.
  - Segundo tropiezo del mismo día: un prompt corregido a mano con 423 letras (tope 400) hizo
    que `esquemaGuion.parse` reventara en la ruta `siguiente` DESPUÉS de marcar el trabajo
    como tomado (500 al panel, trabajo colgado). Ahora `guionValido` devuelve el motivo y el
    trabajo queda en «error» con él; la fila sigue. Prueba: un prompt de 423 letras da el
    motivo con su ruta (`escenas.1.visual.prompt_imagen`). Y los scripts que corrigen un guion
    a mano validan el guion entero con `esquemaGuion` antes de guardarlo.
- **Qué NO tocar:** no bajar los 3 minutos: la Estación tarda hasta un minuto en bajar una
  grabación antes de su primer aviso de avance; con menos se devolverían trabajos vivos.

## C-CANCION-1 — El formato Canción: él entero con su fondo real, un boceto a lápiz por verso, la letra en el pecho (6 oct 2026)

- **Qué se agregó:** el quinto formato, **Canción** (`cancion`), para Caprichoso TV: Richard
  sube su video cantando (menú Grabaciones, con el nombre de la canción), y sale un video
  vertical con su toma entera y su audio en vivo, un papel arriba donde se dibuja a lápiz
  cada verso, y la letra palabra por palabra sobre su pecho. Guía: [CANCION.md](CANCION.md).
- **Lo que no puede pasar, y lo que lo vigila (`pruebas/formato-cancion.test.ts`):**
  - No se le quita el fondo ni se le pone música ni efectos del motor: en `produccion.ts`
    con `cancion` no hay `prepararMusica`, los `sfx` van vacíos, no se buscan clips ni fotos
    (`sinFondo`), y en `grabaciones.ts` no se detecta croma y la imagen va a 1920 de alto.
  - Él sale entero todo el tiempo (`momentosDeCancion`: un solo momento «completo»).
  - El plan pide un dibujo «ia» por verso (6 a 18 palabras), sin planos, fotos ni diagramas,
    con la letra copiada, y `musica` en «none» (`mensajeDePlan` con `cancion`).
  - Cada boceto lleva el estilo a lápiz sobre papel viejo, sin texto ni color
    (`promptDeBoceto`), y el nombre de la canción no se antepone al prompt como si fuera
    una persona.
  - Sale solo en vertical (`formato: "9x16"` en el resultado; la Estación sube ese formato),
    sin Shorts ni miniatura aparte.
- **Comprobado en rojo** el 6 oct 2026: sin el estilo en el prompt y sin el formato en la
  lista, la prueba falla.
  - El cuadre (pedido el 6 oct 2026 al ver el primer video): el papel va de borde a borde y
    bien cuadrado; el video se baja justo hasta que la cabeza queda bajo el papel
    (`bajadaDelVideo` con la cara medida en seis cuadros, `caraDeLaToma`), y la letra va
    debajo del mentón y nunca más abajo del 80 % (`arribaDeLaLetra`). La plantilla repite
    esas cuentas (no puede importar de fuera); la prueba las fija.
  - Lo que corrigió Richard al ver el primer video (6 oct 2026): «te dejo volar» no se dibuja
    con alas (parecía que ella se murió: maleta, avión, bus); su muñequito lleva la gorra con
    la bandera de Estados Unidos en la mitad de las escenas; la última escena deja la mitad
    derecha del papel en blanco para el aviso de suscribirse (`AvisoSuscribete`); y el boceto
    de un camino o un carro «avanza» con la cámara (`movimiento: "avance"`, se marca en
    `produccion.ts` por las palabras del prompt). Animar de verdad necesita un modelo de video
    (15 a 21 centavos por clip): autorizado el 6 oct 2026 para dos o tres escenas (próximo plan).
  - **El zoom del boceto quedó PROHIBIDO** (6 oct 2026, tras ver la cuarta versión): «se come la
    imagen y rompe la gracia de la caricatura». El boceto se queda quieto; la prueba lee la
    plantilla y no admite `scale`, `zoom` ni `translate` en el componente del boceto.
  - La canción lleva su miniatura vertical, con él recortado de su propio video (sin croma, con
    el motor de la Mac), y título y miniatura de video musical (`mensajePublicacion` con `cancion`).
- **Qué NO tocar:** no «mejorar» su audio (ni tempo, ni pausas): la imagen tiene que seguir
  calzando con la boca. No volver a torcer ni achicar el papel, ni dejar que tape la cara: si
  la cabeza llega muy arriba, se baja el video, no se achica el papel.

## C-PORTADA-4 — Cada miniatura de un mismo video se ve distinta, y el panel muestra la más nueva (6 oct 2026)

- **Qué se rompió y cómo se veía:** las cuatro miniaturas de la historia de Shakira (guion 18)
  salieron con el mismo diseño rojo y la misma foto; Richard: «la gente cree que esa ya la
  vio». Además, el panel seguía mostrando la miniatura vieja de un Short después de rehacerla, y
  en una salió «_SIN SOLTAR_ EL» con los asteriscos a la vista.
- **Las causas:** los colores y la trama eran fijos por canal; la misma foto se elegía cuando no
  había otra; `miniaturasPorPieza` dependía del orden en que cada pantalla pedía las filas; y
  las marcas de color solo se entendían palabra por palabra, no en grupos («_SIN SOLTAR_»).
- **Qué se hizo:** `paletaDePieza` y `tramaDePieza` (`compartido/portada.ts`): el largo con
  los colores del canal y cada Short con otra paleta (azul, morado, verde azulado, naranja) y
  otra trama (puntos, líneas, rejilla); si la persona no tiene otra foto, la misma va en espejo
  (`sujeto.espejo`). `miniaturasPorPieza` se queda con la más nueva por `id`, sin importar el orden de las filas. `partesDeLinea` y
  `partesDelRemate` entienden marcas de varias palabras, y el recorte no parte una marca.
- **Cómo se comprueba:** `pruebas/portada.test.ts`, prueba C-PORTADA-4: cuatro paletas
  distintas, tramas que rotan, «_SIN SOLTAR_ EL» sin asteriscos, el recorte respeta la marca,
  y la miniatura nueva le gana a la vieja.
- **Comprobado en vivo** el 6 oct 2026: las cuatro miniaturas del guion 18 rehechas y subidas.
- **Qué NO tocar:** el largo conserva los colores del canal (la marca manda); las variantes son
  para los Shorts.

## C-PORTADA-3 — La palabra tachada o fuerte de la miniatura nunca se recorta (5 oct 2026)

- **Qué se rompió y cómo se veía:** la miniatura del segundo comercial de Andreea
  (guion 15) decía «REAL SITE / NOT JUST A / LIVE WORKING LINK»: la segunda línea
  sin sentido. La IA escribió «NOT JUST A ~TEMPLATE~» (19 letras, tope 16) y el
  recorte por palabras tiró la última, que era justo la tachada, el golpe.
- **La causa real:** `recortarPalabras` (`compartido/portada.ts`) quitaba palabras
  por el final hasta caber, sin mirar cuál era la marcada.
- **Qué se hizo:** la palabra marcada (fuerte entre asteriscos o tachada entre
  virgulillas) nunca se quita. Se recorta solo el relleno que viene después de ella;
  si aun así no cabe, la línea va entera y la plantilla la hace más chica
  (`letraQueCabe` ya garantiza que quepa en el ancho). Sin palabra marcada, se sigue
  recortando por el final como antes.
- **Cómo se comprueba:** `pruebas/portada.test.ts`, prueba C-PORTADA-3: «not just a
  ~template~» sale entera; «~gratis~ para siempre jamás» queda en «~GRATIS~ PARA»;
  sin marca se recorta por el final.
- **Comprobado en rojo** el 5 oct 2026: con el recorte viejo la prueba falla.
- **Comprobado en vivo** el 5 oct 2026: la miniatura del guion 15 se rehizo a mano
  con «NOT A ~TEMPLATE~» (`portadas.ts 40 --guion 15`) y quedó en el panel.
  - 6 oct 2026, Short 3 de Shakira: «SIN SUERTE / DÉCADAS DE MICRÓFONO» quedó en «SIN /
    DÉCADAS DE». Ahora una línea que se pasa por poco (hasta un 20 %) va entera y apenas más
    chica, y una línea recortada nunca termina en una palabrita de enlace («DE», «A», «UN»).
- **Qué NO tocar:** no subir los topes de letras para «que quepa»: la miniatura se lee
  en chiquito y las líneas cortas son la receta. Si la IA se pasa, manda esta regla.

## C-PORTADA-2 — La miniatura de un video con presentador lleva a Richard, y el fondo de rayos morados no vuelve (5 oct 2026)

- **Qué se rompió y cómo se veía:** las dos miniaturas del primer video de
  Richard (guion 12) salieron **vacías**: «CERO / IA GRATIS / PAGAS O VES
  ANUNCIOS» sobre rayos morados, sin ninguna persona. Sus palabras: «no es un
  diseño serio, no es de enganche… si no hay una miniatura que valga la pena,
  todo el trabajo estará perdido».
- **Causa real:** la portada buscaba a la persona entre las fotos con rótulo del
  video, y un video de Neón con presentador no tiene ninguna. A nadie se le
  ocurrió que la persona era él. El diseño «sin persona» era solo el fondo.
- **Qué se hizo:** en un video con presentador sin fondo, la persona de la
  portada sale de su grabación (`mejorCuadroDePresentador` e
  `instantesDeMuestra` en `compartido/portada.ts`; el recorte y la cara, con el
  mismo motor de macOS de siempre). Fondo nuevo, palabra tachada, marcas en
  pastillas y reglas nuevas para el texto que escribe la IA. Todo en
  [PORTADA.md](PORTADA.md), sección «El diseño de hoy».
- **Lo que vigila (`pruebas/portada.test.ts`):** se elige el cuadro de gesto más
  abierto con la cara a la vista; el Short no repite el momento del largo; la
  palabra tachada; las marcas (hasta tres) y que la IA sabe pedirlas; que
  «CERO IA GRATIS» queda como ejemplo de lo que no se escribe; que el fondo de
  rayos y el morado no vuelven.
- **Comprobado en rojo** el 5 oct 2026: siete fallos metidos a propósito.
- **Comprobado a la vista:** las dos miniaturas del guion 12, a tamaño completo
  y a tamaño de lista de YouTube (336 puntos de ancho): se leen la cara, «SE
  ACABÓ» y el remate.
- **Qué NO tocar:** no volver a `repeating-conic-gradient` ni al morado de
  fondo; no dejar una portada sin persona si el video tiene presentador.
- **Qué falta:** que Richard elija el momento y cambie el texto desde el panel.

## C-NOMBRES-1 — El producto de Richard sale bien escrito aunque la transcripción lo escriba «como suena» (5 oct 2026)

- **Qué se rompió y cómo se veía:** en su primera grabación dijo «Beellon.com» y
  el video salió con «**Billon.com**»: en los subtítulos, en el título del
  diagrama («Billon.com: tu alternativa») y en la barra de secciones. Justo en
  la escena donde vende su producto.
- **Causa real:** la transcripción (ElevenLabs Scribe) no conoce sus marcas y
  las escribe por el sonido; el plan de la IA copia esa transcripción.
- **Qué se hizo:** `NOMBRES_PROPIOS` y `corregirNombres` en
  `compartido/presentador.ts`. Cada palabra que llega con mayúscula inicial y
  es una forma mal escrita de un nombre suyo se cambia por el nombre correcto,
  conservando lo que lleve pegado («Billon.com,» → «Beellon.com,»). Se aplica al
  leer la transcripción (`palabrasDeTranscripcion` y el texto que va al plan),
  así que también corrige las transcripciones ya guardadas. «un billón de
  dólares», en minúscula, es una cifra y no se toca.
- **El guion 12** (ya planeado con el nombre mal) se corrigió en la base con un
  reemplazo exacto y se volvió a armar (trabajo 35).
- **Lo que vigila (`pruebas/presentador.test.ts`):** el caso real, la cifra que
  no se toca, y que los subtítulos salen corregidos.
- **Comprobado en rojo** el 5 oct 2026 (tres fallos metidos a propósito).
- **Para agregar un nombre:** una línea en `NOMBRES_PROPIOS`, con sus formas mal
  escritas en minúsculas y sin tilde. Solo sirve para nombres de UNA palabra;
  «Ya Dominios» o «QR Bot» partidos en dos todavía no se juntan.
- **Qué falta:** pasarle a la transcripción la lista de nombres para que los
  escriba bien de entrada (si el servicio lo permite), y que Richard pueda
  agregar nombres desde el panel.

## C-CROMA-1 — El fondo verde se encuentra donde esté, se borra sin comerse la ropa, y el video empieza cuando Richard habla (5 oct 2026)

Primera grabación real de Richard («videoFile-rendered 14.MOV», vertical, 109
segundos, grabación 3, guion 12). Salieron tres fallos que con el muñeco de
prueba no se veían:

1. **«Tu grabación no tiene fondo de croma: va en una ventana».** Sí lo tenía.
   El detector miraba las dos esquinas de arriba, y en su estudio el tercio de
   arriba del cuadro es techo blanco y a la izquierda hay un panel gris.
   **Arreglo:** `detectarCroma` (`estacion/src/croma.ts`, con la lógica en
   `compartido/croma.ts`) mira cinco cuadros enteros, busca la tela verde o azul
   **donde esté** (al menos el 12 % del cuadro), toma su color (la mediana) y
   devuelve la **zona** que cubre. Todo lo de afuera de esa zona se recorta
   antes de borrar el color.
2. **El borrado se comía la chaqueta negra y la camiseta** (quedaban la cara y
   las manos flotando). El `chromakey` de ffmpeg compara el tono sin mirar la
   luz, y con una tela de verde apagado (`0x53b367`, luz de ventana) lo negro,
   lo gris y lo blanco le quedan «cerca». **Arreglo:** ya no se usa. El alfa se
   saca de **cuánto verde le sobra a cada punto** sobre sus otros dos colores
   (`umbralesDeCroma` y `filtroDeCroma`: planos sueltos, `blend` y `lut`, todo
   filtros rápidos). Lo negro, lo gris, lo blanco y la piel no tienen exceso de
   verde. De paso el verde de cada punto se baja al mayor de los otros dos, y
   no queda borde verde. La grabación entera se procesa en 14 segundos.
3. **El video abría con Richard de lado, callado**, acercándose a la cámara
   (tres segundos antes de hablar y cuatro después). **Arreglo:**
   `corteDeGrabacion` usa solo el trozo entre la primera y la última palabra
   (con un respiro), y la voz y la imagen se cortan igual.

- **Lo que vigila (`pruebas/presentador.test.ts`):** un cuadro como el suyo
  (techo arriba, panel a un lado, él en el centro) da croma, con la zona
  correcta; una sala, un fondo negro o una planta no; la tela y sus arrugas se
  borran enteras y nada de la persona llega al umbral; el corte y las palabras
  corridas.
- **Comprobado en rojo** el 5 oct 2026: siete fallos metidos a propósito.
- **Comprobado con su grabación:** cuadros revisados del video transparente y
  del video armado (trabajo 34): sale entero, con gorra, lentes y chaqueta.
- **Qué NO tocar:** no volver a `chromakey`; no volver a mirar solo las
  esquinas; `extractplanes` entrega los planos SIEMPRE en el orden rojo, verde,
  azul (no en el que se le piden: al revés, la piel se vuelve transparente).
- **Lo que sigue faltando:** si una parte de él sale de la tela (un codo sobre
  el panel, la gorra por encima del borde), esa parte se corta recta.

## C-FORMATO-MIXTO-1 — «Neón con personajes», y el formato ya no vive en un CHECK de la base (5 oct 2026)

- **Qué se agregó:** el cuarto formato, `mixto`: diagramas de neón y las
  personas que se nombran, dibujadas sobre el mismo neón. Guía:
  [ESTILOS.md](ESTILOS.md).
- **Lo que se encontró al agregarlo:** la tabla `grabaciones` había nacido ese
  mismo día con `CHECK (formato IN (…tres…))`. SQLite **no deja cambiar un
  CHECK**: con el cuarto formato, guardar la grabación habría fallado en vivo
  aunque todas las pruebas pasaran (las pruebas arman la tabla desde
  `schema.sql`, que sí se puede editar).
- **Qué se hizo:** el formato se valida **en el código** (`esquemaGrabacionNueva`
  con `ESTILOS_VIDEO`), no en la tabla. En vivo se armó la tabla nueva sin ese
  CHECK, se copiaron las filas y se cambiaron los nombres
  (`scripts/migrar-grabaciones-formato.ts`, que se puede correr dos veces). **No
  se borró nada:** la tabla vieja quedó como `grabaciones_v1`, con su índice
  `grabaciones_estado`; el índice nuevo se llama `grabaciones_por_estado`.
- **Regla que queda:** una lista que va a crecer (formatos, estilos) no se pone
  en un CHECK de la base. Los CHECK se dejan para lo que no cambia (estados).
- **La plantilla de video repite la lista** de formatos (`props.ts`), porque no
  puede importar código de fuera de su carpeta (el empaquetador de Remotion no
  conoce el alias `@compartido`; intentarlo tumba el armado). Una prueba
  compara las dos listas.
- **Lo que vigila (`pruebas/formato-mixto.test.ts`):** el formato existe con su
  nombre; se puede elegir y la base lo guarda; un formato inventado no pasa del
  formulario; el plan le explica a la IA cuándo va persona y cuándo diagrama, y
  que una empresa no es una persona; en una escena de personas solo queda lo
  dibujado; la plantilla conoce los mismos formatos que el panel.
- **Comprobado en rojo** el 5 oct 2026: diez fallos metidos a propósito, uno por
  uno; todos tumbaron su prueba.
- **Comprobado en vivo** el 5 oct 2026, versión `3495bcc`: la grabación sintética
  (el muñeco sobre verde diciendo el texto de Sam Altman) subida con el formato
  nuevo. La IA armó cuatro escenas: dos con la persona dibujada y sus datos, y
  dos diagramas. Video largo, un Short, textos y miniaturas en cuatro minutos
  (guion 11, trabajo 32). Se revisaron los cuadros.
- **Lo que salió mal en esa prueba y ya está arreglado:** debajo de un titular
  apareció escrito «[opinión del editor]». Es el relleno que las reglas
  generales del guion le piden a la IA para la escena de opinión; en una
  grabación no hay nada que rellenar. Ahora a la IA se le dice que no lo
  escriba, y `planSinInventos` quita cualquier texto entre corchetes de lo que
  se ve en pantalla (y si un diagrama se queda sin título, toma el de su sección).
- **De paso** (también le sirve al Cómic): la tilde de un titular en mayúsculas
  («PASÓ», «FRENÓ») se cortaba, porque el degradado solo pinta dentro de la caja
  de la línea; y con presentador el titular tocaba la marca del canal.
- **Qué NO tocar:** no volver a poner un CHECK sobre `formato`; no importar
  `@compartido` con código (solo tipos) desde `estacion/src/remotion/`; no dejar
  pasar fotos reales en un video de neón.

## C-IA-SALDO-1 — Si la cuenta de la IA se queda sin saldo, el canario lo dice (5 oct 2026)

- **Qué se rompió y cómo se veía:** al pedir un guion, la API respondió «Your
  credit balance is too low to access the Anthropic API». El panel mostraba ese
  texto en inglés y el canario seguía diciendo `anthropic: ok`, porque solo
  miraba que la clave existiera.
- **Causa real:** la cuenta de Anthropic del panel es prepago (así lo manda la
  regla de cuentas) y se le acabó el saldo. Eso lo arregla solo Richard,
  recargando en la consola de Anthropic → Plans & Billing.
- **Qué se hizo:** `src/lib/ia-estado.ts`. Cada pedido a la IA (guion y textos de
  YouTube) pasa por `conEstadoIA`: si falla por la cuenta (sin saldo, clave
  inválida, sin permiso), queda anotado en `ajustes.ia_ultimo_error` y el panel
  recibe una frase clara en español. El canario (`/datos/salud`) pone
  `anthropic: error` con esa frase. El primer pedido que salga bien lo borra.
  Un error pasajero (red, saturación) no anota nada.
- **Cómo se comprueba:** `pruebas/generador.test.ts` (bloque C-IA-SALDO-1). En
  vivo: `/datos/salud` → `anthropic`.
- **Comprobado en rojo:** sin reconocer el mensaje de saldo, fallan las pruebas.
- **Qué NO tocar:** el canario no hace pedidos de prueba a la IA (gastaría en
  cada mirada); se entera por los pedidos de verdad.

## C-GUION-2 — El guion se le pide a la IA por streaming (5 oct 2026)

- **Qué se rompió y cómo se veía:** desde el panel no se podía escribir ningún
  guion. La respuesta era: «Streaming is required for operations that may take
  longer than 10 minutes». Nadie lo había visto porque desde el 2 de octubre no
  se había pedido un guion nuevo (el de Prince Royce se rehízo como versión).
- **Causa real:** el 2 de octubre se subió el tope de salida a 30.000 tokens para
  que cupieran los planos (C-RITMO-1). Con un tope tan alto, la librería de
  Anthropic se niega a hacer el pedido de una sola vez: calcula que podría pasar
  de diez minutos y exige streaming (el corte está en unos 21.333 tokens).
- **Qué se hizo:** `generarGuion` (`src/lib/generador.ts`) pide el guion con
  `cliente.messages.stream(…).finalMessage()`. El guion llega igual, validado en
  `parsed_output`. El tope quedó como `MAX_TOKENS_GUION`.
- **Cómo se comprueba:** `pruebas/generador.test.ts` simula la respuesta por
  eventos y exige que el pedido salga con `stream: true`. En vivo: crear un
  guion (panel, o `scripts/crear-guion-remoto.ts`) y que quede en borrador.
- **Comprobado en rojo:** al volver a `messages.parse`, la prueba falla con el
  mismo mensaje que salió en producción.
- **Qué NO tocar:** no volver a `messages.parse` / `messages.create` sin
  streaming mientras el tope pase de 21.000. Si algún otro pedido a la IA sube
  su tope por encima de eso, también va por streaming.
- **Lección:** un cambio en lo que se le pide a la IA se prueba pidiendo un
  guion de verdad antes de darlo por bueno; compilar no alcanza.

## C-AUDITORIA-1 — La compuerta audita lo que se publica; lo de desarrollo se mira aparte (5 oct 2026)

- **Qué pasó:** el 5 oct 2026 la auditoría de dependencias se puso en rojo sola,
  sin ningún cambio nuestro: salió un aviso nuevo (GHSA-vfj7-8cjw-p6xm, agotar la
  pila con patrones muy anidados) contra **todas** las versiones de `braces`.
  No existe versión corregida (la última, 3.0.3, es de 2024). El «arreglo» que
  ofrece npm es bajar `eslint-config-next` a la 14, que rompe el proyecto.
- **A quién le toca de verdad:** `braces` entra solo por la herramienta que revisa
  el código (`eslint-config-next` → `fast-glob` → `micromatch`). No va en el
  panel publicado ni en la Estación: `npm ls braces --omit=dev` sale vacío y
  `npm audit --omit=dev` da cero.
- **Qué se hizo:** `npm run audit` (el que frena un push, en la Mac y en GitHub)
  audita **lo que se publica** (`--omit=dev`). La auditoría completa sigue a
  mano: `npm run audit:todo`. No se apagó la compuerta: se le quitó lo que no
  llega a producción y no tiene arreglo.
- **Cómo se comprueba:** `npm run audit` → 0 vulnerabilidades. `npm run audit:todo`
  → lista lo de desarrollo; cuando salga `braces` corregido, tiene que dar cero.
- **Pendiente:** cuando exista la versión corregida, actualizar y dejar anotado
  aquí la fecha. Está en PENDIENTES.
- **Qué NO tocar:** no bajar `--audit-level`, no quitar el paso, y no meter en
  `dependencies` (lo que sí se publica) nada que traiga un aviso alto.

## C-ESTILOS-1 — Los estilos nuevos no rompen la escritura de guiones ni dibujan a quien no es (5 oct 2026)

- **Qué se agregó:** dos diseños de video, el ilustrado y el de neón. Guía
  completa: [ESTILOS.md](ESTILOS.md).
- **El riesgo que se vio antes de publicar:** el formato que se le exige a la IA
  para escribir un guion admite **24 campos opcionales en total** (límite de la
  API de Anthropic, leído en su documentación el 5 oct 2026; con más, responde
  error 400 y no se escribe ningún guion). El guion llevaba 15; con
  `visual.diagrama` lleva 16. Por eso **dentro del diagrama todo es
  obligatorio** y lo que no aplica va vacío.
- **Lo que se vio en la primera prueba del ilustrado:** la búsqueda «Sam Altman
  conference stage» trajo una foto de tres personas en un escenario. El dibujo
  se quedó con una de ellas y el rótulo decía «Sam Altman». Ahora, antes de
  dibujar, se cuenta cuántas caras hay en la foto: solo se dibuja si hay una.
- **Lo que vigila (`pruebas/estilos.test.ts`):**
  1. El guion no pasa de 24 opcionales y el diagrama no agrega ninguno.
  2. Cada ícono que el guion puede pedir tiene su dibujo, y la IA recibe la lista entera.
  3. Solo se dibuja la foto de una sola cara; un dibujo sin fondo quitado no se usa.
  4. La figura «sigue» en los datos que vienen después y vuelve a entrar tras un clip.
  5. Ningún objeto de un diagrama se pierde ni se enciende fuera de su escena, y la
     escena no abre apagada.
  6. Los objetos caben entre el titular y los subtítulos, sin encimarse y sin caer
     bajo los botones de un Short.
  7. Un video de antes (sin estilo) se sigue pudiendo volver a armar.
- **Comprobado en rojo** el 5 oct 2026: seis fallos metidos a propósito, seis
  pruebas en rojo.
- **Comprobado de punta a punta** el mismo día, con la voz de prueba de la Mac:
  `estacion/ejemplos/guion-neon.json` y `guion-ilustrado.json` produjeron su
  video largo y su Short.
- **Qué NO tocar:** agregar un `.optional()` al guion sin contar; quitar la
  cuenta de caras; subir `MAXIMO_DE_DIBUJOS` o cambiar de modelo de imagen sin
  la aprobación de Richard con el costo por escrito.

## C-PORTADA-1 — Cada pieza tiene su miniatura, y es de quien dice ser (2 oct 2026)

- **Qué faltaba / cómo se veía:** el video largo salía con una miniatura de
  título sobre foto y los Shorts sin ninguna. Richard: «sin las miniaturas va a
  ser difícil que esos videos tengan vida».
- **Qué se hizo:** al terminar cada video, la Estación arma una portada de
  impacto por pieza (horizontal para el largo, vertical para cada Short) con el
  texto que escribe el panel, y cada una sale en el panel al lado de su título.
  Guía completa: [PORTADA.md](PORTADA.md).
- **Lo que este candado vigila (`pruebas/portada.test.ts`, `pruebas/calendario.test.ts`):**
  1. **La miniatura de un Short nunca pasa a ser la del video largo**
     (`miniaturasPorPieza`): antes valía «la más nueva del guion», y al subir
     las verticales el largo habría mostrado la del último Short.
  2. **La portada de impacto le gana a la automática** aunque una entrega
     repetida suba otra automática después.
  3. **En la miniatura solo sale la persona pedida o el protagonista**, nunca
     otra (`candidatasDePortada`), y solo de fotos con rótulo.
  4. **Solo sirve el recorte de una sola cara** (`recorteSirve`): ni fotos de
     grupo, ni lugares, ni una carátula entera.
  5. **La persona no queda flotando** (`encuadre`) y un guion viejo sin texto
     de portada sigue siendo válido.
- **Comprobado en rojo** el 2 oct 2026: con todas las miniaturas contadas como
  del largo fallan dos pruebas; aceptando fotos de grupo falla una.
- **Qué NO tocar:** que la falta del texto de una miniatura tumbe los textos de
  YouTube (en `esquemaPublicacionDeLaIA` la portada tiene valor por defecto), ni
  que un fallo al armar las miniaturas tumbe la entrega del video (va dentro
  del mismo `catch` que los textos, después de marcar el trabajo como hecho).

## C-RITMO-1 — Ninguna imagen se queda quieta más de cinco segundos (2 oct 2026)

- **Qué se rompía / cómo se veía:** la gente comentaba que los videos eran
  aburridos. Medido en el de Prince Royce: 15 imágenes en 410 segundos, cada
  una entre 24 y 39 s. La voz nombraba a Shakira o a Romeo Santos y en pantalla
  seguía la misma foto o el mismo titular.
- **Causa real:** una escena = una imagen. El guion no tenía forma de decir
  «aquí, cuando digo Shakira, cambia».
- **Qué se hizo:** (1) `visual.planos` en el guion (`compartido/guion.ts`): cada
  plano trae la frase literal donde entra y qué mostrar (foto, clip o cifra en
  grande); (2) `compartido/planos.ts` calcula el momento con los tiempos de las
  palabras de la voz (`tiemposDePlanos`) y dónde hay que rellenar
  (`rellenarHuecos`: nada quieto más de 5 s); (3) `estacion/src/planos.ts` trae
  cada imagen y rellena con fotos del propio video o clips nuevos; (4) la
  plantilla (`estacion/src/remotion/Planos.tsx`) dibuja cada plano con una
  entrada distinta, movimiento continuo, el nombre de la persona y un sonido en
  cada corte (`sfx.corte`); (5) subtítulos al estilo CapCut: pocas palabras,
  borde grueso y una sola palabra encendida; (6) las instrucciones del
  guionista (`src/lib/prompt.ts`) piden los planos en todo guion nuevo.
  Guía completa: [RITMO.md](RITMO.md).
- **Cómo se comprueba:** `pruebas/planos.test.ts` (en rojo: sin el relleno, una
  escena de 30 s se queda con una imagen y la prueba falla). En cada
  producción, el paso «ritmo visual: N imágenes en M s»; si dice «OJO: tramos
  quietos», hay una escena que se quedó sin imágenes. A la vista:
  `npx tsx src/cuadros.ts <trabajo> <segundos>`.
- **Qué NO tocar:** la `frase` de un plano tiene que ser literal (se compara
  sin acentos ni signos, pero palabra por palabra); `QUIETO_MAXIMO_MS` es el
  candado: subirlo es volver a aburrir. La palabra encendida del subtítulo
  salta y VUELVE a su tamaño: si se queda grande se come el espacio de la de al
  lado (pasó en la primera prueba).

## C-VOZ-6 — Las pausas de la voz duran todas lo mismo (2 oct 2026)

- **Qué se rompía:** «el ritmo de la voz como que no se mantiene». Medido: 50
  pausas de más de 0,3 s en un video, unas de 0,3 y otras de más de 1,5 s; y el
  ajuste de ritmo (C-VOZ-4) medía cada escena CON sus pausas, así que una
  escena con silencios largos se aceleraba de más.
- **Qué se hizo:** en `estacion/src/voz.ts`, cada escena se nivela, después se
  le recortan los silencios largos (`apretarPausas`: ninguno pasa de 0,34 s; el
  del arranque y el del final casi desaparecen) y los tiempos de las letras se
  corren igual que el audio; y recién entonces se mide el ritmo. Las reglas
  están en `compartido/pausas.ts`. El ritmo objetivo subió de 11 a 11,6 letras
  por segundo, porque ahora se mide sin pausas. Además la voz se pide un poco
  más rápida desde el origen (`voice_settings.speed` de ElevenLabs,
  `ELEVENLABS_VELOCIDAD`, por defecto 1.1; admite de 0.7 a 1.2, comprobado el
  2 oct 2026 con `npx tsx src/prueba-velocidad.ts`): antes 6 de 14 escenas
  quedaban aceleradas al tope de ×1.25 con ffmpeg y aun así más lentas que las
  demás; ahora los ajustes van de ×0.85 a ×1.14 y ninguna llega al tope.
- **Cómo se comprueba:** `pruebas/pausas.test.ts` (en rojo: sin recortar las
  pausas largas, falla). En la Estación, las líneas «pausas escena N: -X s».
- **Qué NO tocar:** el orden nivelar → pausas → ritmo (los silencios se miden
  contra un nivel fijo). Si los subtítulos se desfasan, el problema está en
  `tiempoTrasCortes`, no en la plantilla.

## C-SONIDOS-1 — La música y los efectos de Richard viven en el panel (2 oct 2026)

- **Qué faltaba:** Richard pidió varias veces un fondo con bombo y, para la
  historia de Prince Royce, una bachata; el catálogo solo tenía lo que hubiera
  en una carpeta de la Mac, y sin pista del género salía «algo parecido».
- **Qué se hizo:** página **Sonidos** del panel (`src/app/sonidos`): sube
  música (con su género) y efectos (con su uso), los escucha y los quita desde
  los tres puntos. Se guardan en el almacén (`sonidos/…`) y en la tabla
  `sonidos`. La Estación los baja antes de cada producción
  (`estacion/src/sonidos.ts`) a `recursos/musica-panel` y `recursos/sfx-panel`.
  En `elegirPista`, la pista del género pedido gana a cualquier otra, y entre
  las del género gana la de Richard. El canario dice `sonidos: ok`.
- **Cómo se comprueba:** `pruebas/sonidos.test.ts` (en rojo: si «Quitar» borra
  de verdad, falla). En vivo: subir un MP3 en Sonidos y producir un video de
  ese género; el paso «música: …» lo nombra.
- **Lo que falló la primera vez que Richard subió su bachata (2 oct 2026):** la
  Estación eligió igual la bachata provisional del motor. Dos causas: (1) para
  saber si una pista era «del motor» se miraba si su ruta EMPEZABA por
  `recursos/musica`, y `recursos/musica-panel` empieza igual: ninguna pista
  contaba como de Richard (`estaEnCarpeta` lo corrige); (2) la pista del motor
  tiene más palabras en el nombre y sumaba más puntos: ahora la de Richard del
  género pedido gana siempre. Las dos cosas están en `pruebas/sonidos.test.ts`
  con el catálogo real.
- **Volumen por video (2 oct 2026):** Richard pidió la bachata «un poquitico»
  más alta en el video de Prince Royce. Cada video puede llevar `musica.nivel`
  (de 0.5 a 1.25; 1 = lo normal) y `volumenBajoLaVoz` nunca deja pasar de 0.15
  bajo la voz, pida lo que se pida (sigue valiendo C-MUSICA-1). Se pone con
  `cambiar-musica.ts … --nivel 1.25`.
- **La IA no oye:** la primera pista que subió Richard traía el clic de un
  metrónomo y no se notó al revisar. Lo único que se puede medir es contar los
  golpes agudos (la pista con clic tenía 114 en 40 s; la limpia, 81). Si una
  pista nueva suena rara, quien lo sabe es Richard: se le pide que la escuche
  en Sonidos antes de usarla.
- **Cambiar la música de un video ya armado:**
  `npx tsx src/cambiar-musica.ts <trabajo> "<estilo>"` y después `rearmar.ts`.
- **Qué NO tocar:** «Quitar» apaga `activo`, nunca borra. No agregar la opción
  «canción comercial» al origen: YouTube la detecta y el video no monetiza.

## C-MARCA-1 — Un video de Full Código sale con la marca de Full Código (30 sep 2026)

- **Qué faltaba / cómo se veía:** el canal de tecnología se llamaba «Canal de
  IA», sin nombre ni @ (el cierre de los Shorts salía sin tarjeta de canal), y
  sus videos se veían igual que una biografía de Caprichoso TV: ámbar, sin logo.
  En el panel no había forma de separar los guiones de un canal de los del otro.
- **Qué se hizo:** (1) el canal es **Full Código** (@FullCodigo) por defecto
  (`compartido/canales.ts`, `NOMBRE_CANAL`); (2) `compartido/marcas.ts` dice qué
  canal tiene marca; la Estación la resuelve por la temática del trabajo y
  `produccion.ts` copia el logo y la pasa en las props (`marca`); (3) la
  plantilla dibuja la marca con las piezas de `estacion/src/remotion/Marca.tsx`:
  logo fijo, letra de código, título de terminal, rótulos `// …`, ventana de
  noticias, cierre con «SUSCRÍBETE», logo en el cierre de los Shorts y en la
  miniatura; (4) temática nueva `novedades-ia`; (5) separador de canales en
  Guiones, Nuevo video y Calendario (`FiltroCanal`, `ChipCanal`). Todo el
  detalle en [MARCA.md](MARCA.md).
- **Cómo se comprueba:** `pruebas/marca.test.ts` y `pruebas/filtro-canal.test.tsx`
  (comprobadas en rojo: sin marca para el canal, y sin pasar la marca a la
  plantilla, fallan). A la vista: `npx tsx src/muestra-marca.ts` desde
  `estacion/` deja 15 cuadros en `out/muestra-marca/`.
- **Qué NO tocar:** `Marca.tsx` y `props.ts` no pueden importar de
  `@compartido` (el empaquetador de Remotion no resuelve ese alias): por eso los
  colores viajan dentro de `marca` en las props. Si falta el logo, el video sale
  SIN marca y la Estación lo dice en el registro («MARCA: falta el logo…»); no
  quitar ese aviso. El cierre del canal dura `COLA_CON_MARCA_MS`; si se acorta,
  el botón de suscribirse no llega a leerse.

## C-IMAGEN-5 — En un video de tecnología no se busca la foto de «GPT» (30 sep 2026)

- **Qué se iba a romper:** cuando la foto que pide el guion no aparece, la
  Estación buscaba de reserva el nombre que abre el título. En una biografía
  eso es la persona («Celia Cruz: …»). En el primer video de Full Código el
  título es «GPT-6.1 Astra: …» y la reserva habría sido «GPT», exigiendo una
  cara: salía la foto de cualquiera.
- **Qué se hizo:** `busquedasDeFoto` (`compartido/fotosweb.ts`) solo agrega esa
  reserva en biografías de persona. En los demás videos, sin foto la escena cae
  en un clip con su rótulo.
- **Cómo se comprueba:** `pruebas/fotosweb.test.ts`, bloque C-IMAGEN-5 (en rojo:
  con la reserva siempre puesta, falla).

## C-MUSICA-2 — La música es del mundo del video, no solo del mismo ánimo (30 sep 2026)

- **Qué se rompía:** la pista se elegía por palabras en común con el estilo del
  guion, y el ánimo contaba igual que el género. Un video de tecnología que
  pedía algo «upbeat» se habría quedado con una salsa, porque la salsa también
  es «upbeat» y el catálogo solo tenía música latina.
- **Qué se hizo:** `elegirPista` (`compartido/musica.ts`) exige coincidir en algo
  de fondo (género, época, instrumento, origen); las palabras de ánimo
  (`ANIMOS`) solo desempatan. Y el motor trae su propia pista electrónica,
  `estacion/recursos/musica/electronic-tech-synth-minimal-curious-pulse.mp3`,
  escrita nota por nota por `scripts/musica-tech.mjs` (propia, sin derechos de
  terceros; por eso sí va en el repositorio).
- **Cómo se comprueba:** `pruebas/musica.test.ts`, bloque C-MUSICA-2 (en rojo:
  sin la regla, el video de tecnología se queda con la salsa). En la Estación,
  el paso «música: electronic-tech-…» al producir un video de Full Código.
- **Qué NO tocar:** el nombre del archivo ES su ficha (con esas palabras se
  elige). Si se regenera la pista, conservar el nombre.

## C-ENTREGA-1 — Un corte de red no tumba una producción, y reintentar no produce dos veces (30 sep 2026)

- **Qué se rompió / cómo se veía:** el guion 6 (Prince Royce) se armó completo
  (video largo y cuatro Shorts) y al subirlo al panel se cortó la red un
  instante. El panel mostró «Producción: Falló · subiendo el video al panel 28%
  · fetch failed». Un solo trozo que no subió tumbó el trabajo entero, y el
  botón «Reintentar» habría vuelto a producir todo desde cero (otra vez la
  voz, otra media hora).
- **Causa:** las llamadas de la Estación al panel no reintentaban, y producir y
  entregar eran un solo paso.
- **Qué se hizo:** (1) toda llamada al panel pasa por `conReintentos`
  (`compartido/reintentos.ts`): ante un fallo de red o un código pasajero
  (429, 500, 502, 503, 504) espera 2, 5, 15, 30 y 60 segundos y vuelve a
  intentar; un rechazo del panel (400, 401, 404, 409, 422) falla de una.
  (2) al terminar de producir, la Estación guarda `resultado.json` en la
  carpeta del trabajo con la huella del guion; si un trabajo nuevo trae el
  mismo guion y hay una producción completa sin entregar, **retoma la
  entrega** y no produce (`estacion/src/entrega.ts`,
  `elegirProduccionSinEntregar`). Al entregar se marca `entregado`.
- **Cómo se comprueba:** `pruebas/entrega.test.ts` (en rojo al quitar «fetch
  failed» de lo que se reintenta: fallaron 3). En vivo, el 30 sep 2026 el
  trabajo 22 retomó la entrega del 21, la red volvió a fallar en un trozo y el
  registro dijo «reintento 1 en 2 s»; terminó en «hecho».
- **Qué NO tocar:** no volver a llamar al panel con `fetch` suelto; no borrar
  `resultado.json` de un trabajo sin entregar. Para producir de nuevo un guion
  ya entregado, «Reintentar» sí produce desde cero (la producción entregada no
  se retoma).

## C-PUBLICACION-2 — Palabras clave de más no tumban los textos de YouTube (30 sep 2026)

- **Qué se rompió:** al pedir que parte de las 30 palabras clave fueran en
  inglés, la IA devolvió 30 en español más las de inglés y el panel rechazó
  todo con «expected array to have <=30 items». Los textos anteriores quedaron
  intactos, pero no se podían volver a escribir.
- **Qué se hizo:** a la IA se le piden dos listas (`etiquetas` en español y
  `etiquetas_ingles`) con holgura (`esquemaPublicacionDeLaIA`), y `unirEtiquetas`
  deja exactamente 30: hasta 8 en inglés y el resto en español, sin repetir.
  Lo que se guarda sigue validándose con el esquema de 30.
- **Cómo se comprueba:** `pruebas/publicacion.test.ts` («si la IA manda palabras
  clave de más…»), en rojo al quitar el recorte.
- **También ese día:** un título de Short afirmó algo de otra parte del video
  («número 1 con Shakira», que el guion no dice). Ahora el mensaje a la IA
  lleva debajo de cada short el texto de SUS escenas, y la regla dice que el
  título solo puede afirmar lo que está ahí.
- **Qué NO tocar:** no volver a validar lo que escribe la IA con el tope
  exacto; el tope se aplica al unir.

## C-VERSIONES-1 — En el panel se ve la última entrega, no todas mezcladas (30 sep 2026)

- **Qué pasaba:** al corregir dos fotos del video de Prince Royce y entregarlo
  otra vez, la página del guion listaba los dos videos largos y los ocho
  Shorts juntos. Richard podía descargar la versión vieja sin darse cuenta.
- **Qué se hizo:** `separarEntregas` (`compartido/videos.ts`) deja a la vista el
  video largo más nuevo y los Shorts que subieron después; lo anterior queda
  plegado en «Versiones anteriores».
- **Cómo se comprueba:** `pruebas/videos.test.ts` (en rojo al mostrar todo).
- **Qué NO tocar:** los videos viejos no se borran del almacén desde aquí.

## C-IMAGEN-4 — Ni fotos con marca de agua ni gente que no es de la historia (30 sep 2026)

- **Qué se veía:** en el video de Prince Royce salió una foto con la marca de
  agua de una agencia de fotos encima, y la escena de «Latin Grammy Las Vegas»
  mostró a una artista cualquiera en la alfombra roja, porque a toda foto de
  internet se le exigía una cara.
- **Qué se hizo:** (1) `esDeAgencia` (`compartido/fotosweb.ts`) descarta las
  agencias de fotos (Getty, iStock, Shutterstock, Alamy y otras) al leer la
  respuesta del buscador, y una foto de agencia guardada en el caché deja de
  valer; (2) el guion puede marcar `visual.foto_de: "lugar"`: ahí no se exige
  cara, se prefiere la foto sin una persona en primer plano y no se cae de
  reserva en el nombre del artista. El prompt pide buscar el sitio concreto
  («MGM Grand Garden Arena Las Vegas»), no el nombre de la premiación.
- **Cómo se comprueba:** `pruebas/fotosweb.test.ts` (en rojo al apagar el
  filtro de agencias). Las dos fotos del video de Prince Royce se cambiaron y
  el video se volvió a armar con la misma voz.
- **También ese día:** una escena de relleno («award trophy backstage») salió
  con un trofeo de fútbol americano. El prompt ahora pide que, en historias de
  música, los clips de relleno se busquen en el mundo de la música y evita las
  palabras que traen deportes. Y el fondo difuminado de una escena de foto es
  su propia foto: al cambiar una foto a mano hay que cambiar también su fondo.
- **Qué NO tocar:** la lista de agencias solo crece; para una persona la cara
  sigue siendo obligatoria.

## C-VERSION-1 — El canario dice qué versión está en vivo (29 sep 2026)

- **Qué pasaba:** después de publicar no había forma de comprobar desde fuera
  que la versión nueva ya se estaba sirviendo; lo nuevo vivía en pantallas con
  contraseña. Richard abrió la app y no supo si ya tenía el cambio.
- **Qué se hizo:** la publicación compila con `NEXT_PUBLIC_VERSION` (el commit)
  y `/datos/salud` lo devuelve en `version`. `scripts/humo.mjs` lo imprime.
- **Cómo se comprueba:** `curl -s https://escenia.sitios.dev/datos/salud` tiene
  que decir los 7 primeros caracteres del último commit de `main`.
- **Qué NO tocar:** no afirmar «publicado y comprobado en vivo» sin ver esa
  versión en el canario.

## C-CALENDARIO-1 — Dos videos no salen a la misma hora ni demasiado juntos (29 sep 2026)

- **Qué pasaba:** con producción para publicar a diario, Richard programaba en
  YouTube Studio sin ver qué había ya ese día: dos Shorts el mismo día sin
  saber a qué hora, y riesgo de pisar un video con otro.
- **Qué se hizo:** calendario de publicaciones en el panel (`/calendario`,
  guía en [CALENDARIO.md](CALENDARIO.md)). Toda escritura pasa por `agendar`
  (`src/lib/calendario.ts`), que llama a `revisarHueco`
  (`compartido/calendario.ts`): misma hora, separación mínima, máximo por día,
  Short antes que su largo y fechas pasadas. Además la base tiene el índice
  único `calendario_hueco_3` (canal, plataforma, fecha, hora, solo para lo
  «agendado»): aunque el código fallara, no entran dos planes a la misma hora.
  Lo ya «programado» en la plataforma y lo ya «publicado» son hechos: se
  anotan tal como están y `agendar` devuelve un `aviso` si quedaron pegados a
  otra publicación (cambio del 29 sep 2026, al cargar las fechas reales de
  Richard: dos videos a 15 minutos y tres Shorts el mismo día).
- **Qué se ve (29 sep 2026):** una sola lista con lo que falta por publicarse,
  agrupada por día (`porDia`), con la red de cada video como etiqueta de color
  y un filtro por red arriba. «Publicar también en» (`plataformasFaltantes`)
  manda una pieza de Escenia a otra red como una publicación más. Lección de
  ese día: al simplificar la pantalla se quitaron las redes de golpe y Richard
  lo notó; la red es parte central de una publicación y no se esconde. `yaSalio` y
  `sePasoLaFecha` (`compartido/calendario.ts`) deciden qué se oculta y qué se
  avisa. Lo ya publicado sigue en la base y sigue contando para las reglas.
- **Cómo se comprueba:** `pruebas/calendario.test.ts` (comprobada en rojo el 29
  sep 2026 rompiendo la revisión de la misma hora: fallaron 2 pruebas); el
  canario dice `calendario: ok`.
- **Qué NO tocar:** no escribir en la tabla `calendario` sin pasar por
  `agendar`; no quitar el índice `calendario_hueco_3`; las horas se guardan en el
  reloj de Richard, no en UTC.

## C-APP-1 — El panel se instala en el teléfono y no guarda datos en él (29 sep 2026)

- **Qué se pidió:** Richard quería el panel instalado en el teléfono, y ver
  cada publicación del calendario con su miniatura.
- **Qué se hizo:** manifiesto, íconos, servicio mínimo y pantalla «Sin
  conexión» (guía en [APP.md](APP.md)). El proxy deja pasar sin sesión solo
  `RUTAS_DE_LA_APP` y `/iconos/`. La política de seguridad suma
  `https://i.ytimg.com` (miniaturas), `worker-src` y `manifest-src`.
- **Cómo se comprueba:** `pruebas/app-instalable.test.ts` (comprobada en rojo
  quitando las rutas de la app del proxy) y `node scripts/probar-app.mjs
https://escenia.sitios.dev` en un navegador de teléfono real.
- **Fallo del 29 sep 2026 (el mismo día):** instalada en el iPhone, el menú
  quedaba debajo de la hora y de la cámara, porque la app instalada ocupa toda
  la pantalla. Se corrigió con el margen de la franja en `body`
  (`env(safe-area-inset-*)`). Además la app abre en el calendario
  (`alAbrirLaApp`). Las dos cosas tienen su prueba; la del margen se comprobó
  en rojo quitándolo.
- **Qué NO tocar:** el servicio (`public/sw.js`) no debe guardar pantallas ni
  datos del panel; las pantallas se piden siempre a la red. Al cambiar el
  servicio se sube `VERSION`. No abrir más rutas sin sesión.

## C-BORRADOR-2 — El borrador no guarda los campos internos del formulario (29 sep 2026)

- **Qué se rompía:** `useBorrador` guardaba también los campos ocultos que el
  framework mete en los formularios (`$ACTION_KEY`, `$ACTION_…`) y los
  devolvía al volver. Con un valor viejo, el envío del formulario podía fallar
  después de una publicación nueva. Afectaba a todos los formularios.
- **Qué se hizo:** `guardarBorrador` y `rellenarFormulario` saltan todo campo
  cuyo nombre empieza por `$`. Los campos ocultos (`type="hidden"`)
  tampoco se guardan ni se pisan al volver: los pone el programa, no la persona.
- **Cómo se comprueba:** `pruebas/borrador.test.tsx` («no guarda ni devuelve
  los campos internos…»), comprobada en rojo con el código anterior.
- **Qué NO tocar:** los formularios nuevos siguen usando `useBorrador`; si el
  servidor rechaza, lo escrito vuelve con `rellenarFormulario` (ver
  `FormularioManual.tsx`).

## C-MUSICA-1 — La música de fondo nunca tapa la voz (26 sep 2026)

- **Qué se rompía / cómo se veía:** al meter música de fondo, el riesgo es que
  una pista suene más fuerte que otra (cada canción viene con su volumen) o que
  suba donde hay voz y no se entienda la narración.
- **Causa real:** no había música; se construyó con el candado desde el día uno.
- **Qué se hizo:** (1) cada pista se normaliza una sola vez a -20 LUFS
  (`estacion/src/musica.ts`, `ffmpeg loudnorm`) y queda en `cache/musica/`;
  (2) el volumen lo decide una sola función pura, `volumenMusica` en
  `estacion/src/remotion/musica.ts`: 12 % mientras hay voz, 80 % solo dentro de
  los interludios (escenas `parte: "interludio"`, sin voz) y en la cola final,
  con rampas de 0,8 s y apagado de 1,5 s; (3) la pista se elige por palabras del
  nombre del archivo (`compartido/musica.ts`) y, si no hay ninguna, el trabajo
  dice «música: ninguna» en el panel en vez de fallar en silencio.
- **Cómo se comprueba:** `pruebas/musica.test.ts` recorre todo el video y exige
  que fuera de los interludios el volumen nunca pase de `VOLUMEN_BAJO`
  (comprobada en rojo el 26 sep 2026 subiendo el volumen base a propósito).
  En vivo: render local con `estacion/pruebas/guion-interludio.json`.
- **Qué NO tocar:** no poner un `<Audio>` de música con volumen fijo en la
  plantilla; todo pasa por `volumenMusica`. No subir `VOLUMEN_BAJO` de 0.15 sin
  oírlo con voz real.
  **Ni usar `loop` en el `<Audio>` de la música**: con `loop`, el frame que recibe
  `volume` se reinicia en cada vuelta y los interludios después del primer bucle
  salían bajos (visto el 27 sep 2026, trabajo 13: -31,6 dB en vez de subir). El
  bucle se hace a mano con una `<Sequence>` por vuelta, cada una con su
  desplazamiento.

## C-LATIDO-1 — El panel no da la Estación por apagada mientras produce (27 sep 2026)

- **Qué se rompía / cómo se veía:** Richard aprobó el guion 4, el panel decía
  «#4 Produciendo» y a la vez «Estación: apagada». Confunde: parece que nada
  avanza.
- **Causa real:** el latido solo se escribía cuando la Estación pedía trabajo
  (`/datos/estacion/siguiente`), cada 30 s. Mientras produce no pide trabajo, y
  a los 2 minutos el panel la daba por muerta aunque estuviera avisando avances.
- **Qué se hizo:** `tocarLatido(db)` en `src/lib/estacion-estado.ts`, y lo
  llaman tanto la ruta de pedir trabajo como la de avisar avance/error/hecho.
  Además la Estación repite el último avance cada 45 s durante los pasos largos
  (empaquetar y render pueden pasar minutos sin avisar).
- **Cómo se comprueba:** `pruebas/estacion-estado.test.ts`. En vivo: aprobar un
  guion y mirar la portada del panel durante el render: «Estación: conectada».
- **Qué NO tocar:** no volver a escribir el `INSERT` del latido a mano en una
  ruta; siempre `tocarLatido`.

## C-VOZ-2 — La voz suena pareja y lee bien los números (27 sep 2026)

- **Qué se rompía / cómo se veía:** en el primer video con la voz clonada de
  Richard (guion 4, trabajo 9) la voz «iba y venía»: unas escenas sonaban al
  frente y otras al fondo. Y «1925» se leía mal.
- **Causa real:** (1) la voz se genera escena por escena (una llamada por
  escena) y cada generación sale con un volumen distinto: medido entre -15,9 y
  -24,0 dB de una escena a otra. (2) El modelo Flash v2.5 no convierte cifras a
  palabras en español (la API no permite `apply_text_normalization` en Flash).
- **Qué se hizo:** en `estacion/src/voz.ts`: (a) `nivelar()` deja cada pieza a
  -16 LUFS en dos pasadas de `ffmpeg loudnorm` con ganancia lineal (no cambia
  los tiempos: comprobado, mismas duraciones antes y después, y las tres piezas
  de prueba quedaron en -16,3/-16,4/-16,3 dB); (b) se mandan `previous_text`,
  `next_text` y `previous_request_ids` (hasta 3) para que la entonación siga
  de una escena a la otra; (c) `numerosEnLetras` (`compartido/numeros.ts`)
  convierte años, miles, decimales, porcentajes, dólares y horas a palabras
  antes de mandar el texto, y los subtítulos muestran lo mismo que se dice. El
  prompt además pide los números en letras desde el guion.
- **Cómo se comprueba:** `pruebas/numeros.test.ts` (falló en rojo con «v2.5»
  antes del arreglo). Volumen: medir `out/t<id>/escena-*.mp3` con
  `ffmpeg -af volumedetect`: todas alrededor de -16 dB.
- **Qué NO tocar:** no quitar `nivelar` ni pasar `linear=false` (comprime la
  voz); no mandar cifras a ElevenLabs.

## C-IMAGEN-2 — Las imágenes con IA son fotografías y se parecen a la persona (27 sep 2026)

- **Qué se rompía / cómo se veía:** Richard vio el video de Celia (trabajo 10):
  «parecen caricaturas de mala muerte, es otra cantante». Con razón: el estilo
  pedido era «ilustración pictórica» y el modelo no conoce la cara de la artista.
- **Causa real:** `ESTILO_BASE` pedía pintura, y el modelo de texto a imagen
  inventa una cara cualquiera.
- **Qué se hizo:** (1) estilo fotográfico realista; (2) en biografías, la
  Estación busca una foto libre de la persona en Wikimedia Commons y la manda
  como referencia al modelo de edición de Seedream 4 (`…/seedream/v4/edit`,
  $0,03 por imagen, mismo precio; en `IMAGENES_PERMITIDAS`), con la orden de
  conservar la cara. Probado el 27 sep 2026: con referencia nítida sí se parece
  (foto de concierto años 70). Wikimedia no deja que fal baje la foto: se manda
  en base64, reducida a 1280 px (`referenciaEnBase64`). Si no hay foto libre,
  avisa en el paso del trabajo y genera sin referencia.
- **Cómo se comprueba:** `pruebas/modelos.test.ts` (el modelo con referencia
  está permitido y bajo el tope); en vivo, el paso «foto de referencia de X: sí»
  y las imágenes de `out/t<id>/ia/`.
- **Qué NO tocar:** no volver al estilo «painterly»; no mandar la URL de
  Wikimedia a fal (falla); la referencia se pasa por `opciones.referencia`.
- **Segunda vuelta (27 sep 2026, Richard: «el mismo vestido en todas»):** la
  referencia se usa SOLO para la cara: el prompt le prohíbe al modelo copiar la
  ropa, el peinado, la pose y el fondo, y el guion describe ropa y peinado
  distintos en cada cuadro más el año y la edad. Además hay varias fotos de
  referencia, una por década (`buscarReferencias` en `estacion/src/fotos.ts`,
  año del título o de la cámara), y cada cuadro usa la de la época más cercana
  (`compartido/referencias.ts`); en la infancia no se usa ninguna (una foto
  adulta daría una adulta). Probado: 1950 en la radio con blusa blanca y 1998
  en Miami con peluca rubia y vestido naranja, las dos con su cara.
- **Si no alcanza:** el generador de ChatGPT (gpt-image, calidad baja) conoce a
  los famosos; requiere clave de OpenAI de Richard (pendiente en PENDIENTES.md).

## C-VOZ-3 — La H muda no se aspira (27 sep 2026)

- **Qué se rompía:** «Habana» sonaba «Jabana» con la voz clonada (Flash v2.5).
- **Qué se hizo:** `compartido/pronunciacion.ts` quita la H muda solo en el
  texto que se manda a la voz (con lista de préstamos donde sí suena: Houston,
  hardware, hip hop…); los subtítulos conservan la palabra original porque
  `paraLaVoz` nunca cambia la cantidad de palabras y `voz.ts` repone el texto.
- **Cómo se comprueba:** `pruebas/pronunciacion.test.ts`.

## C-VOZ-4 — Ritmo de lectura parejo (27 sep 2026)

- **Qué se rompía / cómo se veía:** Richard: «a veces se acelera y a veces se
  pone lento, y cuando se pone lento aburre». Medido en el trabajo 14: de 104
  a 163 palabras por minuto según la escena, porque cada escena es una
  generación distinta de la voz.
- **Qué se hizo:** `compartido/ritmo.ts` mide letras pronunciadas por segundo
  de cada pieza y calcula un factor hacia 11 letras/s (≈150 palabras por
  minuto, «un poco rápido»), acotado entre 0,85 y 1,25; `voz.ts` aplica
  `ffmpeg atempo` (no cambia el tono) y reescala los tiempos de la alineación
  para que los subtítulos sigan clavados. Después se nivela el volumen (C-VOZ-2).
- **Cómo se comprueba:** `pruebas/ritmo.test.ts`; en vivo, el registro de la
  Estación dice «ritmo escena N: ×1.18» y las escenas quedan todas entre 140 y
  160 palabras por minuto.
- **Qué NO tocar:** el orden es tempo → reescalar alineación → nivelar; el
  factor máximo 1,25 (más se nota artificial).

## C-SHORTS-1 — Cada video largo sale con sus Shorts 9:16 (27 sep 2026)

- **Qué pidió Richard:** el mismo video en trozos verticales de 1 a 3 minutos,
  cortados donde está la fuerza, con las imágenes y letras adaptadas (nada
  cortado), 3 a 5 por video, mismo audio.
- **Qué se hizo:** `compartido/shorts.ts` planifica los trozos (escenas
  contiguas, nunca partidas; arrancan en gancho/dato/titular/periódico; 45 s a
  3 min; 3 a 5 según el largo; nunca arrancan en interludio ni en la opinión).
  La plantilla recibe `ventana` y dibuja solo ese tramo con título propio
  (2,2 s), voz recortada con `startFrom/endAt`, música y subtítulos en el reloj
  del short, foto a lo ancho sin recortar, y cierre «¿Te gustó? Ver video
  completo» (3,2 s). La Estación empaqueta una sola vez y renderiza el 16:9 y
  luego cada short (`short-N.mp4`), los sube como `9x16` y los lista en
  `renders`.
- **Cómo se comprueba:** `pruebas/shorts.test.ts`; en vivo, la página del guion
  muestra el 16:9 y los shorts (9x16) debajo.
- **Qué NO tocar:** `tMs` en la plantilla es SIEMPRE tiempo del video largo;
  todo lo que se posiciona pasa por `aFrame()` / `aLocalMs()`.

## C-SHORTS-2 — En los Shorts la foto llena la pantalla, recortada sobre la persona (27 sep 2026)

- **Qué pidió Richard:** nada de «video horizontal chiquito dentro del short»:
  la imagen a pantalla completa en vertical, cortada donde está el artista (nos
  mandó ocho capturas con el cuadro rojo), y las letras encima.
- **Qué se hizo:** la Mac detecta las caras con Vision
  (`estacion/herramientas/caras.swift`, se compila solo a `estacion/bin/caras`
  la primera vez); `compartido/enfoque.ts` elige el punto de enfoque (la cara
  más grande, o el medio de la pareja si están cerca) y calcula el
  `object-position` para que al llenar el marco 9:16 la cara quede en cuadro;
  la Estación guarda ese enfoque en cada foto de las props (con caché en
  `cache/enfoques.json`); la plantilla, en vertical, dibuja la foto a pantalla
  completa con ese recorte, movimiento suave y un degradado abajo para que los
  subtítulos se lean. Cada foto ENTRA deslizada (alternando derecha e izquierda, con rebote
  corto) y con su silbido («whoosh») al 60 %, estilo TikTok/CapCut, como pidió
  Richard. El 16:9 no cambia (fundidos).
- **Cómo se comprueba:** `pruebas/enfoque.test.ts`; en vivo, un short de una
  biografía: la cara siempre dentro del cuadro. Sin compilador Swift, la
  Estación avisa y recorta por el centro (no falla).
- **Qué NO tocar:** el detector devuelve fracciones con origen arriba-izquierda
  (Vision las da con origen abajo; el `.swift` ya invierte la Y).
  **La plantilla (`estacion/src/remotion/*`) NO puede importar de `@compartido`**:
  el empaquetador de Remotion no resuelve ese alias y el render falla con
  «Module not found». Lo que necesite la plantilla vive en `src/remotion/`.

## C-GANCHO-1 — Los primeros 3 segundos son imagen y voz, sin portada (27 sep 2026)

- **Qué pidió Richard:** «el intro mata; hay tres segundos para enganchar». La
  portada oscura con el título (3,2 s) y una primera escena de ambientación
  hacían que la gente deslizara.
- **Qué se hizo:** la plantilla ya no tiene portada: la primera imagen y la voz
  arrancan en el segundo cero y el título pasa como una banda pequeña arriba
  (`TituloBanda`, 3 s), en el 16:9 y en los shorts (`INTRO_SHORT_MS = 0`). El
  prompt exige que la primera escena abra con la persona en imagen y un dato o
  emoción concreta, nunca con «titular», «texto» ni contexto general. Al guion
  4 se le quitó la escena de ambientación.
- **Cómo se comprueba:** cualquier video nuevo: en el segundo 1 ya se ve la
  imagen y se oye la voz.
- **Qué NO tocar:** no volver a poner una portada al inicio (el componente
  `Titulo` se eliminó).

## C-PUBLICACION-1 — Al terminar un video, Escenia escribe los textos de YouTube (27 sep 2026)

- **Qué pidió Richard:** el título del largo, un título por Short y las 30
  palabras clave que YouTube pide, sin tener que inventarlos él cada vez.
- **Qué se hizo:** al terminar la producción, la Estación llama a
  `POST /datos/estacion/publicacion/<id>` (con el secreto) con la lista
  de shorts (índice, título provisional, escenas que abarca, duración). El
  panel (`src/lib/publicacion.ts`) le pide a Claude, con formato estricto
  (`esquemaPublicacionGenerada`): título ≤ 70 letras, un título distinto por
  short ≤ 60, descripción de 3 párrafos + hashtags y exactamente 30 palabras
  clave. Queda en `contenido.publicacion` del guion y la página del guion lo
  muestra en «Para YouTube» con botón de copiar por campo (las etiquetas en una
  sola línea de máximo 500 letras, como pide YouTube) y un botón «Volver a
  escribir». Pasa por el tope de gasto diario.
- **Cómo se comprueba:** `pruebas/publicacion.test.ts`; en vivo, la sección
  «Para YouTube» del guion 4.
- **Qué NO tocar:** la ruta es la única que escribe `publicacion`; la Estación
  no tiene clave de Anthropic (la clave vive solo en el panel).

## C-CIERRE-1 — El cierre de los Shorts manda al video completo, con miniatura y canal (28 sep 2026)

- **Qué pidió Richard:** el cierre de sus videos presenciales (hecho con su app
  en Beellon): «¿Te gustó?», «VER VIDEO COMPLETO», la miniatura del largo como
  un video con ▶ y barra, la caja de búsqueda con el título (en un Short no hay
  enlace: la gente busca el título) y la tarjeta del canal. Y 100 % automático.
- **Qué se hizo:** (1) la Estación renderiza la **miniatura** del largo
  (composición `Miniatura`, 1280×720, PNG: la mejor foto con cara, nombre grande
  y gancho del título) con el mismo empaquetado, la sube al panel como archivo
  `miniatura` y la mete en las props del short como data URI (así no hace falta
  re-empaquetar); (2) `CierreShort` la dibuja con ▶, barra que avanza, la caja
  de búsqueda con el título y la tarjeta del canal; dura 5 s
  (`CIERRE_SHORT_MS`); (3) el nombre y el @ del canal viven en Ajustes
  (`canal_ia_*`, `canal_caprichoso_*`, `compartido/canales.ts`) y el panel los
  manda en cada trabajo según el canal de la temática.
- **Cómo se comprueba:** `pruebas/miniatura.test.ts`; en vivo, los últimos 5 s
  de cualquier short y el archivo `miniatura.png` en `out/t<id>/`.
- **Qué NO tocar:** la miniatura viaja como data URI en `props.cierre` porque
  el publicDir se copia al empaquetar (C-EMPAQUE-1); no leerla con `staticFile`.

## C-IMAGEN-3 — El artista es el artista: fotos reales de internet y sin carrera al reducir la referencia (28 sep 2026)

- **Qué se rompía / cómo se veía:** en el video de Luis Miguel (trabajo 19) no
  salía Luis Miguel por ningún lado. Dos causas: (1) tres imágenes se pedían a
  la vez y las tres corrían `sips` sobre la MISMA foto de referencia: se
  pisaban el archivo temporal y TODAS las imágenes con IA fallaban (el registro
  decía «Imagen IA falló: Cannot to rename temporary file»); (2) Wikimedia
  Commons no tiene fotos de niño de casi nadie, así que las escenas de
  infancia se inventaban con un niño cualquiera.
- **Decisión de Richard (28 sep 2026):** contar las historias con fotos reales
  de internet (Google Imágenes); se genera con IA solo lo que no existe en foto.
- **Ojo (28 sep 2026):** la API oficial de Google (Custom Search JSON) está
  **cerrada a clientes nuevos** (lo dice su página desde el 18 feb 2026 y se
  apaga el 1 ene 2027). Por eso se busca por **Serper** (serper.dev), que
  devuelve los resultados de Google Imágenes: 2.500 consultas gratis, después
  prepago ($50 por 50.000). Guía: [docs/FOTOS-INTERNET.md](FOTOS-INTERNET.md).
- **Qué se hizo:** (1) `referenciaEnBase64` reduce cada referencia UNA sola vez
  (mapa de promesas en curso); (2) `estacion/src/fotosweb.ts`: búsqueda de
  imágenes de Google vía Serper (`POST google.serper.dev/images`,
  `SERPER_API_KEY` en `estacion/.env`; `candidatasDeSerper` lee la
  respuesta), baja hasta 5 candidatas (y salta las que llegan como página
  HTML en vez de foto: `esImagen` mira el tipo de contenido y los primeros
  bytes; TikTok y Pinterest hacen eso), exige cara
  (detector de la Mac) y tamaño, elige la mejor (`compartido/fotosweb.ts`) y
  la guarda en `cache/fotos-web` con caché por consulta; (3) `buscarFoto` mira
  primero internet y después Commons; `buscarReferencias` pide una foto real
  por década del guion («Luis Miguel 1985») y una de niño si el guion tiene
  infancia (`ES_INFANCIA`), y `elegirReferencia` usa la de niño para esas
  escenas; (4) el prompt pide «foto» (nombre + año) para todo lo público y «ia»
  solo para lo íntimo. Sin la clave de Serper, todo sigue con Commons y el
  arranque de la Estación lo dice.
- **Cómo se comprueba:** `pruebas/fotosweb.test.ts`, `pruebas/referencias.test.ts`;
  en vivo, el paso «fotos de referencia de X: N (…)» y `creditos.txt` con
  «Foto de internet (uso editorial): …».
- **Qué NO tocar:** no volver a llamar `sips` en paralelo sobre el mismo
  archivo; la clave de Serper solo en `estacion/.env`; no volver a la API de
  Google Custom Search (cerrada a cuentas nuevas).

## C-FONDO-1 — Los fondos son de la persona, no clips ajenos (28 sep 2026)

- **Qué se rompía:** detrás de los titulares y recortes de una biografía
  salían clips de Pexels de «pantallas de trading» (las búsquedas de reserva
  eran de tecnología) y se repetían de un video a otro.
- **Qué se hizo:** en biografías, detrás de fotos, titulares, recortes e
  interludios va una foto de la persona difuminada (`fondoFoto` en las props,
  `Fondo` en la plantilla); solo las escenas «stock» llevan clip, y sus
  búsquedas de reserva son de música y época (`RESERVA_DOCUMENTAL`).
- **Cómo se comprueba:** en un documental, ningún titular tiene fondo de
  oficina o pantallas; `creditos.txt` casi sin Pexels.

## C-AVATAR-1 — Solo dos modelos de avatar, y ningún clip pasa de 40 segundos (8 oct 2026)

- **Qué se protege:** el avatar guiado por audio (docs/AVATAR.md) cobra por segundo, y un modelo
  caro o un audio largo colado por error son la misma historia de las facturas de imágenes. Aquí
  no había fallo todavía: el candado se puso antes de la primera llamada.
- **Causa posible:** el nombre del modelo viaja como texto hasta la cola de fal.ai; cualquier
  cadena «fal-ai/…» se encolaría y se cobraría. Y el costo depende del audio, que no se mira
  hasta que fal lo procesa.
- **Qué se hizo:** `AVATARES_PERMITIDOS` en `compartido/modelos.ts` con los dos modelos que
  Richard autorizó el 8 oct 2026 con el precio delante (Kling AI Avatar v2 Standard, 0,0562 $/s;
  OmniHuman v1.5, 0,16 $/s; y el mismo día FlashTalk, 0,02 $/s, y Hunyuan Avatar, 0,40 $ por clip
  de hasta 16 s, que revienta si el audio es más largo). `asegurarModeloAvatar` revienta con cualquier otro, incluido el
  Kling Pro. `costoAvatarUsd` mide el audio con ffprobe antes de encolar y revienta si pasa de
  `TOPE_AVATAR_SEG` (40 s) o si está vacío. `estacion/src/avatar.ts` solo acepta direcciones de
  `queue.fal.run` para consultar y bajar, sube foto y audio al almacén de fal antes de encolar (el
  base64 no entra en OmniHuman) y anota cada clip con su costo en `pruebas/gastos.txt`.
- **Commit:** el de este candado (8 oct 2026, «feat(avatar): …»).
- **Cómo se comprueba:** `npx vitest run pruebas/modelos.test.ts`: con el candado quitado (sin
  el `throw` de modelo o de tope) la prueba se pone en rojo; comprobado el 8 oct 2026.
- **Qué NO tocar:** no agregar modelos a `AVATARES_PERMITIDOS` sin autorización escrita de
  Richard con el precio por segundo; no subir `TOPE_AVATAR_SEG`; no quitar la comprobación del
  dominio de fal.

## C-DEPLOY-1 — Los imports .wasm de Next se reemplazan aunque el nombre minificado lleve `$` (8 oct 2026)

- **Qué se rompió y cómo se veía:** desde la subida a Next 16.4.0 (commit ccb4cd7, 8 oct 2026)
  el flujo «Publicar en YaDominios Cloud» fallaba en «Empaquetar en un solo _worker.js» con
  «Quedó un import .wasm sin reemplazar», y el panel se quedó en la versión del 7 oct (3db233b)
  durante tres pushes. El canario `/datos/salud` lo delató: `version` no cambiaba.
- **Causa real:** `scripts/empaquetar-worker.mjs` reemplazaba `import X from "./x.wasm"` con una
  expresión `\w+` para el nombre. Con `--minify`, Next 16.4 sacó los nombres como `Y$` y `J$`
  (`import Y$ from"./…-yoga.wasm"`), y `\w` no incluye `$`: no se reemplazaba ninguno y la
  comprobación final abortaba.
- **Qué se hizo:** el reemplazo vive ahora en `scripts/reemplazar-wasm.mjs` (`reemplazarWasm`),
  con `[\w$]+` para el nombre y `from\s*"` para admitir el `from"` pegado del minificado.
  El empaquetador lo usa y sigue abortando si queda algún `.wasm`.
- **Commit:** el de este candado (8 oct 2026, «fix(deploy): …»).
- **Cómo se comprueba:** `npx vitest run pruebas/empaquetar-worker.test.ts` (con `\w+` se pone en
  rojo; comprobado el 8 oct 2026). Y en vivo: `/datos/salud` tiene que decir la versión del último
  push a los 6 minutos.
- **Qué NO tocar:** no quitar la comprobación final de `.wasm` que queda; no subir el tope de
  10 MB gzip para «pasar».

## C-DEPLOY-2 — Se publica solo si el _worker.js empaquetado arranca (8 oct 2026)

- **Qué se rompió y cómo se veía:** con Next 16.4.0 (subido por el aviso de seguridad del
  16.3.6) el panel empaquetado arrancaba con «Unexpected loadManifest(/.next/server/preview-props.json)
  call!» en todas las rutas, también con el adaptador 1.20.9. El flujo de publicación no lo
  detectaba: la comprobación de versiones Next / adaptador daba verde (el adaptador declara que
  acepta 16.4), y el build de f797e83 llegó a la rama `yapanel-build`. Se devolvió a mano a la
  publicación anterior (3db233b) antes de que la plataforma la sirviera, y el panel en vivo no
  se cayó.
- **Causa real:** el adaptador `@opennextjs/cloudflare` 1.20.x está hecho para Next 16.3.8 y no
  conoce el manifiesto `preview-props.json` que Next 16.4 pide al arrancar. Una versión que «cuadra»
  en el `peerDependencies` no garantiza que arranque.
- **Qué se hizo:** Next clavado en **16.3.8** (sin avisos en `npm audit`, comprobado el 8 oct 2026)
  con el adaptador 1.20.9. Y en `.github/workflows/publicar.yml` un paso «Humo del _worker.js
  empaquetado»: levanta `wrangler dev` con `wrangler.prueba.jsonc` sobre `out-deploy` y exige que
  `/datos/salud` responda con `"estado"`; si no, no se publica.
- **Commit:** el de este candado (8 oct 2026, «fix(deploy): …»).
- **Cómo se comprueba:** `npm run preview` (o el launch `panel-empaquetado`) y abrir
  `http://localhost:8787/datos/salud`: tiene que responder el JSON del canario. Para ver el candado
  en rojo: poner `next` en `^16.4.0`, rebuild, y el paso de humo (o el canario local) falla.
- **Qué NO tocar:** no subir Next a 16.4 hasta que el adaptador lo soporte de verdad (probar con
  `npm run preview` antes, no fiarse del rango de versiones); no quitar el paso de humo; no
  volver a mover `yapanel-build` a mano salvo en una emergencia como esta.
- **Actualización (22 oct 2026):** salió un aviso crítico de Next (ejecución de código remota en la
  optimización de imágenes con SVG, y un ataque de denegación con Server Actions) para 16.0.0–16.4.0.
  Se subió a **Next 16.4.2** con el adaptador **1.20.13**, que ya pide Next ≥ 16.4.1 (soporta el
  manifiesto nuevo). Probado antes de publicar: build + empaquetado + `wrangler dev` local, con
  `/datos/salud` en «ok», `/entrar` 200 y las páginas protegidas redirigiendo, sin errores en el
  registro. El adaptador nuevo trae `glob` 10.4.5 (aviso alto del comando `glob -c`) por
  `@node-minify/core`: se fuerza `glob ^10.5.0` en `overrides` del `package.json`.
- **23 oct 2026:** el aviso alto de zod (GHSA-mrhx-c7xc-m3w5, versiones menores a 4.6.6) frenó la
  subida en el `pre-push`. Se subió zod a 4.6.7 en el panel y en la Estación; en la Estación, Remotion
  trae zod 4.5.4 fijo y se fuerza con `"overrides": { "zod": "$zod" }` en `estacion/package.json`.
  También `source-map-js` 1.2.2 (aviso alto). Comprobado: la Estación arma cuadros con Remotion y
  `npm run verify` da verde.

- **25 oct 2026:** aviso alto de undici (7.0 a 7.30.0, tres avisos) dentro de miniflare, que trae
  wrangler. `npm audit fix` pedía bajar wrangler a una versión vieja; en vez de eso se fuerza undici
  7.30.1 solo para miniflare (`"overrides": { "miniflare": { "undici": "^7.30.1" } }`).

## C-AVATAR-2 — Cada video de Chase cambia de escenografía: la misma foto no se repite (8 oct 2026)

- **Qué se rompió y cómo se veía:** los clips «presentación» y «el jalón de pelo» salieron con la
  misma foto: misma playa, misma pose, misma ropa. Richard: «hiciste dos videos iguales… y eso no
  está bien».
- **Causa real:** nada en el motor llevaba cuenta de qué foto se había usado; se reutilizó la que
  ya estaba hecha.
- **Qué se hizo:** `estacion/src/avatar-escena.ts`: `huellaDeImagen` (sha1 de la foto),
  `escenaRepetida(huella, registro)` y `asegurarEscenaNueva`, que lee `escenas-usadas.txt` junto a
  los clips. `avatar-prueba.ts` lo llama ANTES de encolar nada (no gasta) y anota la escena después
  de generar. **Sin excepciones:** la salida `--rehacer` se usó el mismo día para comparar modelos
  con la misma foto (tres videos iguales) y se quitó del código. La herramienta para armar la escena
  nueva (ropa, pose, lugar, fondo real opcional) está en el mismo archivo. Además, `imagenes.ts`
  reduce la referencia a un archivo propio del proceso y lo renombra: dos escenas pedidas a la vez
  chocaban en la misma reducción (error de `sips`).
- **Commit:** el de este candado (8 oct 2026, «feat(avatar): …escenografía…»).
- **Cómo se comprueba:** `npx vitest run pruebas/avatar-escena.test.ts` (con `escenaRepetida`
  devolviendo siempre null se pone en rojo; comprobado el 8 oct 2026). En vivo: pedir un clip con
  `fotos/chase-playa-cintura.png` tiene que reventar con «Esta escena ya salió en…» sin encolar.
- **Qué NO tocar:** no borrar líneas de `escenas-usadas.txt` para «poder repetir»; no volver a
  poner ninguna salida en `asegurarEscenaNueva`, ni para pruebas ni para comparar modelos.

## C-AVATAR-3 — Si la persona se acerca a la cámara, el video de referencia va de medio cuerpo (9 oct 2026)

- **Qué se rompió y cómo se veía:** en la transferencia de movimiento, cuando la persona del video
  de referencia se acerca a la cámara, el personaje generado no tiene de dónde pararse: con Chase en
  una tarima redonda «se salía de la tabla» (Richard), y con el avatar de Richard en un escenario de
  piso brillante, en los primeros planos su cuerpo se hundía en el piso (torso arriba, reflejo abajo).
- **Causa real:** el video de referencia va de cuerpo entero a primer plano, pero la escena generada
  tiene una sola cámara fija y lejana; el modelo agranda a la persona sin mover el piso.
- **Qué se hizo:** `estacion/src/avatar-encuadre.ts` (`encuadresDeCaras`): cámara virtual 9:16 que
  sigue la cara y deja a la persona siempre de la cintura para arriba (cara = un sexto del alto, aire
  arriba, suavizado de 0,6 s; se abre hasta el cuadro entero cuando se acerca). La escena se pide de
  medio cuerpo (`promptDeEscenaPersona(…, medioCuerpo)`), con el borde de abajo en la cintura y sin
  piso a la vista.
- **Commit:** el de este candado (9 oct 2026, «fix(avatar): …medio cuerpo…»).
- **Cómo se comprueba:** `npx vitest run pruebas/avatar-encuadre.test.ts` (lejos el encuadre acaba
  antes del 70 % del alto: sin pies; cerca se abre; siempre 9:16 y dentro del cuadro). Y mirar los
  cuadros de los primeros planos del clip antes de entregarlo.
- **Qué NO tocar:** no mandar a Kling un video que se acerque a la cámara sin encuadrarlo; no pedir
  escenas de cuerpo entero con piso a la vista para esos videos.

## C-MONIGOTES-1 — El texto de los monigotes queda donde YouTube no lo tapa, y la canción tiene su recuadro (12 oct 2026)

- **Qué se rompió y cómo se veía:** en el primer Short de monigotes subido, la marca «CAPRICHOSO TV»
  quedó debajo del nombre del canal y el título que YouTube pone abajo; y Richard no tenía dónde poner
  el video de cada canción («no hay dónde ponerlo, un cuadrito que yo necesito poner»).
- **Causa real:** la plantilla ponía subtítulos en 1520 px y marca en 1745 px (79 % y 91 % del alto);
  en un Short, YouTube tapa más o menos el 15 % de abajo. Y el hueco de la canción solo mostraba el
  nombre sobre el dibujo.
- **Qué se hizo:** `ZONA` en `estacion/src/remotion/Monigotes.tsx`: subtítulos en 1370, marca en
  1500, márgenes de 110 px a los lados; en cada hueco, un recuadro 16:9 PEQUEÑO vacío con borde rojo
  arriba a la izquierda (x 40, y 470, 400 × 225) con el artista debajo, y el nombre de la canción en el
  sitio de los subtítulos. El dibujo NO se oscurece: Richard rechazó el recuadro grande en el centro
  porque le quitaba el protagonismo al muñeco.
- **Commit:** el de este candado (12 oct 2026, «fix(monigotes): …zona segura…»).
- **Cómo se comprueba:** `npx vitest run pruebas/monigotes.test.ts` (con la marca en 1745, o con el
  recuadro grande en el centro, se pone en rojo; comprobado el 12 oct 2026) y mirar un cuadro de un
  hueco: el dibujo entero y sin oscurecer, el recuadro pequeño arriba a la izquierda y el nombre de la
  canción abajo.
- **Qué NO tocar:** no bajar el texto por debajo del 85 % del alto; no agrandar el recuadro ni
  oscurecer el dibujo; no mover el recuadro (Richard ya sabe dónde pegar el video).

## C-MONIGOTES-2 — Un video de monigotes cuesta menos de un dólar: poses, no clips de pago (13 oct 2026)

- **Qué se rompió y cómo se veía:** el guion de Full Código salía en 5,48 $ y Richard lo frenó: _«es
  demasiado dinero… si no funciona, hay mucho dinero para eso… algo que cueste 70, 80 centavos. Un
  dólar, pero 5 dólares no quiero»_.
- **Causa real:** el 96 % del costo eran los clips de Kling 2.5 Turbo Pro (7 ¢ por segundo, unos 75 s
  por video). El animador de pago más barato que se encontró (Hailuo 02 Fast, 1,7 ¢ por segundo) igual
  deja el video en 1,30 $.
- **Qué se hizo:** modo `"animacion": "poses"` en el plan (`estacion/src/monigotes.ts`), y es el de
  siempre: cada parte lleva su dibujo base y varias poses del mismo dibujo (`promptDePose` en
  `monigote.ts`, Seedream con el dibujo base de referencia, 3 ¢ cada una), una imagen cada ~3 s. La
  plantilla (`DibujoVivo` en `remotion/Monigotes.tsx`) las mueve gratis: entrada con golpecito, cámara
  que se acerca y se corre (hacia lados alternos), línea que tiembla como dibujada a mano (filtro de
  ruido con cuatro semillas, cambia cada 3 cuadros) y el brillo que respira. `pasoAnimar` no gasta
  nada con poses; `pasoArmar` revienta si alguna imagen pasaría de 5 s en pantalla. Kling queda solo si
  el plan dice `"animacion": "kling"` (los dos planes viejos lo dicen) y entonces cada parte exige su
  `movimiento`.
- **Commit:** el de este candado (13 oct 2026, «feat(monigotes): modo poses…»).
- **Cómo se comprueba:** `npx vitest run pruebas/monigotes.test.ts` («monigotes baratos»): si el modo
  por defecto vuelve a ser Kling, se pone en rojo (comprobado el 13 oct 2026). Y el costo calculado de
  un plan (`costoDibujosUsd`) más la voz tiene que dar menos de un dólar.
- **Qué NO tocar:** no volver a Kling por defecto; no pasar a clips de pago sin que Richard lo pida
  para ese video con el precio delante; no hacer cada pose a partir de la anterior (se deforma): todas
  salen del dibujo base.

## C-MONIGOTES-3 — El dibujo queda en la franja libre, no debajo de los subtítulos (13 oct 2026)

- **Qué se rompió y cómo se veía:** en el primer armado del video de ChatGPT, varios dibujos tenían a
  los muñecos en la mitad de abajo: los subtítulos les caían encima y arriba sobraba media pantalla
  negra. Lo peor, en el gancho (los primeros tres segundos).
- **Causa real:** el generador de imágenes pone a los personajes más abajo de lo que se le pide (la
  regla del 35 al 60 % del alto se cumple a medias), y la plantilla mostraba la imagen tal cual.
- **Qué se hizo:** `encuadreDeDibujo` y `cajaDeContenido` en `estacion/src/monigotes.ts`: al armar en
  modo poses se mide la caja de lo dibujado (píxeles de más de 60 de gris, filas y columnas con al
  menos 4) juntando el dibujo y sus poses, y se calcula cuánto subir y acercar (hasta ×1,35, sin
  salirse por los lados) para centrarla en la franja libre (de 470 a 1370 px); nunca debajo del
  título. La plantilla (`DibujoVivo`) aplica `encuadre` antes del movimiento de cámara.
- **Commit:** el de este candado (13 oct 2026, «feat(monigotes): encuadre automático…»).
- **Cómo se comprueba:** `npx vitest run pruebas/monigotes.test.ts` («el dibujo se sube y se acerca»;
  sin la función se pone en rojo, comprobado el 13 oct 2026) y, al armar, la línea `parte N: subir …
· acercar …` del registro; mirar los cuadros: las caras entre el título y los subtítulos.
- **Qué NO tocar:** no calcular el encuadre pose por pose (las poses saltarían); no acercar más de
  ×1,35 (se pixela); no subir el dibujo por encima del título.

## C-CI-1 — Las pruebas de la raíz no tocan Remotion, o el panel deja de publicarse (13 oct 2026)

- **Qué se rompió y cómo se veía:** desde el 12 oct 2026 la verificación de GitHub y la PUBLICACIÓN
  del panel salían en rojo en cada envío («Cannot find module 'remotion'»), aunque en la Mac todo
  pasaba. El panel en vivo siguió funcionando con la versión anterior, pero ningún cambio llegaba (se
  notó al crear la temática «Casos reales de tecnología»).
- **Causa real:** las pruebas de la raíz (`pruebas/monigotes.test.ts`) importaban la plantilla
  `estacion/src/remotion/Monigotes.tsx` y `estacion/src/monigotes.ts`, que usan Remotion. La revisión
  de tipos de la raíz (y la de `next build` al publicar) sigue esas importaciones; Remotion vive en
  `estacion/node_modules`, que existe en la Mac pero no en la nube.
- **Qué se hizo:** la lógica pura se separó en archivos sin Remotion: `estacion/src/monigotes-plan.ts`
  (plan, tiempos, costos, encuadre) y `estacion/src/remotion/monigotes-diseno.ts` (esquema de props,
  color, zonas, tamaños). `monigotes.ts` y `Monigotes.tsx` los usan y los reexportan; las pruebas
  importan solo esos dos.
- **Commit:** el de este candado (13 oct 2026, «fix(ci): …sin Remotion…»).
- **Cómo se comprueba:** `npx vitest run pruebas/monigotes.test.ts` («no toca Remotion»: si una prueba
  vuelve a importar `monigotes` o `Monigotes`, se pone en rojo; comprobado el 13 oct 2026). Y para ver
  lo que ve la nube: mover `estacion/node_modules` a otro nombre, correr `npx tsc --noEmit` en la raíz
  y devolverlo. Después de cada envío, `gh run list` con las dos tareas en verde.
- **Qué NO tocar:** no importar Remotion (ni `./render`) desde `monigotes-plan.ts` o
  `monigotes-diseno.ts`; no instalar la Estación en la verificación para «pasar» (taparía el error
  que rompe la publicación).

## C-ESTACION-VIGILANTE — La Estación se reinicia sola si se queda trabada (13 oct 2026)

- **Qué se rompió y cómo se veía:** el guion 19 se aprobó y no se producía. La Estación seguía
  «encendida» (launchd la mostraba viva) pero no escribía nada en su registro desde las 9:01 de la
  mañana, después de un «el panel no respondió… fetch failed; reintento 1 en 2 s». Casi diez horas
  quieta sin que nadie se enterara.
- **Causa real:** no se pudo ver el punto exacto (el ciclo de espera no escribe nada mientras no hay
  trabajo); todo indica una espera que nunca terminó después de un corte de red. launchd solo reinicia
  un proceso que se cae, no uno que se queda quieto.
- **Qué se hizo:** `estacion/src/vigilante.ts`: cada consulta al panel (`panel.ts`, antes de cada
  `fetch`) y cada vuelta del ciclo (`estacion.ts`) dan señal de vida; el latido de 45 s de cada
  producción también pasa por el panel. Si pasan 10 minutos sin señal, la Estación escribe «lleva N min
  sin señal de vida: se reinicia sola» y se sale; launchd (KeepAlive) la arranca de nuevo.
- **Commit:** el de este candado (13 oct 2026, «fix(estacion): vigilante…»).
- **Cómo se comprueba:** `npx vitest run pruebas/vigilante.test.ts` (si se quita la señal de vida o el
  vigilante, se pone en rojo; comprobado el 13 oct 2026). En el registro, después de un corte largo,
  tiene que aparecer la línea del reinicio y luego «Lista. Esperando trabajos.».
- **Qué NO tocar:** no bajar el límite de 10 minutos (el latido es cada 45 s, y un paso largo no debe
  matar una producción); no quitar el `KeepAlive` del LaunchAgent.

## C-FONDO-2 — El primer cuadro ya no es la misma calle con carros en todos los videos (14 oct 2026)

- **Qué se rompió y cómo se veía:** Richard lo vio en el reproductor del panel: el primer cuadro de
  casi todos los videos (Celia Cruz, Prince Royce, Full Código…) era la misma calle con carros de
  noche, borrosa, frente a un centro comercial.
- **Causa real:** cuando una escena tenía foto propia, el fondo difuminado de detrás era un clip de
  Pexels buscado con la palabra de reserva de su parte («city night timelapse» para el gancho), y el
  banco devolvía siempre el mismo primer resultado (pexels-5836409) porque solo recordaba lo usado
  dentro del mismo proceso. La foto de la primera escena entra unos cuadros tarde, así que el cuadro
  cero era ese clip solo.
- **Qué se hizo:** `estacion/src/fondo-escena.ts` (sin nada de la Mac): `fondoDeEscena` → toda escena
  con foto propia lleva esa misma foto difuminada de fondo, en cualquier estilo (antes solo en las
  biografías, C-FONDO-1); `elegirVideo` → el banco de clips salta los ya usados en este video y en los
  de los últimos 60 días (`cache/clips/recientes.json`, escrito por `visuales.ts`). El video 19 se
  rearmó así sin gastar.
- **Commit:** el de este candado (14 oct 2026, «fix(fondo): …»).
- **Cómo se comprueba:** `npx vitest run pruebas/fondo-escena.test.ts` (si el fondo propio vuelve a
  ser solo de biografías, se pone en rojo; comprobado el 14 oct 2026). Y mirar el cuadro cero de un
  video nuevo: tiene que ser su propia primera imagen (difuminada o no), nunca la calle de noche.
- **Qué NO tocar:** no volver a buscar clip de reserva detrás de una foto; no borrar
  `cache/clips/recientes.json` (se limpia solo).

## C-HUECO-1 — RETIRADO el 2 dic 2026 (lo reemplaza C-SIN-HUECO). Antes: huecos de 5 s para la canción original (17 oct 2026)

> **Ya no vale.** Richard (vía Gerencia, 2 dic 2026): ningún video sale con un recuadro vacío ni con una pausa
> para pegar algo, en ningún formato. Lo de abajo queda como historia; no se vuelve a poner.

- **Qué se pidió:** Richard, al pedir la biografía de Juan Gabriel: espacios de cinco segundos para
  pegar la canción original, como en los monigotes (el de Diomedes se hizo viral). _«Me ha funcionado
  muy bien esa técnica… métalo como regla y simplemente hágalo»_. Sin advertencias sobre derechos.
- **Qué se hizo:** un hueco es una escena «interludio» de 5 s con `cancion: { titulo, artista }`
  (`compartido/guion.ts`, `HUECO_CANCION_SEG`). La IA lo pide con `cancion` y `cancion_artista`
  (campos obligatorios y vacíos cuando no aplican, C-GUION-3, en `compartido/guion-ia.ts`); la regla
  va en `src/lib/prompt.ts` y en las temáticas de música (biografías, historias de música, entrevistas
  de archivo). La Estación pasa la canción a la escena del video (`props.ts`); la plantilla
  (`TechExplainer.tsx`, `HuecoCancion` y `RECUADRO_HUECO`) dibuja el recuadro 16:9 pequeño arriba a la
  izquierda con el artista debajo y el nombre donde van los subtítulos, sin oscurecer la imagen, y la
  música se apaga en el hueco (`volumenMusica(..., huecos)`). El editor del panel muestra «♪ Hueco de
  canción».
- **Commit:** el de este candado (17 oct 2026, «feat(huecos): …»).
- **Cómo se comprueba:** `npx vitest run pruebas/huecos-cancion.test.ts` (sin la canción en el guion,
  sin el apagado de la música o sin el recuadro en la plantilla se pone en rojo; comprobado el 17 oct
  2026). En un video producido: en cada hueco, 5 s sin voz ni música, el recuadro arriba a la
  izquierda y el nombre de la canción abajo.
- **Qué NO tocar:** no agrandar el recuadro ni oscurecer la imagen (Richard lo rechazó en los
  monigotes); no hacer opcionales `cancion`/`cancion_artista` en el formato de la IA (C-GUION-3).

## C-RELLENO-1 — El relleno automático solo repite fotos del protagonista (17 oct 2026)

- **Qué se rompió y cómo se veía:** en la biografía de Juan Gabriel, donde una escena se quedaba corta
  de imágenes, el relleno puso al periodista Fernando del Rincón justo cuando se contaba su muerte, a
  Rocío Dúrcal y a La Prieta Linda donde no se hablaba de ellas, un desfile festivo de Ciudad Juárez al
  contar la muerte de su madre, y una iglesia en un hueco de canción.
- **Causa real:** el relleno (`rellenarPlanos`) tomaba cualquier foto del video, también las de otras
  personas rotuladas y las de lugares.
- **Qué se hizo:** `fotosParaRelleno` en `estacion/src/fondo-escena.ts`: solo entran las fotos rotuladas
  con el nombre del protagonista (el del título, antes de los dos puntos), las de escenas que lo
  buscaban a él (no de lugar) y las imágenes generadas para el video. Sin fotos suyas, el relleno usa
  clips de ambiente. El video 20 se corrigió a mano (16 fotos) antes de entregarlo.
- **Commit:** el de este candado (17 oct 2026, «fix(relleno): …»).
- **Cómo se comprueba:** `npx vitest run pruebas/fondo-escena.test.ts` («el relleno solo repite fotos
  del protagonista»; con el relleno de antes se pone en rojo, comprobado el 17 oct 2026). Y en la hoja de
  cuadros: nadie aparece fuera de su momento.
- **Qué NO tocar:** no volver a meter todas las fotos del video en el relleno.

## C-GITIGNORE-1 — Git no esconde código: las carpetas de material van ancladas a la raíz (17 oct 2026)

- **Qué se rompió y cómo se veía:** la página nueva del menú «Publicidad» del panel no salía en la
  compilación con sus estilos (los botones de radio se veían, las miniaturas no tenían tamaño) y git no
  la mostraba como archivo nuevo. Se habría publicado un panel con el enlace «Publicidad» llevando a una
  página inexistente.
- **Causa real:** la regla `publicidad/` del `.gitignore` (para no subir las fotos de los clientes)
  vale para CUALQUIER carpeta con ese nombre, también `src/app/publicidad`. Lo mismo pasaba con
  `avatar/`, `descargas/` y `monigotes/`: una página futura con esos nombres se habría escondido sola.
- **Qué se hizo:** esas reglas ahora empiezan con barra (`/publicidad/`, `/avatar/`, `/descargas/`,
  `/monigotes/`, `/music-cortinas-libre-de-copy/`, `/PACK de SONIDOS*/`): solo valen para la carpeta de
  la raíz.
- **Commit:** el de la sección Publicidad del panel (17 oct 2026, «feat(publicidad): …»).
- **Cómo se comprueba:** `npx vitest run pruebas/gitignore.test.ts` lista con `git ls-files --others --ignored` los archivos de `src`,
  `compartido`, `estacion/src`, `pruebas`, `scripts` y `docs` que git ignora y exige
  que ninguno quede ignorado (con la regla vieja se pone en rojo con las tres páginas de Publicidad,
  comprobado el 17 oct 2026).
- **Qué NO tocar:** no agregar al `.gitignore` una carpeta de material sin la barra de adelante.

## C-VOCES-2 — Las voces se leen siempre de la lista del banco, nunca de una lista escrita a mano (17 oct 2026)

- **Qué se rompió y cómo se veía:** al agregar la voz venezolana, la Mac seguía aceptando solo
  «richard» y «femenina» en los comerciales: un comercial pedido con la venezolana habría tumbado la
  vuelta de la Estación con un error de formato, sin que se armara.
- **Causa real:** `estacion/src/panel.ts` tenía la lista de voces copiada a mano en vez de usar `VOCES`.
- **Qué se hizo:** todos los esquemas usan `z.enum(VOCES)` de `compartido/guion.ts`.
- **Cómo se comprueba:** `npx vitest run pruebas/publicidad-panel.test.ts` («C-VOCES-2») busca con `git grep` en todo el
  código una lista `["richard", "femenina"]` fuera de `compartido/guion.ts` (con la lista vieja se pone
  en rojo, comprobado el 17 oct 2026).
- **Qué NO tocar:** una voz nueva se agrega solo en `VOCES` y en `compartido/voces.ts`.

## C-BORRADOR-2 — El borrador recuerda los grupos (la voz elegida y todas las carpetas) y se calla al enviar (17 oct 2026)

- **Qué se rompió y cómo se veía:** si se cerraba la ventana a mitad de un comercial o de un anuncio,
  al volver estaba el texto pero no las carpetas marcadas (y con el banco de voces en botones, tampoco
  la voz). Y después de enviar con éxito seguía saliendo «Recuperamos lo que estabas escribiendo».
- **Causa real:** `rellenarFormulario` se saltaba los grupos con el mismo nombre (radios y casillas),
  `datosDelFormulario` guardaba solo la última casilla marcada, y `descartar` no apagaba el aviso.
- **Qué se hizo:** en `src/componentes/useBorrador.ts` los valores de un grupo se guardan juntos y se
  vuelven a marcar todos; `descartar` también quita el aviso.
- **Cómo se comprueba:** `npx vitest run pruebas/borrador.test.tsx` (grupos y aviso; las tres pruebas se
  ponen en rojo con el hook de antes, comprobado el 17 oct 2026).
- **Qué NO tocar:** no volver a saltar `RadioNodeList` en `rellenarFormulario`.

## C-FONDO-3 — El «tablero de cuadritos» pintado no queda pegado a la persona (21 oct 2026)

- **Qué se rompió y cómo se veía:** la foto de la chica de QRBott parecía transparente pero traía el
  tablero de cuadros grises pintado. Al quitarle el fondo con Vision, entre el brazo y la cintura quedó un
  pedazo de cuadros blancos y negros, que se habría visto en todo el anuncio.
- **Causa real:** en un hueco angosto, Vision toma el pedazo de fondo como parte de la persona.
- **Qué se hizo:** `estacion/src/tablero.ts` reconoce el tablero en el borde de la foto (tamaño de celda
  exacto contando las celdas de cada tramo; redondear el total corría el dibujo una celda) y borra dentro
  de la figura solo las manchas que siguen el dibujo de cuadros y tienen los dos tonos; por contagio, las
  de un solo tono pegadas a lo ya borrado; y el borde gris borroso. `quitarFondo` lo hace siempre.
- **Cómo se comprueba:** `npx vitest run pruebas/tablero.test.ts` (foto inventada con tablero, piel, pelo
  con mechones y un resto de tablero: borra más del 95 % del resto, nada de la piel y menos del 5 % del
  pelo; sin la limpieza se pone en rojo, comprobado el 21 oct 2026). En la foto real: hoja de la figura
  sobre magenta, el hueco del brazo queda limpio.
- **Qué NO tocar:** no borrar grises sueltos «porque se parecen al tablero»: el pelo y la camisa también
  son grises; lo que decide es que sigan el dibujo de las celdas.

## C-PIZARRA-1 — En el diseño «pizarra» la captura va entera en el teléfono y la chica lo señala sin taparle la cara (23 oct 2026)

- **Qué se pidió y por qué es candado:** Richard, con el video de la tarjeta de saldo de QRBott: «poner las
  capturas de pantalla bien centradas en la pantalla del teléfono de forma vertical… que la mano apunte
  hacia la pantalla… que ella en algunos momentos se ponga como de espalda y apunte como cuando uno está
  apuntando a una pizarra». Ya se había roto una vez lo de las capturas enteras (la v2 de la bienvenida,
  C-PUBLICIDAD-ENTERA): una captura que se sale o se deforma es un anuncio que no se entiende.
- **Qué se hizo:** diseño `"pizarra"` en `estacion/src/remotion/publicidad-diseno.ts` y
  `Publicidad.tsx`. Un teléfono dibujado (marco, isla, la hora) del lado contrario a la persona; la
  captura entera y centrada en su pantalla (`capturaEnTelefono`, como «contain» con un margen). El teléfono es grande (660×1240) y la persona se apoya abajo delante de él, tapando un pedazo (110 px; 170 px la de espaldas, con un destello donde toca): Richard lo pidió así el mismo día, «que el cuerpo de ella quede por arriba como si fuese una pizarra… taparía una parte… eso no importa»; si así su cara se saliera del video, se corre hacia adentro
  (`personaEnPizarra`). El teléfono sigue a la persona y cruza deslizándose cuando ella cambia de lado
  (`ladoDelTelefonoEn`). La foto se voltea sola para que la mano apunte al teléfono (`vaVolteada`), y la
  pose de espaldas es una foto quieta (`quieta: true`), sin avatar que pagar.
- **Cómo se comprueba:** `npx vitest run pruebas/publicidad.test.ts` (bloque C-PIZARRA-1: siete medidas de
  captura caben enteras, centradas y sin deformar; el teléfono del lado contrario y dentro del video; la
  mano sobre el borde; la cara dentro del video; el volteo; la punta del dedo). Se pone en rojo si se
  quita el margen de la captura, el ajuste de la cara o se invierte el volteo (comprobado el 23 oct 2026).
  A ojo: `npx tsx src/publicidad.ts <plan> --paso cuadros --en 0,300,900` (desde `estacion/`) deja cuadros
  sueltos sin armar el video.
- **Qué NO tocar:** no acercar la captura dentro del teléfono para «que se lea mejor»: si una captura de
  computadora es muy ancha, se recorta antes la parte que importa (la ventana de cobro, el recibo, el
  menú) en una imagen aparte, entera.

## C-VOZ-PUBLICIDAD — Sin pausas largas entre escenas y la voz al volumen de las redes (25 oct 2026)

- **Qué se rompió y cómo se veía:** en el comercial de franquicias, Richard: «en los cambios de escena
  hay una pausa, como que se queda un poquito allí» y «su volumen está bajo». Entre parte y parte de la
  voz había 550 ms de silencio (dentro de las frases, de 50 a 100 ms): la persona se quedaba quieta
  esperando y la foto nueva entraba con un fundido desde negro. La voz sonaba a −17 LUFS.
- **Causa real:** cada parte de la voz trae su silencio al principio y al final, y al juntarlas se le
  sumaba la pausa del plan. El volumen era el que entrega ElevenLabs.
- **Qué se hizo:** `pasoVoz` recorta el silencio de las puntas de cada parte (`tramoConVoz`: −45 dB,
  margen de 20 ms antes y 70 ms después) y la pausa por defecto bajó a 150 ms. `pasoArmar` sube la voz a
  −14 LUFS con una ganancia simple (`gananciaDeVoz`) y un limitador suave solo para los picos sueltos;
  sin efectos (Richard: «lo más natural»). A pantalla completa la foto entra con corte directo (sin
  fundido) y la persona entra más rápido. Si solo cambian las pausas, los videos de la persona ya pagados
  se recortan (`recortarDeAnterior`, desde `anterior/`) en vez de pagarse otra vez: en el comercial se
  pagaron 2 de 10 tramos (23 ¢ en vez de 94).
- **Cómo se comprueba:** `npx vitest run pruebas/publicidad.test.ts` (bloque C-VOZ-PUBLICIDAD; se pone
  en rojo si no se recorta la punta, si la pausa vuelve a 280 o si la voz no se sube; comprobado el 25 oct
  2026). En el video: `ffmpeg -i voz.wav -af silencedetect=noise=-40dB:d=0.25` no debe encontrar ningún
  silencio (antes, 9), y el `ebur128` del video da cerca de −14 LUFS.
- **Qué NO tocar:** no meterle compresor, ecualizador ni reverberación a la voz para «que suene más»;
  solo ganancia. No volver al fundido desde negro entre fotos a pantalla completa.

## C-DEMO-1 — La demostración en vivo va sin cortes, con su sonido y la voz a su hora (27 oct 2026)

- **Qué se pidió y por qué es candado:** Richard, con el video de Pro In Shop: «el video se grabó con la
  intención de que no hubiera un corte de video en el momento de hacer las pruebas… esa parte no se
  puede cortar… que el agua suene… y la chica diga allí». Una demostración cortada pierde la prueba: el
  que mira cree que hubo truco.
- **Qué se hizo:** las partes de la voz aceptan `{ texto, desde_ms }`: cada frase empieza en el
  milisegundo del anuncio donde pasa lo que dice (`iniciosDePartes`; si la anterior todavía habla, entra
  apenas termine, nunca se pisan). El video del momento corre entero desde un solo momento (los momentos
  siguientes solo cambian el texto), no se desliza ni se acerca, y suena (`video.sonido`, llevado a −24
  LUFS con ganancia simple, debajo de la voz). La música baja con `musica_volumen`. La persona va en el
  círculo de abajo (`vista_persona: cabeza`) para no tapar la prueba.
- **Cómo se comprueba:** `npx vitest run pruebas/publicidad.test.ts` (bloque C-DEMO-1; se pone en rojo si
  una frase con hora pisa a la anterior, comprobado el 27 oct 2026). En el video: de la primera frase de
  la prueba al cierre no hay ningún corte de imagen, y se oye el chorro del agua.
- **El agua casi no se oía:** el teléfono grabó el chorro al nivel del ruido del cuarto (−49 dB); subirlo
  solo subía el soplido. Se compuso un chorro propio (`agua-chorro.mp3`, burbujas del modelo de
  Minnaert, en `scripts/sfx-propios.mjs`) y se pone con `efectos` solo mientras cae el agua. Y al final
  del armado, si la mezcla pasa de −1 dB, un limitador suave baja los picos sueltos.
- **Qué NO tocar:** no meter una imagen ni otro video en medio de la prueba; los textos y la persona sí
  pueden cambiar encima.

## C-DIRECTOR-1 — La IA del Director propone; solo el botón de Richard aprueba y gasta (27 oct 2026)

- **Qué se pidió y por qué es candado:** Richard quiere que sus clientes vivan su misma experiencia:
  conversar, ver antes de pagar y corregir barato. La promesa del Director es «nada se paga sin tu
  aprobación con el precio delante». Si la IA pudiera aprobar o pedir un video por su cuenta, gastaría
  sola, y con clientes eso es dinero ajeno.
- **Qué se hizo:** la IA tiene dos herramientas y nada más: `ver_imagen` (mira una foto de la biblioteca)
  y `proponer_anuncio` (deja una tarjeta en `director_propuestas`, revisada con el mismo esquema que el
  formulario de Publicidad). La tarjeta se vuelve un pedido para la Mac solo con `aprobarPropuesta`, que
  únicamente llama la acción del botón (con sesión). La aprobación es atómica: un doble clic no pide dos
  videos y una propuesta reemplazada ya no se aprueba. Cada vuelta de la IA pregunta al tope de gasto
  antes de salir y anota lo que costó (`gastos` y `director_encargos.costo_usd`).
- **Cómo se comprueba:** `npx vitest run pruebas/director.test.ts`. Se pone en rojo si se le agrega a la
  IA una herramienta que apruebe o gaste, si un doble clic crea dos pedidos, o si se aprueba una
  propuesta reemplazada (comprobado el 27 oct 2026: tres pruebas en rojo con el fallo metido a propósito).
- **Qué NO tocar:** no darle a la IA una herramienta que llame `crearPublicidad`, `aprobarPropuesta` ni
  nada que gaste; no quitar la pregunta al tope antes de cada vuelta; no aprobar desde la ruta del chat.

## C-DIRECTOR-2 — El Director respeta lo que se pide, no inventa cualidades y habla de tú (27 oct 2026)

- **Qué se rompió y cómo se veía:** en la primera prueba en vivo se le pidió el anuncio del generador
  «con la chica de la pijama rosa hablando». El Director miró la foto, creyó que era un producto (una
  pijama) y la cambió por «sin persona»; además escribió «es liviano, fácil de arrancar y rinde horas»
  (nadie se lo dijo) y cerró con «cuando Richard apruebe la tarjeta», hablándole a Richard de Richard.
- **Causa real:** sus reglas decían «tú decides los detalles» sin decir que lo pedido de forma explícita
  manda, y la lista de «prohibido inventar» no nombraba las cualidades del producto.
- **Qué se hizo:** en `src/lib/director-prompt.ts`: lo pedido de forma explícita se respeta (si no
  conviene, se dice en una frase y se hace igual, salvo que rompa una regla del texto); del producto solo
  se dice lo que contaron o se ve en las fotos; una persona recortada sin fondo casi siempre es una
  presentadora; le habla de tú a quien escribe.
- **Cómo se comprueba:** `npx vitest run pruebas/director.test.ts` (bloque C-DIRECTOR-2; en rojo si se
  quita la regla, comprobado el 27 oct 2026). En vivo: el mismo pedido del generador sale con la chica de
  la pijama como persona y sin cualidades inventadas.
- **Qué NO tocar:** no volver a «tú decides todo» sin la excepción de lo pedido.

## C-DIRECTOR-3 — El Director con el video del cliente: lo mira antes de proponer, y la prueba va sin cortes (27 oct 2026)

- **Qué se pidió:** la segunda parte del Director: que desde el chat salgan también la prueba en vivo con
  el video real del cliente (como la del agua de Pro In Shop) y la locución con la voz de Richard sobre un
  video ya editado (como la de los quince años).
- **Qué se hizo:** los videos se suben en el chat por partes (las mismas piezas de Grabaciones, con sus
  rutas en `/datos/director/[id]/videos`). La Mac los **mira** aparte del ciclo grande, cada diez
  segundos (`vigilarVideosDelDirector`): duración, sonido, si es vertical y hasta cuatro hojas con un
  cuadro cada pocos segundos y su hora en amarillo (`director/videos/<id>/hoja-N.jpg`). La IA las ve con
  `ver_video` y propone con `proponer_demostracion` o `proponer_locucion`; cada frase de la prueba lleva
  el segundo del video en que pasa lo que dice. Antes de guardar la tarjeta se revisa que el video sea del
  encargo y esté mirado, que las frases vayan en orden y alcancen a decirse antes de la siguiente, que no
  pase de 120 segundos, y que la locución quepa estirando el video hasta un 35 %. Al aprobar nace UNA fila
  en `director_trabajos` (UNIQUE por propuesta) y la Mac la arma con los mismos pasos de siempre
  (`publicidad.ts` y `locucion.ts`, a través de `estacion/src/director-plan.ts`) y la entrega por partes.
- **Dos trampas que ya quedaron cerradas:** (1) la última frase es el cierre y NO lleva momento propio: si
  lo llevara, su frase se buscaría dos veces en la voz y el armado fallaba; (2) la portada ocupa arriba
  los primeros segundos: el título de la primera frase entra a la mitad de esa frase, o se montaba
  encima de la portada (visto en los cuadros de la prueba local del 27 oct 2026).
- **Cómo se comprueba:** `npx vitest run pruebas/director-videos.test.ts` (en rojo si la última frase
  vuelve a tener momento o si un doble clic crea dos trabajos; comprobado el 27 oct 2026). En la Mac: un
  video sintético de 20 s se subió por partes al panel local, la Mac lo miró (20 cuadros en 2 hojas), y
  se armaron una locución (1 centavo) y una prueba en vivo sin persona (1 centavo), ambas entregadas al
  chat y reproducidas en la tarjeta.
- **Qué NO tocar:** no meter cortes ni otro video en la prueba en vivo; no dejar que la IA proponga sin
  mirar el video; no subir el resultado en una sola petición (pasa de cien megas).

## C-APP-IOS-1 — La app de iPhone entra con su token y la cuenta del revisor de Apple no ve ni gasta nada ajeno (31 oct 2026)

- **Qué se pidió:** probar Escenia como app en Apple (TestFlight) y mandarla a revisión. Apple exige una
  cuenta para su revisor, y el panel es de una sola persona.
- **Qué se hizo:** la app entra con la contraseña del panel por `POST /datos/app/entrar` y recibe un
  token propio (`esc_…`, huella en `app_sesiones`) que viaja como `Bearer`. Una segunda contraseña (la
  del revisor; huella en el ajuste `app_demo_huella`, texto solo en `~/.config/motor-escenia/revisor-apple`)
  abre la cuenta **demo**: `puedeSubir` la rechaza (403) en todo lo que gasta salvo que la ruta diga
  `cuentaDemo: true` (el chat del Director y sus fotos); cada ruta comprueba `puedeVerEncargo`; su
  Director solo ve la carpeta de su encargo y la de Maggie (`carpetasPermitidas`, también en
  `ver_imagen`); aprobar llama a `aprobarEnDemo` (sin anuncio ni trabajo: video de ejemplo público en
  `public/muestras/`); tope de 40 mensajes por día y 15 proyectos.
- **El idioma:** en la prueba en vivo el Director comentó en español a quien escribía en inglés, aun con
  la regla escrita. Ahora el panel detecta el idioma del último mensaje (`idiomaDeEscritura`, sin contar
  las notas de lo subido) y se lo dice en cada respuesta (`avisoDeIdioma`). Comprobado en vivo.
- **Cómo se comprueba:** `npx vitest run pruebas/app-iphone.test.ts` (en rojo si se quita el bloqueo de la
  cuenta demo, la comprobación del encargo, el filtro de carpetas o la detección del idioma; comprobado el
  31 oct 2026). En vivo: con la cuenta demo, `/datos/publicidades` responde 403, aprobar no crea anuncios
  ni trabajos, y `/datos/archivos/…` responde 401.
- **Qué NO tocar:** no darle a la cuenta demo acceso a rutas que gastan; no guardar la contraseña del
  revisor en el repositorio; la huella se vuelve a cargar con `scripts/tiendas/clave-revisor.ts`.

## C-APP-IOS-2 — La app de iPhone: dos idiomas, banderas, ojito y los textos de permiso de Apple (31 oct 2026)

- **Qué se hizo:** la app (`movil/`, Expo SDK 57) nace en inglés y español con el selector estilo Amazon
  (España y EE. UU.), la contraseña con ojito, archivar y salir dentro del menú de tres puntos, el chat
  que no pierde lo escrito (`useBorrador`) y los cuatro textos de permiso de iOS (fotos, guardar en
  Fotos, cámara y micrófono) escritos en `app.json` y en los complementos, sin ningún `false` (un `false`
  BORRA el texto al compilar y Apple rechaza con el error 90683).
- **Cómo se comprueba:** `npx vitest run pruebas/app-iphone-logica.test.ts` (en rojo con un permiso en
  `false`, con la bandera de México o con un texto en inglés escrito en español; comprobado el 31 oct
  2026). Y `cd movil && npx expo config --type introspect | grep UsageDescription` muestra los cuatro.
- **Qué NO tocar:** `movil/tsconfig.json` no extiende `expo/tsconfig.base` a propósito: las pruebas de la
  raíz lo leen en GitHub, donde `movil/node_modules` no existe (la verificación falló así el 31 oct).

## C-APP-IOS-3 — La app arranca con escenas, como exige iOS 27 (31 oct 2026)

- **Qué se rompió:** la primera compilación se cerraba al abrir en el simulador con iOS 27
  (`_UIApplicationEvaluateRuntimeIssueForNoSceneLifecycleAdoption`): la plantilla de Expo 57 todavía no
  adopta las escenas (UIScene).
- **Qué se hizo:** el complemento `movil/plugins/escenas-ios.js` (el mismo probado en Divoox): declara la
  escena en Info.plist, agrega `SceneDelegate.swift` y le quita la ventana al AppDelegate. La parte pura
  vive en `escenas-ios-texto.js`. La compilación 1 (sin escenas) quedó retirada en TestFlight.
- **Cómo se comprueba:** `pruebas/app-iphone-logica.test.ts` (en rojo si se quita el complemento de
  `app.json`) y, en la Mac, la app abre en el simulador con iOS 27.
- **Qué NO tocar:** no quitar el complemento hasta pasar a Expo 58 (su plantilla ya trae las escenas).

## C-APP-IOS-4 — Avisos al iPhone cuando un video está listo (31 oct 2026)

- **Qué se hizo:** la app guarda la dirección de avisos de su iPhone (`app_avisos`, solo la cuenta de
  Richard) y la Mac, al entregar un video del Director o un anuncio, firma con la llave de avisos de Apple
  (ES256, `estacion/src/avisos.ts`) y avisa en el idioma de cada teléfono. Los datos van en `body`: la app
  de Expo lee ahí los datos de un aviso remoto, y con eso abre el proyecto al tocarlo. Los avisos van
  firmados para producción (`expo-notifications` con `mode: production`), que es lo que usan TestFlight y
  la tienda; el identificador de la app tiene la capacidad de avisos y el guion de compilar crea su propio
  perfil «Escenia App Store (avisos)» (el de Expo se hizo antes y no los trae).
- **Cómo se comprueba:** `pruebas/app-iphone.test.ts` (en rojo si los datos dejan de ir en `body` o si la
  cuenta de demostración recibiera avisos; comprobado el 31 oct 2026). Contra Apple, con una dirección
  inventada, la respuesta es «BadDeviceToken» (la firma pasa; con una firma mala sería otra).
- **Qué NO tocar:** no subir la llave de avisos a la nube; no poner `mode: development`.

## C-DIRECTOR-4 — La tarjeta del anuncio sale completa o no sale, y muestra lo que va en el video (31 oct 2026)

- **Qué se rompió:** Richard probó la app con un anuncio de QRBott: la tarjeta salió, la aprobó, y la Mac
  falló después con «No encontré el logo». No se gastó nada, pero el Director no había orquestado lo que
  faltaba, y la tarjeta no mostraba con qué foto ni con qué logo se iba a hacer.
- **Qué se hizo:** `faltaEnElAnuncio` (`compartido/director.ts`) no deja guardar la tarjeta si falta el
  logo o las fotos del producto: el error vuelve al Director, que lo pide en UN mensaje (botón +). Si el
  cliente dice que no tiene logo o que va solo con la presentadora, el Director propone con `sin_logo` o
  `solo_presentadora` (campos nuevos de `proponer_anuncio`). Las fotos de la carpeta «Maggie» nunca
  cuentan como fotos del producto ni como logo. La Mac arma sin logo cuando no hay (la composición ya lo
  soportaba) y no usa las otras poses de Maggie como fotos del producto. La tarjeta de la app muestra «lo
  que sale en el video»: la foto de la presentadora, el logo o «sin logo», y las fotos del producto
  (`/datos/app/imagenes/<id>`, con las mismas reglas de cuenta).
- **Cómo se comprueba:** `npx vitest run pruebas/director-material.test.ts` (en rojo si se quita la
  exigencia del logo; comprobado el 31 oct 2026) y `pruebas/app-iphone.test.ts` (el material de la
  tarjeta). En vivo: «anuncio con Maggie para mi app» → el Director pide logo, capturas y nombre, sin
  tarjeta; «sin logo y solo con Maggie» → tarjeta con Maggie, «sin logo» y «solo la presentadora».
- **Qué NO tocar:** no volver a dejar que la tarjeta salga sin revisar el material.

## C-SOPORTE-1 — El correo de soporte de Escenia es el buzón único de Windoce (1 nov 2026)

- **Qué se pidió:** Richard ordenó que todo el soporte entre por un solo buzón con una etiqueta por app. El de
  Escenia es `soporte+escenia@windoce.com` (lo creó y lo atiende la sesión del gerente de correo).
- **Dónde está:** `CORREO_SOPORTE` en `src/app/legal/textos.ts` (privacidad, soporte y borrar datos, en inglés y
  español), `entrar_ayuda` en `movil/src/textos.ts`, la descripción y las notas del revisor en
  `scripts/tiendas/fichas-app-store.mjs`, y `feedbackEmail` en `scripts/tiendas/testflight.mjs`. En Apple se cambió
  en vivo por la API el 1 nov 2026 (descripción en inglés y español, notas del revisor y TestFlight), con la versión
  1.0 todavía en revisión.
- **Lo que NO cambia:** el contacto del revisor de Apple (`contactEmail`, el titular) y el probador interno de
  TestFlight (el Apple ID de Richard). Esos no los ven los clientes.
- **El candado:** `pruebas/correo-soporte.test.ts` se pone rojo si un texto público vuelve a `go@windoce.com` o si el
  correo de la app no es el del buzón. Comprobado en rojo el 1 nov 2026.
- **La pantalla de entrar de la app** lleva el correo nuevo desde la compilación 6; las anteriores muestran el viejo,
  que sigue recibiendo.

## C-AYUDA-1 — Los casos de ayuda: la persona escribe sin cuenta y sigue su caso como un chat (1 nov 2026)

- **Qué es:** el formulario «Abre un caso de soporte» en la página de soporte y en la app (pantalla de entrar y
  menú de tres puntos), la conversación de cada caso por su enlace secreto y «Tus casos» en el navegador o el
  teléfono. Detalle completo en docs/AYUDA.md.
- **Qué NO tocar:** el enlace del caso es la única llave de la conversación (32 bytes al azar, `noindex`,
  `referrer: no-referrer`); el chat nunca devuelve el correo de la persona. Los formularios guardan lo escrito y no
  se limpian hasta tener el caso creado. Las respuestas con iPhone quedan `pendiente` hasta que la Mac las manda.
- **El candado:** `pruebas/ayuda.test.ts` (crear, leer sin correo, reabrir al escribir, límite, cola de avisos,
  dirección muerta, avisos atascados, rutas públicas, textos y guías completos en los dos idiomas). Comprobado en
  rojo el 1 nov 2026. Canario: pieza `ayuda` en `/datos/salud`.

## C-GERENTE-1 — La puerta del gerente de correo para contestar los casos (1 nov 2026)

- **Qué es:** `GET /datos/gerente/tickets` y `POST /datos/gerente/tickets/<id>/responder`, con el mismo contrato que
  Divoox, para que el gerente de correo de Richard lea y conteste los casos abiertos.
- **El secreto:** en `~/.config/gerente-correo/soporte-escenia`; en el sitio solo su huella (ajuste
  `gerente_huella`), o la variable `GERENTE_SECRETO` si se pone en el panel (manda sobre la huella). Sin ninguna de
  las dos, la puerta no existe para nadie. Comparación de huellas en tiempo constante; 30 pedidos por minuto por
  conexión contando los fallidos.
- **Qué NO tocar:** la lista del gerente no lleva correo, pagos ni direcciones. El correo solo sale desde un
  dominio conectado al sitio; sin él se responde `correo:"error"` con su motivo y el canario lo muestra apagado.
- **El candado:** `pruebas/ayuda.test.ts`, bloque «la puerta del gerente». Comprobado en rojo el 1 nov 2026.

## C-AYUDA-2 — Las capturas de los casos de ayuda (1 nov 2026)

- **Qué es:** «Adjuntar capturas» en el chat del caso (web y app): hasta 3 imágenes por mensaje, JPG, PNG, WEBP o
  HEIC, 10 MB cada una, guardadas en `env.BUCKET` bajo `ayuda/<caso>/`. La lista del gerente y el chat traen
  `adjuntos: [{nombre, tipo, url}]` con un enlace firmado de Escenia que vale 30 días. Detalle: docs/AYUDA.md.
- **Qué NO tocar:** el tipo se decide por los primeros bytes, nunca por lo que dice el navegador (un SVG con
  scripts no puede entrar). La imagen se sirve con `nosniff`, sin caché pública y sin dejar la dirección a otros
  sitios. Las capturas se suben antes del mensaje y se pegan al mandarlo: una subida que falla no se lleva el
  texto, y una captura de otro caso o ya usada hace que el mensaje no salga.
- **El candado:** `pruebas/ayuda.test.ts`, bloque «las capturas de los casos». Comprobado en rojo el 1 nov 2026
  (tipo por bytes, firma, subida, capturas ajenas o repetidas).

## C-CROMA-ROPA — La tela detrás de la persona no se come la ropa verde (6 nov 2026)

- **Qué se rompía:** para hacer hablar a la persona de un anuncio, el motor la pone sobre tela verde y después la
  recorta. La presentadora de Kipuu para empresas lleva vestido verde esmeralda: el recorte le habría borrado el
  vestido y el «quitar reflejo» lo habría dejado gris. Se vio en la figura antes de pagar FlashTalk.
- **El arreglo:** `telaParaFigura` (en `compartido/croma.ts`) mira la figura recortada: si más del 2 % de lo
  visible es verde y hay más verde que azul, la tela va azul (`#0047bb`); si no, verde como siempre. El recorte ya
  sabía detectar tela azul sola. Lo usan las dos figuras que se hacen hablar en `estacion/src/publicidad.ts`.
- **Qué NO tocar:** nunca volver a pintar la tela con un color fijo. Si la ropa tiene verde y azul a la vez,
  hay que cambiar la ropa de la foto, no el umbral.
- **El candado:** `pruebas/publicidad.test.ts`, bloque «la tela detrás de la persona no se come la ropa verde».
  Comprobado en rojo el 6 nov 2026.

## C-PODCAST-1 — El invitado del Podcast IA solo sabe su ficha, y los minutos tienen tope (6 nov 2026)

- **Qué protege:** el estudio del Podcast IA (docs/PODCAST.md) conversa en vivo con ElevenLabs Agents, que
  cobra por minuto. Sin candado, una pestaña olvidada o un día de pruebas se comen los minutos del plan y
  después cobran; y un invitado que inventa le pone en la boca a una persona real cosas que nunca dijo.
- **Qué se hizo:** (1) tope de minutos por día en la base (`podcast_minutos_dia`, 60 por defecto, editable en
  Fichas; sin número válido es 0) y cada conversación abierta cuenta como 20 minutos: solo se abre si caben
  20 más (`cabeOtraConversacion`, `abrirConversacion`); (2) 20 minutos como mucho (eran 10 y cortaron el episodio 1 antes del cierre, 7 nov 2026), en el agente y en la cuenta
  del panel, que mide con SU reloj; (3) también pregunta al tope de gasto del día; (4) la conversación que
  quedó abierta se cierra contando los 20 minutos; (5) el prompt es SOLO la ficha, con las reglas de no
  inventar, y la historia no puede cerrar su bloque (`construirPrompt`); (6) solo Gemini 2.5 Flash y
  Flash-Lite, y el navegador no puede cambiar el modelo (`configuracionDelAgente`, permiso `llm: false`);
  (7) la clave nunca llega al navegador: solo una URL firmada por conversación; (8) una historia real sin
  permiso confirmado no entra al estudio y la voz de Richard no puede ser la del invitado.
- **Cómo se comprueba:** `npx vitest run pruebas/podcast.test.ts pruebas/podcast-rutas.test.ts
pruebas/podcast-estudio.test.tsx`. Comprobado en rojo el 6 nov 2026 metiendo cada fallo a propósito: sin la
  regla de no inventar, sin el tope de minutos, devolviendo la clave al navegador, sin exigir sesión, sin la
  leyenda y limpiando el borrador antes de que el panel confirme. En vivo: `/datos/salud` muestra la pieza
  `podcast` (apagado sin clave; error si la última conversación no se pudo abrir).
- **Qué NO tocar:** no encender el permiso de cambiar el modelo por conversación (`llm`); no quitar la URL
  firmada (`enable_auth`); no contar una conversación abierta como cero; no mandar la historia al navegador
  (el estudio solo recibe nombre, etiqueta, tema, tipo, origen y avatar); si se actualiza `@elevenlabs/client`,
  volver a copiar sus worklets a `public/podcast/worklets/` (la prueba se pone en rojo si no coinciden).
- **Ampliado el 7 nov 2026 (la leyenda que dice la verdad, los formatos y los avatares):**
  - Las historias pasaron a ser de **ficción** (las escribimos nosotros) y llegó la **entrevista a la IA**. La
    ficha ganó `origen` («ficcion» o «real») y `tipo` («historia» o «entrevista_ia»). El permiso por escrito solo
    se exige en una historia real (`fichaLista`). La leyenda sale de `leyendaDelPodcast(origen, tipo)`: ficción
    «Voz y avatar generados por IA · Historia de ficción creada para inspirar», real la de siempre, entrevista
    «Voz y avatar generados por IA». **Una ficha de ficción jamás dice «historia real»** (y un origen raro cae en
    ficción, nunca en real). El letrero amarillo «no publicar» es solo de la ficha marcada como ejemplo. Protege
    al canal: YouTube exige avisar del contenido sintético realista y castiga presentar como real algo inventado.
  - El prompt de ficción: si le preguntan si es una persona real, no lo afirma (es un personaje creado para el
    podcast). El de la entrevista a la IA: habla como IA sin fingir ser humana, 2 o 3 frases (5 a 8 si piden
    más), fiel a la ciencia y diciendo cuándo es hipótesis, respetuosa con la fe y la muerte, sin consejos
    médicos, legales ni financieros personales. `max_tokens` del agente subió de 220 a 400 para las respuestas
    largas (la prueba falla si baja).
  - El **avatar** de la ficha sale de un catálogo (`compartido/podcast-avatares.ts`): la robot de coleta (primera)
    y el robot clásico, con la cara medida sobre cada imagen.
  - **Las columnas nuevas** (`avatar`, `origen`, `tipo`): `schema.sql` corre en cada publicación y SQLite no tiene
    «ADD COLUMN IF NOT EXISTS»; el `ALTER TABLE` no va ahí. Las agrega `asegurarColumnasDeLaFicha` (solo las que
    faltan; un «duplicate column» de otro pedido simultáneo no es falla), que el panel corre solo cuando una
    consulta de fichas dice «no such column», y `scripts/migrar-podcast-fichas.ts` (corrido en vivo dos veces el
    7 nov 2026; la segunda no hizo nada). La semilla de `schema.sql` no nombra columnas nuevas, para no romperse
    en una base vieja.
  - **Cómo se comprueba:** `npx vitest run pruebas/podcast.test.ts pruebas/podcast-rutas.test.ts
pruebas/podcast-estudio.test.tsx pruebas/podcast-avatares.test.ts`. Comprobado en rojo antes de construir cada parte (el origen, el tipo y el avatar: las pruebas fallaban y después pasaron) y metiendo a propósito una columna nueva en la semilla de `schema.sql` (se puso en rojo «schema.sql corre sin romperse sobre una base vieja»).
  - **Qué NO tocar:** no poner `ALTER TABLE` en `schema.sql`; no hacer que un origen desconocido caiga en «real»;
    no quitar la regla de «personaje creado para el podcast» del prompt de ficción.

## C-COMERCIAL-3 — Ver y corregir el plan del comercial antes de armar, y su versión vertical (8 nov 2026)

- **Qué faltaba:** el plan de un comercial (qué imagen entra en cada frase) se armaba y se producía de una:
  si una imagen no iba, había que rehacer todo y pagar la voz otra vez. Y el comercial salía solo en 16:9,
  sin versión para Instagram, TikTok y Facebook.
- **Qué se hizo:**
  - En el formulario, la casilla «Quiero ver el plan antes de armar» (marcada por defecto). Con ella, el
    guion nace en **borrador y sin trabajo** (`registrarPlanComercial`, columna `comerciales.revisar`), y la
    lista de imágenes que mandó la Mac queda en `comerciales.imagenes`.
  - La página `/comerciales/<id>` muestra cada parte con su texto y un selector por imagen (con miniatura si
    está en la biblioteca). Se cambia o se quita una imagen; la narración no se toca nunca
    (`cambiarImagenesDelPlan`). «Armar el video» (`armarComercial`) aprueba el guion y crea UN trabajo,
    aunque se toque dos veces. Ya armado, el plan no se cambia.
  - La Estación arma además el video entero en 9:16 (`opciones.vertical` en `producir`): es la composición
    de los Shorts **sin ventana**, así que no lleva título de Short ni cierre de «ver video completo». Se
    sube como un segundo video del guion. No gasta nada: es solo armado en la Mac.
- **Base en vivo:** las columnas `revisar` y `imagenes` se agregaron el 8 nov 2026 con `ALTER TABLE` por
  HTTP (una sola vez; `schema.sql` las trae para bases nuevas). Desde la Mac (`pedir-comercial.ts`) sin
  decir nada se arma de una, como antes.
- **Cómo se comprueba:** `pruebas/comerciales.test.ts`, bloque C-COMERCIAL-3. Comprobado en rojo poniendo
  `revisar = false` fijo en `registrarPlanComercial`. En pantalla (panel empaquetado, 375 px): la lista dice
  «El plan está listo…» con «Ver el plan»; se cambió una imagen, se quitó otra y «Armar el video» dejó el
  guion aprobado con un trabajo. El vertical se probó sin gasto con
  `cd estacion && npx tsx src/probar-vertical.ts t40` (1080×1920, 62 s, sin título ni cierre).
- **Revisión de calidad (8 nov 2026):** «Armar el video» crea el trabajo solo si el guion no tiene
  ninguno (un corte entre aprobar y crear el trabajo ya no deja el comercial trabado; prueba con el
  trabajo borrado, comprobada en rojo); si el vertical falla, el horizontal se entrega igual y se
  avisa; guardar el plan sin cambios no escribe. Un comercial armado ANTES de este cambio y que se
  retome sin entregar sale sin vertical: se pide «Volver a producir» si hace falta.
- **Qué NO tocar:** no crear el trabajo antes de «Armar el video» cuando `revisar = 1`; no dejar elegir un
  archivo que no esté en la lista de la Mac; no usar la ventana de Shorts para el vertical del comercial.

## C-YOUTUBE-1 — La subida a YouTube es siempre en privado (8 nov 2026)

- **Qué es:** la Fase 3 (docs/YOUTUBE.md). La Mac sube una pieza (largo o Short) de un guion
  aprobado con sus textos del panel, su miniatura y la marca de contenido sintético; los enlaces
  de la descripción llevan UTM; las métricas se leen sin escribir en la base.
- **Qué protege:** que nada quede público sin que Richard lo vea en Studio (`privacyStatus`
  fijo en «private», y `subirVideo` se niega si no lo es); que un comercial de un cliente no
  vaya a nuestros canales; que un guion sin aprobar no se suba; que no se suba dos veces lo mismo.
- **Cómo se comprueba:** `pruebas/youtube.test.ts` (todo simulado). Comprobado en rojo
  cambiando «private» por «public» (fallan dos) y quitando la excepción de los enlaces de
  YouTube en `compartido/utm.ts` (falla una). En seco con datos reales:
  `estacion/node_modules/.bin/tsx scripts/subir-youtube.ts --guion 19 --pieza largo --prueba`.
- **Qué NO tocar:** no hacer configurable la privacidad; no pedir más permisos que subir y leer
  (`PERMISOS_YOUTUBE`); la llave vive solo en `~/.config/motor-escenia/youtube.json`.

## C-LATIDO-2 — El latido de la Estación no se come la base (7 nov 2026)

- **Qué se rompió:** el parte de consumo de YaDominios del 7 nov (id 1a1b61a03dfe3186) puso a Escenia como la
  segunda base que más escribió el 6 nov: 28.172 filas y 1.184 s de procesador. Casi todo salía de un solo
  `INSERT INTO estacion_latido … ON CONFLICT(id) DO UPDATE` (28.332 filas): una escritura cada 3 segundos,
  porque `tocarLatido` se llamaba en cada consulta de la Estación al panel. Lo avisó el gerente de correo.
- **Causa:** el latido se grababa siempre, aunque la hora anterior fuera de hacía 3 segundos. Va contra la
  regla global del 5 nov: mirar no escribe; un latido se graba cada pocos minutos.
- **Qué se hizo:** el mismo upsert lleva `WHERE estacion_latido.visto_en < datetime('now', '-5 minutes') OR`
  la versión cambió. Si no toca, SQLite no escribe nada: comprobado contra la base en vivo, que respondió
  `rowsWritten: 0`. La Estación cuenta como viva hasta 12 minutos después de la última escritura
  (`LATIDO_MAX_MS`), dos latidos con margen. De unas 28.000 filas al día se baja a unas 288.
- **Cómo se comprueba:** `pruebas/estacion-estado.test.ts` («el latido no se come la base»): veinte llamadas
  seguidas no cambian la hora, una versión nueva sí se anota y, pasados 5 minutos, vuelve a escribir. Se
  comprobó en rojo poniendo `OR 1 = 1` en la condición. En vivo, la hora de `estacion_latido` avanza de a
  5 minutos y no de a 3 segundos.
- **Qué NO tocar:** no quitar el `WHERE` del upsert ni bajar `LATIDO_ESCRIBIR_CADA_MIN` a segundos. Si el
  panel tiene que saber al instante que la Estación está viva, se usa memoria o Analytics, nunca la base.

## C-PODCAST-3 — El estudio no promete grabar, y Mia cambia de pose sin nervios (7 nov 2026)

- **Qué se rompió:** la tarjeta de cada ficha decía «Grabar con esta ficha». Richard lo tocó, creyó que el
  estudio grababa y no grabó nada: el botón solo abre el estudio; la grabación la hace su grabador de pantalla.
- **Qué se hizo:** el botón dice «Abrir en el estudio» y, al lado de «Empezar la conversación», una línea
  discreta dice «Para grabar, usa tu grabador de pantalla (Pantalay)» (`PISTA_GRABAR`), que se esconde con
  los controles. Ningún botón del estudio dice «grabar».
- **Mia y sus poses (mismo día):** el primer motor cambiaba de pose cada 2,5 s como mínimo y sacaba gestos de
  palabras sueltas. **Lo reemplazó C-PODCAST-4** (ese mismo día, después de que Richard lo probara en vivo).
- **Cómo se comprueba:** `pruebas/podcast-estudio.test.tsx` («dice al lado del botón que el estudio no graba»)
  y `pruebas/podcast-poses.test.ts` («sin nervios» y «el orden manda»). Se comprobaron en rojo con el código de
  antes. En vivo: la tarjeta de la ficha dice «Abrir en el estudio».
- **Qué NO tocar:** no volver a poner «Grabar» en un botón que no graba.

## C-PODCAST-4 — Mia se mueve con calma, y los gestos los decide la IA (7 nov 2026)

- **Qué se rompió y cómo se veía:** Richard probó a Mia en vivo y se movía «como un meme, como un GIF… aplaude
  cuando tiene que aplaudir, sale lo de las ideas, pone los brazos al frente, pone los brazos para otro lado…
  no se queda un rato en una sola posición si estoy hablando yo».
- **La causa real:** el motor sacaba gestos de palabras sueltas del texto («jaja», «genial», cualquier cifra,
  «imagínate») y los repartía a lo largo de la respuesta a 15 letras por segundo, y además alternaba poses
  cada 8 a 12 s. Con 2,5 s como único freno, una respuesta normal tenía cinco o seis cambios.
- **Qué se hizo** (`compartido/podcast-poses.ts`, reescrito):
  - Escuchando y en espera: manos juntas, sin cambios. Pensando solo si tarda más de 1,2 s (`PENSAR_TRAS_MS`),
    y se sostiene hasta que habla; si la IA ya pidió un gesto, no piensa. Hablando: las manos en la silla toda
    la respuesta; una respuesta de menos de 6 s no la mueve; una de más de 25 s descansa una sola vez.
  - Ninguna pose dura menos de 6 s (`POSE_MINIMA_MS`), salvo un gesto (3 a 4 s, `DURACION_GESTO`).
  - Los gestos los pide la IA con la herramienta del cliente `gesto({ pose })` de ElevenLabs Agents
    (`HERRAMIENTA_GESTO` en `compartido/podcast.ts`: enum de las cuatro poses, `expects_response: false`,
    `execution_mode: "immediate"`), atendida en `clientTools` del estudio con `leerPedidoDeGesto`. El prompt
    (entrevista e historia) dice: como mucho una vez por respuesta y solo cuando de verdad corresponda. El
    motor frena igual: uno por respuesta, 25 s entre uno y otro (`ENTRE_GESTOS_MS`), solo hablando.
  - De respaldo, solo la etiqueta de risa «[laughs]» o «[riendo]» (`gestoDeRisa` en `Estudio.tsx`).
  - **La prueba real** (una conversación de 46 s): la IA llamó a `gesto` con «notas» al citar una cifra, antes del
    primer audio, y la voz no se trabó. Pero para reírse escribió «[riendo]» (y «[aplaudiendo]») en el texto en
    vez de llamar a la herramienta. El prompt y la descripción de la herramienta ahora dicen que los gestos nunca
    se escriben entre corchetes, y «[riendo]» cuenta como la risa de respaldo (prueba en
    `pruebas/podcast-poses.test.ts` y `pruebas/podcast.test.ts`, vistas en rojo).
  - El cambio es un fundido de 700 ms con curva suave y un acomodo del cuerpo (`ACOMODO` en
    `RobotInvitado.tsx`); la respiración es de 4,5 s; la cara piensa con la misma regla (`piensa`).
  - `scripts/podcast-agente.ts` crea o pone al día la herramienta (su id en
    `~/.config/motor-escenia/podcast-herramienta-gesto`) y la engancha al agente por `tool_ids`.
- **En qué commit quedó funcionando:** `5d604ee` (rama `podcast-mia-calma`, fusionada a `main` en `9b91229`) y
  el ajuste de los corchetes después de la prueba real (el commit siguiente, «fix(podcast): los gestos no se
  escriben entre corchetes»).
- **Cómo se comprueba que sigue funcionando:** `pruebas/podcast-poses.test.ts` (escuchando no cambia nunca,
  pensar solo tras 1,2 s, mínimo de 6 s aunque el estado salte cada medio segundo, un gesto por respuesta y 25 s
  entre gestos, la herramienta solo acepta las cuatro poses, solo «[laughs]» de respaldo, y una conversación
  de 60 s con 3 a 6 cambios) y `pruebas/podcast.test.ts` («la herramienta gesto de la IA»). Se comprobaron en
  rojo con el motor de antes (17 de 17 y 3 de 3). A ojo: `node scripts/podcast-video-movimiento.mjs 2
<archivo.mp4>` contra la vista previa local graba 60 s y cuenta los cambios (el de referencia,
  `docs/capturas/podcast-mia-movimiento.mp4`, tiene 4).
- **Qué NO tocar:** no volver a sacar gestos de palabras del texto; no bajar `POSE_MINIMA_MS`, `ENTRE_GESTOS_MS`
  ni `PENSAR_TRAS_MS`; no poner `expects_response: true` en la herramienta (la respuesta se trabaría esperando
  al navegador); no quitar la herramienta del agente sin quitarla del prompt.

## C-PODCAST-5 — La casa de Mia detrás y su micrófono delante, sin taparle nunca la cara (7 nov 2026)

- **Qué se pidió:** Richard quiso a Mia en su casa (una sala con sus cuadritos) y con un micrófono de podcast que
  entra desde la izquierda, cerca de la cara pero sin taparla nunca, ni el visor ni el aro del oído, en ninguna
  de las siete poses (en «riendo» y «pensando» la mano sube a la cara).
- **Qué se hizo:** un campo opcional `escenario: { fondo, microfono }` en el catálogo
  (`compartido/podcast-avatares.ts`). La casa va detrás, en el panel (`Escenario.tsx`, oscurecida a 0,7 y
  desenfocada 0,13 cqw); el micrófono va delante, dentro del SVG del invitado y en píxeles de la imagen de Mia,
  sin respirar con ella y con un vaivén de un cuarto de grado. `scripts/podcast-escenario.ts` publica los dos
  webp y mide la silueta del micrófono (`compartido/podcast-mia-escenario.ts`, generado).
- **El tropiezo:** a la altura de la boca, el micrófono tapaba el aro del oído en la pose «idea» (ahí la cabeza
  baja). Se bajó a la altura de la barbilla (`x: -281, y: 752, dibujo: 800, giro: -24`).
- **En qué commit quedó funcionando:** `5d604ee` (en `main` desde `9b91229`).
- **Cómo se comprueba:** `pruebas/podcast-avatares.test.ts` («el escenario de Mia»): la casa es un webp sin alfa
  de 1920 × 1080; el micrófono, con alfa; su silueta deja 25 px de aire con el visor y con cada aro en las siete
  poses y con su vaivén; entra por el borde izquierdo y no baja hasta la etiqueta. Se comprobó en rojo poniendo
  el micrófono a la altura de la boca (tapaba el aro). A ojo: `... podcast-escenario.ts mia --revisar <carpeta>`
  deja la hoja de las siete poses con la cara marcada, y `docs/capturas/podcast-mia-casa.png` es cómo se ve.
- **Qué NO tocar:** no subir el micrófono hacia la boca sin correr la prueba (la pose «idea» baja la cabeza); no
  quitarle el oscurecido ni el desenfoque a la casa (Mia deja de resaltar).

## C-PODCAST-6 — La cabeza viva de Mia y el cambio de pose sin doble imagen (7 nov 2026)

- **Qué se rompió y cómo se veía:** Richard vio el video de prueba y dijo «no hay naturalidad en el movimiento».
  Entre pose y pose el cuerpo de Mia quedaba congelado: la cabeza no asentía al hablar, no miraba a nadie, y el
  fundido de 700 ms entre dos fotos fijas dejaba una doble imagen que se notaba como un cambio de cuadro.
- **La causa real:** cada pose era UNA imagen fija; lo único que se movía era el cuerpo entero (respirar y
  mecerse) y la cara de luz. Sin una cabeza aparte no había cómo asentir ni mirar.
- **Qué se hizo:** `scripts/podcast-cabeza.ts` recorta la cabeza de cada pose (con la mano en las poses que tocan la
  cara) y rellena su hueco en el cuerpo con lo que hay detrás; `compartido/podcast-mia-cabeza.ts` (generado) dice
  dónde va. `compartido/podcast-cabeza.ts` la mueve: ruido Perlin siempre, asentidas en las sílabas fuertes de su
  voz, inclinación hacia Richard al escuchar, la mirada (los ojos primero, la cabeza después) y el aire al
  empezar a hablar. El cambio de pose (`cambioDePose`, 640 ms) es un impulso, el cruce rápido en el momento de
  más movimiento y un asentamiento; las dos cabezas se juntan (`transformarCabeza`) y, hablando, espera una pausa
  de la voz. `RobotInvitado.tsx` dibuja cada pose como su cuerpo y su cabeza, con la cara viva dentro de la cabeza.
- **En qué commit quedó funcionando:** ver `git log --grep=C-PODCAST-6`.
- **Cómo se comprueba:** `pruebas/podcast-cabeza.test.ts`: nunca congelada (se mueve en cada segundo), asiente con
  la voz y no sin ella, escuchando se inclina hacia Richard y lo mira, hablando reparte la mirada, pensando
  levanta la barbilla, nunca pasa de sus límites, sin tirones de un cuadro a otro, determinista, la doble imagen
  dura menos de 200 ms y las dos cabezas coinciden durante el cambio. Se comprobó en rojo cuatro veces: sin el
  ruido (falla «nunca congelada»), sin asentidas (falla «asiente»), escuchando sin inclinarse (falla
  «escuchando») y con el fundido largo de antes (falla «la doble imagen»). `pruebas/podcast-avatares.test.ts`
  («la cabeza de Mia como capa propia»): cada pose trae su cabeza y su cuerpo; en reposo, juntos son la imagen de
  siempre; el cuerpo ya no tiene casco donde estaba la coronilla; el micrófono deja aire con la cara aun con la
  cabeza en sus extremos. A ojo: `... podcast-cabeza.ts --revisar <carpeta>` y el video
  `docs/capturas/podcast-mia-movimiento.mp4`.
- **Qué NO tocar:** no publicar una pose nueva sin correr `scripts/podcast-cabeza.ts` (sin su cabeza, la pose se
  ve sin cara viva encima del cuerpo); no subir los límites de la cabeza sin correr la prueba del micrófono; no
  volver al fundido largo entre dos fotos (es la doble imagen que vio Richard); no sacar la cara viva de la
  cabeza (los ojos se quedarían quietos mientras la cabeza se mueve).

## C-PORTADA-1 — Sin título fantasma detrás de la portada (7 nov 2026)

- **Qué se rompía:** en el comercial «Tus archivos seguros en la nube» de Kipuu, del segundo 1,4 al 2,3 se veía
  «¿ARCHIVOS REGADOS?» transparente detrás de «TUS ARCHIVOS SEGUROS EN LA NUBE». Lo vio la sesión de campaña en el
  PDF del 7 nov 2026 («es un error de la transición: queda encimado»).
- **La causa:** el texto grande de un momento entraba cuando la voz decía su frase, aunque la portada siguiera en
  pantalla (hasta `hasta_ms`) o se estuviera yendo (10 cuadros más). Quedaba debajo y se veía a través del título.
- **El arreglo:** `entradaTrasPortada` (en `estacion/src/remotion/publicidad-diseno.ts`): el texto, las etiquetas,
  la cifra o la ficha de un momento esperan a que la portada se haya ido del todo (`hasta_ms` + 333 ms). Lo usa el
  bucle de los textos de `Publicidad.tsx`. Vale para todos los anuncios con portada.
- **Qué NO tocar:** no volver a poner el texto en `t.inicioMs` directo; si la portada sale más lenta, cambiar
  `SALIDA_PORTADA_CUADROS` (lo usan la portada y la espera).
- **Cómo se comprueba:** `--paso cuadros --en 45,60,66,72` en `plan-comercial-v2.json`: en el 66 la portada sube
  sola y en el 72 entra «¿ARCHIVOS REGADOS?».
- **El candado:** `pruebas/publicidad.test.ts`, «el texto de un momento no entra mientras la portada está en
  pantalla o se va». Comprobado en rojo el 7 nov 2026. Commit bd29063.

## C-PERSONAS-1 — Cada versión de un anuncio guarda su persona aparte (7 nov 2026)

- **Qué se rompía:** las versiones de un anuncio con `trabajo_de` comparten la carpeta de trabajo, y todas
  escribían `personas.json`. El 6 nov la versión de verano (otra chica) pisó la lista de Maggie del espejo: al
  volver a armar el espejo el 7 nov, habría salido la chica de verano. Nadie lo habría notado hasta mirar el video.
- **El arreglo:** `archivoDePersonas` (en `estacion/src/publicidad-plan.ts`): el plan base guarda `personas.json` y
  cada versión `personas-<plan>.json`. Cada aparición guarda la foto que se hizo hablar (`imagen`). Al armar,
  `personasDeOtraVersion` compara la persona guardada con la del plan (cuántas, tiempos y foto) y, si no cuadra,
  para con «Corre --paso avatar». Rehacer la lista es gratis cuando los videos ya están pagados (se buscan por su
  huella).
- **Qué NO tocar:** no volver a leer `personas.json` a ciegas en una versión; no quitar la comparación.
- **El candado:** `pruebas/publicidad.test.ts`, «cada versión de un anuncio guarda su persona aparte». Comprobado
  en rojo el 7 nov 2026. Commit bd29063.

## C-INSIGNIA-1 — La insignia de Google Play va tal cual, con su aire (7 nov 2026)

- **Qué es:** el cierre de los anuncios que mandan a instalar la app lleva la insignia oficial «Disponible en
  Google Play» en español (`cierre.insignia`), bajada de la página oficial de insignias de Google Play.
- **Sus reglas (página de insignias, 7 nov 2026):** la del idioma de la campaña, sin cambiarle nada (color,
  elementos, proporción), sin sombra ni brillo, no menos de 28 px de alto, un aire alrededor de al menos un cuarto
  de su alto y un fondo que no la lave. `medidasDeInsignia` saca el alto de su proporción y el aire; el componente
  `Insignia` la pinta sin efectos.
- **Qué NO tocar:** no ponerle `drop-shadow`, `filter`, borde ni fondo encima; no estirarla; no usar el logo de
  Google Play suelto (para mandar a descargar va la insignia, no el logo).
- **El candado:** `pruebas/publicidad.test.ts`, «el cierre lleva la insignia oficial de Google Play». Comprobado en
  rojo el 7 nov 2026. Commit bd29063.

## C-COMERCIAL-4 — La miniatura del comercial se elige en el panel (8 nov 2026)

- **Qué se pidió:** que Richard elija desde el panel cuál imagen del cliente va en la miniatura del comercial y
  cambie el texto, sin pasar por la Mac.
- **Cómo funciona:** «Elegir la miniatura» en la tarjeta (solo con el video terminado) → `/comerciales/<id>/miniatura`
  ofrece SOLO las imágenes que salen en el video (`imagenesDelVideo`) → `pedirPortada` guarda la columna
  `portada` (JSON, estado `pedida`) → la Estación la toma (`tomarSiguientePortada`, una vez; tomada hace más de
  20 min vuelve a la fila) → `estacion/src/portada-comercial.ts` dibuja `Miniatura` con `props.portada`
  (`propsConPortada`) usando las props guardadas del trabajo, sin gastar → sube el PNG con
  `{pieza:"largo", portada:true}` (gana a la automática) → `terminarPortada` (hecha o el error a la vista).
- **Qué NO tocar:** pedir lo mismo que ya está hecho NO escribe (`mismaPortada`); preguntar sin miniaturas
  pedidas solo lee. La plantilla `Miniatura.tsx` no importa de fuera (copia local de `textosMiniatura`).
- **Base en vivo:** la columna `portada` se agregó el 8 nov 2026 con `ALTER TABLE` por HTTP, antes de publicar.
- **El candado:** `pruebas/portada-comercial.test.ts`. Comprobado en rojo apagando el uso de `p.portada` en
  `contenidoMiniatura`, la comprobación de la imagen y `mismaPortada` (3 pruebas en rojo).

## C-TALLER-2 — El taller en la nube no pasa de 6 dólares al mes (8 nov 2026)

- **Qué es:** el trabajador `escenia-taller` (carpeta `taller/`) en la cuenta de Cloudflare de Windoce, con un
  contenedor standard-4 (4 vCPU, 12 GiB), **máximo una instancia**, que se apaga a los 2 minutos sin trabajo.
  Lo aprobó Gerencia. Se publica con `cd taller && npx wrangler deploy` (arma la imagen con el Docker de la Mac
  desde `estacion/contenedor/Dockerfile`).
- **El tope en código:** antes de encender el contenedor se mira cuántos segundos van en el mes (almacén del
  Durable Object); desde `TOPE_SEGUNDOS_MES` (50.000 s ≈ 5,50 $) responde 429 y no enciende. Cada trabajo suma
  una sola escritura. `/salud` (canario) dice segundos, dólares y verde/amarillo/rojo, y no escribe nada.
- **Secreto:** `TALLER_SECRETO` en el trabajador; la copia vive en `~/.config/motor-escenia/taller-secreto`.
- **Medido:** el contenedor armó el comercial vertical de 62 s (t40) en 258 s en la Mac, emulando amd64 con 2 GB
  de memoria (la meta era menos de 5 minutos).
- **El candado:** `pruebas/taller-tope.test.ts`. Comprobado en rojo subiendo el tope a 90.000 s (pasaría de 6 $).
- **Docker de la Mac:** el 8 nov 2026 «no bajaba imágenes»; ese mismo día ya bajó la base del espejo de Amazon
  sin tocar nada (la red de Docker Desktop usa su proxy interno). Si vuelve a fallar: reiniciar Docker Desktop.

## C-YOUTUBE-2 — El permiso de YouTube se pide solo cuando aparece el archivo en Descargas (8 nov 2026)

- **Cómo:** `vigilarClienteYouTube` (arranca con la Estación, cada 10 min): si no hay llave larga, busca el
  `client_secret*.json` más nuevo en Descargas (o el ya guardado en `~/.config/motor-escenia/youtube-cliente.json`),
  lo copia ahí (600), abre el navegador y espera hasta 6 h el «Permitir»; guarda `youtube.json` (600).
- **Qué NO tocar:** con la llave puesta no lee Descargas ni abre nada; un archivo a medio bajar (`.crdownload`) no
  cuenta; los permisos son solo subir y leer (`PERMISOS_YOUTUBE`).
- **El candado:** `pruebas/youtube-autorizar.test.ts`. Comprobado en rojo aceptando cualquier `client_secret*`.

## C-RECORTE-1 — Un tramo de presentadora ya pagado se recorta aunque la voz se haya corrido (13 nov 2026)

- **Qué se rompió y cómo se veía:** en el Kipuu del 7 nov 2026 se rehízo una frase del anuncio 2 y se
  volvió a pagar un tramo de Maggie de 8,2 s (16,4 ¢) que decía exactamente lo mismo que antes.
- **Causa real:** al cambiar la parte 4, toda la voz de después llegó 153 ms antes, pero los tramos de la
  persona siguen empezando y terminando a la misma hora del plan. El pedazo nuevo traía al final 130 ms del
  arranque de la frase siguiente, que el viejo no tenía, y `recortarDeAnterior` exigía que todo el pedazo
  cuadrara con un solo desfase. Tampoco aguantaba que el hueco entre dos partes cambiara un milisegundo.
- **Qué se hizo:** la comparación pasó a `desfaseQueCuadra` (estacion/src/publicidad-plan.ts, pura): parte el
  pedazo en trozos de voz (silencios de 20 ms o más), busca el primero en todo el viejo y cada uno de los demás
  con su propio desfase (hasta 40 ms, un cuadro, del primero); lo que asoma en las puntas (hasta 250 ms) no se
  exige; entre trozo y trozo y fuera de las puntas el viejo tiene que estar callado (si hablaba, la boca se
  movería en un silencio y se paga). `recortarDeAnterior` estira el video con su primer o último cuadro quieto
  (`tpad`) cuando el tramo nuevo empieza antes o termina después que el viejo.
- **Cómo se comprueba:** `npx vitest run pruebas/recortar-anterior.test.ts` (se pone en rojo con un solo
  desfase: comprobado el 13 nov 2026, fallaban el caso del hueco de 1 ms, el de 30 ms y el del Kipuu). Con el
  audio real de publicidad/kipuu/trabajo/plan-comercial (voz.wav contra anterior/voz.wav, mismas horas de
  personas.json): cuadran los tramos 1, 2, 3, 5, 6 y 7; el 4 no (cambió la frase).
- **Qué NO tocar:** no subir el corrimiento por encima de un cuadro ni la punta por encima de 250 ms (la boca
  se iría de la voz); no quitar la comprobación de que el viejo calle donde el nuevo calla.

## C-NOMBRES-2 — Nombres de dos palabras, la lista para la transcripción y los nombres de Richard (13 nov 2026)

- **Qué faltaba:** «Ya Dominios» y «QR Bot» salían separados en los subtítulos y en el plan (C-NOMBRES-1 solo
  corregía palabras sueltas), la transcripción no sabía de antemano cuáles son sus marcas y Richard no podía
  agregar una nueva sin tocar el código.
- **Qué se hizo (compartido/presentador.ts):** las variantes pueden tener varias palabras («ya dominios»,
  «qr bot»); `corregirNombres` las junta si una llega con mayúscula o va pegada a un «.com» (todo en
  minúscula y suelto pueden ser palabras corrientes), y `palabrasDeTranscripcion` une esas palabras en una
  sola con la hora de la primera a la última. `leerNombresPropios` lee la casilla nueva de **Ajustes**
  («Nombres que la transcripción tiene que escribir bien»: uno por línea, `Nombre: mal1, mal2`) y
  `juntarNombres` la suma a los de fábrica. La Estación la pide por `/datos/estacion/nombres` (solo lee) y le
  pasa la lista a ElevenLabs como `keyterms` (`terminosParaTranscribir`, máximo 100; 20 % más caro, unos
  4 centavos más por hora, ya contado en `costoTranscripcionUsd`). Sin panel, sigue con los de fábrica y lo
  dice en el registro.
- **Comprobado en vivo (13 nov 2026, menos de un centavo):** una frase de la voz de la Mac con «Ya Dominios»,
  «Kiur Bot» y «Bílon» salió transcrita como «YaDominios», «QRBOTT» y «Beellon».
- **Cómo se comprueba:** `npx vitest run pruebas/presentador.test.ts` (bloque C-NOMBRES-2; comprobado en
  rojo antes de escribir el código).
- **Qué NO tocar:** no juntar dos palabras en minúscula sin mayúscula ni dominio («eso ya dominios lo
  teníamos» se queda igual); no pasar de 100 términos (ElevenLabs cobra 20 s mínimo por transcripción).

## C-LOGOS-1 — En el neón, la empresa que se nombra sale con su logo (13 nov 2026)

- **Qué se pidió:** Richard, 5 oct 2026: que en Neón con personajes salgan también los logos de las empresas.
- **Qué se hizo:** `logoDeMarca(etiqueta)` (estacion/src/remotion/logos.ts, dentro de la carpeta de la
  plantilla porque Remotion no ve `@compartido`) reconoce la marca por la etiqueta del objeto (sola o seguida
  de otras palabras; las de una o dos letras, como «X», solo exactas) y `Diagrama.tsx` dibuja `logoNeon`
  (IconosNeon.tsx) en vez del ícono. Trazos de `simple-icons` **16.36.0 fijo** (CC0); las marcas que no trae
  van con su nombre en neón. Las reglas de la IA (plan-grabacion.ts y prompt.ts) piden la empresa como objeto
  con su nombre tal cual. **No se tocó el esquema del diagrama** (C-ESTILOS-1: no caben más opcionales).
- **Cómo se comprueba:** `npx vitest run pruebas/logos-neon.test.ts` (en rojo sin el módulo, comprobado el 13
  nov 2026). A ojo: `npx tsx src/muestra-estilos.ts --solo neon` con etiquetas de empresas; la captura de
  referencia es docs/capturas/logos-neon.png.
- **Qué NO tocar:** no inventar ni copiar a mano logos que Simple Icons retiró (OpenAI, Microsoft…); no
  agregar palabras corrientes como marca («Metas», «Una manzana» no son marcas); no subir la versión sin
  mirar que los trazos siguen ahí.

## C-TALLER-3 — El video de prueba del taller pasa el esquema y lleva audio (13 nov 2026)

- **Qué se rompió:** la primera prueba en la nube (13 nov, ya con máquina de Cloudflare) falló en 4 s: al video
  sintético le faltaban `clip` en cada escena y `producto`; y con `audio` vacío la plantilla pedía la carpeta
  entera y Remotion daba 404.
- **Qué se hizo:** `propsDePrueba` lleva `clip: null`, `producto: null` y `audio: "silencio.wav"`, y `prueba()`
  arma 62 s de silencio con ffmpeg antes de dibujar. En la Mac el video sale en 21 s.
- **Cómo se comprueba:** `npx vitest run pruebas/taller-prueba.test.ts` (en rojo con el código viejo).

## C-BLOQUES-1 — Tutorial en bloques: estilo propio, captura bien pegada y subtítulos que no se pegan (22 nov 2026)

- **Qué protege:** el formato «Tutorial en bloques» (docs/TUTORIAL-BLOQUES.md). Ningún pedido de imagen nombra un
  juego ni una marca de bloques (Richard: el estilo es nuestro); la captura real cae exacta en las cuatro esquinas de la
  pantalla del dibujo; la palabra que crece en los subtítulos no se come el espacio; ningún tramo de más de 5 s sin una
  imagen nueva; un efecto por cambio, nunca encima del nombre de la marca.
- **Dónde vive:** `compartido/bloques.ts`, `estacion/src/remotion/TutorialBloques.tsx`, `estacion/src/remotion/Telefono3D.tsx`,
  `estacion/src/tutorial-bloques.ts`, `estacion/herramientas/pantalla-verde.py`.
- **Prueba:** `pruebas/bloques.test.ts` (en rojo comprobado: sin «lego» en la lista y con 12 px de margen). En cada video,
  `npx tsx src/tutorial-bloques.ts <carpeta> zona` tiene que decir «Zona segura: bien».
- **Qué NO tocar:** la plantilla importa `compartido/bloques.ts` por ruta relativa (`../../../compartido/bloques`): el
  empaquetador de Remotion no resuelve el alias `@compartido`. El teléfono 3D precarga todas las capturas antes del
  primer cuadro y suelta la espera DESPUÉS de montar (si no, sale un teléfono en blanco).

## C-MARCA-1 — Marca vetada en Divoox: ni nombre ni dibujo de las motos de la competencia (22 nov 2026)

- **Qué se rompió y cómo se veía:** los comerciales de Divoox mostraban, en la tarjeta del conductor de las capturas de
  prueba de la app, el renglón «Moto: <marca> • <modelo> • Negro». En el comercial de los motorizados ese renglón salía
  hasta resaltado. Además, el formato en bloques pedía la moto con la foto de producto de esa marca como referencia.
  Regla de Richard (por Gerencia): es la marca de los dueños de la competencia y no se le hace publicidad.
- **Causa real:** los datos de prueba de la app traen esa marca en el vehículo, y la guía del formato mandaba usar esa
  moto en todos los videos de Divoox.
- **Qué se hizo:**
  - `compartido/marcas-vetadas.ts` guarda la lista: la marca, sus modelos y sus nombres comerciales. Es el único archivo
    del código que puede escribirlos.
  - `asegurarSinJuegos` de `compartido/bloques.ts` también frena esos nombres en cualquier pedido de imagen.
  - Las capturas con la marca se corrigieron con `estacion/herramientas/cambiar-renglon.py`, que deja «Moto:» y escribe
    «Roja» con la letra de la app, y con `estacion/herramientas/cajas-texto.swift`, que da la caja del renglón.
  - Las fotos de producto de esa marca y las capturas originales quedaron en `descargas/NO-USAR-marca-vetada-bera/`,
    fuera de git.
  - La guía del tutorial pide una moto genérica (`scripts/moto.ts` del encargo).
- **Prueba:** `pruebas/marcas-vetadas.test.ts`.
  - Encuentra la marca y sus modelos escritos de cualquier forma, sin confundir «guayabera» ni «libera».
  - Frena el pedido de imagen que la nombre.
  - Revisa `compartido/`, `estacion/src`, `estacion/herramientas`, `scripts/` y `src/`: ningún archivo puede nombrarla.
  - En rojo comprobado: con el freno quitado de `asegurarSinJuegos` y la marca escrita en un comentario, fallaron dos pruebas.
- **Cómo se comprueba en cada video de Divoox:** `swift estacion/herramientas/leer-texto.swift <capturas>/*.png` no
  puede devolver la marca. Además se mira la hoja de cuadros: ninguna moto puede ser una foto o un dibujo reconocible de
  esa marca.
- **Qué NO tocar:**
  - La lista vive en un solo archivo: no se copia a otro.
  - No se afirma en un video que la competencia prohíbe otras marcas: no está confirmado.

## C-VOZ-DIVOOX — La voz dice «dívuks» y los subtítulos dicen «Divoox» (29 nov 2026)

- **Qué se rompía:** para que la voz de ElevenLabs dijera bien la marca, a cada comercial de Divoox se le escribía
  «Dívuks» a mano en el texto. En el motor de Publicidad los subtítulos salen de ese mismo texto, así que en pantalla
  habría salido «Dívuks» en vez de la marca.
- **Causa real:** el motor no tenía una lista de marcas con su forma fonética; solo quitaba la H muda.
- **Qué se hizo:** `FONETICA` en `compartido/pronunciacion.ts`. La voz recibe «Dívuks» y los subtítulos conservan
  «Divoox», con su puntuación. Vale para todos los videos y anuncios, no solo para Divoox Guayana.
- **Prueba:** `pruebas/pronunciacion.test.ts`, bloque «Divoox se dice «dívuks»». Comprobada en rojo quitando el arreglo.
- **Qué NO tocar:** no escribir «Dívuks» en los planes nuevos: se escribe «Divoox» y el motor lo cambia solo.

## C-QR-1 — El QR de un video se lee en el video terminado antes de entregarlo (29 nov 2026)

- **Por qué:** el video del equipo de Yuswaldo cierra con su QR de registro. Un QR que se ve pero no se escanea manda
  a la gente a ninguna parte.
- **Qué se hizo:** `estacion/herramientas/leer-qr.swift` lee los QR de una imagen con el reconocimiento de la Mac
  (Vision), sin servicios de afuera. Se sacan dos cuadros del final de cada versión (también la de WhatsApp, de 720) y
  se leen: los ocho dieron `https://divoox.com/join/EQUIPOYBH`, y esa página responde 200.
- **Cómo comprobar:** `ffmpeg -sseof -1.5 -i <video> -frames:v 1 q.png` y luego
  `swift estacion/herramientas/leer-qr.swift q.png`. Sale con error si no encuentra ningún QR.

## C-VOZ-HOY — «hoy» no se dice «oyi» (29 nov 2026)

- **Qué se rompió:** en el video del equipo de Yuswaldo el locutor decía «escríbele oyi». Richard lo oyó.
- **Causa real:** la regla de la H muda (C-VOZ-3) le mandaba «oy» a la voz, y el modelo v3 lo leía en inglés.
  Pasaba con todos los monosílabos de vocal más «y»: «hoy», «hay», «huy».
- **Qué se hizo:** esos monosílabos conservan la H (`compartido/pronunciacion.ts`, `MONOSILABO_CON_Y`). Se
  comprobó con tres voces venezolanas y el transcriptor: con la H, dicen «hoy».
- **Prueba:** `pruebas/pronunciacion.test.ts`, «"hoy" no se dice "oyi"». Se comprobó en rojo quitando el arreglo.
- **Qué NO tocar:** no quitarle la H a «hoy» ni a «hay» para la voz.

## C-VOZ-FIRMA — Una parte de voz guardada solo se reusa si se hizo con la misma voz y el mismo texto (29 nov 2026)

- **Qué se rompió:** las partes de voz de un anuncio se guardaban con el NOMBRE de la voz («venezolano») y
  el texto del plan. Si cambiaba el id de esa voz en el banco, o una regla de pronunciación, el motor
  reusaba el audio viejo sin avisar: el anuncio salía con la voz o la palabra de antes.
- **Qué se hizo:** cada `parte.json` guarda su `firma` (id de la voz, modelo y el texto que de verdad se le
  mandó). Si no coincide, o si no tiene firma, la parte se rehace (`parteGuardadaVale`, `firmaDeVoz`).
- **Prueba:** `pruebas/publicidad.test.ts`, «las partes de voz guardadas llevan firma». Se comprobó en rojo.
- **Ojo:** rehacer un plan viejo vuelve a pagar su voz una vez (unos 4 centavos): es lo correcto.

## C-PIZARRA-2 — Señales sobre la captura y la moto que llega al pin (29 nov 2026)

- **Pedido de Richard (video de Yuswaldo):** el hueco vacío junto a las pantallas se llena con el presentador
  señalando, la pantalla más grande, y más movimiento: flechas o resaltados en lo importante y una moto que
  recorre la calle hasta el pin.
- **Qué se hizo:** en el diseño «pizarra», cada momento admite `senales` (hasta tres zonas de la captura, en
  fracciones, con marco que late, flecha y etiqueta) y `recorrido` (un mapa dibujado donde una moto
  genérica, roja y sin marca, avanza hasta el pin del cliente; C-MARCA-1 intacto).
- **Prueba:** `pruebas/publicidad.test.ts`, «la pizarra admite señales…».
- **Qué NO tocar:** la captura sigue entera (C-PUBLICIDAD-ENTERA): las señales van encima, nunca acercan.

## C-VOZ-CIFRAS — Un número no pierde sílabas al acelerar la voz (29 nov 2026)

- **Qué se rompió:** en el video del equipo de Yuswaldo Richard oyó «el 2 de diciembre» en vez del 12.
- **Causa real:** el motor sí mandaba «doce» a la voz (no se comía ninguna cifra), pero la primera frase salió
  lenta y el ritmo parejo (C-VOZ-4) la aceleró un 21 %: «doce» quedó en un cuarto de segundo y sonaba «dos».
- **Qué se hizo:** una pieza que dice un número (en cifras o en palabras) se acelera como mucho un 8 %
  (`FACTOR_MAXIMO_CON_NUMEROS` en `compartido/ritmo.ts`). En el guion la fecha va en cifras («12»): la voz la
  dice en palabras y el subtítulo muestra «12».
- **Pruebas:** `pruebas/ritmo.test.ts` («un número no pierde sílabas al acelerar», comprobada en rojo) y
  `pruebas/numeros.test.ts` («la fecha no pierde cifras»).
- **Qué NO tocar:** no subir ese tope para «ganar ritmo»: una fecha, un precio o un teléfono mal dichos valen más
  que medio segundo.

## C-LUGAR-REAL — Un lugar real se muestra con fotos reales con licencia, nunca con IA (29 nov 2026)

- **Qué se rompió:** el video del equipo de Yuswaldo mostraba un mapa de Ciudad Guayana hecho por IA, con
  edificios, puentes y calles inventados. Yuswaldo pidió que salgan los íconos reales de la ciudad.
- **Causa real:** una IA de imagen dibuja lo que parece una ciudad, no la ciudad.
- **Qué se hizo:** las pantallas «¡Llegamos a Guayana!» llevan fotos reales de Wikimedia Commons (Puerto Ordaz
  desde el aire y el Orinoco frente a San Félix), con el rótulo de cada ciudad, el autor y la licencia en
  pequeño, y un `LICENCIAS.md` junto a las fotos. La foto se mueve despacio con el momento `lento` nuevo.
- **Prueba:** `pruebas/publicidad.test.ts`, «fotos reales con movimiento lento en el teléfono» (comprobada en
  rojo).
- **Qué NO tocar:** no volver a pedirle a una IA un mapa, una calle o un edificio de un lugar real. Si no hay
  foto real con licencia de un sitio, se usa el mapa real de OpenStreetMap con «© OpenStreetMap».
- **Mapa real (29 nov 2026, noche):** los dueños reclamaron el mapa de IA. Las dos primeras tomas del video de
  Yuswaldo («Hola, Guayana» y «llega Divoox a») ahora muestran un mapa dibujado con datos reales de OpenStreetMap
  (`graficos/mapa.png`, hecho con `estacion/herramientas/mapa-osm/`): el Orinoco al norte, el Caroní entre Puerto
  Ordaz y San Félix, y los puentes Angosturita, Caroní y Macagua tal como están en OSM. Las fotos de cada ciudad
  siguen en las tomas siguientes. La copia vieja del mapa de IA que quedaba en la carpeta de trabajo del primer
  borrador se mandó a la papelera. Cómo comprobar: abrir `graficos/mapa-real-osm.png` al lado de openstreetmap.org
  en 8.31 N, 62.70 O.

## C-COLOR-1 — Todo video sale en yuv420p de rango limitado y BT.709 (1 dic 2026)

- **Qué se rompió:** los videos de Yuswaldo, compartidos por WhatsApp, se veían NEGROS (lo vio Richard). También
  tenían el mismo formato los cuatro de clientes de Ciudad Guayana, el video del equipo de Yuswaldo y la campaña Meta.
- **Causa real:** `renderMedia` de Remotion sin `pixelFormat` ni `colorSpace` sacaba «yuvj420p» (rango completo,
  el de JPEG). WhatsApp y muchos Android lo muestran negro. Y en ffmpeg, `-pix_fmt yuv420p` solo NO lo arregla:
  deja la marca de rango completo (las versiones de WhatsApp heredaban el fallo). El decodificador de Apple sí los
  muestra, por eso en la Mac se veían bien.
- **Qué se hizo:** `estacion/src/formato-video.ts`: `COLOR_REMOTION` (yuv420p, bt709) en todos los `renderMedia`
  (render, publicidad, campaña, monigotes, tutorial en bloques), `COLOR_FFMPEG` (pasa de rango completo a
  limitado y marca BT.709) en la entrega de la campaña, y `comprobarFormatoDeVideo` después de cada render: si un
  video sale yuvj, yuv444 o de rango completo, el motor para con error. Los 22 entregados con el fallo se
  recodificaron con `estacion/herramientas/recodificar-color.sh` (WhatsApp en perfil Main); los anteriores
  quedaron en «version anterior (negro en WhatsApp)».
- **Prueba:** `pruebas/formato-video.test.ts` (comprobada en rojo: con solo `-pix_fmt yuv420p` falla).
- **Cómo comprobar:** `ffprobe -v error -select_streams v:0 -show_entries stream=pix_fmt,color_range -of csv=p=0
<video>` tiene que decir `yuv420p,tv`.
- **Qué NO tocar:** no quitar `COLOR_REMOTION` de un render ni el control posterior. Para recodificar a mano (cortos,
  versiones de WhatsApp) usar la herramienta o `COLOR_FFMPEG`, nunca `-pix_fmt yuv420p` solo.

## C-VOZ-WINDOCE — La voz dice «Uindóse», no «Windows» (1 dic 2026)

- **Qué se rompía:** en el video de la propuesta Bajaj + Divoox para Paraguay, la voz neutra leyó «Windoce» como
  «Windows» (lo comprobó el transcriptor).
- **Causa real:** la palabra no estaba en la lista fonética; la voz la leyó como la marca en inglés que más se le parece.
- **Qué se hizo:** `windoce: "Uindóse"` en `FONETICA` de `compartido/pronunciacion.ts`. Los subtítulos siguen diciendo
  «Windoce». Vale para todos los videos. Con el arreglo, el transcriptor oye «Win doce».
- **Prueba:** `pruebas/pronunciacion.test.ts` («Divoox, de Windoce, es»). Comprobada en rojo quitando el arreglo.
- **Cómo comprobar:** transcribir la voz de un video que nombre a Windoce; no debe aparecer «Windows».
- **Qué NO tocar:** no escribir la forma fonética a mano en los planes: el subtítulo saldría mal.

## C-VOZ-GUACARA — La voz dice «gua-CA-ra» (27 dic 2026)

- **Qué se rompía:** en el anuncio de Guacara la voz neutra puso la fuerza donde no era (lo oyó Richard).
- **Causa real:** el nombre no estaba en la lista fonética y la voz no sabe cómo se dice esa ciudad.
- **Qué se hizo:** `guacara: "Gua-cára"` en `FONETICA` de `compartido/pronunciacion.ts`. Pantalla, subtítulos, portada y
  textos dicen «Guacara», sin tilde. Vale para todos los videos. Solo con la tilde («Guacára») una frase de cierre seguía
  con la fuerza en «gua»; con el guion las cuatro menciones quedaron en «ca» (más aguda y más fuerte, medido).
- **Prueba:** `pruebas/pronunciacion.test.ts` (C-VOZ-GUACARA). Comprobada en rojo quitando la entrada.
- **Cómo comprobar:** el transcriptor escribe igual las dos formas: hay que medir en el audio qué sílaba dura más y
  suena más fuerte, o escucharla.
- **Qué NO tocar:** no escribir la tilde en guiones ni planes; el subtítulo saldría mal.

## C-PRESENTADORA-1 — la presentadora siempre grande, de cuerpo completo y en TODAS las escenas (2 dic 2026)

- **Regla de Richard** (por Gerencia, video de Camila del 3 dic): en todo video con presentadora, ella sale EN GRANDE,
  casi toda la altura, de la cabeza a las botas, en primer plano y SIEMPRE visible, también en el cierre del QR.
  Nunca pequeña, nunca en una esquina, nunca recortada ni de dos tercios al lado del teléfono. Lo que presenta (el
  teléfono, los pasos, el QR) va de fondo: detrás de ella o a sus lados, nunca encima de su cuerpo.
- **Qué pasó:** la primera versión la puso de 1140 de alto a un lado; la segunda, delante del teléfono pero a dos
  tercios y sin ella en el cierre. Gerencia lo devolvió las dos veces.
- **En el código:** `estacion/src/remotion/Campana.tsx`, `zonas(ancho, alto, figura)`: con figura mide 1540 de alto en
  9:16 (cabe de mano a mano: sus brazos abiertos son 2/3 de su alto) y 1040 en 16:9, en el gancho, en las pantallas
  y en el cierre (`CierreFigura`: fecha arriba, pasos a la izquierda, QR y Google Play a la derecha). El teléfono va
  detrás (`telefonoFigura`, un poco desenfocado). El clip de la figura se alarga hasta el final del video.
- **Ciudades:** las apps y los videos no listan ciudades (Gerencia, 2 dic): la tarjeta del regalo va sin «En Puerto
  Ordaz y San Félix» (`graficos/regalo-sin-ciudades.png`). Solo se dice el lanzamiento del 12 de diciembre en
  Ciudad Guayana.
- **Cómo comprobar:** hoja de cuadros cada 1,5 s de los dos formatos: en cada cuadro ella entera (cabeza, manos y
  botas dentro), grande y delante de todo; el QR del cierre se lee y no lo tapa nada.
- **Qué NO tocar:** no achicarla para que se lea mejor el teléfono; lo que no se lea lo dicen el título y la voz.

## C-VOZ-PEGADA — Entre una voz y la siguiente, nunca más de 0,15 s de silencio (2 dic 2026)

- **Qué se rompía:** en el video de la propuesta Bajaj v2, entre una línea y la otra quedaban silencios de 0,3 a
  0,5 s. Richard: «entre una escena y otra un espacio de silencio… esos espacios aburren al cliente… se siente como
  una duda». En los documentales, entre escenas había 0,35 s de pausa más los bordes de cada pieza (más de 0,5 s).
- **Causa real:** cada pieza de voz guardaba su silencio de arranque y de cierre, y además se agregaba una pausa
  fija entre piezas (350 ms en documentales, 150 ms en publicidad, 250 ms en la conversación). Los tiempos de las
  palabras que da la voz no marcan bien los bordes, así que recortar por palabras no alcanzaba.
- **Qué se hizo:** la regla vive en `compartido/pausas.ts` (`HUECO_MAXIMO_ENTRE_VOCES_MS = 150`, bordes de 40 y
  60 ms, `PAUSA_ENTRE_PIEZAS_MS = 40`, y `huecosDeMas`). Documentales (`voz.ts`) y publicidad (`pausa_ms` 40 por
  defecto) usan esos valores. El formato Explicador hace toda voz por líneas, recorta cada una por su sonido real
  (−34 dB, también las respiraciones) y las pega a 40 ms; si queda un hueco de más, el paso de voz se detiene con
  el error. El clip de quien habla arranca donde se recortó su voz, así la boca sigue coincidiendo.
- **Excepción:** los interludios de los documentales. En el Explicador no hay ninguna desde el 2 dic 2026
  (C-SIN-HUECO).
- **Prueba:** `pruebas/explicador.test.ts`, bloque «voz pegada entre líneas (C-VOZ-PEGADA)». Comprobada en rojo
  volviendo a la pausa de 350 ms y quitando el recorte. Medido en el video Bajaj v2: todas las uniones entre 0,12 y
  0,14 s con el detector de silencios de ffmpeg.
- **Cómo comprobar:** `ffmpeg -i voz.mp3 -af silencedetect=noise=-38dB:d=0.12 -f null -` y mirar los silencios
  junto a los cambios de línea.
- **Qué NO tocar:** no subir `PAUSA_ENTRE_PIEZAS_MS` ni los bordes para «dar aire»; el aire lo da la música.

## C-SIN-HUECO — Ningún video del Explicador lleva hueco ni recuadro para pegar la canción (2 dic 2026)

- **Qué se rompía:** los videos diarios de Caprichoso TV (formato Explicador) callaban 5 s después de nombrar la
  canción y mostraban un recuadro negro con «♪ canción · artista» para pegar el pedacito. Richard no pega nada en
  esos videos, así que el recuadro salía vacío. Orden de Richard por Gerencia: «se ve muy feo… no quiere verlo nunca
  más». Pasó en «DtMF» (2 dic) y en la primera versión de «Celia Cruz» (3 dic).
- **Causa real:** el plan del Explicador admitía una parte `{silencio, cancion, artista}` y la plantilla dibujaba el
  recuadro (`Hueco` en `Explicador.tsx`); la tarea diaria copiaba el plan de DtMF, que traía esa parte.
- **Qué se hizo:** `esquemaPlanExplicador` rechaza cualquier parte con `silencio` o `cancion` con el mensaje
  C-SIN-HUECO; se borró el recuadro de la plantilla y el campo `huecos` de las propiedades; la voz ya no tiene
  silencios a propósito (C-VOZ-PEGADA sin excepciones en el Explicador). El plan molde de DtMF quedó sin la parte.
  El video de Celia Cruz se rehizo (57 s, de corrido) y se cambió en las cuatro publicaciones de Metricool del 3 dic.
- **Prueba:** `pruebas/explicador.test.ts`, bloque «sin hueco de canción (C-SIN-HUECO)»: el plan con hueco falla,
  la canción nombrada con texto pasa, y la plantilla no puede tener `function Hueco` ni `props.huecos`. Comprobada en
  ROJO devolviendo los cuatro archivos a la versión anterior (2 de 12 pruebas fallan).
- **Cómo comprobar:** en un video armado, `ffmpeg -i video.mp4 -af silencedetect=noise=-30dB:d=0.5 -f null -` no
  muestra silencios; los cuadros donde se nombra la canción no tienen recuadro negro.
- **Qué NO tocar:** no devolver la parte `silencio` al plan ni el recuadro a la plantilla.
- **Ampliado a TODOS los formatos (2 dic 2026, segunda orden de Richard vía Gerencia: «La orden vale para todos»):**
  - Documentales del panel (Documental, Cómic, Neón): el formato de la IA ya no tiene `cancion`/`cancion_artista`
    (`compartido/guion-ia.ts`); `guionDesdeLaIA` no convierte nada en hueco; `src/lib/prompt.ts` PROHÍBE dejar
    huecos; las temáticas de música ya no los piden (`compartido/tematicas/index.ts`). Un guion viejo de la base
    que traiga un interludio con `cancion` PIERDE esa escena al leerse (`sinHuecosDeCancion` en
    `compartido/guion.ts`, dentro de `esquemaGuionGenerado`), así que al reproducirlo no sale pausa.
  - Plantilla `TechExplainer.tsx`: sin `HuecoCancion` ni `RECUADRO_HUECO`; la música ya no se apaga en ningún
    tramo (`volumenMusica` sin `huecos`) y los sonidos de corte suenan en todos los interludios. El editor del
    panel ya no muestra «♪ Hueco de canción».
  - Monigotes: el plan rechaza `cancion` con el error C-SIN-HUECO, la voz va de corrido (`piezasDeVoz` sin
    silencios) y `Monigotes.tsx` no dibuja el recuadro.
  - **Prueba:** `pruebas/sin-huecos.test.ts` (reemplaza a `huecos-cancion.test.ts`): seis pruebas, las seis en
    ROJO con los 16 archivos de antes y en verde con los nuevos (comprobado el 2 dic 2026).
  - Lo que sigue igual: los interludios normales (respiro musical de 3 a 15 s con imágenes y la música arriba)
    y el formato Canción (Richard cantando), que no es un hueco.

## C-ARMADO-FRESCO — El armado del Explicador no reusa un video viejo después de corregir el plan (2 dic 2026)

- **Qué se rompía:** al rehacer el video de Celia Cruz sin hueco, `--paso armar` entregó el video VIEJO (62 s, con
  el recuadro) aunque la voz y los cuadros ya eran los nuevos.
- **Causa real:** el armado reusaba el crudo si `props-*.json` no había cambiado, pero el paso `cuadros` escribe ese
  mismo archivo antes; después de mirar cuadros, el armado creía que nada había cambiado.
- **Qué se hizo:** la firma del crudo vive aparte (`<crudo>.props.json`, se escribe solo al terminar de armar) y
  `crudoAlDia` en `explicador-plan.ts` decide si se reusa.
- **Prueba:** `pruebas/explicador.test.ts`, bloque «armado fresco (C-ARMADO-FRESCO)». En ROJO con el
  `explicador.ts` anterior.
- **Cómo comprobar:** después de armar, la duración del MP4 (ffprobe) es la que imprime el paso.
- **Qué NO tocar:** no volver a comparar contra `props-*.json` para decidir el reuso.

## C-FOTO-COMPLETA — La foto entra ENTERA y nunca se corta la cabeza de nadie (5 dic 2026)

- **Qué se rompía:** en los videos con presentadores, las fotos se metían en un recuadro con `objectFit: cover`,
  así que se recortaban por los lados y la gente salía descabezada. Richard lo volvió a ver en el lanzamiento de
  Divoox: «siempre les mocho la cabeza, eso no lo hagas más».
- **Causa real:** el momento `foto` llenaba el cuadro con la imagen estirada a la zona libre (`cover`), sin mirar
  la forma real del archivo; y el recuadro tenía una altura fija, así que una foto vertical quedaba recortada.
- **Qué se hizo:** nuevo modo `completa: true` en el momento `foto` (C-FOTO-COMPLETA). La foto se dibuja con
  `objectFit: contain` (entera), el fondo del recuadro es la MISMA foto desenfocada, y el recuadro toma la forma
  real del archivo (`aspecto`, leído con sharp al armar las propiedades), con un tope de alto para no invadir a los
  presentadores. El título va debajo del recuadro y el rótulo del lugar dentro, con su letra encogida si el recuadro
  es angosto. Campos nuevos del plan: `completa`, `presentadores_alto` y `subtitulos_abajo`.
- **Prueba:** `pruebas/explicador.test.ts`, bloque «foto completa (C-FOTO-COMPLETA)»: un momento `foto` con
  `completa` guarda `aspecto` y las propiedades no traen recorte; sin `completa` no cambia nada. Comprobada en
  ROJO cambiando `m.completa)` por `m.completaRoto)` en la plantilla: 1 de 18 falla y con el archivo bueno
  vuelven a pasar las 18 (5 dic 2026).
- **Cómo comprobar:** en los cuadros del video, toda foto con gente se ve entera (cabeza, pies y manos dentro) y su
  recuadro tiene la misma proporción que el archivo.
- **Qué NO tocar:** no volver a `cover` en un momento con `completa`; no quitar el `aspecto`.

## C-FOTO-LUGAR — Solo fotos reales del lugar que Richard entrega (5 dic 2026)

- **Qué se rompía:** para ambientar un video se buscaban fotos genéricas de internet (una ciudad cualquiera, una
  moto de banco de imágenes) y el video quedaba con un lugar que no era el del negocio.
- **Causa real:** el material de ambiente se tomaba de bancos de fotos en vez del material comprobado del cliente.
- **Qué se hizo:** el material de lugar es SIEMPRE el que Richard entrega (en Divoox, las tres fotos reales de
  Puerto Ordaz / Ciudad Guayana: `puerto-ordaz-1/2/3.jpg`). No se pone ninguna foto de internet para representar el
  lugar, y si el video necesita más variedad se repiten las entregadas antes que inventar un lugar.
- **Cómo comprobar:** en `plan-*.json` los momentos `foto` apuntan solo a `fotos/puerto-ordaz-*.jpg` (o al material
  del cliente); ninguna ruta de Pexels ni de banco de imágenes.
- **Qué NO tocar:** no reemplazar las fotos del cliente por bancos de imágenes «parecidas».

## C-AVATAR-CUERPO — El avatar se genera con OmniHuman y mueve boca, manos y cuerpo (5 dic 2026)

- **Qué se rompía:** el paso de presentadores del Explicador pedía los clips a `fal-ai/flashtalk`, que fal.ai
  retiró el 4 dic 2026; la generación moría con «This endpoint is deprecated» y los avatares se quedaban quietos.
- **Causa real:** el modelo estaba escrito a mano en `estacion/src/explicador.ts` y nadie lo revisó cuando el
  proveedor lo dio de baja.
- **Qué se hizo:** el paso pide OmniHuman 1.5 (`fal-ai/bytedance/omnihuman/v1.5`, 0,16 $/s), que es el modelo de
  cuerpo entero de la casa: mueve boca, manos y cuerpo. Sigue pasando por los candados de
  `compartido/modelos.ts` (`asegurarModeloAvatar`) y por el tope de 40 segundos.
- **Cómo comprobar:** al correr `--paso presentadores`, el registro dice `avatar con fal-ai/bytedance/omnihuman/v1.5`
  y cada línea deja su `linea-N.webm` con la figura moviéndose.
- **Qué NO tocar:** no volver a poner FlashTalk (ya no existe) ni un modelo fuera de `AVATARES_PERMITIDOS`.

## C-UNO-A-LA-VEZ — Habla uno solo y la foto va a pantalla completa (5 dic 2026)

- **Qué se rompía:** salían los dos presentadores a la vez, chicos y distintos, y las fotos metidas en un recuadro con marco;
  Richard lo rechazó: «no entiendo por qué estás empeñado en meterlo a los dos a la vez… las imágenes las metes en un
  cuadro pequeño horrible de feo».
- **Qué se hizo:** plan con `presentadores_centrados: true` (habla uno, en el centro; el otro no aparece) y
  `pantalla: true` en las fotos (fondo a pantalla completa, sin recuadro). Todos los momentos que no son foto
  (pantallas del teléfono, cifras, títulos y el cierre) esconden a los presentadores con `oculto`, y el teléfono
  usa toda la altura libre. Los presentadores ya no entran deslizándose desde el borde: aparecen en su sitio, para
  que el primer cuadro del video ya se vea completo (C-MINIA-1).
- **Prueba:** `pruebas/explicador.test.ts`, bloque «uno a la vez y foto a pantalla». En ROJO si se quita cualquiera
  de las dos cosas.
- **Cómo comprobar:** en los cuadros, cuando habla Camila no se ve a Juan; las pantallas de la app salen solas; las
  fotos de ciudad llenan el cuadro.
- **Qué NO tocar:** no volver a mostrar a los dos a la vez ni a meter las fotos en una tarjeta con marco.

## C-VOZ-NATURAL — La voz no se frena (5 dic 2026)

- **Qué se rompía:** para «que se entendiera» se le bajaba la velocidad con ffmpeg; Richard lo oyó arrastrado:
  «en vez de dejar la voz natural como viene de ElevenLabs, la retrasaste».
- **Qué se hizo:** `letras_por_segundo: 0` significa «tal como sale»; `voz.ts` no aplica tempo cuando el objetivo es 0.
  Si una frase queda larga se parte en dos, no se frena.
- **Prueba:** `pruebas/explicador.test.ts`, bloque «uno a la vez y foto a pantalla» (revisa `ritmoObjetivo > 0`).
- **Cómo comprobar:** el registro de `--paso voz` no imprime «ritmo escena» cuando el plan trae 0.

## C-AVATAR-GRANDE — OmniHuman entrega 1440 y no se mejora (5 dic 2026)

- **Qué se rompía:** el paso de presentadores intentaba mejorar el clip con el mejorador de ByteDance y fallaba:
  «The input video must have one side of length less than 1080 pixels for 1080p upscale».
- **Qué se hizo:** si el clip ya trae 1080 o más en su lado menor, se salta la mejora y se pasa directo al croma.
- **Cómo comprobar:** el registro no dice «mejorando a 1080p» con OmniHuman y cada línea deja su `linea-N.webm`.

## C-CAPRICHOSO-1 — Ningún día de Caprichoso TV queda sin video y sin aviso (6 dic 2026)

- **Qué se rompió:** el 5 y el 6 de diciembre de 2026 Caprichoso TV no tuvo video. La tarea diaria no corrió por el
  tope de gasto de la semana y nadie avisó; se notó el 6 al revisar el calendario de Metricool.
- **Qué se hizo:** el 6 dic se hizo y se publicó ese mismo día «Oye Cómo Va» (10:00, las cuatro redes). Gerencia
  ordenó un vigía: cada día a las 7:00 (America/Detroit) se mira el calendario de la marca Caprichoso TV; si hoy no
  tiene las cuatro publicaciones, se avisa a Gerencia en ese momento y el video se hace y se publica antes del
  mediodía. El prompt completo de esa tarea está en `planes/caprichoso-vigia-7am.md` (fuera de git).
- **Pendiente:** una ejecución automática no puede crear tareas programadas (la app pide a una persona). Gerencia
  crea la tarea `caprichoso-vigia-7am` con ese prompt.
- **Cómo comprobar:** en la lista de tareas programadas está `caprichoso-vigia-7am` a las 7:00, y un día sin video
  deja un aviso con 🔴 en el chat de Gerencia antes de las 7:30.
- **Qué NO tocar:** el vigía no hace el video de mañana (eso es de `caprichoso-video-diario`), para que nunca salgan
  dos el mismo día.

## C-AVATAR-BAJA — FlashTalk y Hunyuan dados de baja en fal.ai (6 dic 2026)

- **Qué pasó:** al rehacer las piezas «Ya llegamos» de Divoox, fal.ai encolaba el pedido y devolvía «This endpoint is
  deprecated and no longer available» (sin cobrar). FlashTalk era el motor barato (2 ¢/s) de todos los presentadores.
- **En el código:** `compartido/modelos.ts`, `AVATARES_DADOS_DE_BAJA`: `asegurarModeloAvatar` revienta antes de pedir,
  con el nombre del reemplazo aprobado (Kling Avatar v2 Standard, 5,62 ¢/s). Prueba en `pruebas/modelos.test.ts`
  (comprobada en rojo quitando FlashTalk de la lista).
- **Mientras tanto, gratis:** si solo cambian algunas frases, `--paso avatar` recorta los tramos ya pagados
  («recortada del video de antes»); en las frases nuevas se pone `persona: "ninguna"` para que el tramo no las cruce.
- **Modelo por defecto desde el 6 dic 2026 (Gerencia, opción A):** Kling Avatar v2 Standard
  (`fal-ai/kling-video/ai-avatar/v2/standard`, 5,62 ¢/s), ya aprobado por Richard. Es el valor por defecto de
  `modelo_avatar` en los planes de Publicidad y de Campaña. NINGUNA sesión vuelve a pedir FlashTalk ni Hunyuan.
- **Qué NO tocar:** no agregar otro modelo sin la aprobación de Richard con su precio. HeyGen Avatar 6 Turbo (~5 ¢/s)
  fue descartado por Gerencia el 6 dic porque no está aprobado.

## C-GESTOS-1, C-SIN-VACIO y C-TONOS — Anuncios con presentadores más vivos (6 dic 2026)

- **Qué se rompió y cómo se veía:** en el video de Camila y Juan de Divoox, Camila tenía siempre los brazos abiertos y
  Juan los brazos cruzados. «¿Tienes un negocio?» era un título solo con media pantalla vacía, y todo el video iba
  sobre el mismo fondo negro con rojo. Richard: «que sean diferentes de un video al otro. Tenga eso como regla
  siempre».
- **Causa real:**
  - OmniHuman recibía solo la foto y la voz, sin indicación de gesto, y cada presentador tenía una sola pose;
  - la plantilla no tenía otros fondos;
  - con presentadores centrados, la zona de contenido quedaba recortada aunque la persona no saliera.
- **Qué se hizo** (explicador-plan.ts, explicador.ts, remotion/Explicador.tsx):
  - `gesto` por línea, que va a la indicación de OmniHuman, y `revisarGestos`, que no deja generar si falta un gesto o
    se repite en el video o en el historial. El historial se actualiza solo;
  - la validación C-SIN-VACIO;
  - `fondo` por momento, con contexto de tono, y `lluvia`, `video` y el momento «descarga»;
  - zona completa para los momentos sin persona.
- **Prueba:** pruebas/explicador-gestos.test.ts. Se comprobó en rojo: con el freno de gestos repetidos y el de
  título vacío quitados, fallan dos pruebas.
- **Cómo se comprueba en cada anuncio:**
  - `--paso presentadores` se niega a generar si los gestos no cumplen;
  - en la hoja de cuadros, ningún momento queda con media pantalla vacía y los gestos se ven distintos.
- **Qué NO tocar:**
  - el historial de gestos no se borra: es la memoria entre videos;
  - el fondo claro no va en momentos con letras blancas fijas (cifra, pasos, mapa).

## C-MANOS-ADENTRO y C-NUMERO-EN-PANTALLA — Manos cortadas y número que no salía (6 dic 2026)

- **Qué se rompió y cómo se veía:** en «Ya llegamos a Puerto Ordaz y San Félix» de Divoox, Richard vio tres cosas:
  - a Juan se le salían las manos del cuadro al abrir los brazos;
  - a la chica de la moto se le cortaba la cabeza;
  - la voz decía «llámanos al número que ves en pantalla» y no se leía ningún número. Richard: «y peor aún…».
- **Causa real:**
  - el lienzo que recibía OmniHuman medía 896 de ancho, y los gestos con brazos abiertos se salían de él;
  - el título de «Eso se acabó» recortaba la foto para llenar su tarjeta;
  - el número iba en rojo dentro de un título, sobre la foto blanca del salto La Llovizna, y no se leía. Nada
    obligaba a que un número prometido por la voz saliera grande y legible.
- **Qué se hizo:**
  - lienzo de 1200 × 1536 y una indicación con las manos dentro y cerca del cuerpo. Las dos líneas afectadas se
    rehicieron con gestos a la altura del pecho;
  - `completa: true` también en los momentos «titulo»: la imagen entra entera, con su forma real;
  - momento nuevo `contacto`: el número enorme en una píldora negra, con el nombre y el cargo de quien atiende. En
    este video: Yuswaldo Silva, Gerente de Zona;
  - la validación del plan no deja pasar una voz que promete un número sin mostrarlo. Se revisaron todos los planes
    de publicidad con la validación nueva: los del lanzamiento de Divoox escribían el número en el título y pasan.
- **Prueba:** pruebas/explicador-gestos.test.ts, bloques C-NUMERO-EN-PANTALLA y C-MANOS-ADENTRO. Se comprobó en
  rojo: con el freno del número apagado, sin la frase de las manos y con el lienzo de 896, fallan tres pruebas. Con el
  archivo bueno pasan todas.
- **Cómo se comprueba en cada anuncio:**
  - en la hoja de cuadros, ninguna mano toca el borde;
  - si la voz nombra un número, se lee en el cuadro de ese momento. Se puede comprobar leyendo el cuadro con OCR.
- **Qué NO tocar:**
  - no volver al lienzo angosto;
  - no quitar la frase de las manos de la indicación;
  - no escribir un número en rojo sobre una foto clara: va en la tarjeta `contacto`.

## C-PERSONAJE-ENTERO — El personaje va entero, sin recuadro, con margen bajo los pies y la pantalla de la app borrosa (6 dic 2026)

- **Qué se rompía:** los videos de «Consejos Divoox» y los de Caprichoso metían a la persona (o a quien va en la moto) en
  un recuadro con borde rojo que le cortaba la cabeza. Con el formato nuevo, Gerencia vio además dos fallos: la pantalla de
  la app de fondo se leía detrás del logo y del título («T[logo]uctor va en camino») y los zapatos quedaban cortados al
  ras del borde de abajo.
- **Causa real:** la plantilla dibujaba tarjetas de imagen con borde y overflow oculto; la caja del personaje llegaba hasta el
  último píxel del cuadro; una captura de la app se usaba de fondo con un oscurecido suave.
- **Qué se hizo:** `cajaPersonaje` (explicador-tipos.ts) pone al personaje entero, centrado y abajo con un margen del 4 % del
  alto bajo los pies; el momento `personaje` o una foto con `completa: true` se dibuja sin marco; una imagen de fondo que sea
  una pantalla de la app (nombre «pantalla-…» o carpeta capturas-app) exige `borroso: true`: se desenfoca y se oscurece (94 %
  arriba), así la franja del logo y el título queda limpia. El plan con el plano «medio» se rechaza.
- **Subtítulo de dos líneas (30 dic 2026, Consejo 18):** la segunda línea caía sobre la gorra de Juan porque el subtítulo
  se colocaba por su borde de arriba. Ahora se ancla por abajo (95 px de aire sobre la caja del personaje) y crece hacia
  arriba. No volver a ponerle `top` cuando hay personaje. Prueba vista en rojo con la plantilla vieja.
- **Prueba:** `pruebas/explicador-personaje.test.ts`. Vista en rojo: cuatro tarjetas con borde en la plantilla vieja; los
  márgenes bajo los pies y la pantalla sin «borroso» fallaron antes del arreglo.
- **Cómo comprobar:** sacar la hoja de cuadros del video y mirar que ningún personaje toque el borde de abajo, que nada se
  lea detrás del título y que no haya marcos.
- **Qué NO tocar:** no volver a una tarjeta con borde «solo para esta foto»; no quitar el margen de abajo; no usar una
  pantalla de la app de fondo sin `borroso`.

## C-CLIP-FRESCO, C-CIERRE-CON-GENTE y cámara fija — Comerciales de Valencia y Maracay (7 dic 2026)

- **Qué se rompió (C-CLIP-FRESCO):** en el comercial de Maracay se rehízo el clip de la última línea de Juan (la cámara
  del generador se le iba encima de la cara) y el video armado siguió saliendo con el clip viejo.
- **Causa real:** la firma del armado del Explicador eran las props y la plantilla. Un clip rehecho con el mismo nombre
  no cambia las props, así que se reusaba el crudo viejo.
- **Qué se hizo:** la firma lleva también la huella de la carpeta `hablando` (nombre, tamaño y fecha de cada archivo,
  `estacion/src/huella.ts`). Prueba `pruebas/explicador-clip-fresco.test.ts`, comprobada en rojo quitando la huella.
- **C-CIERRE-CON-GENTE:** la plantilla escondía a los presentadores en el cierre aunque el cierre les guardaba su lugar
  abajo: quedaba media pantalla vacía. Ahora se esconden solo fuera de las fotos y del cierre. Prueba en
  `pruebas/explicador-personaje.test.ts` (comprobada en rojo) y `pruebas/explicador.test.ts`.
- **Cierre sobre blanco:** `fondo: "claro"` se acepta también en el cierre (logo de la marca sobre blanco), con letras
  oscuras. Prueba en `pruebas/explicador-gestos.test.ts`.
- **Cámara fija:** la indicación de cada gesto pide además que la cámara no se acerque nunca a la cara y que la persona
  se vea de la cabeza a los pies. Un gesto que dice «señala a la cámara» invitaba al acercamiento: evitarlo.
- **Cómo comprobar:** `npx vitest run pruebas/explicador-clip-fresco.test.ts pruebas/explicador-personaje.test.ts`.
- **Qué NO tocar:** no sacar `// clips …` de la firma del armado ni volver a esconder a la gente en el cierre.

## C-ACTOR-LICENCIA · actores con licencia (9 dic 2026)

- **Qué:** Gerencia pidió videos con «actores con licencia de un proveedor que tenga el permiso de la persona». En fal.ai están los avatares públicos de HeyGen (`heygen/avatar-6/identity-to-video`, 0,05 $ por segundo), que son personas reales con su permiso firmado.
- **Qué se hizo:** `ACTORES_PERMITIDOS`, `asegurarModeloActor` y `costoActorUsd` en `compartido/modelos.ts`, y `estacion/src/actor.ts` para pedirlos. Nada más corre; el tope por clip es el de los avatares (40 s).
- **Lo que se aprendió:** muchos actores de la lista responden «This video avatar does not support Avatar 6» (Adriana, Imelda, Fina, Carlotta, Armando, Tito, Justo) y los que sí funcionan vienen grabados en horizontal, en oficinas o terrazas de otro país: en vertical salen con franjas. Para los videos de Divoox de esta noche se usó OmniHuman 1.5 con fotos de personas inventadas en calles venezolanas, y las caras de Richard y Andrea con su permiso.
- **Cómo comprobar:** `npx vitest run pruebas/modelos.test.ts` (si se quita el freno de `asegurarModeloActor`, la prueba se pone en rojo; comprobado).
