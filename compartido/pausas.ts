// Pausas parejas (C-VOZ-6). La voz sale con silencios de largo muy distinto:
// unos de 0,3 s y otros de más de un segundo. Eso es lo que se siente como «el
// ritmo no se mantiene». Aquí se decide qué trozo de cada silencio se recorta,
// y cómo se corren los tiempos de las palabras después del recorte.

export type Silencio = { inicioSeg: number; finSeg: number };
export type Corte = { desdeSeg: number; hastaSeg: number };

/** Ninguna pausa dentro de una escena dura más que esto. */
export const PAUSA_MAXIMA_SEG = 0.34;
/** Un silencio más corto que esto es respiración normal: no se toca. */
export const PAUSA_QUE_SE_TOCA_SEG = 0.42;

/**
 * REGLA DEL MOTOR (C-VOZ-PEGADA, Richard, 2 dic 2026: «entre una escena y otra un espacio de silencio… se siente
 * como una duda»): entre una voz y la siguiente (otra escena, otra parte u otra persona) nunca quedan más de
 * 0,15 s de silencio. La única excepción es un silencio a propósito: el hueco de 5 s de una canción o un interludio.
 */
export const HUECO_MAXIMO_ENTRE_VOCES_MS = 150;

/** Lo que se deja de silencio al arrancar y al terminar una pieza. Sumado a la pausa entre piezas, ≤ 0,15 s. */
export const BORDE_INICIO_SEG = 0.04;
export const BORDE_FINAL_SEG = 0.06;
/** El silencio que se agrega entre una pieza y la siguiente (escenas, partes o personas). */
export const PAUSA_ENTRE_PIEZAS_MS = 40;

/**
 * Los huecos de más entre una voz y la siguiente: dónde termina la última palabra de una pieza y empieza la primera
 * de la otra. `aProposito` son los tramos que callan a propósito (huecos de canción, interludios): no cuentan.
 */
export function huecosDeMas(
  piezas: { inicioMs: number; finMs: number }[],
  aProposito: { inicioMs: number; finMs: number }[] = [],
): { despuesDeMs: number; huecoMs: number }[] {
  const ordenadas = [...piezas].sort((a, b) => a.inicioMs - b.inicioMs);
  const malos: { despuesDeMs: number; huecoMs: number }[] = [];
  for (let k = 1; k < ordenadas.length; k++) {
    const antes = ordenadas[k - 1] as { inicioMs: number; finMs: number };
    const ahora = ordenadas[k] as { inicioMs: number; finMs: number };
    const hueco = ahora.inicioMs - antes.finMs;
    const tapado = aProposito.some((a) => a.inicioMs >= antes.finMs - 1 && a.finMs <= ahora.inicioMs + 1);
    if (hueco > HUECO_MAXIMO_ENTRE_VOCES_MS && !tapado)
      malos.push({ despuesDeMs: antes.finMs, huecoMs: hueco });
  }
  return malos;
}

/**
 * De cada silencio largo se quita el centro y se deja `PAUSA_MAXIMA_SEG`
 * repartido a los lados. El silencio con que arranca o termina la pieza se
 * deja en casi nada.
 */
export function cortesDePausas(
  silencios: Silencio[],
  duracionSeg: number,
  opciones: { maximaSeg?: number; seTocaSeg?: number } = {},
): Corte[] {
  const maxima = opciones.maximaSeg ?? PAUSA_MAXIMA_SEG;
  const seToca = opciones.seTocaSeg ?? PAUSA_QUE_SE_TOCA_SEG;
  const cortes: Corte[] = [];
  for (const s of [...silencios].sort((a, b) => a.inicioSeg - b.inicioSeg)) {
    const inicio = Math.max(0, s.inicioSeg);
    const fin = Math.min(duracionSeg, s.finSeg);
    const alInicio = inicio <= 0.02;
    const alFinal = fin >= duracionSeg - 0.02;
    let corte: Corte;
    if (alInicio) corte = { desdeSeg: 0, hastaSeg: fin - BORDE_INICIO_SEG };
    else if (alFinal) corte = { desdeSeg: inicio + BORDE_FINAL_SEG, hastaSeg: duracionSeg };
    else if (fin - inicio < seToca) continue;
    else corte = { desdeSeg: inicio + maxima / 2, hastaSeg: fin - maxima / 2 };
    if (corte.hastaSeg - corte.desdeSeg > 0.03) cortes.push(corte);
  }
  return cortes;
}

/** Dónde queda un instante después de quitar los cortes. */
export function tiempoTrasCortes(t: number, cortes: Corte[]): number {
  let quitado = 0;
  for (const c of cortes) {
    if (t >= c.hastaSeg) quitado += c.hastaSeg - c.desdeSeg;
    else if (t > c.desdeSeg) quitado += t - c.desdeSeg;
  }
  return Math.max(0, t - quitado);
}

/** Los trozos de audio que se conservan, en orden. */
export function trozosQueQuedan(cortes: Corte[], duracionSeg: number): Corte[] {
  const trozos: Corte[] = [];
  let cursor = 0;
  for (const c of cortes) {
    if (c.desdeSeg > cursor) trozos.push({ desdeSeg: cursor, hastaSeg: c.desdeSeg });
    cursor = Math.max(cursor, c.hastaSeg);
  }
  if (cursor < duracionSeg) trozos.push({ desdeSeg: cursor, hastaSeg: duracionSeg });
  return trozos;
}
