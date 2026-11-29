import { describe, expect, it } from "vitest";
import {
  escalarAlineacion,
  FACTOR_MAXIMO,
  FACTOR_MAXIMO_CON_NUMEROS,
  FACTOR_MINIMO,
  factorDeRitmo,
  LETRAS_POR_SEGUNDO_OBJETIVO,
  letrasHabladas,
} from "@compartido/ritmo";

describe("ritmo de lectura parejo (C-VOZ-4)", () => {
  const texto =
    "Celia Caridad Cruz y Alfonso nació en La Habana, en el barrio de Santos Suárez, y cantó para todo el mundo.";

  it("cuenta solo letras pronunciadas", () => {
    expect(letrasHabladas("Hola, mundo.")).toBe(9);
  });

  it("acelera las piezas lentas y frena las rápidas hacia el mismo ritmo", () => {
    const letras = letrasHabladas(texto);
    expect(factorDeRitmo(texto, letras / 8.5)).toBeGreaterThan(1.2); // leía a 8,5 letras/s: se acelera
    expect(factorDeRitmo(texto, letras / 13)).toBeLessThan(0.95); // leía a 13: se frena un poco
    expect(factorDeRitmo(texto, letras / LETRAS_POR_SEGUNDO_OBJETIVO)).toBe(1);
  });

  it("nunca pasa de los topes ni toca piezas muy cortas", () => {
    expect(factorDeRitmo(texto, 60)).toBe(FACTOR_MAXIMO);
    expect(factorDeRitmo(texto, 1)).toBe(FACTOR_MINIMO);
    expect(factorDeRitmo("Sí.", 2)).toBe(1);
  });

  it("al acelerar, los tiempos de los subtítulos se acortan en la misma proporción", () => {
    const a = escalarAlineacion(
      { characters: ["a", "b"], character_start_times_seconds: [0, 1], character_end_times_seconds: [1, 2] },
      1.25,
    );
    expect(a.character_end_times_seconds).toEqual([0.8, 1.6]);
  });
});

describe("un número no pierde sílabas al acelerar (C-VOZ-CIFRAS, 29 nov 2026)", () => {
  it("la pieza que dice un número se acelera poco: «doce» no puede sonar «dos»", () => {
    const fecha = "¡Ola, Guayana! El doce de diciembre llega Dívuks a Puerto Ordaz y San Félix.";
    const lenta = letrasHabladas(fecha) / 8; // leía lento: sin el tope se aceleraría un 25 %
    expect(factorDeRitmo(fecha, lenta)).toBe(FACTOR_MAXIMO_CON_NUMEROS);
    expect(
      factorDeRitmo("Llámanos al cuatro uno dos, ochocientos diecisiete, seis seis nueve hoy mismo.", 20),
    ).toBe(FACTOR_MAXIMO_CON_NUMEROS);
    expect(
      factorDeRitmo("Nació en mil novecientos veinticinco en una casa grande de Santos Suárez.", 20),
    ).toBe(FACTOR_MAXIMO_CON_NUMEROS);
    // Sin números, el tope de siempre (y «once» no se confunde con «doncella» ni «dos» con «dosis»).
    expect(factorDeRitmo("La doncella pidió paciencia y dosis de calma a todo el pueblo entero.", 20)).toBe(
      FACTOR_MAXIMO,
    );
  });
});
