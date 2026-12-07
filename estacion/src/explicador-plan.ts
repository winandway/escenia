// El plan del formato «Explicador» (docs/EXPLICADOR.md) y la hora de cada momento: lo puro, con pruebas
// (pruebas/explicador.test.ts). Los pasos que pagan la voz y arman el video están en explicador.ts.
import { z } from "zod";
import { VOCES } from "@compartido/guion";
import { tiemposDeFrases } from "./publicidad-plan";
import type { MomentoExplicador } from "./remotion/explicador-tipos";

export const esquemaItem = z.object({
  texto: z.string(),
  imagen: z.string().optional(),
  frase: z.string().optional(),
  valor: z.number().optional(),
});
const esquemaMomento = z.object({
  frase: z.string(),
  tipo: z.enum([
    "foto",
    "cifra",
    "titulo",
    "suma",
    "telefono",
    "cierre",
    "mapa",
    "proporcion",
    "pasos",
    "linea",
    "barras",
    "telefonos",
    "descarga",
    "contacto",
  ]),
  /** «contacto»: el número para llamar, grande y legible, con el nombre y el cargo de quien atiende (rotulo, rotulo2). */
  telefono: z.string().optional(),
  /**
   * El color de fondo de este momento (C-TONOS, Richard 6 dic 2026: «no todo el video igual»): oscuro (negro con rojo,
   * el de siempre), rojo, noche (azul) o claro (blanco; solo en «telefono», «titulo», «descarga» y «cierre»).
   */
  fondo: z.enum(["oscuro", "rojo", "noche", "claro"]).optional(),
  /** Billetes que caen sobre el momento (por ejemplo, cuando se nombran los dólares de regalo). */
  lluvia: z.enum(["dolares"]).optional(),
  /** Un clip de video (una foto animada) en vez de la foto quieta, de fondo a pantalla completa. */
  video: z.string().optional(),
  /** El nombre de un mapa ya proyectado en `mapa/<nombre>.json` (junto al plan). */
  mapa: z.string().optional(),
  resaltar: z.string().optional(),
  punto: z.string().optional(),
  pines: z.array(z.string()).optional(),
  puntoTexto: z.string().optional(),
  dibujar: z.boolean().optional(),
  total: z.number().int().min(1).max(20).optional(),
  resaltados: z.number().int().min(0).max(20).optional(),
  pie: z.string().optional(),
  imagenCierre: z.string().optional(),
  imagen: z.string().optional(),
  imagen2: z.string().optional(),
  completa: z.boolean().optional(),
  /** C-PERSONAJE-ENTERO: imagen sin fondo del personaje, de cuerpo entero, abajo y sin marco. */
  personaje: z.string().optional(),
  borroso: z.boolean().optional(),
  pantalla: z.boolean().optional(),
  rotulo: z.string().optional(),
  rotulo2: z.string().optional(),
  credito: z.string().optional(),
  titulo: z.string().optional(),
  subtitulo: z.string().optional(),
  valor: z.number().optional(),
  decimales: z.number().int().min(0).max(2).optional(),
  prefijo: z.string().optional(),
  sufijo: z.string().optional(),
  etiqueta: z.string().optional(),
  fuente: z.string().optional(),
  items: z.array(esquemaItem).optional(),
  resultado: z.string().optional(),
  logos: z.array(z.string()).optional(),
  sonido: z.string().optional(),
});

/** La voz promete un número a la vista («al número que ves en pantalla», «el número en tu pantalla»…). */
/** Un número de teléfono escrito (siete cifras o más, con espacios, guiones o «+»). */
export const UN_TELEFONO = /\+?\d[\d\s-]{5,}\d/;
export const PROMETE_NUMERO = /n[uú]mero[^.?!]{0,40}\bpantalla\b|pantalla[^.?!]{0,20}\bn[uú]mero\b/i;

/**
 * C-MANOS-ADENTRO (Richard, 6 dic 2026: «corta las manos»): el lienzo de cada presentador para OmniHuman. Con 896 de
 * ancho, al abrir los brazos las manos se salían del cuadro; con 1200 hay aire a los lados y la persona mide lo mismo.
 */
export const LIENZO_PRESENTADOR = { ancho: 1200, alto: 1536 } as const;

/**
 * La indicación de cada línea para OmniHuman: el gesto (C-GESTOS-1), la boca bien sincronizada («fíjate en los
 * movimientos de la boca») y las manos siempre dentro del cuadro y cerca del cuerpo (C-MANOS-ADENTRO).
 */
export function indicacionGesto(gesto: string): string {
  return `${gesto.trim()} Natural, expressive talking with accurate lip sync to the speech, clear mouth movements. Full body stays in frame, hands always stay inside the frame and close to the body (no arms stretched wide), feet in place, plain background, no camera movement: the camera stays fixed at the same distance the whole time, never zooms in or pushes toward the face, head to feet always visible.`;
}

