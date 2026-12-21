# Caprichoso TV: un video por día

Orden de Richard del 2 dic 2026 (vía Gerencia, y su «sí, publica» en el chat de Escenia): cada día un video
vertical de alrededor de un minuto sobre música (historias de canciones, récords, biografías), barato, que enganche
desde el primer segundo, programado en Metricool (marca Caprichoso TV, la de la zorrita: Facebook Reel, Instagram
Reel, TikTok y YouTube Short) a las 9:00 de Michigan, un día tras otro y sin huecos (2 dic, 3 dic, 4 dic…). Richard no necesita verlo.

## Cómo se hace

1. Tema nuevo que no esté en la lista de abajo, con cifras de fuentes serias (Billboard, prensa grande, Wikipedia
   como apoyo). Nada inventado.
2. Fotos libres de Wikimedia Commons con autor y licencia, comprobadas por su fuente (el archivo nombra a la
   persona). Nada de dibujos de fans ni logos de otros canales.
3. Plan en `publicidad/caprichoso/<tema>/plan-<tema>.json` con el formato Explicador (`docs/EXPLICADOR.md`),
   copiando el de `publicidad/caprichoso/dtmf/`: voz «neutra», música de bombo y bajo si no hay pista del género,
   SIN hueco ni recuadro para la canción (C-SIN-HUECO, orden de Richard del 2 dic 2026: «se ve muy feo»; la
   canción se nombra con la voz y, si se quiere, con un momento `titulo`), cierre «SUSCRÍBETE» con la pregunta para
   comentarios. El plan con una parte `silencio`/`cancion` ya no pasa: el paso de voz se detiene con el error.
4. `--paso voz`, `--paso cuadros` (revisar), `--paso armar`; copia liviana de menos de 10 MB para Metricool.
5. Entrega en Documentos → Entregas → Motor-Escenia → Caprichoso TV → «<fecha> <tema>», con «Textos-por-red.md».
6. Metricool: marca Caprichoso TV → Crear publicación → las cuatro redes (FB Reel, IG Reel, TikTok, YT Short) →
   subir el video → «Editar por red social» con texto y hashtags propios de cada red → YouTube: título, «No es para
   niños», categoría Música → fecha del día siguiente 9:00 (America/Detroit) → Programar.
7. Anotar la fila en la lista de abajo y avisar a Gerencia en una línea.

Costo esperado: unos 7 centavos de voz por video.

## Candado C-CAPRICHOSO-1: ningún día sin video (6 dic 2026)

Cada día a las 7:00 (America/Detroit) se revisa el calendario de Metricool de Caprichoso TV. Si hoy no tiene las
cuatro publicaciones, se avisa a Gerencia en ese momento y el video se hace y se publica antes del mediodía. Lo hace
la tarea `caprichoso-vigia-7am` (prompt en `planes/caprichoso-vigia-7am.md`). El 5 dic quedó sin video (tope de
gasto de la semana); el 6 se cubrió a las 10:00.

## Temas ya hechos (no repetir)

