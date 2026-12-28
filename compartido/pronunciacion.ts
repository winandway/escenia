// Ajustes de ortografía SOLO para lo que se manda a la voz (los subtítulos
// conservan la palabra original). En español la H es muda, pero el modelo de
// voz la aspira en algunas palabras («Habana» sonaba «Jabana»): se quita la H
// muda delante de vocal, salvo en préstamos del inglés donde sí se aspira.
const CON_H_ASPIRADA = new Set([
  "hardware",
  "hacker",
  "hackers",
  "hashtag",
  "hobby",
  "hobbies",
  "hip",
  "hop",
  "hot",
  "hollywood",
  "houston",
  "harvard",
  "hilton",
  "harry",
  "harlem",
  "hulk",
  "hyundai",
  "heineken",
  "hong",
  "hannah",
  "hawái",
  "hawaii",
  "hámster",
  "hall",
  "hamburguesa",
  "handicap",
  "hello",
  "home",
  "hosting",
  "host",
  "hit",
  "hits",
  "hippie",
  "hippies",
  "hobbit",
  "hockey",
  "holding",
  "hooligan",
  "hotmail",
  "html",
  "http",
  "https",
]);

/**
 * Monosílabos de vocal + «y» («hoy», «hay», «huy»): sin la H, la voz v3 los lee como en inglés y
 * «hoy» sonaba «oyi» (video del equipo de Yuswaldo, 29 nov 2026). Con la H escrita los dice bien:
 * se comprobó con tres voces venezolanas (C-VOZ-HOY).
 */
const MONOSILABO_CON_Y = /^h[aeiou]y$/u;

const VOCAL = "[aeiouáéíóúAEIOUÁÉÍÓÚ]";
const H_INICIAL = new RegExp(`^([¿¡"«(]*)([hH])(${VOCAL})`, "u");
const H_ENTRE_VOCALES = /([aeiouáéíóú])h([aeiouáéíóú])/giu;

function quitarH(palabra: string): string {
  // «Habana» → «Abana», «hermanos» → «ermanos», «ahora» → «aora». Conserva la mayúscula.
  return palabra
    .replace(
      H_INICIAL,
      (_, pre: string, h: string, vocal: string) => pre + (h === "H" ? vocal.toUpperCase() : vocal),
    )
    .replace(H_ENTRE_VOCALES, "$1$2");
}

/**
 * Marcas que la voz lee mal tal como se escriben: se le manda la forma fonética y los subtítulos
 * conservan la marca (Divoox se dice «dívuks», manual de marca; C-VOZ-DIVOOX, 29 nov 2026).
 * Windoce se lee en español, «uindóse»: tal como se escribe, la voz decía «Windows» (C-VOZ-WINDOCE, 1 dic 2026).
 * Guacara lleva la fuerza en la segunda sílaba («gua-CA-ra»): el guion y la tilde van solo para la voz (C-VOZ-GUACARA, 27 dic 2026).
 */
const FONETICA: Record<string, string> = { divoox: "Dívuks", windoce: "Uindóse", guacara: "Gua-cára" };

/** Texto para la voz: misma cantidad de palabras que el original (los subtítulos dependen de eso). */
export function paraLaVoz(texto: string): string {
  return texto
    .split(/(\s+)/)
    .map((trozo) => {
      if (/^\s+$/.test(trozo)) return trozo;
      const marca = trozo.match(/^([¿¡"«(]*)([^\s.,;:!?»")]+)([.,;:!?»")]*)$/u);
      const fonetica = marca ? FONETICA[marca[2]!.toLowerCase()] : undefined;
      if (marca && fonetica) return marca[1] + fonetica + marca[3];
      if (!/[hH]/.test(trozo)) return trozo;
      const limpia = trozo.replace(/^[¿¡"«(]+|[.,;:!?»")]+$/gu, "").toLowerCase();
      if (CON_H_ASPIRADA.has(limpia) || MONOSILABO_CON_Y.test(limpia)) return trozo;
      if (/^[¿¡"«(]*[hH][aeiouáéíóúAEIOUÁÉÍÓÚ]/u.test(trozo) || /[aeiouáéíóú]h[aeiouáéíóú]/iu.test(trozo)) {
        return quitarH(trozo);
      }
      return trozo;
    })
    .join("");
}

/**
 * Lo que se le manda a la voz y lo que se muestra en los subtítulos, según el idioma. En español,
 * las cifras van en letras (la voz lee mal «1925») y a la voz se le quita la H muda. En inglés no se
 * toca nada: «100», «here» y «how» están bien como están (C-COMERCIAL-1).
 */
export function textoParaLaVoz(
  texto: string,
  idioma: "es" | "en",
  enLetras: (t: string) => string,
): { subtitulos: string; voz: string } {
  const limpio = texto.trim();
  if (idioma !== "es") return { subtitulos: limpio, voz: limpio };
  const subtitulos = enLetras(limpio);
  return { subtitulos, voz: paraLaVoz(subtitulos) };
}