export const esquemaPlanExplicador = z
  .object({
    archivo: z.string().regex(/^[a-z0-9-]+$/),
    voz: z.enum(VOCES).default("neutra"),
    /** 0 = la voz tal como la entrega ElevenLabs, sin tocarle la velocidad (C-VOZ-NATURAL). */
    letras_por_segundo: z.number().min(0).max(16).default(13),
    acento: z.string().default("#F20D20"),
    oscuro: z.string().default("#101010"),
    logo: z.string(),
    musica: z.string().nullable().default(null),
    musica_volumen: z.number().min(0).max(0.3).default(0.1),
    cola_ms: z.number().min(0).max(10_000).default(4500),
    formatos: z.array(z.enum(["9x16", "16x9"])).default(["9x16", "16x9"]),
    /**
     * La voz por partes: texto, o una línea de un presentador. NUNCA un hueco para pegar algo después (C-SIN-HUECO,
     * Richard, 2 dic 2026): el recuadro negro con el nombre de la canción salía vacío y «se ve muy feo». La canción se
     * nombra con la voz y, si se quiere, con un momento `titulo`; la narración sigue de corrido.
     */
    partes: z
      .array(
        z
          .unknown()
          .superRefine((v, ctx) => {
            if (v && typeof v === "object" && ("silencio" in v || "cancion" in v))
              ctx.addIssue({
                code: "custom",
                message:
                  "C-SIN-HUECO: el video no lleva huecos ni recuadros para pegar una canción. Quita la parte con «silencio»/«cancion» y nombra la canción con la voz o con un momento «titulo».",
              });
          })
          .pipe(
            z.union([
              z.string().min(1),
              // Una línea de un presentador (conversación): `quien` es su lugar en `presentadores`.
              z.object({
                quien: z.number().int().min(0).max(3),
                texto: z.string().min(1),
                // «medio» (de la cintura para arriba) quedó prohibido: el personaje va siempre entero (C-PERSONAJE-ENTERO).
                plano: z.enum(["dos", "solo"]).optional(),
                /**
                 * Lo que hace con el cuerpo mientras habla (en inglés, para el modelo). Obligatorio y distinto en cada
                 * línea de la misma persona, y distinto de los videos anteriores (C-GESTOS-1, Richard 6 dic 2026).
                 */
                gesto: z.string().min(8).optional(),
              }),
            ]),
          ),
      )
      .min(1),
    /** Presentadores de cuerpo completo (conversación), cada uno con su voz del banco. */
    presentadores: z
      .array(
        z.object({
          imagen: z.string(),
          video: z.string().optional(),
          lado: z.enum(["izquierda", "derecha"]),
          nombre: z.string(),
          rol: z.string(),
          voz: z.enum(VOCES),
        }),
      )
      .optional(),
    /** Alto de los presentadores en el vertical (px sobre 1920). */
    presentadores_alto: z.number().min(400).max(1200).optional(),
    /** Subtítulos abajo, sobre las piernas, para dejar libre la foto de arriba. */
    subtitulos_abajo: z.boolean().default(false),
    /** Habla uno solo en el centro y el otro no aparece. */
    presentadores_centrados: z.boolean().default(false),
    /** Silencio entre una línea y la siguiente en una conversación. */
    pausa_turno_ms: z.number().min(0).max(50).default(40),
    /** Archivo (junto al plan) con los gestos ya usados por cada presentador en videos anteriores (C-GESTOS-1). */
    historial_gestos: z.string().optional(),
    momentos: z.array(esquemaMomento).min(1),
  })
  .superRefine((plan, ctx) => {
    // C-NUMERO-EN-PANTALLA (Richard, 6 dic 2026): la voz decía «llámanos al número que ves en pantalla» y no salía
    // ningún número («y peor aún… no sale ningún número»). Si la voz promete un número en pantalla, el plan tiene que
    // traer un momento «contacto» con su teléfono; y todo «contacto» lleva el teléfono.
    const textoVoz = plan.partes.map((p) => (typeof p === "string" ? p : p.texto)).join(" ");
    // Cuenta un «contacto» con su teléfono o un momento que ya escriba el número (por ejemplo, en el título).
    const muestraNumero = plan.momentos.some(
      (m) =>
        !!m.telefono?.trim() ||
        [m.titulo, m.subtitulo, m.rotulo, m.rotulo2, m.etiqueta].some(
          (t) => typeof t === "string" && UN_TELEFONO.test(t),
        ),
    );
    if (PROMETE_NUMERO.test(textoVoz) && !muestraNumero)
      ctx.addIssue({
        code: "custom",
        path: ["momentos"],
        message:
          "C-NUMERO-EN-PANTALLA: la voz dice que hay un número en pantalla y ningún momento lo muestra. Agrega un momento «contacto» con «telefono» (y el nombre en «rotulo»).",
      });
    for (const [i, m] of plan.momentos.entries()) {
      if (m.tipo === "contacto" && !m.telefono?.trim())
        ctx.addIssue({
          code: "custom",
          path: ["momentos", i, "telefono"],
          message: `C-NUMERO-EN-PANTALLA: el momento «${m.frase}» es un «contacto» sin teléfono.`,
        });
      // C-SIN-VACIO (Richard, 6 dic 2026): en un anuncio con presentadores, un título solo dejaba media pantalla vacía
      // («ese espacio allí debe de llevar algo»). Ahí todo título lleva su imagen. (Los videos narrados sin
      // presentadores, como el diario de Caprichoso TV, siguen pudiendo nombrar una canción con un título solo.)
      if (plan.presentadores?.length && m.tipo === "titulo" && !m.imagen && !m.personaje && !m.logos?.length)
        ctx.addIssue({
          code: "custom",
          path: ["momentos", i],
          message: `C-SIN-VACIO: el momento «${m.frase}» es un título sin imagen y deja la pantalla vacía. Ponle «imagen» o usa otro tipo.`,
        });
      // C-PERSONAJE-ENTERO: una pantalla de la app de fondo SIEMPRE va borrosa y oscura (su texto chocaba con el logo).
      if (m.imagen && /(^|\/)pantalla[-_]|capturas-app/i.test(m.imagen) && !m.borroso)
        ctx.addIssue({
          code: "custom",
          path: ["momentos", i, "borroso"],
          message: `C-PERSONAJE-ENTERO: «${m.imagen}» es una pantalla de la app y va de fondo: ponle «borroso: true» para que no se lea detrás del logo ni del título.`,
        });
      if (m.fondo === "claro" && !["telefono", "titulo", "descarga", "cierre"].includes(m.tipo))
        ctx.addIssue({
          code: "custom",
          path: ["momentos", i],
          message: `C-TONOS: el fondo claro solo va en «telefono», «titulo», «descarga» o «cierre» (las letras blancas de «${m.tipo}» no se leerían).`,
        });
    }
  });
