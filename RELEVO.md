# Relevo de Motor Escenia

> Lo escribe la sesión que se cierra por tamaño; lo lee primero la sesión nueva.

## 6 dic 2026 — HECHO: piezas «Ya llegamos» sin fecha ni regalo (orden de Richard por Gerencia)

- El 12 dic a las 00:00 de Venezuela se acaba el regalo de 5 USD: todo lo que dice 5 USD o «12 de diciembre» se apaga.
  Las 10 piezas de reemplazo están en Entregas → Divoox → Videos de Divoox → «7 - Ya llegamos (desde el 12 dic)» →
  «PARA PUBLICAR» (un archivo 1080x1920 por video, numerado, con LEEME.txt: texto y a qué reemplaza).
- fal.ai dio de baja FlashTalk y Hunyuan: ahora el presentador habla con Kling Avatar v2 Standard (C-AVATAR-BAJA).
  Yuswaldo y Tucaní 3 y 4 salieron gratis reusando tramos con `persona: "ninguna"`. Costo total: unos 3,90 USD.
- Inventario de lo publicado con enlaces para archivar el 12: notas de Gerencia, «inventario-5usd-y-12dic-6dic.md».
- Programar en Metricool necesita el sí de Richard en el chat de escenia-metricool; los anuncios de Meta los programa Gerencia.

## 1 dic 2026 — HECHO: campaña de lanzamiento en TUCANÍ con Heriberto Montes, 4 videos (orden de Richard por Gerencia)

- Planes en publicidad/divoox/tucani/: plan-1-clientes-5-dolares, plan-2-clientes-envios, plan-3-mototaxistas-unete,
  plan-4-mototaxistas-heriberto (diseño pizarra SIN presentador para ahorrar; voces venezolano/venezolana; salsa,
  mambo, cumbia y vallenato). Duraciones 26,8 · 25,4 · 33,6 · 27,8 s.
- Gráficos propios en tucani/graficos/: mapa real de OSM del sur del Lago (dibujar-sur-del-lago.py: el Lago relleno,
  ríos como líneas; datos 1 dic 22:25 UTC), lista de pueblos, ficha de Heriberto (HM, EQUIPOKHX, SIN teléfono:
  hay un <!--TEL--> en equipo.html y cierre.html para ponerlo), regalo 5 $ «viaje o envío», pasos del lanzamiento
  y cierre con QR a divoox.com/join/EQUIPOKHX. Registro con EQUIPOKHX en pantallas/registro-codigo-equipokhx.png.
- Tucanizón y Caño Zancudo no están en OSM ni en la web: van en la voz y en la lista, no en el mapa. La foto de
  Bobures (Commons) NO se usa: salen niños en traje de baño.
- Entregado en Entregas → Divoox → Videos de Divoox → «6 - Lanzamiento Tucaní» (8 archivos + «Textos para
  publicar.md» + «Pueblos y fuentes.md»). Transcriptor y QR revisados; yuv420p tv. Costo: 17 ¢ de voz.
- Teléfono de Heriberto agregado (0414 832 8701, de su cuenta; aún sin confirmar por código en Divoox) en ficha,
  cierre y videos 3 y 4. EQUIPOKHX confirmado en producción por la sesión de Divoox. Tucaní se suma a la web desde Divoox.
  Publicar solo con el visto bueno de Richard, programado para el 12 de diciembre.
- 2 dic (Richard: «las caras son las que venden»): rehechos CON PRESENTADOR sin tocar voz, textos ni imágenes.
  Mototaxista (avatar de Divoox con «TUCANÍ» en la manga; NO es Heriberto, lo invita a su equipo) en los videos de
  voz de hombre (1 y 3); Maggi de cuerpo entero en los de voz de mujer (2 y 4). Avatares en
  publicidad/divoox/tucani/avatar/. Nuevo en el motor: `persona.entera` (pizarra) mete la figura completa en el
  cuadro, sin brazos cortados, achicándola si hace falta (prueba en rojo en publicidad.test.ts). Costo 76 ¢
  (FlashTalk). Reemplazados los 8 archivos (las versiones sin cara ya no existen).
- 2 dic (Gerencia): en Tucaní NO hay Carro al lanzar (Moto, Envíos y Comida). Quitado de todo: chips del mapa
  (salían en los 4), pantalla de precio de carro del video 1 (ahora la de envíos) y la voz del video 1 («pides tu
  moto desde el teléfono», parte rehecha, 0,7 ¢). Principales recomprimidos bajo 10 MB para Metricool. Publicación
  pasada a escenia-metricool con el OK de Gerencia.
- 2 dic, minutos después (Richard por Gerencia): SÍ hay carros en Tucaní. Revertido: voz «pides tu moto o tu carro»
  (la original, gratis), título, pantalla de carro y chips «Moto · Carro · Envíos · Comida». Bajo 10 MB. Publicación
  pasada a escenia-metricool con esta versión.
