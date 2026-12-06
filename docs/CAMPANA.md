# Versión de campaña de un anuncio (Meta: Reels, Stories y feed)

Encargo del especialista de campañas de Divoox (30 nov 2026): versiones para anuncios pagados de los cuatro
videos de clientes de Ciudad Guayana, con **una cara humana que dé confianza**, como comercial de marca.
El encargo completo está en Documentos → Entregas → Divoox → Videos de Divoox → «5 - Campana Meta clientes».

## El molde

| Tramo                         | Qué se ve                                                                                                                                                                                                                                                                                                                       |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 0 → fin del gancho (unos 2 s) | El presentador a pantalla completa. El gancho arriba en dos bloques, sin tocarle la cara. El primer cuadro ya trae cara y gancho (es la miniatura).                                                                                                                                                                             |
| Pantallas                     | El teléfono con las capturas reales (las del anuncio original), una cada 1,1 a 3 s, acercándose despacio (4,5 %), con sus señales. El presentador sigue hablando en un círculo abajo a la izquierda con borde rojo. Subtítulos de 2 o 3 palabras con la clave resaltada, a la derecha del círculo y encima de la zona de abajo. |
| Llamado                       | El presentador a pantalla completa otra vez: «Descárgala hoy / en Google Play» y «Lanzamiento / 12 de diciembre»; cada línea se enciende cuando la dice (ese texto es el subtítulo de ese tramo).                                                                                                                               |
| Cierre (4,5 s)                | Quieto: logo, los tres pasos con la fecha, el QR a Google Play con la marca de Meta, «Escanea y descárgala» y la insignia oficial. Todo dentro de la zona segura (9:16: libres 250 px arriba y 400 abajo). La música sube.                                                                                                      |

- **Corte con golpe de zoom** (5 cuadros) y un whoosh solo al pasar del gancho a las pantallas; ningún otro efecto encima de la voz.
- **Audio:** la música baja a 0,1 mientras se habla (unos 18 dB bajo la voz) y sube en el cierre. La entrega
  sale a −14 LUFS con pico máximo de −1,5 dBTP (loudnorm en dos pasadas), AAC 48 kHz.
- **Entrega:** 9:16 (1080×1920) y 4:5 (1080×1350), H.264 30 fps a 10 Mbps. En 4:5 el cuadro del presentador
  sube 235 puntos para que su cabeza quede bajo el texto.

## El presentador

- Una sola foto base para los cuatro videos: `publicidad/divoox/campana-meta/avatar/presentador-9x16.png`
  (fuera de git). Sale de la vista grande del avatar que mandó Richard, **sin tocarle la cara**: se recortó,
  se escaló a 1080 de ancho y se **extendió su pared real hacia arriba** (color de la pared por columna,
  suavizado) para dejar sitio al gancho. No se le quitó el fondo: el recorte del pelo rizado dejaba un halo claro.
- Habla con FlashTalk (2 ¢/s, la voz entera) y se mejora a 1080p con el mejorador de ByteDance (0,72 ¢/s).
  El círculo y la pantalla completa usan el mismo clip. La cara del círculo se ubica sola (Vision).
- El presentador es hombre: la voz es la «venezolano» del banco (la de los videos 1 y 3 originales).

## Cómo se hace (desde `estacion/`)

1. Plan base (voz, colores, música, cierre): copia del plan de Publicidad con `voz: "venezolano"` y las
   partes nuevas (gancho, cuerpo, regalo, llamado). `npx tsx src/publicidad.ts <base> --paso voz` y se
   revisa con el transcriptor (cifras y fecha, C-VOZ-CIFRAS).
2. Plan de campaña en `publicidad/divoox/campana-meta/plan-*.json`: `base`, `archivo`, `foto`, `gancho`,
   `llamados` (cada uno con su `frase`), `escenas` (`frase`, `imagen`, `titulo`, `senales`), `qr`, `qr_texto`,
   `cola_ms`. Las frases se buscan enteras en la voz (`campana-plan.ts`, prueba `pruebas/campana-plan.test.ts`).
3. `npx tsx src/campana.ts <plan> --paso presentador` (paga FlashTalk y la mejora; no paga dos veces).
4. `npx tsx src/campana.ts <plan> --paso cuadros --en 0,2500,9000` para revisar sin armar, y
   `--paso armar` para los dos formatos. Salen en `publicidad/divoox/campana-meta/entregas/`.
5. Antes de entregar: QR leído en los dos formatos (`herramientas/leer-qr.swift` sobre un cuadro del cierre),
   cuadros revisados (nada sobre la cara), cara del clip comparada con la foto, transcripción y volumen.

El QR se hace con `herramientas/hacer-qr.swift` (CoreImage, gratis, nivel L para menos módulos).

## Presentadora de pie y formato horizontal (Camila, 2 dic 2026)

- `figura` en el plan: la persona de cuerpo entero SIN fondo, ya hablando (WebM con alfa). Sale grande y de pie
  en el gancho y el llamado (con el texto arriba en vertical y a la derecha en horizontal) y, en las pantallas,
  a un lado del teléfono y detrás de él (su mano queda tapada, como quien lo presenta). Sin círculo.
- Cómo se hace la figura: plan base de Publicidad con `avatar` (la foto PNG sin fondo) → `publicidad.ts --paso
avatar` (FlashTalk sobre verde, 2 ¢/s) → mejorar el verde a 1080p (`avatar-mejorar`, 0,72 ¢/s) → `quitarCroma`
  a 1600 de alto → alargar un segundo el último cuadro (que no se vaya antes del cierre).
- `--formatos 9x16,16x9`: el 16:9 (1920×1080) pone a la persona a la izquierda, el teléfono al centro y los
  subtítulos a la derecha; el cierre en dos columnas (logo y pasos | QR y Google Play).
- Primer uso: «Camila presenta Divoox» (plan `publicidad/divoox/campana-meta/plan-camila.json`), 22,6 s, 51 ¢.

## Fondo de lugar real «caminando» (Camila, 6 dic 2026)

- Richard: «el fondo es oscuro y no se nota que se desplaza». En el plan, `escenario: { imagen, cx: 540, movimiento:
"caminar", credito }`: la foto real (Commons, con licencia) va detrás de la presentadora; la calle se aleja despacio a
  lo largo de TODO el video (escala 1,34 → 1,14), se desliza de lado (140 px) y se mece un poco al ritmo del paso.
- El crédito de la foto sale chico abajo a la derecha (CC BY-SA lo pide). Licencias en
  `publicidad/divoox/campana-meta/graficos/fondos/LICENCIAS.md`.
- Primer uso: «01 Ya llegó Divoox» (avenida de Alta Vista Sur, Puerto Ordaz) y «08 ¿Tienes que mandar algo?» de Tucaní
  (calle de Jají, Mérida: de Tucaní no hay fotos libres y no se dice que sea Tucaní). Costo: 0 $.