export type PlanExplicador = z.infer<typeof esquemaPlanExplicador>;

/**
 * Pone hora a cada momento: entra cuando la voz dice su frase y dura hasta el siguiente. El primero empieza en 0.
 * Si una frase no está en la voz, se dice cuál y no se arma (un momento fuera de sitio es peor que ninguno).
 */
export function momentosConHora(
  plan: Pick<PlanExplicador, "momentos">,
  palabras: { t: string; ini: number; fin: number }[],
  duracionMs: number,
): MomentoExplicador[] {
  const lista = palabras.map((p) => ({
    text: p.t,
    startMs: p.ini,
    endMs: p.fin,
    timestampMs: null,
    confidence: null,
  }));
  const horas = tiemposDeFrases(
    plan.momentos.map((m) => m.frase),
    lista,
  );
  const faltan = plan.momentos.filter((_, i) => horas[i] === null).map((m) => `«${m.frase}»`);
  if (faltan.length) throw new Error(`Estas frases no están en la voz: ${faltan.join(", ")}`);
  return plan.momentos.map((m, i) => {
    const inicioMs = i === 0 ? 0 : Math.max(0, (horas[i] as number) - 120);
    const siguiente = horas[i + 1];
    const finMs = siguiente == null ? duracionMs : Math.max(inicioMs + 300, siguiente - 120);
    const items = m.items?.map((it) => {
      if (!it.frase) return { texto: it.texto, imagen: it.imagen, valor: it.valor };
      const [h] = tiemposDeFrases(
        [it.frase],
        lista.filter((p) => p.startMs >= inicioMs),
      );
      if (h == null) throw new Error(`La frase «${it.frase}» del momento «${m.frase}» no está en la voz.`);
      return { texto: it.texto, imagen: it.imagen, valor: it.valor, inicioMs: h - 80 };
    });
    // La frase, el sonido y el nombre del mapa son del plan, no de la plantilla.
    const { frase, sonido, mapa, ...resto } = m;
    void frase;
    void sonido;
    void mapa;
    return { ...resto, items, inicioMs, finMs };
  });
}

/** Lo que se deja antes de la primera palabra y después de la última de cada línea al pegarlas (C-VOZ-PEGADA). */
export const MARGEN_LINEA = { antesMs: 40, despuesMs: 60 } as const;

