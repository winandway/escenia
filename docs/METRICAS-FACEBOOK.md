# Métricas de Facebook de Divoox: qué se puede leer y qué falta

4 de diciembre de 2026. Pedido por Richard: «quiero tener una sesión que revise las métricas de Facebook, que
navegue en Facebook y me traiga información de cómo va».

## Lo que hay conectado

- **Metricool** (plan Starter, MCP oficial) tiene la marca **Divoox** (`divooxapp`), id de marca **8431350**,
  zona horaria **America/Detroit**, con estas redes: Facebook (página 843513949357555), Instagram, LinkedIn,
  TikTok y YouTube.
- El **navegador de la app** (la herramienta `browser`) va y viene y hoy no sostenía la conexión. **Ya no hace
  falta:** desde el 4 dic 2026 se entra a Ads Manager por el Chrome de Richard, con un permiso que se dio una vez
  (ver «Cómo se entra a Ads Manager» al final). Las métricas de página siguen saliendo del MCP de Metricool.

## Lo que NO está conectado: Meta Ads

- La analítica de **Meta Ads** en Metricool responde **cero y sin campañas** en las tres marcas (Divoox,
  Caprichoso TV, Windoce), en cualquier rango de fechas. Eso significa una de dos, y hay que distinguirlas:
  1. la cuenta publicitaria **no está conectada** a Metricool, o
  2. está conectada y **no hay ninguna campaña con gasto** en el periodo.
- Mientras siga así, **no se puede informar gasto, alcance pagado, CPM, CTR ni resultados de la campaña**.
  Para leerlos hay dos caminos, en este orden:
  1. **Conectar la cuenta publicitaria en Metricool** (Ajustes → Conexiones → Meta Ads, con la cuenta de
     Facebook que administra el anuncio). Hecho una vez, esta sesión y la diaria lo leen solas para siempre.
  2. Un **token de usuario de Meta con permiso `ads_read`** sobre la cuenta publicitaria, guardado en
     `~/.config/motor-escenia/meta-ads` (carpeta 700, archivo 600). El token que hay hoy en
     `~/.config/divoox/meta-capi-token` **no sirve para esto**: es un token de sistema de la Conversions API
     y solo trae el permiso `read_ads_dataset_quality` (comprobado con `debug_token`).

## Las métricas de Facebook que sí se leen hoy

| Qué se quiere saber      | Campo del MCP                                                                                                                                                                      |
| ------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Seguidores de la página  | `FBEV17` (y ganados/perdidos `FBEV47` / `FBEV48`)                                                                                                                                  |
| Visitas a la página      | `FBEV03`                                                                                                                                                                           |
| Vistas del contenido     | `FBEV49` (Page Media View)                                                                                                                                                         |
| Publicaciones publicadas | `FBEV04` (feed) · `FBEV33` (feed + reels)                                                                                                                                          |
| Interacciones            | `FBEV10` (feed) · `FBEV34` (total) · `FBEV26` (reels)                                                                                                                              |
| Vistas de Reels          | `FBEV22`                                                                                                                                                                           |
| Cada publicación         | `FBPO02` / `FBPO03` / `FBPO07` fecha, texto y tipo; `FBPO11` impresiones; `FBPO12` alcance; `FBPO08`, `FBPO13`, `FBPO14`, `FBPO15` comentarios, reacciones, me gusta y compartidos |
| Pagado vs. orgánico      | `FBPO17` / `FBPO18` impresiones; `FBPO19` / `FBPO20` alcance                                                                                                                       |

Las llamadas son `getAnalyticsDataByMetrics` con `brandId: "8431350"`, fechas en ISO 8601 con el desfase de
Detroit (`-05:00` o `-04:00`), y los campos de arriba. `getAnalyticsAvailableMetrics({network:"facebook"})`
devuelve la lista viva por si algún campo cambia.

## Cómo va Divoox en Facebook al 4 de diciembre de 2026, 9:40 de Detroit

