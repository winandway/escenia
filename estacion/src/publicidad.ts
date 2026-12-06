// Publicidad en Short (prototipo, 17 oct 2026): arma un anuncio vertical de 30 a 40 segundos con las
// fotos, el logo y el avatar de la carpeta del cliente (publicidad/<cliente>/: logo/, productos/,
// avatar/) y un plan.json con lo que dice la voz y cuándo entra cada imagen.
//   voz    → la narración con la voz elegida (femenina por defecto), con los tiempos de cada palabra;
//   avatar → la chica hablando con FlashTalk (2 ¢ por segundo) sobre verde, y el verde quitado;
//   armar  → el video con la plantilla «Publicidad».
// Uso (desde estacion/): npx tsx src/publicidad.ts ../publicidad/proinshop/plan-generador.json --paso voz|avatar|armar
// Los mismos pasos los usa `publicidades.ts` para los anuncios pedidos desde el panel (rutas absolutas).
import { telaParaFigura } from "@compartido/croma";
import { execFile } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync } from "node:fs";
import { copyFile, mkdir, readFile, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import { promisify } from "node:util";
import { bloquesDeSubtitulos } from "./monigotes-plan";
import { entradaTrasPortada } from "./remotion/publicidad-diseno";
import {
  aparicionesDelPlan,
  archivoDePersonas,
  costoPublicidadUsd,
  esquemaPlanPublicidad,
  gananciaDeVoz,
  iniciosDePartes,
  type PlanPublicidad,
  desfaseQueCuadra,
  personasDeOtraVersion,
  puntaDelDedo,
  recorteDeEncuadre,
  textoDeParte,
  textoDelPlan,
  parteGuardadaVale,
  tiemposDeFrases,
  tramoConVoz,
  vaVolteada,
  copiaVencida,
} from "./publicidad-plan";

const exec = promisify(execFile);
const huella = (dato: string | Buffer) => createHash("sha1").update(dato).digest("hex").slice(0, 12);

const opcion = (nombre: string): string | null => {
  const i = process.argv.indexOf(nombre);
  return i === -1 ? null : (process.argv[i + 1] ?? null);
};

export type VozGuardada = {
  texto: string;
  voz: string;
  /** La voz entera (MP3, o WAV cuando se hizo por partes). */
  rutaMp3: string;
  palabras: { text: string; startMs: number; endMs: number }[];
  duracionMs: number;
  costoUsd: number;
};
/** `recuadro`: la foto traía su fondo y va en un marco redondeado; sin fondo, va recortada de cuerpo entero. */
export type AvatarGuardado = {
  ruta: string;
  ancho: number;
  alto: number;
  costoUsd: number;
  recuadro: boolean;
};

const RECURSOS = path.resolve("recursos");
const VERDE = "#00b140";

/** Duración exacta de un audio, en milisegundos. */
async function duracionAudioMs(ruta: string): Promise<number> {
  const { stdout } = await exec("ffprobe", [
    "-v",
    "error",
    "-show_entries",
    "format=duration",
    "-of",
    "csv=p=0",
    ruta,
  ]);
  return Math.round(Number(stdout.trim()) * 1000);
}

/** Los silencios de un audio (por debajo de −45 dB durante 40 ms o más), en milisegundos. */
async function silenciosDe(ruta: string): Promise<{ desdeMs: number; hastaMs: number }[]> {
  const r = await exec("ffmpeg", [
    "-hide_banner",
    "-nostats",
    "-i",
    ruta,
    "-af",
    "silencedetect=noise=-45dB:d=0.04",
    "-f",
    "null",
    "-",
  ]);
  const duracion = await duracionAudioMs(ruta);
  const salida: { desdeMs: number; hastaMs: number }[] = [];
  let inicio: number | null = null;
  for (const linea of r.stderr.split("\n")) {
    const a = /silence_start: (-?[\d.]+)/.exec(linea);
    const b = /silence_end: (-?[\d.]+)/.exec(linea);
    if (a) inicio = Math.max(0, Number(a[1]) * 1000);
    if (b && inicio !== null) {
      salida.push({ desdeMs: inicio, hastaMs: Number(b[1]) * 1000 });
      inicio = null;
    }
  }
  if (inicio !== null) salida.push({ desdeMs: inicio, hastaMs: duracion });
  return salida;
}

/** Cuán fuerte suena un audio (LUFS integrados). */
async function volumenLufs(ruta: string): Promise<number> {
  const r = await exec("ffmpeg", [
    "-hide_banner",
    "-nostats",
    "-i",
    ruta,
    "-af",
    "ebur128",
    "-f",
    "null",
    "-",
  ]);
  const m = [...r.stderr.matchAll(/I:\s+(-?[\d.]+) LUFS/g)].pop();
  return m ? Number(m[1]) : Number.NaN;
}

/**
 * La voz al volumen de las redes (`objetivo` LUFS) con una ganancia simple; un limitador muy suave solo
 * toca los picos sueltos que pasarían de −1,5 dB (no cambia cómo suena la voz).
 */
async function vozAlVolumen(origen: string, destino: string, objetivo: number): Promise<number> {
  const ganancia = gananciaDeVoz(await volumenLufs(origen), objetivo);
  await exec("ffmpeg", [
    "-y",
    "-v",
    "error",
    "-i",
    origen,
    "-af",
    `volume=${ganancia}dB,alimiter=limit=0.84:attack=3:release=60:level=false`,
    "-ar",
    "44100",
    "-c:a",
    "pcm_s16le",
    destino,
  ]);
  return ganancia;
}

/**
 * La voz con sus tiempos. Si ya se hizo con el mismo texto y la misma voz, no se paga otra vez. Con
 * `partes`, cada parte se hace y se guarda aparte (rehacer una sola no cambia las demás) y se juntan en
 * un WAV con una pausa corta entre ellas.
 */
export async function pasoVoz(
  plan: PlanPublicidad,
  trabajo: string,
  avisar: (t: string) => unknown = (t) => console.log(`  ${t}`),
  maximoSeg = plan.maximo_seg,
): Promise<VozGuardada & { nueva: boolean }> {
  const texto = textoDelPlan(plan);
  const archivo = path.join(trabajo, "voz.json");
  if (existsSync(archivo)) {
    const ya = JSON.parse(await readFile(archivo, "utf8")) as VozGuardada;
    if (ya.texto === texto && ya.voz === plan.voz && existsSync(ya.rutaMp3)) return { ...ya, nueva: false };
  }
  const { generarVoz, firmaDeVoz } = await import("./voz");
  const aviso = async (paso: string) => {
    await avisar(paso);
  };
  let guardada: VozGuardada;
  let nueva = 0;
  if (!plan.partes) {
    const r = await generarVoz(
      [{ texto }],
      path.join(trabajo, "voz"),
      aviso,
      plan.voz,
      plan.idioma,
      plan.letras_por_segundo,
    );
    nueva = r.costoUsd;
    guardada = {
      texto,
      voz: plan.voz,
      rutaMp3: r.rutaMp3,
      palabras: r.palabras,
      duracionMs: r.duracionMs,
      costoUsd: r.costoUsd,
    };
  } else {
    const partes: { wav: string; palabras: VozGuardada["palabras"]; duracionMs: number; costoUsd: number }[] =
      [];
    for (const [k, conHora] of plan.partes.entries()) {
      const parte = textoDeParte(conHora);
      const carpetaParte = path.join(
        trabajo,
        "voz-partes",
        `${k + 1}-${huella(`${plan.voz}|${plan.idioma}|${parte}${plan.letras_por_segundo ? `|${plan.letras_por_segundo}` : ""}`)}`,
      );
      const json = path.join(carpetaParte, "parte.json");
      const firma = firmaDeVoz(parte, plan.voz, plan.idioma);
      if (!parteGuardadaVale(existsSync(json) ? await readFile(json, "utf8") : null, firma)) {
        await avisar(`voz: parte ${k + 1} de ${plan.partes.length}`);
        const r = await generarVoz(
          [{ texto: parte }],
          carpetaParte,
          aviso,
          plan.voz,
          plan.idioma,
          plan.letras_por_segundo,
        );
        const wav = path.join(carpetaParte, "parte.wav");
        await exec("ffmpeg", [
          "-y",
          "-v",
          "error",
          "-i",
          r.rutaMp3,
          "-ar",
          "44100",
          "-ac",
          "1",
          "-c:a",
          "pcm_s16le",
          wav,
        ]);
        await writeFile(
          json,
          JSON.stringify(
            {
              wav,
              palabras: r.palabras,
              duracionMs: await duracionAudioMs(wav),
              costoUsd: r.costoUsd,
              firma,
            },
            null,
            2,
          ),
        );
        nueva += r.costoUsd;
      }
      partes.push(JSON.parse(await readFile(json, "utf8")) as (typeof partes)[number]);
    }
    // Cada parte sin el silencio de sus puntas: así la pausa entre parte y parte es la del plan, pareja
    // con las de adentro de cada parte, y la persona no se queda quieta esperando en el cambio de escena.
    for (const [k, p] of partes.entries()) {
      const t = tramoConVoz(await silenciosDe(p.wav), p.duracionMs);
      if (t.desdeMs === 0 && t.hastaMs >= p.duracionMs) continue;
      const recortada = path.join(path.dirname(p.wav), "parte-recortada.wav");
      await exec("ffmpeg", [
        "-y",
        "-v",
        "error",
        "-i",
        p.wav,
        "-af",
        `atrim=start=${t.desdeMs / 1000}:end=${t.hastaMs / 1000},asetpts=N/SR/TB`,
        "-c:a",
        "pcm_s16le",
        recortada,
      ]);
      partes[k] = {
        ...p,
        wav: recortada,
        duracionMs: await duracionAudioMs(recortada),
        palabras: p.palabras.map((w) => ({
          ...w,
          startMs: Math.max(0, w.startMs - t.desdeMs),
          endMs: Math.max(0, w.endMs - t.desdeMs),
        })),
      };
    }
    // Se juntan en un solo WAV: seguidas con la pausa del plan, o cada una a su hora si la trae.
    const inicios = iniciosDePartes(
      partes.map((p, k) => {
        const conHora = plan.partes?.[k];
        return {
          duracionMs: p.duracionMs,
          desdeMs: typeof conHora === "object" ? conHora.desde_ms : undefined,
        };
      }),
      plan.pausa_ms,
    );
    const silencio = async (ms: number) => {
      const ruta = path.join(trabajo, "voz-partes", `silencio-${ms}.wav`);
      if (!existsSync(ruta))
        await exec("ffmpeg", [
          "-y",
          "-v",
          "error",
          "-f",
          "lavfi",
          "-i",
          "anullsrc=r=44100:cl=mono",
          "-t",
          String(Math.max(0.01, ms / 1000)),
          "-c:a",
          "pcm_s16le",
          ruta,
        ]);
      return ruta;
    };
    const renglones: string[] = [];
    let finAnterior = 0;
    for (const [k, p] of partes.entries()) {
      const hueco = (inicios[k] ?? 0) - finAnterior;
      if (hueco > 0) renglones.push(`file '${await silencio(hueco)}'`);
      renglones.push(`file '${p.wav}'`);
      finAnterior = (inicios[k] ?? 0) + p.duracionMs;
    }
    const lista = path.join(trabajo, "voz-partes", "lista.txt");
    await writeFile(lista, renglones.join("\n"));
    const wav = path.join(trabajo, "voz.wav");
    // La voz y la persona de antes quedan en «anterior/»: si solo cambian las pausas, los videos de la
    // persona ya pagados se recortan en vez de pagarse otra vez (ver `recortarDeAnterior`).
    if (existsSync(wav) && existsSync(path.join(trabajo, "personas.json"))) {
      const anterior = path.join(trabajo, "anterior");
      await mkdir(anterior, { recursive: true });
      await copyFile(wav, path.join(anterior, "voz.wav"));
      await copyFile(path.join(trabajo, "personas.json"), path.join(anterior, "personas.json"));
    }
    await exec("ffmpeg", [
      "-y",
      "-v",
      "error",
      "-f",
      "concat",
      "-safe",
      "0",
      "-i",
      lista,
      "-c:a",
      "pcm_s16le",
      wav,
    ]);
    const palabras: VozGuardada["palabras"] = [];
    for (const [k, p] of partes.entries()) {
      const desde = inicios[k] ?? 0;
      for (const w of p.palabras) palabras.push({ ...w, startMs: w.startMs + desde, endMs: w.endMs + desde });
    }
    guardada = {
      texto,
      voz: plan.voz,
      rutaMp3: wav,
      palabras,
      duracionMs: await duracionAudioMs(wav),
      costoUsd: partes.reduce((t, p) => t + p.costoUsd, 0),
    };
  }
  // Se guarda antes de mirar el largo: la voz ya se pagó y no se vuelve a pedir.
  await writeFile(archivo, JSON.stringify(guardada, null, 2));
  const seg = guardada.duracionMs / 1000;
  if (seg > maximoSeg)
    throw new Error(`La voz dura ${seg.toFixed(1)} s: un anuncio no pasa de ${maximoSeg}. Acorta el texto.`);
  console.log(`  voz: ${seg.toFixed(1)} s · $${nueva.toFixed(4)} nuevos`);
  return { ...guardada, costoUsd: nueva, nueva: nueva > 0 };
}

/** Dónde entra cada momento y el cierre en la voz; revienta si una frase no está tal cual. */
export function tiemposDelPlan(
  plan: PlanPublicidad,
  voz: Pick<VozGuardada, "palabras" | "duracionMs">,
): { inicios: number[]; cierreMs: number } {
  const frases = [...plan.momentos.map((m) => m.frase), plan.cierre.frase];
  const encontrados = tiemposDeFrases(frases, voz.palabras);
  const faltan = frases.filter((_, i) => encontrados[i] === null);
  if (faltan.length)
    throw new Error(`Estas frases no están en la voz (tienen que ser literales): ${faltan.join(" · ")}`);
  const inicios = plan.momentos.map((_, i) => (i === 0 ? 0 : (encontrados[i] ?? 0)));
  return { inicios, cierreMs: encontrados[plan.momentos.length] ?? voz.duracionMs };
}

/** La persona por tramos, ya hecha: un video transparente por aparición. */
export type AparicionGuardada = {
  inicioMs: number;
  finMs: number;
  ruta: string;
  ancho: number;
  alto: number;
  encuadre: "medio" | "cuerpo";
  /** Dónde está su cara en el video (fracciones), para mostrar solo la cabecita. */
  cara: { x: number; y: number; ancho: number; alto: number } | null;
  /** Diseño «pizarra»: su lado, si va volteada y si es una foto quieta (de espaldas). */
  lado?: "izquierda" | "derecha";
  espejo?: boolean;
  quieta?: boolean;
  /** La punta del dedo en la figura (fracciones, sin voltear). */
  dedo?: { x: number; y: number } | null;
  /** La foto del plan que se hizo hablar (para no armar una versión con la persona de otra). */
  imagen?: string;
  costoUsd: number;
};

/** El recuadro que ocupa la figura (lo que no es transparente) en un PNG sin fondo. */
async function cajaDeFigura(ruta: string): Promise<{ x: number; y: number; ancho: number; alto: number }> {
  const { default: sharp } = await import("sharp");
  const { data, info } = await sharp(ruta)
    .ensureAlpha()
    .extractChannel(3)
    .raw()
    .toBuffer({ resolveWithObject: true });
  let x1 = info.width;
  let y1 = info.height;
  let x2 = -1;
  let y2 = -1;
  for (let y = 0; y < info.height; y++)
    for (let x = 0; x < info.width; x++)
      if ((data[y * info.width + x] ?? 0) > 40) {
        if (x < x1) x1 = x;
        if (x > x2) x2 = x;
        if (y < y1) y1 = y;
        if (y > y2) y2 = y;
      }
  if (x2 < 0) throw new Error(`No hay ninguna figura en ${path.basename(ruta)}.`);
  return { x: x1, y: y1, ancho: x2 - x1 + 1, alto: y2 - y1 + 1 };
}

/** Las muestras de un WAV de 16 bits (sin la cabecera). */
async function muestras(wav: string): Promise<Int16Array> {
  const b = await readFile(wav);
  const i = b.indexOf("data") + 8;
  const largo = Math.floor((b.length - i) / 2);
  return new Int16Array(b.buffer.slice(b.byteOffset + i, b.byteOffset + i + largo * 2));
}

/**
 * Si un video de la persona ya pagado dice lo mismo (la misma figura y el mismo habla, muestra por
 * muestra, aunque cada parte se haya corrido hasta un cuadro) y solo cambió el silencio, se recorta ese video al pedazo nuevo: gratis. Sale
 * de «anterior/» (la voz y la persona de antes de rehacer la voz). Devuelve si lo pudo hacer.
 */
export async function recortarDeAnterior(
  trabajo: string,
  dir: string,
  verde: Buffer,
  pedazoWav: string,
  clip: string,
): Promise<boolean> {
  const anterior = path.join(trabajo, "anterior");
  if (!existsSync(path.join(anterior, "personas.json")) || !existsSync(path.join(anterior, "voz.wav")))
    return false;
  const viejas = JSON.parse(
    await readFile(path.join(anterior, "personas.json"), "utf8"),
  ) as AparicionGuardada[];
  const nuevo = await muestras(pedazoWav);
  for (const [j, v] of viejas.entries()) {
    if (v.quieta) continue;
    const clave = path.basename(v.ruta).replace(/\.webm$/, "");
    const verdeViejo = path.join(dir, `${clave}-verde.png`);
    const mp4Viejo = path.join(dir, `${clave}.mp4`);
    if (!existsSync(verdeViejo) || !existsSync(mp4Viejo)) continue;
    if (!verde.equals(await readFile(verdeViejo))) continue;
    const pedazoViejo = path.join(anterior, `pedazo-${j + 1}.wav`);
    await exec("ffmpeg", [
      "-y",
      "-v",
      "error",
      "-i",
      path.join(anterior, "voz.wav"),
      "-ss",
      String(v.inicioMs / 1000),
      "-to",
      String(v.finMs / 1000),
      "-ar",
      "44100",
      "-ac",
      "1",
      "-c:a",
      "pcm_s16le",
      pedazoViejo,
    ]);
    // Cada trozo de voz con su propio desfase (C-RECORTE-1, el Kipuu del 7 nov 2026).
    const d = desfaseQueCuadra(await muestras(pedazoViejo), nuevo);
    if (d === null) continue;
    // Si el tramo nuevo empieza antes o termina después que el video viejo (lo que asoma de la frase
    // vecina, hasta 250 ms), el video se estira con su primer o último cuadro quieto.
    const antesS = Math.max(0, -d) / 44100;
    await exec("ffmpeg", [
      "-y",
      "-v",
      "error",
      "-ss",
      String(Math.max(0, d) / 44100),
      "-i",
      mp4Viejo,
      "-vf",
      `tpad=start_duration=${antesS}:start_mode=clone:stop_duration=0.5:stop_mode=clone`,
      "-af",
      `adelay=${Math.round(antesS * 1000)}:all=1,apad`,
      "-t",
      String(nuevo.length / 44100),
      "-c:v",
      "libx264",
      "-preset",
      "medium",
      "-crf",
      "16",
      "-pix_fmt",
      "yuv420p",
      "-c:a",
      "aac",
      clip,
    ]);
    return true;
  }
  return false;
}

/**
 * La persona por tramos (momentos con `persona`): cada aparición es su propio video de FlashTalk con
 * la voz de ese tramo, sobre verde, y el verde quitado. Si la foto trae fondo, se le quita antes con
 * la Mac (gratis). Lo ya hecho (misma figura y mismo pedazo de voz) no se vuelve a pagar.
 */
export async function pasoPersonas(
  plan: PlanPublicidad,
  carpeta: string,
  trabajo: string,
  avisar: (t: string) => unknown = (t) => console.log(`  ${t}`),
  /** Solo deja las figuras sobre verde (para revisarlas antes de pagar el avatar). */
  soloPreparar = false,
  /** La versión del anuncio: cada una guarda su persona aparte (`archivoDePersonas`). */
  nombre = "anuncio",
): Promise<AparicionGuardada[]> {
  const voz = JSON.parse(await readFile(path.join(trabajo, "voz.json"), "utf8")) as VozGuardada;
  const { inicios, cierreMs } = tiemposDelPlan(plan, voz);
  const apariciones = aparicionesDelPlan(
    plan.momentos.map((m, i) => ({ inicioMs: inicios[i] ?? 0, persona: m.persona })),
    cierreMs,
  );
  const { default: sharp } = await import("sharp");
  const { generarAvatar } = await import("./avatar");
  const { quitarCroma, detectarCroma, medidasDeVideo } = await import("./croma");
  const { figuraSinFondo, detectarCara } = await import("./quitar-fondo");
  const dir = path.join(trabajo, "personas");
  await mkdir(dir, { recursive: true });
  const salida: AparicionGuardada[] = [];
  for (const [k, a] of apariciones.entries()) {
    const sinFondo = await figuraSinFondo(path.resolve(carpeta, a.imagen), dir);
    const r = recorteDeEncuadre(await cajaDeFigura(sinFondo), a.encuadre, a.corte);
    const lado = a.lado ?? "izquierda";
    const espejo = vaVolteada(a);
    if (a.quieta) {
      // De espaldas y señalando: una foto quieta, sin voz que poner en la boca (gratis).
      const recorte = await sharp(sinFondo)
        .extract({ left: r.x, top: r.y, width: r.ancho, height: r.alto })
        .resize({ height: 1500, fit: "inside" })
        .ensureAlpha()
        .raw()
        .toBuffer({ resolveWithObject: true });
      // El borde del recorte de Vision sale en escalones: se suaviza un poco el canal alfa.
      const { width: w, height: h } = recorte.info;
      const alfaSuave = await sharp(recorte.data, { raw: { width: w, height: h, channels: 4 } })
        .extractChannel(3)
        .blur(1.2)
        .raw()
        .toBuffer();
      const rgba = Buffer.from(recorte.data);
      for (let i = 0; i < w * h; i++) rgba[i * 4 + 3] = alfaSuave[i] ?? 0;
      const png = await sharp(rgba, { raw: { width: w, height: h, channels: 4 } })
        .png()
        .toBuffer();
      const ruta = path.join(dir, `${huella(png)}-quieta.png`);
      if (!existsSync(ruta)) await writeFile(ruta, png);
      const { data, info } = await sharp(png).ensureAlpha().extractChannel(3).raw().toBuffer({
        resolveWithObject: true,
      });
      const dedo = puntaDelDedo(new Uint8Array(data), info.width, info.height, a.apunta ?? "derecha");
      console.log(
        `  ${k + 1}. quieta ${a.encuadre} ${(a.inicioMs / 1000).toFixed(1)}–${(a.finMs / 1000).toFixed(1)} s → ${ruta}`,
      );
      salida.push({
        inicioMs: a.inicioMs,
        finMs: a.finMs,
        ruta,
        ancho: info.width,
        alto: info.height,
        encuadre: a.encuadre,
        cara: null,
        lado,
        espejo,
        quieta: true,
        dedo,
        imagen: a.imagen,
        costoUsd: 0,
      });
      continue;
    }
    const figura = await sharp(sinFondo)
      .extract({ left: r.x, top: r.y, width: r.ancho, height: r.alto })
      .resize({ width: 856, height: 1496, fit: "inside" })
      .png()
      .toBuffer();
    const meta = await sharp(figura).metadata();
    const anchoFigura = meta.width ?? 0;
    const altoFigura = meta.height ?? 0;
    const izquierdaFigura = Math.round((896 - anchoFigura) / 2);
    const arribaFigura = 1536 - altoFigura;
    // Sobre verde parejo, centrada y apoyada abajo: el medio cuerpo sigue fuera de cuadro. Si la ropa
    // tiene verde, la tela va azul (el recorte le borraría el vestido).
    const pixeles = await sharp(figura).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    const tela = telaParaFigura(pixeles.data, pixeles.info.width, pixeles.info.height);
    const verde = await sharp({ create: { width: 896, height: 1536, channels: 3, background: tela } })
      .composite([
        {
          input: figura,
          left: izquierdaFigura,
          top: arribaFigura,
        },
      ])
      .png()
      .toBuffer();
    // El pedazo de voz de esta aparición.
    const pedazoWav = path.join(dir, `pedazo-${k + 1}.wav`);
    await exec("ffmpeg", [
      "-y",
      "-v",
      "error",
      "-i",
      voz.rutaMp3,
      "-ss",
      String(a.inicioMs / 1000),
      "-to",
      String(a.finMs / 1000),
      "-ar",
      "44100",
      "-ac",
      "1",
      "-c:a",
      "pcm_s16le",
      pedazoWav,
    ]);
    const clave = huella(Buffer.concat([verde, await readFile(pedazoWav)]));
    const rutaVerde = path.join(dir, `${clave}-verde.png`);
    if (!existsSync(rutaVerde)) await writeFile(rutaVerde, verde);
    // La cara, en fracciones de la figura (el video sin fondo queda recortado a la figura).
    const caraJson = path.join(dir, `${clave}-cara.json`);
    if (!existsSync(caraJson)) {
      const c = await detectarCara(rutaVerde);
      const enFigura = c
        ? {
            x: (c.x * 896 - izquierdaFigura) / anchoFigura,
            y: (c.y * 1536 - arribaFigura) / altoFigura,
            ancho: (c.ancho * 896) / anchoFigura,
            alto: (c.alto * 1536) / altoFigura,
          }
        : null;
      await writeFile(caraJson, JSON.stringify(enFigura));
    }
    const cara = JSON.parse(await readFile(caraJson, "utf8")) as AparicionGuardada["cara"];
    if (soloPreparar) {
      console.log(
        `  ${k + 1}. ${a.encuadre} ${(a.inicioMs / 1000).toFixed(1)}–${(a.finMs / 1000).toFixed(1)} s → ${rutaVerde}`,
      );
      continue;
    }
    const clip = path.join(dir, `${clave}.mp4`);
    let costoUsd = 0;
    if (!existsSync(clip) && (await recortarDeAnterior(trabajo, dir, verde, pedazoWav, clip)))
      console.log(`  persona ${k + 1}: recortada del video de antes (gratis)`);
    if (!existsSync(clip)) {
      const pedazoMp3 = path.join(dir, `${clave}.mp3`);
      await exec("ffmpeg", [
        "-y",
        "-v",
        "error",
        "-i",
        pedazoWav,
        "-c:a",
        "libmp3lame",
        "-b:a",
        "192k",
        pedazoMp3,
      ]);
      await avisar(
        `persona ${k + 1} de ${apariciones.length} (${a.encuadre}, ${((a.finMs - a.inicioMs) / 1000).toFixed(1)} s)`,
      );
      const res = await generarAvatar({
        imagen: rutaVerde,
        audio: pedazoMp3,
        modelo: plan.modelo_avatar,
        salida: clip,
        avisar: (t) => void avisar(t),
      });
      costoUsd = res.costoUsd;
    }
    const webm = path.join(dir, `${clave}.webm`);
    let medidas: { ancho: number; alto: number };
    const medidasJson = path.join(dir, `${clave}.json`);
    if (existsSync(webm) && existsSync(medidasJson)) {
      medidas = JSON.parse(await readFile(medidasJson, "utf8")) as { ancho: number; alto: number };
    } else {
      const m = await medidasDeVideo(clip);
      const croma = await detectarCroma(clip, m.duracionSeg);
      medidas = await quitarCroma(clip, webm, croma?.color ?? VERDE, {
        alto: a.encuadre === "cuerpo" ? 1500 : 900,
      });
      await writeFile(medidasJson, JSON.stringify(medidas));
    }
    salida.push({
      inicioMs: a.inicioMs,
      finMs: a.finMs,
      ruta: webm,
      ...medidas,
      encuadre: a.encuadre,
      cara,
      lado,
      espejo,
      quieta: false,
      dedo: null,
      imagen: a.imagen,
      costoUsd,
    });
  }
  if (soloPreparar) return salida;
  await writeFile(path.join(trabajo, archivoDePersonas(nombre)), JSON.stringify(salida, null, 2));
  const total = salida.reduce((t, x) => t + x.costoUsd, 0);
  console.log(`  personas: ${salida.length} apariciones · $${total.toFixed(3)} nuevos`);
  return salida;
}

/**
 * La persona hablando (FlashTalk, 2 ¢ por segundo). Si su foto no tiene fondo, se pone sobre verde y el
 * verde se quita: queda recortada. Si trae fondo, se anima tal cual y va en un recuadro. El clip ya
 * hecho no se vuelve a pagar.
 */
export async function pasoAvatar(
  plan: PlanPublicidad,
  carpeta: string,
  trabajo: string,
  avisar: (t: string) => unknown = (t) => console.log(`  ${t}`),
): Promise<AvatarGuardado | null> {
  if (!plan.avatar) {
    console.log("  Este anuncio va sin avatar.");
    return null;
  }
  const voz = JSON.parse(await readFile(path.join(trabajo, "voz.json"), "utf8")) as VozGuardada;
  const { default: sharp } = await import("sharp");
  const { generarAvatar } = await import("./avatar");
  const { quitarCroma, detectarCroma, medidasDeVideo } = await import("./croma");
  const foto = path.resolve(carpeta, plan.avatar);
  const { isOpaque } = await sharp(foto).stats();
  if (isOpaque) {
    // La foto trae su fondo: se anima tal cual (centrada en vertical 9:16) y va en un recuadro.
    const vertical = path.join(trabajo, "avatar-foto.png");
    await sharp(foto)
      .resize({ width: 896, height: 1536, fit: "cover", position: "attention" })
      .png()
      .toFile(vertical);
    const clip = path.join(trabajo, "avatar-foto.mp4");
    let costoUsd = 0;
    if (!existsSync(clip)) {
      const r = await generarAvatar({
        imagen: vertical,
        audio: voz.rutaMp3,
        modelo: plan.modelo_avatar,
        salida: clip,
        avisar: (t) => void avisar(t),
      });
      costoUsd = r.costoUsd;
    }
    const medidas = await medidasDeVideo(clip);
    const guardado: AvatarGuardado = {
      ruta: clip,
      ancho: medidas.ancho,
      alto: medidas.alto,
      costoUsd,
      recuadro: true,
    };
    await writeFile(path.join(trabajo, "avatar.json"), JSON.stringify(guardado, null, 2));
    console.log(`  avatar: ${medidas.ancho}×${medidas.alto} en recuadro · $${costoUsd.toFixed(2)}`);
    return guardado;
  }
  // La persona (PNG sin fondo) sobre verde parejo, de cuerpo entero hasta la cintura: FlashTalk
  // anima la cara y los hombros, y el verde se quita después.
  const lienzo = { ancho: 896, alto: 1536 };
  const figura = await sharp(foto)
    .resize({ width: lienzo.ancho - 40, height: lienzo.alto - 40, fit: "inside" })
    .png()
    .toBuffer();
  const meta = await sharp(figura).metadata();
  const verde = path.join(trabajo, "avatar-verde.png");
  const pixeles = await sharp(figura).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const tela = telaParaFigura(pixeles.data, pixeles.info.width, pixeles.info.height);
  await sharp({ create: { width: lienzo.ancho, height: lienzo.alto, channels: 3, background: tela } })
    .composite([
      {
        input: figura,
        left: Math.round((lienzo.ancho - (meta.width ?? 0)) / 2),
        top: lienzo.alto - (meta.height ?? 0),
      },
    ])
    .png()
    .toFile(verde);
  const clip = path.join(trabajo, "avatar-verde.mp4");
  let costoUsd = 0;
  if (!existsSync(clip)) {
    const r = await generarAvatar({
      imagen: verde,
      audio: voz.rutaMp3,
      modelo: plan.modelo_avatar,
      salida: clip,
      avisar: (t) => void avisar(t),
    });
    costoUsd = r.costoUsd;
  }
  const medidas = await medidasDeVideo(clip);
  const croma = await detectarCroma(clip, medidas.duracionSeg);
  const transparente = path.join(trabajo, "avatar.webm");
  const { ancho, alto } = await quitarCroma(clip, transparente, croma?.color ?? VERDE, { alto: 1000 });
  const guardado: AvatarGuardado = { ruta: transparente, ancho, alto, costoUsd, recuadro: false };
  await writeFile(path.join(trabajo, "avatar.json"), JSON.stringify(guardado, null, 2));
  console.log(`  avatar: ${ancho}×${alto} sin fondo · $${costoUsd.toFixed(2)}`);
  return guardado;
}

/** Arma el video con la plantilla «Publicidad». Devuelve dónde quedó, cuánto dura y lo que costó. */
export async function pasoArmar(
  plan: PlanPublicidad,
  carpeta: string,
  trabajo: string,
  /** El nombre del video (otra versión del mismo anuncio no pisa a la primera). */
  nombre = "anuncio",
  /** Solo estos cuadros sueltos (PNG), para revisar el diseño antes de armar el video entero. */
  cuadros?: number[],
): Promise<{ salida: string; duracionMs: number; costoUsd: number }> {
  const voz = JSON.parse(await readFile(path.join(trabajo, "voz.json"), "utf8")) as VozGuardada;
  const avatar =
    plan.avatar && existsSync(path.join(trabajo, "avatar.json"))
      ? (JSON.parse(await readFile(path.join(trabajo, "avatar.json"), "utf8")) as AvatarGuardado)
      : null;
  const publica = path.join(trabajo, "publico");
  await mkdir(publica, { recursive: true });
  const copiar = async (origen: string, nombre: string) => {
    await copyFile(origen, path.join(publica, nombre));
    return nombre;
  };
  const logo = plan.logo
    ? await copiar(path.resolve(carpeta, plan.logo), `logo${path.extname(plan.logo)}`)
    : "";
  // La voz al volumen de las redes, con una ganancia simple (Richard: «su volumen está bajo»).
  const audio = "voz.wav";
  const ganancia = await vozAlVolumen(voz.rutaMp3, path.join(publica, audio), plan.voz_lufs);
  console.log(`  voz: ${ganancia >= 0 ? "+" : ""}${ganancia} dB para sonar a ${plan.voz_lufs} LUFS`);
  const musica = plan.musica ? await copiar(path.resolve(carpeta, plan.musica), "musica.mp3") : null;
  const cortes: string[] = [];
  for (const n of ["whoosh-1.mp3", "corte-2.mp3", "whoosh-2.mp3", "corte-4.mp3"]) {
    const origen = path.join(RECURSOS, "sfx", n);
    if (existsSync(origen)) cortes.push(await copiar(origen, `sfx-${n}`));
  }
  const final = existsSync(path.join(RECURSOS, "sfx", "ding.mp3"))
    ? await copiar(path.join(RECURSOS, "sfx", "ding.mp3"), "sfx-ding.mp3")
    : null;
  const avatarProps = avatar
    ? {
        ruta: await copiar(avatar.ruta, `avatar${path.extname(avatar.ruta)}`),
        video: true,
        ancho: avatar.ancho,
        alto: avatar.alto,
        recuadro: Boolean(avatar.recuadro),
      }
    : null;

  const { inicios, cierreMs } = tiemposDelPlan(plan, voz);
  const conPersonas = plan.momentos.some((m) => m.persona);
  // La persona de esta versión (o la de la primera, si esta usa la misma); nunca la de otra versión.
  const archivoPersonas = existsSync(path.join(trabajo, archivoDePersonas(nombre)))
    ? archivoDePersonas(nombre)
    : "personas.json";
  const guardadas = conPersonas
    ? (JSON.parse(await readFile(path.join(trabajo, archivoPersonas), "utf8")) as AparicionGuardada[])
    : [];
  const esperadas = aparicionesDelPlan(
    plan.momentos.map((m, i) => ({ inicioMs: inicios[i] ?? 0, persona: m.persona })),
    cierreMs,
  );
  const otraVersion = personasDeOtraVersion(guardadas, esperadas);
  if (conPersonas && otraVersion.length)
    throw new Error(
      `La persona guardada (${archivoPersonas}) no es la de este plan: ${otraVersion.join(" · ")}. Corre --paso avatar.`,
    );
  const apariciones = conPersonas
    ? await Promise.all(
        guardadas.map(async (a, k) => ({
          inicioMs: a.inicioMs,
          finMs: a.finMs,
          ruta: await copiar(a.ruta, `persona-${k + 1}${path.extname(a.ruta)}`),
          ancho: a.ancho,
          alto: a.alto,
          encuadre: a.encuadre,
          cara: a.cara ?? null,
          lado: a.lado ?? "izquierda",
          espejo: a.espejo ?? false,
          quieta: a.quieta ?? false,
          dedo: a.dedo ?? null,
          // Se lee del plan al armar (no cambia el video pagado): la figura entera dentro del cuadro.
          entera: esperadas[k]?.entera ?? false,
        })),
      )
    : [];
  const { default: sharp } = await import("sharp");
  // La misma imagen va con el mismo nombre: así la tarjeta viaja de una zona a otra sin cortar.
  const imagenEnPublico = async (relativa: string) => {
    const origen = path.resolve(carpeta, relativa);
    const nombre = `img-${huella(origen)}${path.extname(origen)}`;
    const destino = path.join(publica, nombre);
    const datos = async (r: string) => {
      const e = await stat(r);
      return { tamano: e.size, modificadoMs: e.mtimeMs };
    };
    if (copiaVencida(await datos(origen), existsSync(destino) ? await datos(destino) : null))
      await copiar(origen, nombre);
    const m = await sharp(origen).metadata();
    return { nombre, ancho: m.width ?? 0, alto: m.height ?? 0 };
  };
  // Un video real de fondo: se pasa una vez a vertical 1080×1920 (girado si venía acostado), sin sonido,
  // y se saca su cuadro en el segundo pedido para el fondo difuminado y la miniatura.
  const videoEnPublico = async (v: {
    archivo: string;
    desde_s: number;
    velocidad: number;
    sonido: number;
  }) => {
    const origen = path.resolve(carpeta, v.archivo);
    const conSonido = v.sonido > 0;
    const nombre = `vid-${huella(origen)}${conSonido ? "-sonido" : ""}.mp4`;
    const destino = path.join(publica, nombre);
    // El sonido real (el chorro del agua) se lleva a −24 LUFS con una ganancia simple: se oye, debajo de la voz.
    const audio = conSonido
      ? ["-af", `volume=${gananciaDeVoz(await volumenLufs(origen), -24)}dB`, "-c:a", "aac", "-b:a", "160k"]
      : ["-an"];
    // C-IMAGEN-FRESCA: si el video original cambió después de pasarlo a vertical, se vuelve a pasar.
    const vencido = !existsSync(destino) || (await stat(origen)).mtimeMs > (await stat(destino)).mtimeMs;
    if (vencido)
      await exec("ffmpeg", [
        "-y",
        "-v",
        "error",
        "-i",
        origen,
        ...audio,
        "-vf",
        "scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,fps=30",
        "-c:v",
        "libx264",
        "-preset",
        "medium",
        "-crf",
        "18",
        "-pix_fmt",
        "yuv420p",
        destino,
      ]);
    const poster = `${nombre.replace(/\.mp4$/, "")}-${Math.round(v.desde_s * 1000)}.jpg`;
    if (vencido || !existsSync(path.join(publica, poster)))
      await exec("ffmpeg", [
        "-y",
        "-v",
        "error",
        "-ss",
        String(v.desde_s),
        "-i",
        destino,
        "-frames:v",
        "1",
        "-q:v",
        "3",
        path.join(publica, poster),
      ]);
    return { nombre, poster };
  };
  const sonidoEnPublico = async (nombre: string) => {
    const opciones = [
      path.resolve(carpeta, nombre),
      ...["sfx", "sfx-local", "sfx-panel"].map((c) => path.join(RECURSOS, c, nombre)),
    ];
    const origen = opciones.find((o) => existsSync(o));
    if (!origen) throw new Error(`No encuentro el efecto «${nombre}».`);
    return copiar(origen, `sfx-m-${path.basename(origen)}`);
  };
  const tramos = [];
  for (const [i, m] of plan.momentos.entries()) {
    const inicioMs = inicios[i] ?? 0;
    const finMs = inicios[i + 1] ?? cierreMs;
    const chipsInicio = m.chips
      ? tiemposDeFrases(
          m.chips.map((c) => c.palabra),
          voz.palabras.filter((p) => p.startMs >= inicioMs),
        )
      : [];
    const vid = m.video ? await videoEnPublico(m.video) : null;
    const img = vid
      ? { nombre: vid.poster, ancho: 1080, alto: 1920 }
      : m.imagen
        ? await imagenEnPublico(m.imagen)
        : null;
    tramos.push({
      inicioMs,
      finMs,
      imagen: img?.nombre ?? null,
      imagenAncho: img?.ancho ?? 0,
      imagenAlto: img?.alto ?? 0,
      enfoque: m.enfoque ?? null,
      sinTarjeta: Boolean(m.sin_tarjeta),
      sonido: m.sonido ? await sonidoEnPublico(m.sonido) : null,
      cifra: m.cifra
        ? {
            valor: m.cifra.valor,
            prefijo: m.cifra.prefijo ?? "",
            sufijo: m.cifra.sufijo ?? "",
            decimales: m.cifra.decimales ?? 0,
          }
        : null,
      oscurecer: Boolean(m.oscurecer),
      entrada: m.entrada ?? "golpe",
      senales: (m.senales ?? []).map((x) => ({ ...x, texto: x.texto ?? null, flecha: x.flecha ?? null })),
      recorrido: Boolean(m.recorrido),
      lento: Boolean(m.lento),
      vistaPersona: m.vista_persona ?? null,
      video:
        vid && m.video
          ? {
              ruta: vid.nombre,
              desdeMs: m.video.desde_s * 1000,
              velocidad: m.video.velocidad,
              volumen: m.video.sonido,
            }
          : null,
      texto: m.texto ?? null,
      chips: (m.chips ?? []).map((c, k) => ({ texto: c.texto, inicioMs: chipsInicio[k] ?? inicioMs })),
      ficha: (m.ficha ?? []).map((d) => ({ texto: d.texto, icono: d.icono ?? null })),
    });
  }
  // Un texto que termina antes de que la portada se vaya no se llega a ver (C-PORTADA-1): se dice.
  const portadaProps = plan.portada ? { hastaMs: plan.portada.hasta_ms } : null;
  for (const [i, t] of tramos.entries()) {
    const conTexto = t.texto || t.chips.length || t.cifra || t.ficha.length;
    if (conTexto && entradaTrasPortada(t.inicioMs, portadaProps) >= t.finMs)
      console.warn(
        `  ojo: el texto del momento «${plan.momentos[i]?.frase}» queda tapado por la portada y no se ve.`,
      );
  }
  const duracionMs = voz.duracionMs + plan.cola_ms;
  const props = {
    marca: plan.marca,
    acento: plan.acento,
    logo,
    tema: plan.tema,
    diseno: plan.diseno,
    paleta: plan.paleta
      ? {
          fondo: plan.paleta.fondo,
          patron: plan.paleta.patron,
          foto: plan.paleta.foto ? (await imagenEnPublico(plan.paleta.foto)).nombre : null,
          rayos: plan.paleta.rayos
            ? {
                nube: plan.paleta.rayos.nube ?? ([0.5, 0.075] as [number, number]),
                desde: plan.paleta.rayos.desde,
              }
            : null,
        }
      : null,
    portada: plan.portada
      ? { lineas: plan.portada.lineas, etiqueta: plan.portada.etiqueta, hastaMs: plan.portada.hasta_ms }
      : null,
    etiquetaFija: plan.etiqueta_fija ?? null,
    tarjetaOpaca: plan.tarjeta_opaca,
    entradaPersona: plan.entrada_persona,
    avatar: conPersonas ? null : avatarProps,
    apariciones,
    audio,
    musica,
    musicaVolumen: plan.musica_volumen,
    duracionMs,
    tramos,
    subtitulos: bloquesDeSubtitulos(voz.palabras),
    cierre: {
      inicioMs: cierreMs,
      lineas: plan.cierre.lineas,
      imagen: plan.cierre.imagen ? (await imagenEnPublico(plan.cierre.imagen)).nombre : null,
      insignia: plan.cierre.insignia
        ? await (async (ins) => {
            const img = await imagenEnPublico(ins.imagen);
            return { imagen: img.nombre, ancho: img.ancho, alto: img.alto, legal: ins.legal ?? null };
          })(plan.cierre.insignia)
        : null,
    },
    sfx: { cortes, final },
    efectos: await Promise.all(
      plan.efectos.map(async (e) => ({
        ruta: await sonidoEnPublico(e.archivo),
        desdeMs: e.desde_ms,
        hastaMs: e.hasta_ms ?? null,
        volumen: e.volumen,
      })),
    ),
  };
  await writeFile(
    path.join(trabajo, nombre === "anuncio" ? "props.json" : `props-${nombre}.json`),
    JSON.stringify(props, null, 2),
  );
  const { empaquetar } = await import("./render");
  const { renderMedia, selectComposition } = await import("@remotion/renderer");
  const { COLOR_REMOTION, comprobarFormatoDeVideo } = await import("./formato-video");
  const serveUrl = await empaquetar(publica);
  const comp = await selectComposition({ serveUrl, id: "Publicidad", inputProps: props });
  if (cuadros) {
    const { renderStill } = await import("@remotion/renderer");
    const dir = path.join(trabajo, `cuadros-${nombre}`);
    await mkdir(dir, { recursive: true });
    for (const c of cuadros) {
      const salida = path.join(dir, `${String(c).padStart(5, "0")}.png`);
      await renderStill({ composition: comp, serveUrl, output: salida, frame: c, inputProps: props });
    }
    console.log(`Cuadros en ${dir}`);
    return { salida: dir, duracionMs, costoUsd: 0 };
  }
  const salida = path.join(trabajo, `${nombre}.mp4`);
  await renderMedia({
    composition: comp,
    serveUrl,
    codec: "h264",
    ...COLOR_REMOTION,
    outputLocation: salida,
    inputProps: props,
  });
  await comprobarFormatoDeVideo(salida);
  // La voz, la música, el sonido del video y los efectos juntos pueden pasar del tope: un limitador
  // suave sobre los picos sueltos (no cambia cómo suena) y la imagen tal cual.
  const picos = await exec("ffmpeg", [
    "-hide_banner",
    "-nostats",
    "-i",
    salida,
    "-af",
    "ebur128=peak=true",
    "-vn",
    "-f",
    "null",
    "-",
  ]);
  const pico = Number([...picos.stderr.matchAll(/Peak:\s+(-?[\d.]+) dBFS/g)].pop()?.[1] ?? "-99");
  if (pico > -1) {
    const limitada = salida.replace(/\.mp4$/, "-limitada.mp4");
    await exec("ffmpeg", [
      "-y",
      "-v",
      "error",
      "-i",
      salida,
      "-c:v",
      "copy",
      "-af",
      "alimiter=limit=0.84:attack=3:release=60:level=false",
      "-c:a",
      "aac",
      "-b:a",
      "192k",
      "-movflags",
      "+faststart",
      limitada,
    ]);
    const { rename } = await import("node:fs/promises");
    await rename(limitada, salida);
    console.log(`  audio: el pico llegaba a ${pico} dB; quedó por debajo de −1,5`);
  }
  const costo = costoPublicidadUsd(voz.duracionMs / 1000, Boolean(avatar) || conPersonas, voz.costoUsd);
  console.log(
    `Listo: ${salida} · ${(duracionMs / 1000).toFixed(1)} s · costo calculado $${costo.toFixed(2)}`,
  );
  return { salida, duracionMs, costoUsd: costo };
}

async function principal() {
  const rutaPlan = process.argv[2];
  if (!rutaPlan) throw new Error("Uso: publicidad.ts plan.json --paso voz|verdes|avatar|armar|cuadros");
  const plan = esquemaPlanPublicidad.parse(JSON.parse(await readFile(path.resolve(rutaPlan), "utf8")));
  const carpeta = path.dirname(path.resolve(rutaPlan));
  const nombre = path.basename(rutaPlan, ".json");
  // Otra versión del mismo anuncio trabaja en la carpeta del primero: misma voz, misma persona.
  const trabajo = path.join(carpeta, "trabajo", plan.trabajo_de ?? nombre);
  await mkdir(trabajo, { recursive: true });
  const paso = opcion("--paso") ?? "voz";
  if (paso === "voz") return void (await pasoVoz(plan, trabajo));
  // Cada versión (`trabajo_de`) guarda su persona aparte: la de verano pisaba a la del espejo.
  const version = plan.trabajo_de ? nombre : "anuncio";
  if (paso === "verdes") return void (await pasoPersonas(plan, carpeta, trabajo, undefined, true, version));
  if (paso === "avatar")
    return void (plan.momentos.some((m) => m.persona)
      ? await pasoPersonas(plan, carpeta, trabajo, undefined, false, version)
      : await pasoAvatar(plan, carpeta, trabajo));
  if (paso === "armar") return void (await pasoArmar(plan, carpeta, trabajo, version));
  if (paso === "cuadros") {
    // Cuadros sueltos para revisar el diseño: --en 0,60,300 (números de cuadro, a 30 por segundo).
    const en = (opcion("--en") ?? "0")
      .split(",")
      .map(Number)
      .filter((n) => Number.isFinite(n));
    return void (await pasoArmar(plan, carpeta, trabajo, version, en));
  }
  throw new Error(`Paso desconocido: ${paso}`);
}

if (process.argv[1] && /^publicidad\.(ts|js|mjs)$/.test(path.basename(process.argv[1]))) {
  principal().catch((e: unknown) => {
    console.error(e instanceof Error ? e.message : e);
    process.exit(1);
  });
}
