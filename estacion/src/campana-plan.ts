// Lo que no toca archivos de la versión de campaña (docs/CAMPANA.md): se prueba sin la Mac.

export type Palabra = { text: string; startMs: number; endMs: number };

/** Para comparar palabras: sin mayúsculas, tildes ni signos («¡Lanzamiento» = «lanzamiento»). */
export const limpia = (t: string) =>
  t
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9ñ ]/g, "")
    .trim();

/** Dónde empieza una frase en la voz (desde `desde`): la primera palabra de una secuencia igual. */
export function inicioDeFrase(palabras: Palabra[], frase: string, desde = 0): number {
  const buscadas = frase.split(/\s+/).map(limpia).filter(Boolean);
  const ws = palabras.filter((w) => limpia(w.text));
  for (let i = 0; i < ws.length; i++) {
    const w = ws[i];
    if (!w || w.startMs < desde) continue;
    if (buscadas.every((b, k) => limpia(ws[i + k]?.text ?? "") === b)) return w.startMs;
  }
  throw new Error(`No encuentro «${frase}» en la voz (desde ${desde} ms).`);
}