| Fecha de salida   | Tema                                                                                                                                                                                                                                                                                                                                                                                                                           | Archivo                                          |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------ |
| 2 dic 2026 9:00   | «DtMF» de Bad Bunny le quitó a «Despacito» el récord de semanas en el número uno latino                                                                                                                                                                                                                                                                                                                                        | publicidad/caprichoso/dtmf/                      |
| 3 dic 2026 9:00   | Celia Cruz: el «¡Azúcar!» nació de un mesero en Miami y terminó en la moneda de 25 centavos de EE. UU. (2024)                                                                                                                                                                                                                                                                                                                  | publicidad/caprichoso/celia-azucar/              |
| 4 dic 2026 11:00  | «Feliz Navidad» de José Feliciano: se escribió en minutos, casi de broma y en verano; en 2026 entró al Registro Nacional de Grabaciones de la Biblioteca del Congreso                                                                                                                                                                                                                                                          | publicidad/caprichoso/feliz-navidad/             |
| 6 dic 2026 10:00  | «Oye Cómo Va»: el mambo de Tito Puente (1962) que Santana llevó al rock y al número 13 del Hot 100; Salón de la Fama de los Latin Grammy y de los Grammy                                                                                                                                                                                                                                                                       | publicidad/caprichoso/oye-como-va/               |
| 7 dic 2026 9:00   | «La Bamba»: Ritchie Valens la grabó a los 17 años casi sin hablar español; en 1987 la de Los Lobos fue la primera canción en español en llegar al número uno del Hot 100                                                                                                                                                                                                                                                       | publicidad/caprichoso/la-bamba/                  |
| 8 dic 2026 9:00   | «Macarena»: nació improvisada en una fiesta en Caracas (1992); en 1996 la mezcla de los Bayside Boys fue N.º 1 del Hot 100 catorce semanas y la canción del año en Billboard                                                                                                                                                                                                                                                   | publicidad/caprichoso/macarena/                  |
| 9 dic 2026 9:00   | «Livin' la Vida Loca»: cuatro minutos de Ricky Martin en los Grammy de 1999; su primer N.º 1 del Hot 100 (5 semanas) y el primer N.º 1 hecho entero en Pro Tools                                                                                                                                                                                                                                                               | publicidad/caprichoso/ricky-vida-loca/           |
| 10 dic 2026 9:00  | «Conga» de Gloria Estefan (1985): la escribió el baterista Kiki García, N.º 10 del Hot 100 y primera a la vez en pop, latina, soul y baile; en 1988, 119.986 personas en Calle Ocho, récord Guinness                                                                                                                                                                                                                           | publicidad/caprichoso/conga/                     |
| 11 dic 2026 9:00  | Juan Gabriel en Bellas Artes (mayo de 1990): primer cantante popular con la Orquesta Sinfónica Nacional, cuatro noches y críticas de «profanación»; en 2016 al menos 700 mil personas lo despidieron ahí (La Jornada)                                                                                                                                                                                                          | publicidad/caprichoso/juan-gabriel-bellas-artes/ |
| 12 dic 2026 9:00  | «Gasolina» de Daddy Yankee (2004): solo puesto 32 del Hot 100, primer reguetón nominado a Grabación del Año en los Latin Grammy y, en 2023, primero en el Registro Nacional de Grabaciones de la Biblioteca del Congreso                                                                                                                                                                                                       | publicidad/caprichoso/gasolina/                  |
| 16 dic 2026 9:00  | «Waka Waka» de Shakira: el coro venía de «Zangaléwa» (Golden Sounds, Camerún, 1986), que ella oyó de niña en Colombia; acuerdo con los autores; puesto 38 del Hot 100 y más de 4.000 millones de vistas (13 al 15 dic sin video)                                                                                                                                                                                               | publicidad/caprichoso/waka-waka/                 |
| 15 dic 2026 17:30 | «Vivir mi vida» de Marc Anthony: versión en salsa de «C'est la vie» de Khaled; 17 semanas N.º 1 en Hot Latin Songs y Latin Grammy a la Grabación del Año 2013 (cubierto tarde por el vigía; 13 y 14 dic quedaron sin video)                                                                                                                                                                                                    | publicidad/caprichoso/vivir-mi-vida/             |
| 17 dic 2026 9:00  | «Bailando» de Enrique Iglesias con Descemer Bueno y Gente de Zona: al principio no la quería grabar; 41 semanas seguidas N.º 1 en Hot Latin Songs (récord hasta «Despacito»), tres Latin Grammy y primer video en español con mil millones de vistas                                                                                                                                                                           | publicidad/caprichoso/bailando/                  |
| 18 dic 2026 9:00  | «Pedro Navaja» de Rubén Blades (disco «Siembra» con Willie Colón, 1978): más de siete minutos, inspirada en Mackie Navaja de «La ópera de los tres centavos» de Brecht; «Siembra», el disco de salsa más vendido (unos 3 millones) y N.º 1 de Rolling Stone                                                                                                                                                                    | publicidad/caprichoso/pedro-navaja/              |
| 19 dic 2026 9:00  | «Bésame Mucho» de Consuelo Velázquez: la escribió en 1932 sin haber sido besada nunca (según ella); versión de Jimmy Dorsey N.º 1 en EE. UU. en 1944, Beatles en su primera sesión de Abbey Road (1962), Luis Miguel (Romances, 1997) y en 1999 reconocida como la canción en español más grabada                                                                                                                              | publicidad/caprichoso/besame-mucho/              |
| 20 dic 2026 11:00 | «Smooth» de Santana con Rob Thomas (1999): 12 semanas seguidas N.º 1 del Hot 100, N.º 2 en la lista de los 60 años del Hot 100 (Billboard); Grammy 2000 a Grabación y Canción del Año y ocho Grammy de Santana en una noche, igualando a Michael Jackson (cubierto tarde por el vigía; sin video el 20 dic a las 7 am)                                                                                                         | publicidad/caprichoso/smooth/                    |
| 21 dic 2026 9:00  | «Despacito» de Luis Fonsi y Daddy Yankee: 21 años después de la «Macarena» (1996), otra canción en español al N.º 1 de EE. UU.; 16 semanas en el Hot 100 (empate con «One Sweet Day») y el video más visto de YouTube, primero en pasar 3 mil millones (4 ago 2017). Programado en las 4 redes; falta subir la miniatura en Facebook y YouTube                                                                                 | publicidad/caprichoso/despacito/                 |
| 22 dic 2026 9:00  | Karol G y «Mañana Será Bonito»: en marzo de 2023 debutó N.º 1 del Billboard 200, primer disco totalmente en español de una mujer en lograrlo (94 mil unidades la primera semana, 11 canciones en el Hot 100); Latin Grammy 2023 al Álbum del Año en Sevilla y su primer Grammy en 2024. Programado en las 4 redes con miniatura en Facebook y YouTube                                                                          | publicidad/caprichoso/karol-g-bonito/            |
| 23 dic 2026 9:00  | «Buena Vista Social Club» nació de un error: en 1996 los músicos de Malí no recibieron sus visas y Ry Cooder grabó el son cubano con Compay Segundo (88 años), Ibrahim Ferrer y Omara Portuondo en seis días; Grammy 1998, documental de Wim Wenders nominado al Óscar y más de 8 millones de copias, récord Guinness del disco de música del mundo más vendido. Programado en las 4 redes con miniatura en Facebook y YouTube | publicidad/caprichoso/buena-vista/               |

