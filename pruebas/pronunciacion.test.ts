import { describe, expect, it } from "vitest";
import { paraLaVoz, textoParaLaVoz } from "@compartido/pronunciacion";

describe("pronunciación para la voz (C-VOZ-3)", () => {
  it("quita la H muda para que la voz no la aspire («Habana» sonaba «Jabana»)", () => {
    expect(paraLaVoz("Nació en La Habana, con sus hermanos y su hijo.")).toBe(
      "Nació en La Abana, con sus ermanos y su ijo.",
    );
    expect(paraLaVoz("Hoy hay ahora un hotel. ¡Hola, Héctor!")).toBe("Oy ay aora un otel. ¡Ola, Éctor!");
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
    const r = textoParaLaVoz("Trabaja con Divoox hoy", "es", (t) => t);
    expect(r.subtitulos).toBe("Trabaja con Divoox hoy");
    expect(r.voz).toBe("Trabaja con Dívuks oy");
  });
});