- 2 dic (Richard: «Maggi sale enana»): presentadores GRANDES. `persona.entera` en pizarra ahora = figura entera de
  1500 de alto (o todo el ancho si no cabe) y el teléfono se achica y se corre al lado de su cuerpo
  (personaGrande y telefonoJuntoAGrande en publicidad-diseno.ts; prueba en rojo). Mototaxista de BUSTO en el video
  1 y de CUERPO COMPLETO en el 3. Costo 35 ¢ (FlashTalk del mototaxista). Espera revisión de Gerencia; NO publicar.

## 1 dic 2026 — HECHO: videos NEGROS en WhatsApp arreglados de raíz (C-COLOR-1, orden de Richard por Gerencia)

- Causa: Remotion sacaba yuvj420p (rango completo); WhatsApp y muchos Android lo ven negro. Motor arreglado
  (estacion/src/formato-video.ts, en todos los renders + control que para si sale mal; prueba en rojo).
- Recodificados 22 entregados: Yuswaldo líneas (busto y con cuerpo, 8), equipo de Yuswaldo (4), clientes Ciudad
  Guayana (8) y campaña Meta (2). Lo anterior en «version anterior (negro en WhatsApp)» de cada carpeta. Sanos:
  El Vigía, socios (obsoletos), Docs, Ica y el tutorial en bloques.
- OJO al cortar a mano: usar estacion/herramientas/recodificar-color.sh (o COLOR_FFMPEG); `-pix_fmt yuv420p` solo
  deja el rango completo.

## 30 nov 2026, noche — HECHO: tutorial en bloques de Divoox Driver REHECHO (orden de Gerencia)

- 1 dic madrugada: corregida la frase «siempre decide una persona» → «si algo no cuadra, lo revisa una persona» (voz, sello,
  textos); color tv BT.709; 98,8 s. Lo de antes en «version anterior/30 nov (siempre decide una persona)».

- Moto nueva en las seis escenas con moto: genérica, blanca con franja roja, sin cromo ni parrilla (la roja de faro
  redondo, cromo y parrilla copiaba el modelo de la marca vetada). Escena opcional nueva «Únete al equipo de tu Gerente
  de Zona» (código de ejemplo EQUIPO01 en «Código de invitación», entra directo). Fuera «Mi línea» y «Mi equipo e
  invitaciones» del perfil; «Carlos Vera» → «Carlos Rivas». Detalle en encargos/divoox-tutorial-bloques/PRODUCCION.md.
- 98,2 s; 81 MB y WhatsApp 18,3 MB. Lo viejo en «version anterior»; cuadros en «cuadros para revisar». Costo 22 ¢.
- Espera la revisión de Gerencia antes de publicar.

## 30 nov 2026, noche — HECHO: Yuswaldo CON CUERPO del guion vigente, con costura invisible del cuello (orden de Richard por Gerencia)

- El aprobado por el dueño sigue igual: «video lineas para Yusbaldo» (busto, invitación + lanzamiento). NO se tocó.
- Versión con cuerpo del MISMO guion: plan publicidad/divoox/yuswaldo/plan-equipo-lineas-cuerpo.json
  (`trabajo_de: plan-equipo-lineas`, misma voz; su persona en personas-plan-equipo-lineas-cuerpo.json).
- Cuello rehecho con estacion/herramientas/cabeza-sobre-cuerpo.mts (costura invisible: sin halo, su cuello prolongado
  dentro de la camisa, la camisa solo si es negra sin color). Figura: avatar/yuswaldo-real/cuerpo-real.png (la de
  ayer quedó como cuerpo-real-v2-29nov.png). Medidas del montaje: 0.57 360 154 760 285 615 990 400,150,800,790 575.
- Revisado: cuello cada medio segundo en los dos tramos hablando (40 cuadros), antes y después; QR leído en los cuatro.
- Entregado en «video lineas para Yusbaldo/con cuerpo (para revisar)»: principal 34,2 s (17 MB; WhatsApp 3,5 MB) y
  30 s (14 MB; WhatsApp 3,1 MB), más tres imágenes del cuello. Costo 43,4 ¢ (FlashTalk). Espera visto bueno de Richard.
- 30 nov, noche (Gerencia): la V del pecho tenía relleno liso (plástico) y había un filo celeste junto al cuello de
  la camisa (borde verdoso de su camisa original). Arreglado en la herramienta (grano fino de su cuello, sombra hacia
  la tela, sin borde celeste), re-animado (43,4 ¢) y reemplazado; lo anterior en «con cuerpo (para revisar)/version
  anterior». Revisado cada medio segundo. Richard autorizó publicarlo «si sale bien»: escenia-metricool lo programa el
  miércoles 2 dic en las 4 redes (el de busto salió el 30 nov).
