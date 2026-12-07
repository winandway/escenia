// C-GESTOS-1, C-SIN-VACIO y C-TONOS (Richard, 6 dic 2026): los presentadores cambian de gesto en cada línea y de un
// video al otro; en un anuncio con presentadores ningún título queda solo; el fondo claro solo donde se lee.
import { describe, expect, it } from "vitest";
import {
  esquemaPlanExplicador,
  indicacionGesto,
  LIENZO_PRESENTADOR,
  PROMETE_NUMERO,
  revisarGestos,
} from "../estacion/src/explicador-plan";

const base = {
  archivo: "prueba",
  logo: "logo.png",
  presentadores_centrados: true,
  presentadores: [
    { imagen: "camila.png", lado: "izquierda", nombre: "Camila", rol: "Divoox", voz: "venezolana" },
    { imagen: "juan.png", lado: "derecha", nombre: "Juan", rol: "Divoox", voz: "venezolano" },
    { imagen: "camila-2.png", lado: "izquierda", nombre: "Camila", rol: "Divoox", voz: "venezolana" },
  ],
  partes: [
    { quien: 0, texto: "Hola, soy Camila.", gesto: "She waves hello with one hand." },
    { quien: 1, texto: "Y yo soy Juan.", gesto: "He gives a thumbs up with his right hand." },
    { quien: 2, texto: "Descarga Divoox hoy.", gesto: "She points straight at the camera." },
  ],
  momentos: [{ frase: "Hola, soy", tipo: "foto", imagen: "f.jpg", pantalla: true }],
};

describe("C-GESTOS-1 · gestos distintos", () => {
  it("un plan con un gesto distinto en cada línea pasa", () => {
    expect(revisarGestos(esquemaPlanExplicador.parse(base))).toEqual([]);
  });

  it("falta el gesto de una línea", () => {
    const plan = esquemaPlanExplicador.parse({
      ...base,
      partes: [base.partes[0], { quien: 1, texto: "Y yo soy Juan." }, base.partes[2]],
    });
    expect(revisarGestos(plan).join(" ")).toMatch(/línea 2 \(Juan\) no tiene «gesto»/);
  });

  it("la misma persona repite gesto en el video, aunque sea con otra pose", () => {
    const plan = esquemaPlanExplicador.parse({
      ...base,
      partes: [
        base.partes[0],
        base.partes[1],
        { quien: 2, texto: "Descarga Divoox hoy.", gesto: "  she WAVES hello with one hand. " },
      ],
    });
    expect(revisarGestos(plan).join(" ")).toMatch(/Camila repite el gesto/);
  });

  it("repite un gesto de un video anterior", () => {
    const plan = esquemaPlanExplicador.parse(base);
    const problemas = revisarGestos(plan, { Juan: ["He gives a thumbs up with his right hand."] });
    expect(problemas.join(" ")).toMatch(/Juan ya hizo/);
  });

  it("al rehacer una línea, las ya hechas de este video no cuentan como repetidas", () => {
    const plan = esquemaPlanExplicador.parse(base);
    const historial = {
      Camila: ["She waves hello with one hand."],
      Juan: ["He gives a thumbs up with his right hand."],
    };
    expect(revisarGestos(plan, historial, new Set([2]))).toEqual([]);
    expect(revisarGestos(plan, historial, new Set([0])).join(" ")).toMatch(/Camila ya hizo/);
  });

  it("sin presentadores no se pide gesto", () => {
    const plan = esquemaPlanExplicador.parse({
      archivo: "x",
      logo: "l.png",
      partes: ["Hola"],
      momentos: base.momentos.map((m) => ({ ...m, frase: "Hola" })),
    });
    expect(revisarGestos(plan)).toEqual([]);
  });
});

