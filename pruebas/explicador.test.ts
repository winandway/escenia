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

// C-SIN-HUECO (Richard vía Gerencia, 2 dic 2026): el recuadro negro de la canción salía vacío y se veía feo.
// Ningún video del Explicador vuelve a tener un hueco ni un recuadro para pegar algo después.
import { readFileSync } from "node:fs";
import path from "node:path";

describe("sin hueco de canción (C-SIN-HUECO)", () => {
  const conHueco = {
    archivo: "hueco",
    logo: "logo.png",
    partes: ["Llegó Bad Bunny.", { silencio: 5, cancion: "DtMF", artista: "Bad Bunny" }, "Y la empató."],
    momentos: [{ frase: "Llegó Bad", tipo: "titulo", titulo: "Bad Bunny" }],
  };

  it("el plan rechaza una parte que sea un hueco de canción", () => {
    expect(() => esquemaPlanExplicador.parse(conHueco)).toThrow(/C-SIN-HUECO/);
    expect(() =>
      esquemaPlanExplicador.parse({
        ...conHueco,
        partes: ["Hola.", { cancion: "DtMF", artista: "Bad Bunny" }],
      }),
    ).toThrow(/C-SIN-HUECO/);
  });

  it("la canción se nombra con texto y la narración sigue de corrido", () => {
    const bien = esquemaPlanExplicador.parse({
      ...conHueco,
      partes: ["Llegó Bad Bunny con DtMF.", "Y la empató."],
      momentos: [{ frase: "Llegó Bad", tipo: "titulo", titulo: "«*DtMF*»" }],
    });
    expect(bien.partes.every((p) => typeof p === "string")).toBe(true);
  });

  it("la plantilla no dibuja ningún recuadro de hueco ni recibe huecos", () => {
    const raiz = path.join(__dirname, "..", "estacion", "src");
    const plantilla = readFileSync(path.join(raiz, "remotion", "Explicador.tsx"), "utf8");
    const tipos = readFileSync(path.join(raiz, "remotion", "explicador-tipos.ts"), "utf8");
    const pasos = readFileSync(path.join(raiz, "explicador.ts"), "utf8");
    expect(plantilla).not.toMatch(/function Hueco|props\.huecos/);
    expect(tipos).not.toMatch(/huecos\??:/);
    expect(pasos).not.toMatch(/huecos:|silencioSeg|aProposito/);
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

// C-VOZ-PEGADA (Richard, 2 dic 2026): entre una voz y la siguiente nunca más de 0,15 s de silencio.
import { unirLineas } from "../estacion/src/explicador-plan";
import {
  BORDE_FINAL_SEG,
  BORDE_INICIO_SEG,
  HUECO_MAXIMO_ENTRE_VOCES_MS,
  huecosDeMas,
  PAUSA_ENTRE_PIEZAS_MS,
} from "../compartido/pausas";

describe("voz pegada entre líneas (C-VOZ-PEGADA)", () => {
  // Dos líneas como las devuelve la voz: con silencio antes de la primera palabra y después de la última.
  const linea = (n: number) => ({
    palabras: [
      { t: `uno${n}`, ini: 220, fin: 600 },
      { t: `dos${n}`, ini: 650, fin: 1100 },
    ],
    duracionMs: 1450,
  });

  it("entre la última palabra de una línea y la primera de la otra quedan 0,15 s o menos", () => {
    const { palabras, tramos } = unirLineas([linea(1), linea(2), linea(3)], 40);
    for (let k = 1; k < 3; k++) {
      const fin = palabras[k * 2 - 1]!.fin;
      const inicio = palabras[k * 2]!.ini;
      expect(inicio - fin).toBeLessThanOrEqual(HUECO_MAXIMO_ENTRE_VOCES_MS);
    }
    // El clip de quien habla arranca donde se recortó la voz.
    expect(tramos[0]!.recorteMs).toBe(180);
  });

  it("un silencio a propósito (interludio de los documentales) se deja entero", () => {
    const { tramos } = unirLineas(
      [linea(1), { palabras: [], duracionMs: 5000, aProposito: true }, linea(2)],
      40,
    );
    expect(tramos[1]!.largoMs).toBe(5000);
    expect(
      huecosDeMas(
        [
          { inicioMs: 0, finMs: 1000 },
          { inicioMs: 6100, finMs: 7000 },
        ],
        [{ inicioMs: 1040, finMs: 6040 }],
      ),
    ).toEqual([]);
  });

  it("un silencio de más entre voces se detecta", () => {
    expect(
      huecosDeMas([
        { inicioMs: 0, finMs: 1000 },
        { inicioMs: 1400, finMs: 2000 },
      ]),
    ).toHaveLength(1);
  });

  it("en los documentales, la pausa entre escenas más los bordes no pasa de 0,15 s", () => {
    expect(BORDE_INICIO_SEG * 1000 + BORDE_FINAL_SEG * 1000 + PAUSA_ENTRE_PIEZAS_MS).toBeLessThanOrEqual(
      HUECO_MAXIMO_ENTRE_VOCES_MS,
    );
  });
});

// C-ARMADO-FRESCO (2 dic 2026): después de corregir un plan y mirar cuadros, el armado reusaba el video viejo.
import { crudoAlDia } from "../estacion/src/explicador-plan";

describe("armado fresco (C-ARMADO-FRESCO)", () => {
  it("se reusa el crudo solo si se armó con las mismas propiedades", () => {
    expect(crudoAlDia(true, '{"a":1}', '{"a":1}')).toBe(true);
    expect(crudoAlDia(true, '{"a":1}', '{"a":2}')).toBe(false);
    expect(crudoAlDia(true, null, '{"a":1}')).toBe(false);
    expect(crudoAlDia(false, '{"a":1}', '{"a":1}')).toBe(false);
  });

  it("la firma del crudo no es el archivo de propiedades que también escribe el paso de cuadros", () => {
    const pasos = readFileSync(path.join(__dirname, "..", "estacion", "src", "explicador.ts"), "utf8");
    expect(pasos).toMatch(/crudoAlDia\(/);
    expect(pasos).not.toMatch(/const igual = existsSync\(rutaProps\)/);
  });
});