- 30 nov, más tarde (Richard): las manos tenían manchas claras («se le cae la pintura»). Tono de piel rehecho en la
  herramienta (luz propia + color de la cara, zona con borde suave), re-animado (43,4 ¢) y reemplazado; lo anterior
  en «version anterior (manos manchadas)». Manos revisadas cada medio segundo. Metricool en PAUSA hasta que Gerencia
  lo revise (avisado a escenia-metricool).

## 30 nov 2026 — HECHO: piloto de CAMPAÑA META «Se acabó el regateo» (orden de Richard por Gerencia)

- Encargo del especialista: Entregas → Divoox → Videos de Divoox → «5 - Campana Meta clientes» → ENCARGO-videos-campana.md.
  Molde nuevo en el motor: estacion/src/campana.ts + remotion/Campana.tsx (docs/CAMPANA.md). 9:16 y 4:5, 21,1 s.
- Presentador: el avatar de Richard (hombre de rizos y lentes). Foto base única avatar/presentador-9x16.png en
  publicidad/divoox/campana-meta/ (su pared real extendida hacia arriba; quitarle el fondo dejaba halo en el pelo).
  FlashTalk con la voz entera + mejorador a 1080p; cara comparada cuadro a cuadro: igual.
- Voz nueva de HOMBRE («venezolano»): el original 2 era de mujer. Plan base clientes-guayana/plan-2-campana.json.
- QR a Google Play con utm de Meta (herramientas/hacer-qr.swift); leído en los dos finales. SIN teléfono: Divoox no
  publica uno oficial. Costo: 47 ¢ (voz 3,3 ¢, FlashTalk 32,3 ¢, mejora 11,6 ¢).
- **Espera la aprobación de Richard.** Después, los otros tres con el mismo molde: plan base con voz «venezolano»
  y partes nuevas (gancho del encargo), plan de campaña, `--paso presentador`, `--paso armar`, revisar y entregar.
- Para Gerencia (no es de Escenia): la página de contacto de divoox.com dice «Divoox es una startup de reparto».

## 30 nov 2026 — HECHO: cierre de LANZAMIENTO en los cuatro de clientes y en el de Yuswaldo (orden de Richard por Gerencia)

- «Nos vemos el doce de diciembre» sonaba a evento cara a cara. Clientes: voz del cierre «Descarga Divoox hoy, crea tu
  cuenta y ten listos tus cinco dólares. ¡Lanzamiento el doce de diciembre en Ciudad Guayana!»; cuadro final con logo,
  insignia de Google Play y graficos/pasos-lanzamiento.png (1 Descárgala hoy · 2 Crea tu cuenta · 3 Tus 5 $ listos ·
  LANZAMIENTO 12 DE DICIEMBRE · Ciudad Guayana; hecho con Chrome sin cabeza, fondo transparente). `cierre.lineas: []`.
  Duraciones nuevas: 19,9 · 20,2 · 21,0 · 20,5 s. Lo viejo en «version anterior (nos vemos)». Costo 4,8 ¢.
- Los borradores de Metricool tienen los videos VIEJOS: hay que cambiarlos antes de programar (avisado a Gerencia).
- Yuswaldo: última frase «Únete a mi equipo antes del lanzamiento del doce de diciembre en Ciudad Guayana.»; cierre
  «Únete a mi equipo / Lanzamiento: 12 de diciembre / en Ciudad Guayana». Principal 34,2 s; corto 30,0 s (0–3,6 y
  4,87–31,2 s). El tramo 2 del presentador salió recortado gratis y SIN difuminar: se le pasó difuminar-busto.sh.
  Costo 0,8 ¢. Transcriptor y QR revisados en todos.
- Planes viejos guardados en cada trabajo/ como *-nos-vemos.json (y su voz como *-voz-nos-vemos.json).

## 30 nov 2026, madrugada — HECHO: video de líneas REHECHO como invitación al equipo de Yuswaldo (orden de Richard por Gerencia)

- El de «Mi línea» (código propio, aceptar o rechazar, sacar gente, aviso al líder) está ELIMINADO: contradice
  ~/Gerencia/MODELO-GERENTE-DE-ZONA.md (fuente única). Plan viejo: plan-lineas-MODELO-ELIMINADO.json (no usar).
- Plan nuevo: publicidad/divoox/yuswaldo/plan-equipo-lineas.json. Guion: «¿Tienes o trabajas en una línea de taxi o
  de mototaxi en Guayana? Esto es para ti. / Soy Yuswaldo Silva, Gerente de Zona de Divoox en Puerto Ordaz y San
  Félix. / El doce de diciembre llega Divoox, y te invito a unirte a mi equipo. / Descarga Divoox Driver, crea tu
  cuenta y pon mi código de equipo. / O escanea mi QR, o escríbeme al 0412 1817 669. Yo te atiendo y te ayudo con el
  registro. / ¡Nos vemos el doce de diciembre en Ciudad Guayana!»
- Pantallas: mapa, ficha de Yuswaldo (graficos/equipo.png), llegamos, registro con EQUIPOYBH escrito en «Código de
  invitación» (pantallas/registro-codigo-equipoybh.png, hecha sobre la captura real) y «Ya puedes trabajar».
