// Los tipos y lo puro del formato «Explicador» (docs/EXPLICADOR.md), sin Remotion: así lo pueden usar las
// pruebas y el plan sin cargar la plantilla.

export type ItemExplicador = { texto: string; imagen?: string; inicioMs?: number; valor?: number };

export type MomentoExplicador = {
  tipo:
    | "foto"
    | "cifra"
    | "titulo"
    | "suma"
    | "telefono"
    | "cierre"
    | "mapa"
    | "proporcion"
    | "pasos"
    | "linea"
    | "barras"
    | "telefonos"
    | "descarga"
    | "contacto";
  /** «contacto»: el número para llamar. */
  telefono?: string;
  inicioMs: number;
  /** Color de fondo de este momento (C-TONOS). */
  fondo?: "oscuro" | "rojo" | "noche" | "claro";
  /** Billetes que caen sobre el momento. */
  lluvia?: "dolares";
  /** Un clip (foto animada) de fondo a pantalla completa, en lugar de la foto quieta. */
  video?: string;
  finMs: number;
  imagen?: string;
  /** Una segunda foto que se ve en mosaico con la primera (dos motos lado a lado). */
  imagen2?: string;
  /** La foto se ve entera, con fondo desenfocado, sin recortar a nadie (C-FOTO-COMPLETA). */
  completa?: boolean;
  /** Ancho/alto real de la foto, para que su recuadro tenga la misma forma y no queden franjas vacías. */
  aspecto?: number;
  /**
   * C-PERSONAJE-ENTERO (Richard, 6 dic 2026): el personaje (o quien va en la moto) va COMPLETO y GRANDE, de cuerpo
   * entero, abajo del cuadro, sin recuadro ni marco. Es una imagen sin fondo; `aspecto` es su ancho/alto real
   * (0,667 si es una persona de pie, 1,5 si es la moto con pasajeros). El texto va arriba, bajo el logo.
   */
  personaje?: string;
  /**
   * El fondo es una pantalla de la app: va desenfocada y oscura, para que nada de su texto se lea detrás del logo ni
   * del título (Gerencia, 6 dic 2026: «arriba se lee T[logo]uctor va en camino»). Obligatorio si la imagen es una pantalla.
   */
  borroso?: boolean;
  /** La foto va a pantalla completa, de fondo (solo si no hay personas: C-FOTO-PANTALLA). */
  pantalla?: boolean;
  rotulo?: string;
  rotulo2?: string;
  credito?: string;
  /** Texto grande. `*palabra*` sale en el color de la marca. Un salto de línea con `\n`. */
  titulo?: string;
  subtitulo?: string;
  valor?: number;
  decimales?: number;
  prefijo?: string;
  sufijo?: string;
  etiqueta?: string;
  fuente?: string;
  items?: ItemExplicador[];
  resultado?: string;
  logos?: string[];
  /** Un mapa ya proyectado (mapa/<nombre>.json): los países como trazos SVG y los puntos con nombre. */
  mapa?: MapaExplicador;
  resaltar?: string;
  punto?: string;
  puntoTexto?: string;
  /** Varios pines que aparecen uno tras otro (una ciudad cada uno). */
  pines?: string[];
  /** El mapa se dibuja desde un punto rojo (la primera vez que sale). */
  dibujar?: boolean;
  /** «proporcion»: cuántos íconos en total y cuántos son motos. */
  total?: number;
  resaltados?: number;
  /** Texto chico al pie (créditos de las fotos en el cierre). */
  pie?: string;
  imagenCierre?: string;
};

export type MapaExplicador = {
  ancho: number;
  alto: number;
  paises: { id: string; d: string }[];
  puntos: Record<string, [number, number]>;
};

export type PropsExplicador = {
  ancho: number;
  alto: number;
  duracionMs: number;
  acento: string;
  oscuro: string;
  logo: string;
  audio: string;
  musica: string | null;
  musicaVolumen: number;
  /** Desde cuándo sube la música (el cierre). */
  musicaSubeMs: number;
  palabras: { t: string; ini: number; fin: number }[];
  momentos: MomentoExplicador[];
  efectos: { ms: number; archivo: string; volumen: number }[];
  /**
   * Presentadores de cuerpo completo delante de la pantalla (C-PRESENTADORA-1): grandes, uno a cada lado, y lo
   * presentado detrás. `video` es su clip hablando (sin fondo); sin él, la foto quieta que respira.
   */
  presentadores?: {
    imagen: string;
    video?: string;
    lado: "izquierda" | "derecha";
    nombre: string;
    rol: string;
  }[];
  /** Alto de los presentadores de cuerpo entero, en px sobre 1920 (C-EXPLICADOR-ZONA). */
  presentadores_alto?: number;
  /** Los subtítulos van abajo, sobre las piernas de los presentadores (C-EXPLICADOR-ZONA). */
  subtitulos_abajo?: boolean;
  /** Habla uno solo, en el centro: el que escucha no aparece (C-UNO-A-LA-VEZ). */
  presentadores_centrados?: boolean;
  /** Quién habla y cuándo (índice en `presentadores`). */
  turnos?: {
    quien: number;
    inicioMs: number;
    finMs: number;
    /** «dos»: los dos de cuerpo entero; «solo»: quien habla, entero y solo; «medio»: quien habla, de medio cuerpo. */
    plano?: "dos" | "solo";
    /** Su clip hablando en esta línea (FlashTalk sin fondo); sin él, su foto quieta. */
    video?: string;
    /** El cuadro de su clip con que arranca esta línea (con transparencia): se ve en los dos primeros cuadros, que el
     *  clip puede traer vacíos. Antes se usaba la foto quieta de otra línea y se veía saltar de postura y de tamaño. */
    imagen?: string;
    /** Lo que se le recortó a la voz de esta línea al principio: el clip arranca ahí para que la boca coincida. */
    recorteMs?: number;
  }[];
  // Sin `huecos` (C-SIN-HUECO): ningún recuadro vacío ni pausa para pegar algo después.
};