- **Seguidores: 35.** El 2 de diciembre eran 30; ese día entraron 6 y se fue 1.
- **Publicaciones: 2 el 28 de noviembre (fotos) y 6 el 2 de diciembre.** El 3 y el 4 de diciembre: **cero**.
- **Visitas a la página:** 6 el 29, 6 el 30, 9 el 1, **83 el 2**, 32 el 3 y **0 el 4**.
- **Vistas del contenido:** 5.343 el 1, **29.144 el 2**, 24.430 el 3.
- **Vistas de Reels:** 543 el 2.
- **Interacciones: 1** el 2. El resto de los días, cero.
- Las dos fotos del 28 de noviembre: 17 y 10 impresiones, 5 y 4 de alcance, cero interacción. Las seis del
  2 de diciembre (reclutamiento de conductores en El Vigía y Tucaní) van de 12 a 205 impresiones.
- **Publicaciones programadas: ninguna** del 4 al 7 de diciembre. La serie **Consejos Divoox**, que arranca el
  5 a las 8:00, **no está en la cola**.

## La campaña pagada de Divoox

- **Sí está corriendo:** cuatro campañas activas desde el 1 y el 2 de diciembre, con veinte dólares diarios
  entre las cuatro. Los números exactos están más abajo, en «La campaña real de Divoox».
- El cero de Metricool era eso: **la cuenta publicitaria no está conectada a ese panel**, no que no hubiera
  campaña. Los datos se leen directo de Ads Manager (ver «Cómo se entra a Ads Manager»).
- El piloto de la campaña Meta, «Se acabó el regateo» (9:16 y 4:5, 21,1 s, 47 ¢), **sigue sin aprobar** en
  `~/Documents/Entregas/Divoox/Videos de Divoox/5 - Campana Meta clientes` (docs/CAMPANA.md).
- El lanzamiento que se anuncia en los videos es el **12 de diciembre**, en ocho días.

## El robot diario

Hay una automatización (`aut_2418067a5001JIXw8PCTymsXBO`) que todos los días a las **9:00 de Detroit** despierta
esta sesión y le pide el repaso de Facebook: comparar el día anterior con el promedio de la semana, listar lo
publicado y lo programado, marcar si hay un día en blanco y avisar si Meta Ads sigue sin datos. Para apagarla,
`automation.list` y `automation.pause`; para cambiar la hora, se borra y se vuelve a crear.

## Lo que hay que cuidar

- **No confundir «cero» con «no hay campaña».** Cero en Metricool puede ser falta de conexión. Antes de decirle
  a Richard que la campaña no gasta, se conecta la cuenta publicitaria.
- **El alcance de las fotos del 28 de noviembre fue de 5 y 4 personas.** Si eso se repite, el problema no es
  el contenido: es que la página todavía no tiene distribución. Con 35 seguidores, el crecimiento tiene que
  venir de la campaña pagada y de la serie diaria, no del feed orgánico.

- **Las vistas del contenido (29 mil el 2 de diciembre) no cuadran con 543 vistas de Reels y 6 fotos de 12 a
  205 impresiones.** Es una métrica de página que cuenta otra cosa. No se usa para presumir resultados; para
  eso están las impresiones y el alcance por publicación.

## Lo que se hizo el 4 dic 2026 por orden de Richard

**Kipuu quedó apagada.** La campaña «Kipuu · Prueba de mercado · Registro» seguía **encendida** a nivel de
campaña (sus conjuntos estaban desactivados, por eso no entregaba). Se apagó desde Ads Manager y se comprobó
en el mismo panel: las cuatro de Divoox siguen en «Activa» y las dos de Kipuu quedaron en «false». En el
corte del día (4 dic) no aparece ningún gasto de Kipuu. Total histórico de esa campaña: $142,20 por 5 registros.

**La campaña apagada de Puerto Ordaz no se borró** (está desactivada y no gasta). El motivo por el que se
abandonó, contado por Richard: el anuncio mandaba a una página web donde había que elegir entre tres
aplicaciones, así que hacían falta dos o tres clics para llegar a Google Play; la campaña ya estaba activa y
Google no deja cambiar el enlace de un anuncio en circulación, así que se apagó y se creó otra. Queda como
**C-CAMPANA-1** en docs/CANDADOS.md: el enlace final tiene que ir directo a la ficha de Google Play.

## El corte del 4 de diciembre (día en curso)

| Campaña                               | Resultado hoy   | Alcance hoy |
| ------------------------------------- | --------------- | ----------- |
| Conductores · Tucaní · Heriberto      | 243 clics       | 3.499       |
| Conductores · Puerto Ordaz · Yuswaldo | 278 clics       | 2.544       |
| Clientes · Tucaní                     | 2 instalaciones | 1.573       |
| Clientes · Puerto Ordaz               | 1 instalación   | 1.114       |