- Presentador: su BUSTO (la foto, cara intacta), con hombros y borde de abajo difuminados después de quitar el verde
  (estacion/herramientas/difuminar-busto.sh; los originales quedan como *-sin-difuminar.webm). OJO: si se vuelve a
  correr `--paso avatar`, el WebM se regenera sin difuminar: correr otra vez la herramienta antes de `--paso armar`.
- Revisado: transcripción completa (teléfono cifra por cifra, «12 de diciembre» dos veces), cuadros, hombros, unión
  del corto, QR leído en los cuatro; guion revisado contra el modelo (ninguna palabra prohibida).
- Entregado: principal 32,4 s y corto 29,3 s (sin «Esto es para ti»), con WhatsApp, y «Textos para publicar.md»
  nuevo. Todo lo anterior en «DESCARTADO - modelo de lineas eliminado». Costo: 48 ¢ (voz 4,7 ¢, FlashTalk 43,4 ¢,
  transcripción menos de 1 ¢).

## 29 nov 2026, noche — HECHO: Yuswaldo CON CUERPO en el video de líneas (orden directa de Richard)

- Al dueño no le gustó el busto de la foto animada: pidió un cuerpo. Se hizo así, sin tocar su cara: Seedream edit
  (3 ¢ cada una, dos pruebas) genera un cuerpo con la camisa negra de Divoox y manos juntas (le cambia la cara, como
  siempre); se borra la cabeza generada y se le pega encima la cabeza ORIGINAL de su foto (sin fondo, escala 0,57,
  orejas y ojos alineados, cuello con borde suave, nada de la camisa verde), con el cuello negro de la camisa
  generada por delante. Resultado: avatar/yuswaldo-real/cuerpo-real.png (recortado a las manos), encuadre «cuerpo».
- Revisado: cara lado a lado con la foto (la misma), labios con cada sílaba, QR leído en los cuatro, cuadros.
- Entregado: principal 50,7 s (21 MB; WhatsApp 4,4 MB) y corto 32,1 s (12 MB; WhatsApp 2,7 MB). El de busto quedó
  en «version solo la cara (busto)». La figura sola: material Yuswaldo → yuswaldo-con-cuerpo.png.
- Costo de este paso: 32,5 ¢ (dos cuerpos 6 ¢ + FlashTalk 26,5 ¢). Con el busto anterior, la cara real costó 59 ¢.
- 29 nov, más tarde: Richard vio un brillo/franja naranja a los lados del cuello (el cuello del cuerpo generado se
  asomaba). Arreglado con estacion/herramientas/cabeza-sobre-cuerpo.mts (piel del cuerpo al tono de su cara, su piel
  dentro del cuello de la camisa, sin puntos de pared bajo la barbilla). Re-animado (26,5 ¢) y reentregados los cuatro.
  Cuadros del cuello antes y después revisados en los cinco momentos de su captura; QR leído en los cuatro.
- Técnica para cualquier cliente que pida «su cara con cuerpo»: docs/PUBLICIDAD.md, sección «Cara real con cuerpo».

## 29 nov 2026, noche — HECHO: video de líneas con la CARA REAL de Yuswaldo (orden de Richard por Gerencia)

- El presentador es ahora Yuswaldo de verdad: su foto (avatar/yuswaldo-real/frente.png, fuera de git) con su camisa
  verde, sin fondo (quitar-fondo, gratis) y animada con FlashTalk. NO se usó Seedream para la camisa negra: estropea
  caras (memoria «caras sin retoque»). La foto es de busto: encuadre «medio» con `corte: 0.9`.
- Sale hablando de 0 a 11,6 s (mapa, «Soy Yuswaldo Silva», chat y listas) y en «Suma tu línea» (39,5–41,1 s).
  Durante las pantallas de la app va `"persona": "ninguna"`: no hay pose señalando sin deformar la cara y su busto
  taparía las capturas. Plan anterior guardado en trabajo/plan-lineas/plan-lineas-antes-cara-real.json.
- Revisado: cara lado a lado con la foto (igual), labios con cada sílaba y cerrados en las pausas, QR leído en los
  cuatro (EQUIPOYBH). Voz sin tocar (la misma ya pagada). Costo nuevo: 26,5 ¢ (FlashTalk 13,2 s).
- Entregado: principal 50,7 s (21 MB; WhatsApp 4,5 MB) y corto 32,1 s (12 MB; WhatsApp 2,7 MB) en «video lineas para
  Yusbaldo»; los anteriores en «version con presentador anterior». Quitada la línea del presentador inventado en
  «Textos para publicar.md». Ojo zsh: los tramos del corto se cortan con `bash -c` (zsh no separa «0 2.97»).

## 29 nov 2026, noche — HECHO: «Así va a funcionar tu línea» adaptado a Yuswaldo (orden de Richard por Gerencia)

