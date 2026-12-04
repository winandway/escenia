# Auditoría del motor y del plan diario de Caprichoso TV

4 de diciembre de 2026 · Pedido de Richard: revisar el material, auditar el código y decir qué se puede hacer para que
mañana salga un video en Caprichoso TV.

## Veredicto en tres líneas

**Sí se puede tener el video de mañana listo.** El motor produce un vertical de un minuto con voz, fotos reales con
crédito, subtítulos, cifras y cierre, y ya lo hizo dos días seguidos por menos de siete centavos.
**Lo que no está resuelto es la publicación:** hoy es un paso manual en Metricool; no hay una sola línea de código que
hable con Metricool.
**Y la cadena diaria ya se rompió:** el video del 4 de diciembre no se hizo. Todavía se puede llenar si se arranca antes
de las siete de la mañana.

## 1. Qué revisé

| Qué                        | Cómo                                                                                                                    |
| -------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| El repositorio completo    | Rama `main`, último commit `abf3ac6` del 2 dic 2026 a las 20:02, sin cambios pendientes.                                |
| La documentación del flujo | `docs/CAPRICHOSO-DIARIO.md`, `docs/EXPLICADOR.md`, `docs/CANDADOS.md`, `docs/ESTACION.md`, `docs/CALENDARIO.md`.        |
| El código del formato      | `estacion/src/explicador.ts` (501 líneas), `explicador-plan.ts` (218) y la plantilla `remotion/Explicador.tsx` (1.603). |
| Las pruebas                | `npx vitest run pruebas/explicador.test.ts` → **14 de 14 en verde**.                                                    |
| El panel en vivo           | `https://escenia.sitios.dev/datos/salud` → `estado: ok`, versión `abf3ac6`.                                             |
| La Estación (la Mac)       | LaunchAgent `com.windoce.escenia-estacion` corriendo (PID 916); registro en «Lista. Esperando trabajos.».               |
| Las llaves                 | `estacion/.env` con ElevenLabs, fal.ai, Pexels, Serper y la base.                                                       |
| Los dos videos hechos      | 2 dic (DtMF) y 3 dic (Celia Cruz): duración, peso, bitrate, cuadros extraídos y vistos uno por uno.                     |
| La entrega                 | La carpeta `Documentos → Entregas → Motor-Escenia → Caprichoso TV` está **vacía**.                                      |
| Metricool                  | Documentación oficial de la API y de los planes (leída hoy, no de memoria).                                             |

## 2. Cómo está armado hoy

| Pieza       | Qué es                                                                                                  | Estado                        |
| ----------- | ------------------------------------------------------------------------------------------------------- | ----------------------------- |
| Panel       | Next.js 16 + base D1 + archivos R2, en YaDominios Cloud                                                 | Vivo y en verde               |
| Estación    | Un programa en la Mac que toma trabajos del panel y arma los videos                                     | Corriendo                     |
| Formatos    | Documental, Cómic, Neón, Neón con personajes, Presentador, Canción, Explicador, Comerciales, Publicidad | Construidos                   |
| Explicador  | El que usa Caprichoso: voz por partes, momentos con foto/cifra/título/suma/cierre, 9:16 y 16:9          | El más pulido                 |
| Voz         | ElevenLabs, 0,10 $ por mil caracteres, con reuso por firma                                              | Pagada una sola vez por texto |
| Fotos       | Wikimedia Commons con autor y licencia en pantalla                                                      | A mano                        |
| Entrega     | Copia a Documentos → Entregas + textos por red                                                          | A mano y sin cumplir          |
| Publicación | Metricool, marca Caprichoso TV, cuatro redes a las 9:00 de Detroit                                      | A mano                        |

## 3. El camino real de un video de Caprichoso

Lo que se hace hoy, con quién y cuánto cuesta:

