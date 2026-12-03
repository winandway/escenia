import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { esquemaGuion } from "@compartido/guion";
import { esquemaGuionDeLaIA, guionDesdeLaIA, type GuionDeLaIA } from "@compartido/guion-ia";
import { esquemaEscenaVideo } from "../estacion/src/remotion/props";
import { volumenMusica, VOLUMEN_BAJO } from "../estacion/src/remotion/musica";
import { esquemaPlanMonigotes, piezasDeVoz } from "../estacion/src/monigotes-plan";

// C-SIN-HUECO (Richard vía Gerencia, 2 dic 2026): «ningún video sale con un recuadro vacío ni con una pausa para
// pegar algo». Retira la regla C-HUECO-1 del 17 oct 2026 en TODOS los formatos: documentales, monigotes y Explicador.
describe("sin huecos de canción en ningún formato (C-SIN-HUECO)", () => {
  it("el formato que se le pide a la IA ya no tiene dónde poner una canción", () => {
    const escena = esquemaGuionDeLaIA.shape.escenas.element.shape;
    expect("cancion" in escena).toBe(false);
    expect("cancion_artista" in escena).toBe(false);
  });

  it("una escena que la IA llame «hueco de canción» no se convierte en una pausa de 5 s", () => {
    const vacio = { seccion: "", nodos: [], flechas: [], formula: "" };
    const v = {
      tipo: "foto",
      busqueda: "Juan Gabriel 1971",
      url: "",
      prompt_imagen: "",
      cuadros: [],
      titular: "",
      fecha: "",
      cuerpo: "",
      texto_en_pantalla: "",
      foto_de: "persona",
      planos: [],
      diagrama: vacio,
    };
    const escena = (parte: string, narracion: string) => ({ parte, narracion, duracion_seg: 0, visual: v });
    const g = guionDesdeLaIA({
      titulo: "Juan Gabriel: la canción de la cárcel",
      gancho: "A los veinte años estaba preso.",
      escenas: [
        escena("gancho", "A los veinte años estaba preso."),
        escena("dato", "Ahí escribió No tengo dinero."),
        escena("cierre", "Su música sigue viva."),
      ],
      hechos_a_verificar: [],
      descripcion_youtube: "",
      etiquetas: [],
      musica: "mariachi",
    } as GuionDeLaIA);
    for (const e of g.escenas) expect(e).not.toHaveProperty("cancion");
    expect(g.escenas.some((e) => e.duracion_seg === 5 && e.narracion === "")).toBe(false);
  });

  it("un guion viejo con un hueco de canción lo pierde al leerse, y lo demás queda igual", () => {
    const visual = { tipo: "foto", busqueda: "Juan Gabriel 1990" };
    const g = esquemaGuion.parse({
      titulo: "Juan Gabriel: el preso de Lecumberri",
      gancho: "A los veinte años estaba preso.",
      escenas: [
        { parte: "gancho", narracion: "A los veinte años estaba preso.", visual },
        { parte: "dato", narracion: "Ahí escribió Amor eterno.", visual },
        {
          parte: "interludio",
          narracion: "",
          duracion_seg: 5,
          visual,
          cancion: { titulo: "Amor eterno", artista: "Juan Gabriel" },
        },
        { parte: "cierre", narracion: "Su música sigue viva.", visual },
      ],
      hechos_a_verificar: [],
      descripcion_youtube: "",
      etiquetas: [],
      musica: "mariachi",
    });
    expect(g.escenas.map((e) => e.parte)).toEqual(["gancho", "dato", "cierre"]);
    for (const e of g.escenas) expect(e).not.toHaveProperty("cancion");
  });

  it("la escena del video no lleva canción y en un interludio la música nunca se apaga", () => {
    const e = esquemaEscenaVideo.parse({
      parte: "interludio",
      inicioMs: 0,
      finMs: 5000,
      estilo: "foto",
      clip: null,
      interludio: true,
      cancion: { titulo: "Querida", artista: "Juan Gabriel" },
    });
    expect(e).not.toHaveProperty("cancion");
    const interludio = [{ inicioMs: 10_000, finMs: 15_000 }];
    expect(volumenMusica(12_500, interludio, 60_000, 70_000, 1)).toBeGreaterThan(VOLUMEN_BAJO);
  });

  it("los monigotes no aceptan canción y la voz va de corrido", () => {
    const plan = {
      titulo: ["A", "B"],
      marca: "CAPRICHOSO TV",
      partes: [
        { texto: "gancho", dibujo: "d" },
        { texto: "uno", dibujo: "d", cancion: { titulo: "X", artista: "Y" } },
      ],
    };
    expect(() => esquemaPlanMonigotes.parse(plan)).toThrow(/C-SIN-HUECO/);
    const sin = esquemaPlanMonigotes.parse({ ...plan, partes: [plan.partes[0]] });
    expect(piezasDeVoz(sin)).toEqual([{ texto: "gancho" }]);
  });

  it("ninguna plantilla dibuja el recuadro y nadie le pide huecos a la IA", () => {
    const tech = readFileSync("estacion/src/remotion/TechExplainer.tsx", "utf8");
    expect(tech).not.toMatch(/HuecoCancion|RECUADRO_HUECO|enHueco|\.cancion\b/);
    const monigotes = readFileSync("estacion/src/remotion/Monigotes.tsx", "utf8");
    expect(monigotes).not.toMatch(/hueco\b|hueco\.|ZONA\.recuadro/);
    expect(readFileSync("estacion/src/remotion/monigotes-diseno.ts", "utf8")).not.toMatch(/hueco:/);
    expect(readFileSync("estacion/src/monigotes-plan.ts", "utf8")).not.toMatch(/silencioSeg/);
    const prompt = readFileSync("src/lib/prompt.ts", "utf8");
    expect(prompt).not.toMatch(/cancion_artista|Huecos de canción \(solo/);
    expect(prompt).toMatch(/PROHIBIDO dejar huecos/);
    expect(readFileSync("compartido/tematicas/index.ts", "utf8")).not.toMatch(
      /Lleva huecos de canción|en los huecos de canción/,
    );
    expect(readFileSync("src/app/guiones/[id]/EditorGuion.tsx", "utf8")).not.toMatch(/Hueco de canción/);
  });
});