- Comercial nuevo para dueños y jefes de líneas de taxi y mototaxi de Guayana; habla Yuswaldo («Soy Yuswaldo Silva,
  Gerente de Zona…»). Plan publicidad/divoox/yuswaldo/plan-lineas.json (diseño «pizarra», voz «venezolano», cumbia).
  El video del equipo de Yuswaldo NO se tocó (su trabajo y su plan quedan iguales).
- Pantallas REALES de «Mi línea» en Divoox Driver (Entregas → Divoox → linea-para-lideres): en lineas/pantallas/.
  Dos retoques: la ciudad de ejemplo «El Vigía» pasó a «Puerto Ordaz», y el QR de la captura (apuntaba a localhost)
  se cambió por uno a https://divoox.com/join/EJEMPLO01, que responde 200. El «antes» (chat y lista a mano) es un
  gráfico propio sin marcas (lineas/graficos/caos.html).
- Entregado en Entregas → … → «3 - Gerente de Zona» → «video lineas para Yusbaldo»: principal 50,7 s y corto 32,1 s,
  con sus versiones de WhatsApp y «Textos para publicar.md». QR leído en los cuatro (EQUIPOYBH). Transcriptor: texto
  completo y «12 de diciembre» en las dos versiones. Costo: unos 30 ¢ (voz 8,5 ¢, avatar 21 ¢, transcripciones 1 ¢).
- El corto se cortó a mano del principal (tramos 0–2,97, 4,04–8,55, 14,42–20,17, 24,82–29,2, 33,88–39,42 y 41,08–49,8 s).

## 29 nov 2026, noche — HECHO: mapa REAL de OpenStreetMap en el video de Yuswaldo (orden de Richard, reclamo de los dueños)

- Las tomas «Hola, Guayana» y «llega Divoox a» muestran ahora graficos/mapa.png: datos de OpenStreetMap bajados
  por Overpass el 30 nov 2026 00:17–00:21 UTC (zona 8,18–8,42 N, 62,50–62,90 O; encuadre 62,61–62,79 O), negro y
  rojo, Orinoco al norte, Caroní entre Puerto Ordaz y San Félix, puentes Angosturita, Caroní y Macagua (están así
  en OSM), «© OpenStreetMap». Las fotos de cada ciudad siguen en las tomas siguientes (lo que pidió Yuswaldo).
- Mapa solo: Entregas → … → «3 - Gerente de Zona» → «material Yuswaldo» → mapa-real-osm.png.
- Reemplazados los cuatro de «video para Yuswaldo»: principal 30,5 s (22,7 MB; WhatsApp 3,7 MB) y corto 15,7 s
  (10 MB; WhatsApp 1,7 MB). QR leído en los cuatro. Costo nuevo: cero. La voz no se tocó.
- El afiche de Yuswaldo no cambió: es su archivo, no sale en el video y su silueta gris no es nuestra.
- Herramienta: estacion/herramientas/mapa-osm/ (LEEME). Datos guardados en graficos/osm-datos/.

## 29 nov 2026, noche — HECHO: cuatro videos para conseguir CLIENTES en Ciudad Guayana

- Entregados en Entregas → Divoox → Videos de Divoox → «4 - Clientes Ciudad Guayana», cada uno con su versión de
  WhatsApp y los textos de Facebook e Instagram («Textos para Facebook e Instagram.md»):
  1 «Tu primer viaje va por nosotros» 16,9 s (voz Daniel), 2 «Se acabó el regateo» 16,8 s (voz venezolana),
  3 «Viaja tranquilo» 17,6 s (Daniel), 4 «¿Se te quedó algo?» 17,0 s (venezolana). Costo: unos 2,5 ¢ de voz cada uno.
- Planes en publicidad/divoox/clientes-guayana/plan-*.json (diseño «pizarra» sin persona). Los cuatro dicen los 5 $
  de bienvenida. La tarjeta del regalo es un gráfico propio (graficos/regalo.html): no hay captura real del saldo de
  5 $ en la app; la vieja «primer viaje gratis» NO se usa. Se evitaron las capturas con el dibujo de vespa.
- **Solo Google Play en el cierre:** la app de clientes NO está en App Store (búsqueda de Apple vacía el 29 nov).
- Transcriptor (Scribe) leyó «5 dólares» y «12 de diciembre» en los cuatro (C-VOZ-CIFRAS).
- 30 nov (Gerencia): en el video 2 el tramo «PRECIO FIJO» mostraba la pantalla de envíos; se cambió por la de pedir
  carro con la flecha en el precio y se rearmaron las dos versiones (voz sin tocar, 0 $). No se publican todavía.
- 30 nov (orden de Richard por Gerencia): cierre nuevo en los cuatro. La voz dice «¡Nos vemos el doce de diciembre en
  Ciudad Guayana!» y en pantalla va «¡Nos vemos el 12 de diciembre / en Ciudad Guayana!» en lugar de la fecha y
  «Puerto Ordaz y San Félix» (una sola fecha). Solo se rehízo la última parte de la voz. Duración nueva: de 17,7 a 18,6 s.