| Paso              | Quién   | Cómo                                                                  | Costo | Tiempo    |
| ----------------- | ------- | --------------------------------------------------------------------- | ----- | --------- |
| 1. Tema y fuentes | IA      | Buscar una historia de música con cifras comprobables                 | 0     | 20–40 min |
| 2. Fotos          | IA      | Bajar de Wikimedia con autor y licencia; comprobar que sea la persona | 0     | 20–30 min |
| 3. Plan           | IA      | Escribir `plan-<tema>.json` con la voz por partes y los momentos      | 0     | 20 min    |
| 4. Voz            | Comando | `--paso voz`                                                          | 3–7 ¢ | 1 min     |
| 5. Cuadros        | Comando | `--paso cuadros` para revisar                                         | 0     | 1 min     |
| 6. Armar          | Comando | `--paso armar` (1080×1920, −14 LUFS, yuv420p)                         | 0     | 3–6 min   |
| 7. Copia liviana  | A mano  | ffmpeg a 1,25 Mbps (el maestro pesa 64 MB y Metricool acepta 10)      | 0     | 1 min     |
| 8. Textos por red | IA      | Facebook, Instagram, TikTok y YouTube                                 | 0     | 10 min    |
| 9. Entrega        | A mano  | Copiar a Entregas y abrir la carpeta                                  | 0     | 2 min     |
| 10. Publicar      | Richard | Metricool: cuatro redes, 9:00 de Detroit                              | 0     | 10 min    |

**Total:** entre hora y media y dos horas de trabajo, más unos diez minutos de máquina. **Costo real: 3 a 7 centavos**
(la voz de Celia costó 2,9 ¢; la de DtMF, 6,6 ¢).

## 4. Lo que está bien (con la prueba)

- **El formato se ve bien.** Vi cuadros del video de Celia Cruz: foto real partida en dos, título con palabra en
  amarillo, rótulo de la persona, crédito arriba, subtítulos grandes con la palabra que suena en color, cifra en
  grande con su fuente y cierre con «SUSCRÍBETE». No hay recuadro de canción (C-SIN-HUECO).
- **La voz no se paga dos veces.** Cada parte se guarda con su firma; si el texto no cambió, se reusa.
- **El ritmo del video de Celia cumple:** 17 momentos en 56,7 segundos, un plano cada 3,3 segundos en promedio.
- **El audio sale parejo:** −14 LUFS con pico de −1,5 dBTP, en dos pasadas.
- **La copia liviana se ve aceptable:** 1080×1920 a 1,27 Mbps, 8,3 MB, sin bloques.
- **Hay 83 archivos de prueba** y el del Explicador pasa 14 de 14.
- **Las compuertas existen y corren en GitHub:** tipos, lint, pruebas, build, auditoría de dependencias y escaneo de
  secretos.
- **Los modelos caros están bloqueados en código** (`compartido/modelos.ts`): solo corren los de la lista y la voz
  tiene su precio por mil caracteres.
- **Los candados están escritos:** `docs/CANDADOS.md` tiene 2.594 líneas con causa, arreglo, commit, cómo comprobar y
  qué no tocar.

## 5. Los huecos, por gravedad

| #   | Hueco                                        | Gravedad | Evidencia                                                                                                                           |
| --- | -------------------------------------------- | -------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| G1  | El video del 4 de diciembre no se hizo       | **Alta** | No hay material, entrega ni commit del 4; el último es del 2 a las 20:02. La cadena decía «sin huecos (2, 3, 4 dic…)».              |
| G2  | Publicar es a mano                           | **Alta** | `grep -ri metricool` no encuentra una línea de código; solo aparece en documentos.                                                  |
| G3  | Nada vigila el hueco                         | **Alta** | No hay tarea programada de Caprichoso; solo corre el LaunchAgent del panel.                                                         |
| G4  | La copia liviana es a mano                   | Media    | El maestro de Celia pesa 64 MB y su copia liviana no quedó guardada.                                                                |
| G5  | La entrega a Entregas no se cumplió          | Media    | La carpeta está vacía y no hay «Textos-por-red.md» de los dos videos.                                                               |
| G6  | Los temas no están en cola                   | Media    | Solo hay dos temas hechos; el de mañana no está elegido ni con fuentes.                                                             |
| G7  | Las fotos se bajan a mano                    | Media    | Es el paso más lento y donde se cuelan fotos equivocadas o créditos mal puestos.                                                    |
| G8  | Ruido en el registro de la Estación          | Baja     | Aparecen errores 500 en un endpoint del Director y fallos al preguntar por casos de ayuda; no rompen, pero se degradan en silencio. |
| G9  | El material no está respaldado               | Baja     | `publicidad/` está fuera de git (el repo es público); si se pierde la Mac, se pierden planes y fotos.                               |
| G10 | El tope de gasto no cubre la vía de comandos | Baja     | El panel tiene tope diario; la línea de comandos no. Un bucle podría gastar sin freno.                                              |
| G11 | Dos planos largos en el video de DtMF        | Baja     | Una foto de 7,1 s y una suma de 6,4 s; el formato pide no pasar de 5 s por imagen.                                                  |
| G12 | El cierre dura casi 10 s                     | Baja     | Es la tarjeta final con «SUSCRÍBETE»; se puede aceptar como cierre, pero no como un plano más.                                      |

