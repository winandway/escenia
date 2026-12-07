import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

// C-PERSONAJE-ENTERO (Richard, 6 dic 2026): queda PROHIBIDO el personaje (o quien va en la moto) metido en un recuadro
// con borde rojo: el recuadro le corta la cabeza a la gente. El personaje va COMPLETO y GRANDE, de cuerpo entero,
// parado abajo, sin marco; el logo y el texto arriba; el fondo a pantalla completa.
const fuente = readFileSync("estacion/src/remotion/Explicador.tsx", "utf8").split("\n");

describe("C-PERSONAJE-ENTERO: ningún recuadro con borde alrededor de una imagen", () => {
  it("la plantilla no tiene tarjetas de imagen con borde (overflow oculto + borde de color)", () => {
    const malos: string[] = [];
    fuente.forEach((linea, i) => {
      if (!/border:\s*`[^`]*solid/.test(linea)) return;
      const vecino = fuente.slice(Math.max(0, i - 14), i + 14).join("\n");
      if (/overflow:\s*"hidden"/.test(vecino) && /borderRadius/.test(vecino))
        malos.push(`línea ${i + 1}: ${linea.trim()}`);
    });
    expect(malos).toEqual([]);
  });
});