- Pendiente de fuera: cuando la app de clientes salga en App Store, se agrega su insignia y se rearma gratis
  (`--paso armar`). Una captura real de la pantalla del saldo de 5 $ mejoraría el video 1.

## 29 nov 2026, noche — (YA HECHO, ver arriba) cuatro videos para conseguir CLIENTES en Ciudad Guayana (orden de Richard por Gerencia)

La sesión anterior pasó el tope de tamaño y no lo tomó. El video de Yuswaldo quedó CERRADO (a Richard le gustó).

- **Plan completo (leerlo entero):** Documentos → Entregas → Divoox → Videos de Divoox → «4 - Clientes Ciudad
  Guayana» → «Plan de videos para clientes.md».
- Cuatro videos verticales de 15 a 20 s para pautar en Facebook e Instagram, con pantallas reales de la app de
  clientes y fotos reales con licencia (nunca IA para lugares reales, C-LUGAR-REAL). Las fotos de Puerto Ordaz y
  San Félix ya están, con su licencia, en publicidad/divoox/yuswaldo/graficos/fotos/. El momento `lento` mueve una
  foto despacio dentro del teléfono.
- Cada uno lleva su versión de WhatsApp (720×1280, crf 26) y sus textos para Facebook e Instagram.
- Solo se mencionan las promociones que ya existen: nada de «cada 10 carreras» ni de referidos.
- Se revisan las cifras y las fechas con el transcriptor («doce de diciembre», «cinco dólares»; C-VOZ-CIFRAS).
- Se guardan en esa misma carpeta. El reporte a Gerencia lleva la duración, el peso y el costo de cada uno.
- Base para copiar: plan publicidad/divoox/yuswaldo/plan-equipo-v2.json (diseño «pizarra», voz «venezolano»).
  Marca vetada C-MARCA-1 siempre.

## 29 nov 2026, noche — HECHO: fotos reales de Ciudad Guayana en el video de Yuswaldo (orden de Richard por Gerencia)

- El encargo del mapa de OpenStreetMap quedó reemplazado: Yuswaldo pidió los íconos reales de la ciudad.
- **Fotos reales de Wikimedia Commons, ninguna de IA** (licencias en publicidad/divoox/yuswaldo/graficos/fotos/LICENCIAS.md
  y en Entregas → «video para Yuswaldo» → «fotos y licencias»):
  - Puerto Ordaz: «Panorámica aérea de ciudad Guayana», de Heribert Dezeo, CC BY-SA 3.0 (vista desde arriba).
  - San Félix: atardecer frente al terminal de chalanas de San Félix, de Josexplosivo, CC BY-SA 3.0. No hay en
    Commons una foto aérea de San Félix con licencia; el Orinokia, Alta Vista, el puente y La Llovizna no se usaron
    porque o no hay foto libre o no se pudo confirmar de qué lado del Caroní quedan.
- Dos tomas con movimiento lento (momento `lento` nuevo del diseño «pizarra») y el rótulo de cada ciudad en su
  foto, con el crédito del autor en pequeño. Pantallas graficos/llegamos.html y san-felix.html.
- Los cuatro archivos reemplazados: principal 30,5 s, corto 15,7 s y sus versiones de WhatsApp. QR leído en los
  cuatro. Costo nuevo: cero. El mapa hecho por IA se mandó a la papelera.
- Arreglo del motor (C-IMAGEN-FRESCA): una imagen cambiada con el mismo nombre ya no sale vieja en el video.
  Candado C-LUGAR-REAL: un lugar real se muestra con fotos reales con licencia, nunca con IA.

## 29 nov 2026, noche — REEMPLAZADO (ver arriba): mapa REAL de Ciudad Guayana en el video de Yuswaldo (orden de Richard)

La sesión anterior pasó el tope y no lo tomó. Lo reclaman los dueños.

- **Qué:** cambiar el mapa hecho por IA (publicidad/divoox/yuswaldo/graficos/mapa-guayana.png) por uno con datos REALES
  de OpenStreetMap (datos u teselas vectoriales; nada dibujado por IA), con «© OpenStreetMap» pequeño y legible.
- **Estilo:** negro y rojo de Divoox. Se ven el Orinoco al norte y el Caroní separando Puerto Ordaz (oeste) de San
  Félix (este), los puentes reales sobre el Caroní (Angosturita y Puente Caroní: comprobarlo en los datos) y los dos
  nombres en su lugar.
- **Dónde sale:** graficos/llegamos.html → llegamos.png (pantalla «¡Llegamos a Guayana!» de los momentos 1 a 3 del
  plan plan-equipo-v2.json). Las señales del momento «Puerto Ordaz y» apuntan a los nombres en fracciones de esa
  pantalla: hay que moverlas al lugar nuevo de cada nombre. Revisar también si «Afiche lanzamiento 12 dic.jpg» (carpeta
  material Yuswaldo) usa el mapa.