## 6. El video de mañana: sí se puede

### Tema propuesto (verificado hoy)

**«Feliz Navidad» de José Feliciano: la canción que se escribió casi de broma y hoy está en el registro de sonidos de
la Biblioteca del Congreso de Estados Unidos.**

Hechos comprobados, con su fuente:

- José Feliciano nació en Lares, Puerto Rico; es ciego de nacimiento; a los cinco años se mudó a Nueva York (BBC Mundo,
  24 dic 2025).
- En 1970 grababa un disco de Navidad y su productor, Rick Jarrard, le pidió una canción en español. La escribió casi de
  broma y «en minutos», mezclando inglés y español (Billboard, 30 nov 2020; BBC Mundo).
- No quería grabarla por lo simple; fue el productor quien insistió (BBC Mundo).
- Es la única canción de un artista latino en la lista Holiday 100 de Billboard, donde ocupó el puesto 12 en 2025 (BBC
  Mundo).
- En mayo de 2026 la Biblioteca del Congreso la sumó al Registro Nacional de Grabaciones (Biblioteca del Congreso,
  14 may 2026).
- Cifras para el momento fuerte: 3.800 millones de audiencia radial, 306 millones de reproducciones y 925.000 descargas
  en EE. UU. hasta 2020 (Billboard).

### Cómo quedaría

- Nueve o diez partes de voz, unos 55 segundos, con 16 o 17 momentos (una imagen nueva cada 3 o 4 segundos).
- Fotos de Wikimedia: retratos de Feliciano por época, la portada del disco de 1970 y una foto de la Biblioteca del
  Congreso; cada una con autor y licencia en pantalla.
- Música: la pista navideña o el bombo y bajo; sin hueco ni recuadro de canción.
- Cierre con «SUSCRÍBETE» y la pregunta para comentarios.

### La publicación

- Cuatro redes: Facebook Reel, Instagram Reel, TikTok y YouTube Short.
- Hora: 9:00 de la mañana de Detroit (Michigan), el 5 de diciembre.
- Texto propio por red, con hashtags por red y «No es para niños» en YouTube.
- **Bloqueo:** sin acceso a Metricool no se puede programar desde aquí. El video se puede dejar listo y entregado; la
  publicación de mañana sería el paso manual de siempre.

## 7. El video de hoy, 4 de diciembre

Todavía se puede llenar el hueco de las 9:00 de hoy si se arranca antes de las siete de la mañana.

**Tema propuesto (verificado): «La Bamba».** Ritchie Valens nació en Los Ángeles en 1941; el inglés fue su primer
idioma y nunca dominó el español; aprendió las canciones mexicanas de su familia, entre ellas «La Bamba», un son
jarocho de Veracruz que se bailaba en las bodas. La grabó con guitarra eléctrica y acordes de rock, salió como lado B de
«Donna» a finales de 1958 y ya era un éxito cuando murió, a los 17 años, en el accidente de avión del 3 de febrero de
1959, donde también murieron Buddy Holly y The Big Bopper. En 2019 la Biblioteca del Congreso la sumó al Registro
Nacional de Grabaciones. Fuentes: Biblioteca del Congreso y Billboard.

## 8. La automatización diaria: el plan de cinco piezas