## Formato: foto entera, sin recuadro (C-PERSONAJE-ENTERO, 6 dic 2026)

Las fotos de personas (artistas) ya no van en una tarjeta con borde: con `completa: true` la foto entra ENTERA y grande
abajo (nunca se corta una cabeza), con la misma foto desenfocada de fondo a pantalla completa y el texto arriba, bajo
el logo. Ver `docs/EXPLICADOR.md`. Los videos de La Bamba y Macarena se rehicieron así.

## Portada de impacto en cada video diario (C-PORTADA-DIARIA, 7 dic 2026)

Richard vio los videos publicados sin miniatura y todas iguales. Desde hoy cada video diario (Caprichoso TV y Consejos Divoox) lleva su **portada de impacto**:

1. Se arma con `cd estacion && npx tsx src/portada-suelta.ts --foto <foto nítida> --salida <png> --etiqueta "…" --cifra N --linea PALABRA --remate "*GOLPE* …"` (sin panel ni base; mira la imagen antes de usarla: si la foto sale borrosa, se cambia de foto o se baja `--acercar`).
2. **Primer cuadro del video = esa portada** (los 0,2 s iniciales, sin cambiar la duración): con ffmpeg `overlay=enable='lt(t,0.2)'`. Así TikTok e Instagram, que solo dejan elegir un cuadro del propio video, muestran la portada.
3. En Metricool, **Facebook y YouTube**: menú «…» del video → «Subir miniatura» → el PNG. Cada red se edita aparte.
4. Cada video lleva su propia cara y su propia cifra: nunca dos portadas iguales.