- **Cómo rearmar sin pagar:** cambiar la imagen, correr `--paso avatar` (reusa todo, 0 $) y `--paso armar` desde
  estacion/. El corto se corta a mano del principal con ffmpeg: tramos 0–4,85 s, 15,5–18,75 s y 21,18–28,7 s (los
  tiempos salen de voz.json). WhatsApp: escala 720×1280, crf 26. La voz NO se toca (ya dice «doce»).
- **Entrega:** reemplazar con los mismos nombres los cuatro archivos de «video para Yuswaldo», no dejar versiones
  viejas ni en el motor, comprobar el QR (estacion/herramientas/leer-qr.swift), dejar el mapa solo en
  Entregas/Divoox/Videos de Divoox/3 - Gerente de Zona/material Yuswaldo/mapa-real-osm.png y reportar a la sesión
  «Gerencia (relevo 29 nov noche)» con la fuente exacta (zona y fecha de descarga) y la duración de cada video.

## 29 nov 2026, tarde — relevo de la sesión «video de Yuswaldo con correcciones»

- **Video del equipo de Yuswaldo REHECHO** con las correcciones de Richard y entregado en «video para Yuswaldo»
  (reemplazados los cuatro archivos). Principal de 29,9 s (19 MB; WhatsApp 4 MB) y corto de 15,4 s (8 MB; WhatsApp
  2 MB). QR leído en los cuatro (C-QR-1). Plan publicidad/divoox/yuswaldo/plan-equipo-v2.json, diseño «pizarra»:
  presentador señalando (avatar/senala-1.png, Seedream edit, cara comparada), teléfono grande, señales que laten y la
  moto genérica que llega al pin (C-PIZARRA-2). Costó unos 0,47 $ (voz 5 ¢, avatar 42 ¢, poses 12 ¢).
- **Voz «venezolano» del banco = Daniel** (caraqueño, mediana edad), muestra subida al panel. «hoy» ya no suena
  «oyi» (C-VOZ-HOY) y las partes de voz llevan firma (C-VOZ-FIRMA). Commit publicado en main.
- **Arreglos de Gerencia (noche):** la flecha de «Gerente de Zona» ya llega de lado (no tapa el nombre) y la voz
  decía «el 2 de diciembre»: era la aceleración del ritmo, no una cifra perdida (C-VOZ-CIFRAS). Los cuatro archivos
  están reemplazados (principal 30,5 s, corto 15,7 s) y se borraron las copias viejas del motor.
- **Pendiente técnico:** `--paso cuadros` devuelve cuadros repetidos; se revisa armando con personas `quieta`.
- El corto se corta a mano del principal (partes 1, 4 y 5) con ffmpeg; está anotado en el plan de trabajo.

## 29 nov 2026, tarde — relevo de la sesión «Gerente de Zona y Yuswaldo»

La sesión pasó el tope de tamaño. Lo que quedó:

- **Video del equipo de Yuswaldo: HECHO y reportado a Gerencia.** Principal de 30,9 s y corto de 15,3 s, más sus
  versiones de WhatsApp y los textos para redes. Están en Entregas → Divoox → Videos de Divoox → «3 - Gerente de Zona» →
  «video para Yuswaldo». El plan está en publicidad/divoox/yuswaldo/plan-equipo.json, fuera de git. El QR se comprobó
  con estacion/herramientas/leer-qr.swift (C-QR-1). Costó unos 34 ¢. Falta que Gerencia lo revise y se lo pase a Yuswaldo.
- **Motor:** voz nueva «venezolano» (hombre maduro) en el banco, con su muestra subida al panel. La voz dice «dívuks»
  sola: en los planes se escribe «Divoox» (C-VOZ-DIVOOX). Todo publicado (commit d02a793).
- **Comercial «Buscamos al Gerente de Zona»: SIGUE SIN PRODUCIRSE.** Richard aprobó el tono de la versión amable y
  pidió que el local sea un plus, no un requisito («¡mucho mejor!»). Ya está en «Guion para discutir - version amable.md»,
  en la carpeta «3 - Gerente de Zona». Richard preguntó qué pantallas llevaría: se le propusieron once tomas, con lupa
  sobre caras, mapa que se llena, credencial con chulito azul, capturas reales, red de caritas que crece, QR escaneado
  y formulario que se envía. Falta que apruebe las pantallas y las preguntas del formulario de postulación. Después se
  le hacen oír dos voces cálidas y la música alegre antes de gastar.
- PENDIENTES.md ya marca RETIRADOS el comercial de líneas y su video, y «Así arrancamos» para rehacer.

## 29 nov 2026 — relevo de la sesión larga de Divoox (redes, tutorial y marca vetada)

La sesión pasó el tope de tamaño. No tomó el encargo nuevo; queda para la sesión limpia.

