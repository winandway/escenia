import { describe, expect, it } from "vitest";
import { inicioDeFrase, limpia } from "../estacion/src/campana-plan";

// La versión de campaña cambia de plano cuando la voz dice cada frase (docs/CAMPANA.md).
const voz = [
  { text: " el", startMs: 9000, endMs: 9080 },
  { text: " precio", startMs: 9100, endMs: 9500 },
  { text: "Descárgala", startMs: 11058, endMs: 11600 },
  { text: " hoy", startMs: 11651, endMs: 11900 },
  { text: " ¡Lanzamiento", startMs: 12799, endMs: 13600 },
  { text: " el", startMs: 13651, endMs: 13800 },
  { text: " doce", startMs: 13898, endMs: 14150 },
  { text: " el", startMs: 14200, endMs: 14300 },
];

describe("tiempos de la versión de campaña", () => {
  it("compara sin tildes ni signos", () => {
    expect(limpia(" ¡Lanzamiento")).toBe("lanzamiento");
    expect(limpia("Descárgala,")).toBe("descargala");
  });
  it("encuentra la frase entera, no solo su primera palabra", () => {
    expect(inicioDeFrase(voz, "el doce")).toBe(13651);
    expect(inicioDeFrase(voz, "Lanzamiento el doce")).toBe(12799);
  });
  it("busca desde un momento dado", () => {
    expect(inicioDeFrase(voz, "el", 13700)).toBe(14200);
  });
  it("revienta si la frase no está (un plano sin hora no se inventa)", () => {
    expect(() => inicioDeFrase(voz, "primer viaje")).toThrow(/No encuentro/);
  });
});