| Pieza              | Qué hace                                                                                                                                       | Depende de                                     |
| ------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------- |
| 1. Cola de temas   | 30 temas con su gancho, sus hechos con fuente, sus fotos y su música. El video del día toma el siguiente.                                      | Nada                                           |
| 2. Comando del día | `estacion/src/caprichoso.ts`: voz, armado, copia liviana, textos por red y carpeta de entrega, todo de un tirón.                               | Nada                                           |
| 3. Publicación     | `estacion/src/metricool.ts`: subir el video, programar las cuatro redes y confirmar.                                                           | Plan Advanced o Custom y el token de Metricool |
| 4. Vigilante       | Cada día a las 7:00 comprueba que mañana hay video programado; si no, avisa y lo arma.                                                         | Nada (aviso), Metricool (programar)            |
| 5. Candado         | Prueba en rojo y entrada `C-CAPRICHOSO-1` en `docs/CANDADOS.md`: plan repetido, video de más de 10 MB, foto sin crédito, imagen de más de 5 s. | Nada                                           |

**Orden de construcción:** 2 → 1 → 4 → 5 → 3. Así mañana y pasado ya no dependen de una sesión; la publicación
automática entra cuando esté el token.

## 9. Lo que necesito de ti

- **El token de Metricool** (Ajustes de cuenta → API) y confirmar que el plan es Advanced o Custom. La API no viene en
  los planes baratos. Sin eso, la publicación sigue siendo manual.
- **Nada más para el video:** el tema lo elijo yo y las fuentes se comprueban antes de escribir.

## 10. Anexo: cómo comprobé cada cosa

```
$ npx vitest run pruebas/explicador.test.ts
Test Files  1 passed (1)
     Tests  14 passed (14)

$ curl -s https://escenia.sitios.dev/datos/salud
{"estado":"ok","piezas":{...,"base":"ok","almacen":"ok","estacion":"ok",...},"version":"abf3ac6"}

$ launchctl list | grep escenia
916  0  com.windoce.escenia-estacion

$ ffprobe ... celia-cruz-azucar-9x16.mp4
duration=56.7  size=64.1 MB  bit_rate=9.04 Mbps
momentos: 17 · promedio 3,33 s · máximo 9,70 s (cierre)

$ ffprobe ... dtmf-metricool.mp4
duration=52.2  size=8.29 MB  bit_rate=1.27 Mbps
momentos: 12 · promedio 4,34 s · dos planos de más de 5 s en el medio

$ git log --since=2026-12-01 --oneline
... último: abf3ac6 docs(escenia): ningún video lleva hueco de canción (2 dic 20:02)

$ grep -ri metricool estacion/src compartido scripts
(sin resultados)
```

### Fuentes de la investigación

- BBC Mundo, «La historia detrás de “Feliz Navidad”», 24 dic 2025:
  https://www.bbc.com/mundo/articles/cz94jpkpzk4o
- Billboard, «How Jose Feliciano’s ‘Feliz Navidad’ Got an Epic Reimagining for Its 50th Anniversary», 30 nov 2020:
  https://www.billboard.com/music/latin/jose-feliciano-feliz-navidad-remake-50th-anniversary-9491470/
- Biblioteca del Congreso, Registro Nacional de Grabaciones 2026, 14 may 2026:
  https://newsroom.loc.gov/news/national-recording-registry-inducts-sounds-of-taylor-swift--beyonc---the-go-go-s--vince-gill--weezer/s/bc258688-e655-4ffb-9f91-f32b94956f36
- Biblioteca del Congreso, «La Bamba», clase de 2018 (agregada el 20 mar 2019):
  https://www.loc.gov/programs/national-recording-preservation-board/recording-registry/registry-by-induction-years/2018/
- Billboard, «Ritchie Valens’ ‘La Bamba’ Inducted Into National Recording Registry», 2019:
  https://www.billboard.com/music/latin/ritchie-valens-la-bamba-inducted-national-recording-registry-8503463/
- Metricool, guía de la API y planes:
  https://help.metricool.com/basic-guide-for-api-integration-r97af · https://metricool.com/pricing/
