import { describe, expect, it } from "vitest";
import { momentosConHora, esquemaPlanExplicador } from "../estacion/src/explicador-plan";
import { cifraConPuntos, gruposDeSubtitulos } from "../estacion/src/remotion/explicador-tipos";

// El formato «Explicador» (docs/EXPLICADOR.md): cada momento entra cuando la voz dice su frase.
const palabras = [
  { t: " Paraguay", ini: 100, fin: 500 },
  { t: " tiene", ini: 550, fin: 800 },
  { t: " seis", ini: 850, fin: 1100 },
  { t: " millones.", ini: 1150, fin: 1600 },
  { t: " Ciudad", ini: 2100, fin: 2400 },
  { t: " del", ini: 2420, fin: 2550 },
  { t: " Este", ini: 2560, fin: 2900 },
];

const plan = esquemaPlanExplicador.parse({
  archivo: "prueba",
  logo: "logo.png",
  partes: ["Paraguay tiene seis millones. Ciudad del Este"],
  momentos: [
    { frase: "Paraguay tiene", tipo: "titulo", titulo: "Paraguay" },
    { frase: "seis millones", tipo: "cifra", valor: 6 },
    { frase: "Ciudad del Este", tipo: "foto", imagen: "a.jpg" },
  ],
});

describe("momentosConHora", () => {
  it("cada momento empieza en su frase y dura hasta el siguiente", () => {
    const m = momentosConHora(plan, palabras, 5000);
    expect(m.map((x) => x.inicioMs)).toEqual([0, 730, 1980]);
    expect(m.map((x) => x.finMs)).toEqual([730, 1980, 5000]);
  });

  it("no arma si una frase no está en la voz", () => {
    const malo = { ...plan, momentos: [...plan.momentos, { frase: "Asunción", tipo: "titulo" as const }] };
    expect(() => momentosConHora(malo, palabras, 5000)).toThrow(/Asunción/);
  });
});

describe("cifras y subtítulos", () => {
  it("las cifras llevan punto de miles y coma decimal", () => {
    expect(cifraConPuntos(325819)).toBe("325.819");
    expect(cifraConPuntos(6.4, 1)).toBe("6,4");
    expect(cifraConPuntos(1.16, 2)).toBe("1,16");
  });

  it("los subtítulos van de a tres palabras como máximo y cortan en el punto", () => {
    const g = gruposDeSubtitulos(palabras);
    // «seis millones» va junto: la cifra no se parte.
    expect(g.map((x) => x.length)).toEqual([4, 3]);
  });
});

describe("hueco de canción", () => {
  it("el plan admite una parte que es el hueco de una canción", () => {
    const conHueco = esquemaPlanExplicador.parse({
      archivo: "hueco",
      logo: "logo.png",
      partes: ["Llegó Bad Bunny.", { silencio: 5, cancion: "DtMF", artista: "Bad Bunny" }, "Y la empató."],
      momentos: [{ frase: "Llegó Bad", tipo: "titulo", titulo: "Bad Bunny" }],
    });
    expect(conHueco.partes[1]).toEqual({ silencio: 5, cancion: "DtMF", artista: "Bad Bunny" });
  });
});

describe("subtítulos con cifras", () => {
  it("una cifra dicha en palabras no se parte entre dos subtítulos", () => {
    const texto = "entre veintitrés y ciento setenta y una motos Bajaj".split(" ");
    const palabras = texto.map((t, i) => ({ t: ` ${t}`, ini: i * 300, fin: i * 300 + 250 }));
    const grupos = gruposDeSubtitulos(palabras).map((g) => g.map((p) => p.t.trim()).join(" "));
    expect(grupos.some((g) => g.includes("ciento setenta y una"))).toBe(true);
    expect(grupos.some((g) => g.startsWith("y una"))).toBe(false);
  });
});