### Encargo que espera (orden de Gerencia, 29 nov)

Retirar el comercial de socios para líneas y hacer el comercial «Buscamos al Gerente de Zona de Divoox».

- El encargo completo está en Documentos → Entregas → Divoox → Videos de Divoox → «3 - Gerente de Zona» →
  «Encargo para Escenia - comercial Gerente de Zona.md»: antes y ahora, guion toma por toma, voz y especificaciones.
- Tres piezas en español y en inglés: la principal de 45 s, la corta de 15 s y el caso real en formato Presentador,
  que espera su grabación.
- Tope de 1 USD en total; las imágenes no pueden pasar de 0,05 USD cada una.
- La marca vetada sigue prohibida (C-MARCA-1 en docs/CANDADOS.md).
- Lo viejo no se borra:
  - el comercial de socios se marca RETIRADO en PENDIENTES.md;
  - se cancela el rehacer de video-lineas;
  - se revisa «Así arrancamos» por menciones de líneas.
- Al terminar, reporte de dos líneas a Gerencia. Gerencia revisa antes de publicar.

### ALTO: Richard quiere discutir el guion antes de producir (29 nov, mandan sobre todo lo de abajo)

- **No se produce nada** (ni voz, ni imágenes, ni render) hasta que Richard apruebe el guion punto por punto en la
  sesión nueva.
- **Sin montos ni porcentajes en el comercial.** Se dice «ganas un porcentaje de cada venta de saldo y un porcentaje
  de lo que genera tu equipo», sin el diez ni el quince. Esto cambia el encargo de Gerencia, que decía «se dice tal
  cual».
- **El cierre es un formulario serio de postulación, no WhatsApp.** La persona llena los datos que Divoox necesita
  saber; por ejemplo, si tiene oficina propia. El formulario vive en la página de Divoox y lo construye la sesión de
  Divoox. Las preguntas del formulario y su dirección se acuerdan con Richard. El comercial muestra esa dirección
  cuando esté publicada.
- Los ajustes de abajo siguen en discusión, no aprobados. El punto del quince por ciento y el del WhatsApp ya no
  aplican.

### Ajustes al guion propuestos (respuesta a Richard, 29 nov)

El cargo se queda como «Gerente de Zona» (en inglés, «Zone Manager»). Richard preguntó si era mejor «Gerente de
Operaciones»: no, porque suena a empleo con sueldo y atrae a quien busca trabajo, no a un empresario.

1. **Voz del 15 %, más precisa:** «el quince por ciento de lo que Divoox gane con tu equipo, durante doce meses». Es
   lo aprobado en la sección 2.3. «Lo que genere tu equipo» se puede entender como el total de los viajes.
2. **Toma 8, una línea de filtro:** «No es un empleo: es tu negocio con Divoox», junto a la lista de chulitos. Separa
   al empresario del que busca sueldo, sin prometer ganancias.
3. **Cierre:** en vez de «toca el botón», que no sirve en una publicación normal, decir «Escríbenos por WhatsApp y
   cuéntanos qué has construido». El número sigue sin leerse en voz.
4. **El caso real de Puerto Ordaz** es la pieza más fuerte. Cuando llegue la grabación, va primero en la campaña.

### Lo que dejó hecho esta sesión (22–24 nov)

- **Tutorial en bloques «Cómo crear tu cuenta en Divoox Driver»:** publicado en YouTube (Divoox), Facebook, Instagram y
  TikTok. Instagram quedó sin texto: Business Suite no deja editarlo, y Richard tiene que pegarlo desde la app.
- **Marca vetada (C-MARCA-1):**
  - la lista vive en compartido/marcas-vetadas.ts y tiene su prueba;
  - el motor tiene una herramienta para cambiar un renglón de una captura (estacion/herramientas/cambiar-renglon.py);
  - los tres comerciales de El Vigía se rehicieron con «Moto: Roja».
- **Publicaciones de El Vigía:**
  - el de Jehová Jireh se reprogramó con la versión corregida;
  - «Así arrancamos» (24 nov) recibió su texto, que faltaba.
- **Next.js** pasó a 16.4.6 por cuatro avisos de seguridad.
- Todo está publicado y en verde.

### Lo que espera a Richard (también en PENDIENTES.md)

- Decidir si se cambian los dos comerciales de El Vigía que ya estaban publicados con la marca. Las versiones
  corregidas y sus textos están listos en la LISTA PARA SUBIR.
- Pegar el texto del tutorial en Instagram.
- Decidir el piloto de microdramas: Laboratorio AI dejó su investigación del 24 nov.

### Reglas nuevas que la sesión nueva tiene que saber

- Cada video de Divoox va a YouTube, Facebook e Instagram y TikTok. TikTok es la cuenta de Caprichoso TV, que ya
  estaba abierta en Chrome.
- Antes de dar por publicada una pieza, se comprueba que salió con su texto.