describe("C-SIN-VACIO y C-TONOS", () => {
  it("en un anuncio con presentadores, un título sin imagen no pasa", () => {
    const r = esquemaPlanExplicador.safeParse({
      ...base,
      momentos: [{ frase: "Hola, soy", tipo: "titulo", titulo: "¿Tienes un *negocio*?" }],
    });
    expect(r.success).toBe(false);
    if (!r.success) expect(r.error.issues.map((i) => i.message).join(" ")).toMatch(/C-SIN-VACIO/);
  });

  it("con imagen sí pasa, y sin presentadores el título solo se permite", () => {
    expect(
      esquemaPlanExplicador.safeParse({
        ...base,
        momentos: [{ frase: "Hola, soy", tipo: "titulo", titulo: "Hola", imagen: "x.jpg" }],
      }).success,
    ).toBe(true);
    expect(
      esquemaPlanExplicador.safeParse({
        archivo: "x",
        logo: "l.png",
        partes: ["Hola"],
        momentos: [{ frase: "Hola", tipo: "titulo", titulo: "Hola" }],
      }).success,
    ).toBe(true);
  });

  it("el fondo claro solo en teléfono, título o descarga", () => {
    const malo = esquemaPlanExplicador.safeParse({
      ...base,
      momentos: [{ frase: "Hola, soy", tipo: "cifra", valor: 5, fondo: "claro" }],
    });
    expect(malo.success).toBe(false);
    const bueno = esquemaPlanExplicador.safeParse({
      ...base,
      momentos: [
        { frase: "Hola, soy", tipo: "telefono", imagen: "p.png", fondo: "claro" },
        { frase: "Descarga", tipo: "descarga", fondo: "rojo", lluvia: "dolares" },
      ],
    });
    expect(bueno.success).toBe(true);
  });

  it("el cierre también puede ir sobre blanco (logo de la marca sobre claro, comerciales de Valencia y Maracay)", () => {
    const r = esquemaPlanExplicador.safeParse({
      ...base,
      momentos: [{ frase: "Hola, soy", tipo: "cierre", fondo: "claro", titulo: "DESCARGA" }],
    });
    expect(r.success).toBe(true);
  });
});

// C-NUMERO-EN-PANTALLA y C-MANOS-ADENTRO (Richard, 6 dic 2026): «dice llama al número que está en pantalla y no sale
// ningún número»; «corta las manos».

describe("C-NUMERO-EN-PANTALLA · si la voz promete un número, el número sale", () => {
  const conLlamada = {
    ...base,
    partes: [
      ...base.partes,
      {
        quien: 0,
        texto: "¿Tienes dudas? Llámanos al número que ves en pantalla.",
        gesto: "She brings one hand next to her ear.",
      },
    ],
  };

  it("la voz dice «el número que ves en pantalla» y no hay momento «contacto»: no pasa", () => {
    const r = esquemaPlanExplicador.safeParse(conLlamada);
    expect(r.success).toBe(false);
    expect(JSON.stringify(r.error?.issues)).toMatch(/C-NUMERO-EN-PANTALLA/);
  });

  it("con un momento «contacto» con su teléfono, pasa", () => {
    const r = esquemaPlanExplicador.safeParse({
      ...conLlamada,
      momentos: [
        ...base.momentos,
        {
          frase: "al número que ves",
          tipo: "contacto",
          titulo: "*Llámanos*",
          telefono: "0412 1817 669",
          rotulo: "Yuswaldo Silva",
        },
      ],
    });
    expect(r.success).toBe(true);
  });

  it("con el número escrito en el título de un momento, también pasa", () => {
    const r = esquemaPlanExplicador.safeParse({
      ...conLlamada,
      momentos: [
        ...base.momentos,
        {
          frase: "al número",
          tipo: "foto",
          imagen: "f.jpg",
          pantalla: true,
          titulo: "Llama al\n*0412 1817 669*",
        },
      ],
    });
    expect(r.success).toBe(true);
  });

  it("un «contacto» sin teléfono no pasa", () => {
    const r = esquemaPlanExplicador.safeParse({
      ...base,
      momentos: [...base.momentos, { frase: "Hola, soy", tipo: "contacto", titulo: "Llámanos" }],
    });
    expect(r.success).toBe(false);
  });

  it("reconoce las formas comunes de prometer el número", () => {
    expect(PROMETE_NUMERO.test("Llámanos al número que ves en pantalla.")).toBe(true);
    expect(PROMETE_NUMERO.test("Escríbenos al número en tu pantalla")).toBe(true);
    expect(PROMETE_NUMERO.test("Mira la pantalla y marca el número")).toBe(true);
    expect(PROMETE_NUMERO.test("Pide tu moto desde el celular.")).toBe(false);
  });
});

describe("C-MANOS-ADENTRO · las manos no se salen del cuadro", () => {
  it("la indicación pide las manos dentro y cerca del cuerpo, con buena boca", () => {
    const t = indicacionGesto("He gives a thumbs up.");
    expect(t).toMatch(/^He gives a thumbs up\. /);
    expect(t).toMatch(/hands always stay inside the frame/);
    expect(t).toMatch(/no arms stretched wide/);
    expect(t).toMatch(/accurate lip sync/);
  });

  it("el lienzo del presentador tiene aire a los lados (no el angosto de 896)", () => {
    expect(LIENZO_PRESENTADOR.ancho).toBeGreaterThanOrEqual(1200);
    expect(LIENZO_PRESENTADOR.ancho / LIENZO_PRESENTADOR.alto).toBeGreaterThan(0.7);
  });
});
