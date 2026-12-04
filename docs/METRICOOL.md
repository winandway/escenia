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

Estado al 4 dic 2026: agregado, **necesita autenticación**. El intento de permiso se cortó por el reinicio de la app.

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
