# Metricool: la conexión, el plan y los Posts de YouTube

4 de diciembre de 2026. Guardado por orden de Richard: «guarda esa página porque vamos a hacer post y vamos a hacer
cosas con Caprichoso TV y con la otra marca; a las dos marcas les sacaremos provecho con lo nuevo de Metricool».

## La cuenta y el plan

- Plan **Starter** (pagado, 5 marcas, publicaciones ilimitadas). Comprobado en la bitácora de Gerencia (1 dic 2026).
- **La API de Metricool NO viene en Starter.** Solo está en Advanced o Custom. Para tenerla habría que subir de plan:
  es una decisión de dinero de Richard, no se toma sola.
- **El MCP oficial de Metricool sí viene en cualquier plan, también en Starter y en el gratis.** Es la conexión
  directa que se puede usar desde aquí sin pagar más.

| Camino                                       | Plan que pide              | Qué permite                                                                           |
| -------------------------------------------- | -------------------------- | ------------------------------------------------------------------------------------- |
| MCP oficial (`https://ai.metricool.com/mcp`) | Cualquiera, incluso gratis | Ver marcas, leer métricas, ver la cola y **crear y editar publicaciones programadas** |
| API (`app.metricool.com/api`)                | Advanced o Custom          | Todo por código, con token e IDs; sirve para integraciones propias                    |
| Navegador (app.metricool.com)                | Cualquiera                 | Lo mismo que a mano; sube el video desde la Mac                                       |

## El MCP: cómo queda conectado

1. El servidor ya está agregado a la configuración global de OpenCode:
   `opencode mcp add metricool --url https://ai.metricool.com/mcp --global`.
2. Falta el permiso de la cuenta: en OpenCode, `/mcps` → **metricool** → iniciar sesión. Se aprueba una vez con la
   cuenta de Metricool (OAuth) y queda guardado.
3. **Ojo:** agregar o cambiar esta configuración reinicia la app. Se hace con Richard presente, no en medio de una
   publicación.

Estado al 4 dic 2026: **conectado** (OAuth, 9 herramientas). La publicación del 4 dic a las 11:00 se comprobó con `getScheduledPosts`: Facebook, Instagram Reel, TikTok y YouTube Short, todas en PENDING y con `autoPublish` encendido.

## Posts de YouTube (beta de Metricool)

La pantalla que guardó Richard: **«Acceso anticipado: publica Posts de YouTube desde Metricool»**.

- Es un tipo de publicación de YouTube con **texto, imágenes y carruseles de hasta 10 imágenes** (no es un video ni un
  Short).
- YouTube lo recomienda en el **feed de Shorts**, así que puede llegar a gente que todavía no sigue el canal.
- En Metricool (beta) se puede **crear, programar y publicar desde el planificador**, **reutilizar lo que ya se creó
  para Instagram, TikTok o LinkedIn**, y ver los «me gusta», comentarios e interacciones en las analíticas de YouTube.
- El botón de la pantalla es **«Crear un Post de YouTube»**.
- Contexto técnico: YouTube abrió los _posts_ por API el 16 nov 2026 solo a socios piloto; la apertura general está
  prevista para 2027. Metricool está en el programa piloto.

### Para qué usarlo en las dos marcas

- **Caprichoso TV:** un post con 3 a 6 fotos de la historia del día, una pregunta para comentarios y el enlace al
  Short; otro con la letra o la portada. Sirve para calentar el tema antes o después del video.
- **La otra marca (Divoox):** posts con capturas de la app, pasos de un tutorial o una lista de beneficios, reusando
  las mismas imágenes de Instagram o TikTok.

## Lo que falta para que el video salga solo

1. Conectar el MCP (una vez).
2. Probar que `create_scheduled_post` acepta el video de la Mac; si no lo acepta, se sube por el navegador o se
   publica con una URL temporal.
3. Programar las cuatro redes de Caprichoso TV (Facebook Reel, Instagram Reel, TikTok y YouTube Short) a las 9:00 de
   Detroit.
