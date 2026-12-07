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

import { cajaPersonaje } from "../estacion/src/remotion/explicador-tipos";
import { esquemaPlanExplicador } from "../estacion/src/explicador-plan";

describe("C-PERSONAJE-ENTERO: el personaje va entero, grande y abajo", () => {
  const cuadros = [
    { nombre: "vertical", ancho: 1080, alto: 1920 },
    { nombre: "horizontal", ancho: 1920, alto: 1080 },
  ];
  // Una persona de pie (1024x1536) y quien va en la moto con su pasajero (1536x1024).
  const aspectos = [1024 / 1536, 1536 / 1024];

  for (const c of cuadros)
    for (const a of aspectos)
      it(`${c.nombre}, aspecto ${a.toFixed(2)}: cabeza, piernas y pies quedan dentro del cuadro`, () => {
        const caja = cajaPersonaje(c.ancho, c.alto, a);
        expect(caja.arriba).toBeGreaterThanOrEqual(0); // la cabeza no se corta arriba
        expect(caja.izquierda).toBeGreaterThanOrEqual(0);
        expect(caja.izquierda + caja.ancho).toBeLessThanOrEqual(c.ancho); // ni a los lados
        expect(caja.arriba + caja.alto).toBeCloseTo(c.alto, 5); // los pies, parados abajo
        expect(caja.ancho / caja.alto).toBeCloseTo(a, 5); // sin deformar ni recortar la imagen
        expect(caja.alto).toBeGreaterThanOrEqual(c.alto * 0.3); // grande
      });

  it("el plano «medio» (de la cintura para arriba) queda prohibido", () => {
    const plan = (plano: string) => ({
      archivo: "x",
      logo: "l.png",
      partes: [{ quien: 0, texto: "hola", plano }],
      presentadores: [{ imagen: "a.png", lado: "izquierda", nombre: "A", rol: "r", voz: "neutra" }],
      momentos: [{ frase: "hola", tipo: "titulo", imagen: "fondo.jpg" }],
    });
    expect(() => esquemaPlanExplicador.parse(plan("medio"))).toThrow();
    expect(() => esquemaPlanExplicador.parse(plan("solo"))).not.toThrow();
  });
});