Lectura: los conductores siguen entrando a un centavo el clic. Las instalaciones van lentas hoy (2 y 1) porque
el presupuesto de esas dos es de cinco dólares diarios y el día apenas empezaba a media tarde.

## Cómo se entra a Ads Manager (4 dic 2026)

El permiso que hace todo esto posible está en el Chrome de Richard, se dio una vez y queda:
**Ver → Desarrollador → Permitir JavaScript desde eventos de Apple** (queda con palomita; no instala nada).

Con eso, un programa de la Mac lee y toca dentro de la pestaña. Lo que se aprendió peleando:

- **La forma corta NO sirve.** `execute javascript "..." in active tab of front window` devuelve «acceso no
  autorizado» aunque el permiso esté puesto. Hay que guardar la pestaña en una variable y hacer
  `execute t javascript "..."`. El ayudante ya lo hace: `~/.config/motor-escenia/chrome-js.py`.
- **Chrome 158 no acepta control remoto con el perfil normal.** `--remote-debugging-port` responde «requires a
  non-default data directory», y una copia del perfil hace que Facebook cierre la sesión (lo tomó por otro
  navegador). No se vuelve a intentar por ahí.
- **La tabla de Ads Manager no tiene filas con etiqueta y virtualiza las columnas angostas.** Con la ventana
  normal solo aparecen «Resultados» y «Alcance». Hay que ensanchar la ventana (unos 2.600 puntos) y ahí sí se
  pintan gasto, presupuesto, frecuencia, CPM y CPC. Se lee con `document.body.innerText`.
- **La cuenta publicitaria es la 866-078-0993**, dentro del negocio 1586107489336302. Ahí viven también las
  campañas de Kipuu y de QRBott: al sumar hay que separar por marca.

## La campaña real de Divoox (leída el 4 dic 2026)

Ventana: últimos 30 días en Ads Manager, aunque las campañas arrancaron el 1 y el 2 de diciembre. Cuatro activas.

| Campaña                                         | Gastado | Resultado         | Costo | Alcance | Impresiones | CPM   |
| ----------------------------------------------- | ------- | ----------------- | ----- | ------- | ----------- | ----- |
| Clientes · Tucaní · Instalaciones Android       | $12,85  | 133 instalaciones | $0,10 | 12.631  | 17.985      | $0,71 |
| Conductores · Puerto Ordaz · Equipo Yuswaldo    | $13,35  | 2.030 clics       | $0,01 | 12.724  | 28.723      | $0,46 |
| Conductores · Tucaní · Equipo Heriberto         | $10,21  | 1.075 clics       | $0,01 | 13.671  | 22.568      | $0,45 |
| Clientes · Puerto Ordaz · Instalaciones Android | $15,69  | 63 instalaciones  | $0,25 | 13.079  | 19.980      | $0,79 |
| Clientes · Puerto Ordaz · Google Play (apagada) | $0,39   | 38 clics          | —     | 1.023   | 1.154       | $0,34 |

- **Total Divoox: $52,49, 3.708 clics al enlace, 196 instalaciones, 53.128 personas alcanzadas y CPM promedio
  $0,58.** Presupuesto diario de las cuatro activas: 5 + 5 + 5 + 5 = 20 dólares.
- **Lo mejor:** instalar en Tucaní a diez centavos (seis veces más barato que en Puerto Ordaz, que sale a
  veinticinco). Los clics de conductores en Puerto Ordaz son los más baratos de todos y con el CTR más alto
  (7,1 %).
- **Lo más caro:** la instalación de Puerto Ordaz, a $0,25, y la frecuencia alta de la de conductores (2,26: la
  misma gente vio el anuncio más de dos veces).
- **La campaña apagada** «Clientes · Puerto Ordaz · Google Play» gastó 39 centavos y nunca se encendió: quedó
  «Desactivado» con conjuntos que apuntan a Google Play. O se enciende o se borra.
- **Kipuu vive en la misma cuenta** con una campaña de registro a $28,44 por registro y $142,20 gastados. No se
  suma a Divoox ni se toca desde esta sesión: es otro proyecto.