4. Dejar el vigilante diario y el candado C-CAPRICHOSO-1.

## El video del 4 de diciembre

- Hecho: «Feliz Navidad», 66 s, 1080x1920, copia de 9,1 MB para Metricool, 10 ¢ de voz.
- Material: `publicidad/caprichoso/feliz-navidad/`.
- Entrega: `~/Documents/Entregas/Motor-Escenia/Caprichoso TV/2026-12-04 Feliz Navidad/`.
- Textos por red: `Textos-por-red.md` en la misma carpeta.

## La publicación del 4 de diciembre (hecha)

- La sesión se abrió en el navegador de la app (no en el Chrome de Richard). Una vez abierta, el editor de Metricool funciona igual.
- El video se subió por la casilla de archivo del editor. La herramienta del navegador no acepta archivos de más de 5 MiB, así que se subió la copia de **720p (4,6 MB)**; el maestro de 1080p (9,1 MB) quedó en la carpeta de trabajo y no se subió.
- Quedó **una sola publicación** con las cuatro redes: Facebook, Instagram Reel, TikTok y YouTube Short, para el **4 dic a las 11:00 de Detroit**, con «Auto publicar» encendido.
- El 9:00 se perdió por el tiempo que tomó abrir la sesión y subir el video. La siguiente vez se hace la noche anterior.
- YouTube: título «La canción de Navidad que se escribió casi de broma | José Feliciano», Short, audiencia «No, no es un vídeo creado para niños», categoría Música, público, notificar a suscriptores.
- Texto usado: el de Facebook/Instagram, con los hashtags de las cuatro redes. Los textos por red quedaron en Textos-por-red.md.

### Truco para subir un archivo desde la herramienta del navegador

1. Abrir el editor y pulsar el botón de añadir imagen o video; elegir «Add video».
2. Aparece un input de tipo file oculto. Ponerle un aria-label y display:block !important, sin moverlo de su sitio.
3. Tomar la instantánea: aparece como un botón «SUBIR VIDEO…». Usar files.upload con ese ref.
4. No hacer clic fuera de la ventana del editor: se cierra y se pierde lo armado. La fecha se cambia y se cierra con el mismo botón de la fecha, no con un clic en el fondo.

## Crear una publicación con el MCP

- La llamada es `createScheduledPost({ date, blogId, info, data })`.
- **`info` es obligatorio y es el MISMO objeto de `data` convertido a texto JSON.** Sin `info` el servidor responde «Missing key»; con un objeto vacío responde «At least one provider is required».
- TikTok exige `tiktokData.title` además del texto.
- El `media` puede ser una URL pública; Metricool la copia y devuelve una URL propia en `static.metricool.com`.
- Para varias redes con títulos distintos se crean **publicaciones separadas**, una por red, a la misma hora.

## Publicar sin el navegador: cómo se le da el video al MCP (5 dic 2026)

El MCP solo acepta una **URL pública** en `media`. El navegador de la app no estaba conectado a la sesión y el Chrome
del agente no tenía la sesión de Metricool, así que no se podía subir el archivo desde una casilla.

Lo que funcionó, sin pedirle nada a Richard:

1. Servir el MP4 desde la Mac: `python3 -m http.server 8899` en la carpeta del archivo.
2. Abrir un túnel temporal con Cloudflare: `cloudflared tunnel --url http://127.0.0.1:8899`.
3. Crear **una** publicación con `createScheduledPost` usando esa URL de `trycloudflare.com`. Metricool baja el
   video y devuelve su propia dirección en `static.metricool.com`.
4. Crear las otras tres redes con esa dirección de Metricool (ya no hace falta el túnel).
5. Cerrar el túnel y el servidor.

Queda comprobado: el 6 de diciembre a las 9:00 salieron Facebook, Instagram, TikTok y YouTube Short con el mismo
video y textos distintos por red.

**Recordatorio:** `date` en `createScheduledPost` es una fecha y hora con zona (`2026-12-06T09:00:00-05:00`), no
solo el día; y `brandId` va como texto.