type LineaDeVoz = {
  palabras: { t: string; ini: number; fin: number }[];
  duracionMs: number;
  aProposito?: boolean;
  /** Dónde empieza y termina el sonido de verdad (medido en el audio); manda sobre los tiempos de las palabras. */
  sonido?: { inicioMs: number; finMs: number };
};

/**
 * Pega las líneas de la voz una tras otra: cada una se recorta a sus palabras (con un margen corto) y la siguiente
 * entra a `pausaMs`. Así, entre una voz y la otra nunca quedan más de 0,15 s (salvo un silencio a propósito, como
 * el hueco de una canción, que se deja entero). Devuelve dónde queda cada línea, cuánto se le recortó al principio
 * (el clip de quien habla arranca ahí) y las palabras en su hora nueva.
 */
export function unirLineas(lineas: LineaDeVoz[], pausaMs: number) {
  let cursor = 0;
  const tramos: {
    inicioMs: number;
    finMs: number;
    recorteMs: number;
    largoMs: number;
    aProposito: boolean;
  }[] = [];
  const palabras: { t: string; ini: number; fin: number }[] = [];
  for (const l of lineas) {
    const primera = l.palabras[0];
    const ultima = l.palabras[l.palabras.length - 1];
    const aProposito = Boolean(l.aProposito) || !primera || !ultima;
    const empieza = l.sonido?.inicioMs ?? primera?.ini ?? 0;
    const termina = l.sonido?.finMs ?? ultima?.fin ?? 0;
    const recorte = aProposito ? 0 : Math.max(0, empieza - MARGEN_LINEA.antesMs);
    const fin = aProposito ? l.duracionMs : Math.min(l.duracionMs, termina + MARGEN_LINEA.despuesMs);
    const largo = Math.max(1, fin - recorte);
    for (const w of l.palabras)
      palabras.push({
        t: w.t,
        ini: Math.min(largo, Math.max(0, w.ini - recorte)) + cursor,
        fin: Math.min(largo, Math.max(0, w.fin - recorte)) + cursor,
      });
    tramos.push({ inicioMs: cursor, finMs: cursor + largo, recorteMs: recorte, largoMs: largo, aProposito });
    cursor += largo + pausaMs;
  }
  return { tramos, palabras, duracionMs: Math.max(0, cursor - pausaMs) };
}

/**
 * ¿Se puede reusar el video crudo ya armado? Solo si existe y se armó con exactamente las mismas propiedades
 * (C-ARMADO-FRESCO). `firmaDelCrudo` es lo que se guardó al armarlo; `null` si no hay firma (se arma de nuevo).
 */
export function crudoAlDia(hayCrudo: boolean, firmaDelCrudo: string | null, propsAhora: string): boolean {
  return hayCrudo && firmaDelCrudo !== null && firmaDelCrudo === propsAhora;
}

const normalGesto = (g: string) => g.trim().toLowerCase().replace(/\s+/g, " ");

/**
 * C-GESTOS-1 (Richard, 6 dic 2026): «los movimientos de Camila, que sean diferentes, que todo el tiempo no esté con los
 * brazos abiertos… y los de Juan, que todo el tiempo está con los brazos cruzados… diferentes de un video al otro».
 * Cada línea de un presentador lleva su gesto; la misma persona no repite gesto en el video ni repite uno de un video
 * anterior (`historial`: nombre → gestos ya usados). Devuelve la lista de problemas (vacía si está bien).
 */
export function revisarGestos(
  plan: PlanExplicador,
  historial: Record<string, string[]> = {},
  /** Las líneas (desde 0) que se van a generar ahora: solo esas se comparan con el historial (las ya hechas de este
   *  mismo video ya están en él). Sin esto, se comparan todas. */
  nuevas?: Set<number>,
): string[] {
  const gente = plan.presentadores ?? [];
  if (!gente.length) return [];
  const problemas: string[] = [];
  const usados = new Map<string, Set<string>>();
  for (const [i, p] of plan.partes.entries()) {
    if (typeof p === "string" || !("quien" in p)) continue;
    const nombre = gente[p.quien]?.nombre ?? `presentador ${p.quien}`;
    if (!p.gesto) {
      problemas.push(`La línea ${i + 1} (${nombre}) no tiene «gesto».`);
      continue;
    }
    const g = normalGesto(p.gesto);
    const ya = usados.get(nombre) ?? new Set<string>();
    if (ya.has(g)) problemas.push(`${nombre} repite el gesto «${p.gesto}» en la línea ${i + 1}.`);
    if ((!nuevas || nuevas.has(i)) && (historial[nombre] ?? []).map(normalGesto).includes(g))
      problemas.push(`${nombre} ya hizo «${p.gesto}» en un video anterior (línea ${i + 1}).`);
    ya.add(g);
    usados.set(nombre, ya);
  }
  return problemas;
}
