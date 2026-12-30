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
        expect(caja.arriba + caja.alto).toBeLessThanOrEqual(c.alto); // los pies, parados abajo (con su margen)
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

// Correcciones de Gerencia del 6 dic 2026 (misma orden de Richard):
// 1) los pies del personaje nunca tocan el borde de abajo (antes los zapatos quedaban cortados al ras);
// 2) una pantalla de la app de fondo va borrosa y oscura: nada de su texto se lee detrás del logo ni del título.
describe("C-PERSONAJE-ENTERO: margen bajo los pies y pantallas de la app borrosas", () => {
  for (const [nombre, ancho, alto] of [
    ["vertical", 1080, 1920],
    ["horizontal", 1920, 1080],
  ] as const)
    for (const aspecto of [1024 / 1536, 1536 / 1024])
      it(`${nombre}, aspecto ${aspecto.toFixed(2)}: queda un margen bajo los pies (≥ 3 % del alto)`, () => {
        const caja = cajaPersonaje(ancho, alto, aspecto);
        expect(alto - (caja.arriba + caja.alto)).toBeGreaterThanOrEqual(alto * 0.03);
      });

  const base = (imagen: string, extra: Record<string, unknown> = {}) => ({
    archivo: "x",
    logo: "l.png",
    partes: ["hola"],
    momentos: [{ frase: "hola", tipo: "titulo", imagen, ...extra }],
  });

  it("una pantalla de la app de fondo sin «borroso» se rechaza", () => {
    expect(() => esquemaPlanExplicador.parse(base("fotos/pantalla-precio.png"))).toThrow(/borroso/);
    expect(() =>
      esquemaPlanExplicador.parse(base("fotos/pantalla-precio.png", { borroso: true })),
    ).not.toThrow();
  });

  it("una foto real de fondo no necesita «borroso»", () => {
    expect(() => esquemaPlanExplicador.parse(base("fotos/puerto-ordaz-aire.jpg"))).not.toThrow();
  });

  it("la plantilla desenfoca y oscurece el fondo cuando es una pantalla de la app", () => {
    const plantilla = fuente.join("\n");
    expect(plantilla).toMatch(/m\.borroso/);
    expect(plantilla).toMatch(/blur\(/);
  });
});

// C-CIERRE-CON-GENTE (7 dic 2026, comerciales de Valencia y Maracay): el cierre le guarda su lugar abajo a quien habla;
// si la plantilla lo esconde en el cierre, queda media pantalla vacía.
describe("C-CIERRE-CON-GENTE: en el cierre se ve quien habla", () => {
  it("los presentadores solo se esconden fuera de las fotos y del cierre", () => {
    const texto = fuente.join("\n");
    expect(texto).toMatch(/\.filter\(\(m\) => m\.tipo !== "foto" && m\.tipo !== "cierre"\)/);
  });
});

// 30 dic 2026 (Consejo 18): «HABÍA GASTADO / TODO» ocupó dos líneas y la segunda le tapaba la gorra a Juan.
describe("C-PERSONAJE-ENTERO: el subtítulo de dos líneas crece hacia arriba, nunca sobre la cabeza", () => {
  it("sobre un personaje, el subtítulo se ancla por abajo", () => {
    const texto = fuente.join("\n");
    expect(texto).toMatch(/sobreElPersonaje !== undefined\s*\?\s*\{ bottom: height - sobreElPersonaje \}/);
    expect(texto).not.toMatch(/top:\s*sobreElPersonaje/);
  });
});
