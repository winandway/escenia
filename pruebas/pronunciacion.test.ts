import { describe, expect, it } from "vitest";
import { paraLaVoz, textoParaLaVoz } from "@compartido/pronunciacion";

describe("pronunciación para la voz (C-VOZ-3)", () => {
  it("quita la H muda para que la voz no la aspire («Habana» sonaba «Jabana»)", () => {
    expect(paraLaVoz("Nació en La Habana, con sus hermanos y su hijo.")).toBe(
      "Nació en La Abana, con sus ermanos y su ijo.",
    );
    expect(paraLaVoz("Ahora un hotel. ¡Hola, Héctor!")).toBe("Aora un otel. ¡Ola, Éctor!");
  });

  it("respeta los préstamos del inglés donde la H sí suena", () => {
    expect(paraLaVoz("Usa hardware en Houston y hace hip hop en Harlem.")).toBe(
      "Usa hardware en Houston y ace hip hop en Harlem.",
    );
  });

  it("nunca cambia la cantidad de palabras (los subtítulos dependen de eso)", () => {
    const t = "Hoy la Habana amaneció húmeda; ahí, entre hierro y humo, hablaba Héctor.";
    expect(paraLaVoz(t).split(/\s+/).length).toBe(t.split(/\s+/).length);
  });
});

describe("Divoox se dice «dívuks» (C-VOZ-DIVOOX, 29 nov 2026)", () => {
  it("a la voz va la forma fonética, con su puntuación, y los subtítulos conservan la marca", () => {
    expect(paraLaVoz("Llega Divoox a Guayana")).toBe("Llega Dívuks a Guayana");
    expect(paraLaVoz("pide tu Divoox.")).toBe("pide tu Dívuks.");
    expect(paraLaVoz("¡Divoox!")).toBe("¡Dívuks!");
    // C-VOZ-WINDOCE: sin la forma fonética, la voz decía «Windows».
    expect(paraLaVoz("Divoox, de Windoce, es")).toBe("Dívuks, de Uindóse, es");
    const r = textoParaLaVoz("Trabaja con Divoox hoy", "es", (t) => t);
    expect(r.subtitulos).toBe("Trabaja con Divoox hoy");
    expect(r.voz).toBe("Trabaja con Dívuks hoy");
  });
});

describe("«hoy» no se dice «oyi» (C-VOZ-HOY, 29 nov 2026)", () => {
  it("los monosílabos de vocal + y conservan la H: sin ella la voz los lee en inglés", () => {
    expect(paraLaVoz("Escríbele hoy. ¡Hoy! Hay tiempo, ¡huy!")).toBe(
      "Escríbele hoy. ¡Hoy! Hay tiempo, ¡huy!",
    );
    // Lo demás sigue igual: la H muda de «hola» u «hotel» se quita.
    expect(paraLaVoz("Hola, hoy hay hotel")).toBe("Ola, hoy hay otel");
  });
});

describe("Guacara se dice «gua-CA-ra» (C-VOZ-GUACARA, 27 dic 2026)", () => {
  it("a la voz va con tilde en la segunda sílaba y los subtítulos quedan sin ella", () => {
    expect(paraLaVoz("¿Estás en Guacara? De Guacara, a Valencia.")).toBe(
      "¿Estás en Gua-cára? De Gua-cára, a Valencia.",
    );
    expect(textoParaLaVoz("Muévete por Guacara.", "es", (t) => t).subtitulos).toBe("Muévete por Guacara.");
  });
});