/** Miles con punto, como se escriben en Paraguay y Venezuela (7.500.000; 1,5). */
export function cifraConPuntos(n: number, decimales = 0): string {
  const [entero, dec] = n.toFixed(decimales).split(".");
  const cifras = entero ?? "0";
  const grupos: string[] = [];
  for (let fin = cifras.length; fin > 0; fin -= 3) grupos.unshift(cifras.slice(Math.max(0, fin - 3), fin));
  const conPuntos = grupos.join(".");
  return dec ? `${conPuntos},${dec}` : conPuntos;
}

/** Subtítulos como en CapCut: de 1 a 3 palabras, borde grueso, la que se dice salta en amarillo. */
export function gruposDeSubtitulos(palabras: PropsExplicador["palabras"]): PropsExplicador["palabras"][] {
  const grupos: PropsExplicador["palabras"][] = [];
  let actual: PropsExplicador["palabras"] = [];
  for (const [i, p] of palabras.entries()) {
    const anterior = actual[actual.length - 1];
    const pausa = anterior && (p.ini - anterior.fin > 280 || /[.,;:!?]$/.test(anterior.t.trim()));
    // Una cifra dicha en palabras va entera («ciento setenta y una motos», no «setenta» | «y una motos»).
    // La «y» solo une dentro de una cifra después de una decena («setenta y una»); «veintitrés y ciento» son dos.
    const antesEsCifra =
      anterior && (esCifra(anterior.t) || (y(anterior.t) && esDecena(actual[actual.length - 2]?.t ?? "")));
    const sigueLaCifra =
      antesEsCifra &&
      !pausa &&
      (esCifra(p.t) || (y(p.t) && esDecena(anterior.t) && esCifra(palabras[i + 1]?.t ?? "")));
    if (pausa || (actual.length >= 3 && !sigueLaCifra) || actual.length >= 6) {
      grupos.push(actual);
      actual = [];
    }
    actual.push(p);
  }
  if (actual.length) grupos.push(actual);
  return grupos;
}

const CIFRAS = new Set(
  "cero un uno una dos tres cuatro cinco seis siete ocho nueve diez once doce trece catorce quince dieciséis diecisiete dieciocho diecinueve veinte veintiuno veintiuna veintidós veintitrés veinticuatro veinticinco veintiséis veintisiete veintiocho veintinueve treinta cuarenta cincuenta sesenta setenta ochenta noventa cien ciento doscientos doscientas trescientos trescientas cuatrocientos cuatrocientas quinientos quinientas seiscientos seiscientas setecientos setecientas ochocientos ochocientas novecientos novecientas mil millón millones".split(
    " ",
  ),
);
const limpiaPalabra = (t: string) =>
  t
    .trim()
    .toLowerCase()
    .replace(/[.,;:!?¡¿«»"]/g, "");
/** Una palabra que forma parte de una cifra dicha en letras. */
export const esCifra = (t: string) => CIFRAS.has(limpiaPalabra(t));
const y = (t: string) => limpiaPalabra(t) === "y";
const DECENAS = new Set("treinta cuarenta cincuenta sesenta setenta ochenta noventa".split(" "));
const esDecena = (t: string) => DECENAS.has(limpiaPalabra(t));

/**
 * Dónde va el personaje (C-PERSONAJE-ENTERO): centrado abajo, entero (nunca se recorta: cabeza, piernas y pies a la
 * vista) y grande. `aspecto` es ancho/alto de la imagen; `ancho` y `alto` son los del cuadro de video.
 */
export function cajaPersonaje(ancho: number, alto: number, aspecto: number) {
  const vertical = alto > ancho;
  // Un margen bajo los pies: nunca tocan el borde de abajo (Gerencia, 6 dic 2026: «los zapatos quedan cortados al ras»).
  const margen = alto * 0.04;
  // Lo más alto que puede ser: la mitad del cuadro en vertical (el resto es del texto) y casi todo en horizontal.
  const altoMax = alto * (vertical ? 0.5 : 0.88) - margen;
  const anchoMax = ancho * (vertical ? 0.96 : 0.62);
  const h = Math.min(altoMax, anchoMax / aspecto);
  const w = h * aspecto;
  return { ancho: w, alto: h, izquierda: (ancho - w) / 2, arriba: alto - h - margen, margen };
}
