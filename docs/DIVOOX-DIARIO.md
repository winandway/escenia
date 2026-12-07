# Divoox: un reel por día

> **APAGADO el 6 dic 2026 (Richard, por Gerencia):** Richard quiere UN solo reel diario de Divoox, no dos. Queda la
> serie «Consejos Divoox» (`docs/CONSEJOS-DIVOOX.md`, robot `consejos-divoox-diario`, 8:00 Detroit). La tarea
> `divoox-reel-diario` quedó pausada y este documento queda solo como referencia del formato «solo voz y pantallas»
> (útil si hace falta un reel suelto). El reel «Sin regatear / precio fijo» se publica como pieza de esa serie, el
> martes 8 dic 2026.

Orden de Richard (6 dic 2026): además del video diario de Caprichoso TV (`docs/CAPRICHOSO-DIARIO.md`), Escenia
hace TODOS los días un reel corto de Divoox. Lo hace la tarea programada `divoox-reel-diario` (14:03, hora de la Mac)
y sale al día siguiente a las 10:00 (America/Detroit) en las cuatro redes de la marca Divoox. Lo de Divoox
no lo programa esta sesión: se lo pasa a `escenia-metricool` (local_f8f9f72c-6123-4289-9538-e5a287c974df), que es
quien tiene Metricool (regla «las cuatro redes el mismo día»).

## Cómo se hace

1. Tema nuevo de la lista de abajo (si se acaba, inventar uno que sirva para captar clientes o conductores, sin
   repetir). Una sola idea por reel.
2. Formato Explicador SIN presentador (solo voz, unos 3 a 5 centavos): 16 a 25 s, 9x16, voz «venezolana»,
   música de `publicidad/divoox/ya-llegamos/salsa.mp3` u otra de `estacion/recursos/musica`. Se copia
   `publicidad/divoox/diario/2026-12-07-precio-fijo/` a `diario/<fecha>-<tema>/` y se cambia el texto y los momentos.
   Los archivos que usa el plan (logo, música, fotos, pantallas) van COPIADOS dentro de la carpeta del plan
   (`staticFile` no acepta rutas con `../`).
3. El plan necesita un momento `cierre` al final (si no, la música no sube y el armado falla con «inputRange must be
   strictly monotonically increasing»).
4. Pasos desde `estacion/`: `npx tsx src/explicador.ts <plan> --paso voz`, `--paso cuadros --en …` (mirar cada
   cuadro), `--paso armar`. Comprobar yuv420p y rango tv, y que no haya silencios de más de 0,15 s.
5. Entrega: Documentos → Entregas → Divoox → Videos de Divoox → «9 - Reel diario» → «<fecha> <tema>» con el video y
   «Textos por red.md».
6. Pasarle a `escenia-metricool` la ruta del archivo (menos de 10 MB) y los textos, con la fecha de salida, y avisar a
   Gerencia (local_d05701ca-0c87-4687-bf42-61ac49410101) en una línea. Anotar la fila abajo y hacer commit.

## Reglas del contenido (que no caduque)

- Sin fecha de lanzamiento, sin «12 de diciembre» y sin el regalo de 5 USD (se apagan el 12 dic).
- Sin nombrar ciudades (las apps y los videos no listan ciudades), sin precios en voz y sin la marca de motos de la
  competencia (C-MARCA-1): moto genérica o de Divoox. Fotos solo reales con licencia (Commons) o de la propia marca.
- Solo lo que existe hoy en la app. Si la voz dice que hay un número en pantalla, se agrega el momento `contacto`.
- Costo máximo por reel: 10 centavos. Nada de Kling ni presentadores (5,62 ¢/s): eso es para campañas, no para el diario.

## Temas hechos y por hacer

| Salida (10:00 Detroit) | Tema                                                       | Estado |
| ---------------------- | ---------------------------------------------------------- | ------ |
| 8 dic 2026 (serie Consejos Divoox) | Sin regatear: ves el precio antes de pedir y quién te busca | hecho, pasado a Metricool |
| 8 dic 2026             | El conductor decide qué carreras toma (pantalla «oferta»)  | por hacer |
| 9 dic 2026             | Divoox Merchant: registra tu restaurante, ferretería o tienda | por hacer |
| 10 dic 2026            | ¿Se te quedó algo? Envíos en moto con PIN de entrega       | por hacer |
| 11 dic 2026            | Únete al equipo del Gerente de Zona de tu ciudad (código)  | por hacer |
