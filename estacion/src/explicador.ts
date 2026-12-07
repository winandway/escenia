// El formato «Explicador» (docs/EXPLICADOR.md): una idea narrada paso a paso, en vertical y en horizontal.
//
//   npx tsx src/explicador.ts <plan.json> --paso voz
//   npx tsx src/explicador.ts <plan.json> --paso cuadros --en 0,2500,9000 [--formato 16x9]
//   npx tsx src/explicador.ts <plan.json> --paso armar
//
// El plan (fuera de git, con el material del cliente) trae lo que dice la voz por partes y los momentos, cada uno
// con la `frase` literal en la que entra. La voz es del banco (ElevenLabs) y se paga una sola vez: si el texto no
// cambió, se reusa. Las rutas del plan son relativas a su carpeta, que es también la carpeta pública del video.
import { copyFile, mkdir, readFile, stat, writeFile } from "node:fs/promises";
import { huellaCarpeta } from "./huella";
import { existsSync } from "node:fs";
import path from "node:path";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import sharp from "sharp";
import { generarVoz } from "./voz";
import {
  revisarGestos,
  crudoAlDia,
  indicacionGesto,
  LIENZO_PRESENTADOR,
  esquemaPlanExplicador,
  MARGEN_LINEA,
  momentosConHora,
  unirLineas,
  type PlanExplicador,
} from "./explicador-plan";
import { huecosDeMas } from "@compartido/pausas";
import type { MapaExplicador, PropsExplicador } from "./remotion/explicador-tipos";

const exec = promisify(execFile);
const aqui = path.dirname(new URL(import.meta.url).pathname);

const MEDIDAS = { "9x16": { ancho: 1080, alto: 1920 }, "16x9": { ancho: 1920, alto: 1080 } } as const;
const SFX = path.join(aqui, "..", "recursos", "sfx");
const CORTES = ["whoosh-1.mp3", "corte-2.mp3", "whoosh-2.mp3", "corte-4.mp3", "whoosh-3.mp3", "corte-1.mp3"];

type VozGuardada = {
  firma: string;
  /** Dónde empieza y termina cada parte en la voz (los clips de los presentadores salen de aquí) y cuánto se le recortó. */
  tramos?: { inicioMs: number; finMs: number; recorteMs?: number }[];
  palabras: { t: string; ini: number; fin: number }[];
  duracionMs: number;
  costoUsd: number;
};

/**
 * Dónde empieza y termina el sonido de una línea (lo que no es silencio ni respiración: −34 dB). Los tiempos de las palabras que
 * devuelve la voz no son exactos en los bordes: para pegar las líneas manda el audio (C-VOZ-PEGADA).
 */
async function bordesDelSonido(ruta: string): Promise<{ inicioMs: number; finMs: number }> {
  const r = await exec("ffmpeg", [
    "-hide_banner",
    "-nostats",
    "-i",
    ruta,
    "-af",
    "silencedetect=noise=-34dB:d=0.03",
    "-f",
    "null",
    "-",
  ]);
  const dur = await exec("ffprobe", [
    "-v",
    "error",
    "-show_entries",
    "format=duration",
    "-of",
    "csv=p=0",
    ruta,
  ]);
  const total = Number(dur.stdout.trim()) * 1000;
  const inicios = [...r.stderr.matchAll(/silence_start: ([\d.]+)/g)].map((m) => Number(m[1]) * 1000);
  const fines = [...r.stderr.matchAll(/silence_end: ([\d.]+)/g)].map((m) => Number(m[1]) * 1000);
  // Silencio al arrancar: el primero que empieza en 0. Silencio al terminar: uno que empieza y no termina (o llega al final).
  const inicioMs = inicios[0] !== undefined && inicios[0] < 15 ? (fines[0] ?? 0) : 0;
  const ultimoInicio = inicios[inicios.length - 1];
  const ultimoFin = fines[fines.length - 1];
  const finMs =
    ultimoInicio !== undefined &&
    (fines.length < inicios.length || (ultimoFin ?? 0) >= total - 20) &&
    ultimoInicio > inicioMs
      ? ultimoInicio
      : total;
  return { inicioMs, finMs };
}

/**
 * Una conversación: cada línea con la voz de quien la dice, una tras otra con una pausa corta. Cada línea se
 * guarda aparte (rehacer una no paga las demás) y la voz entera se junta al final.
 */
async function vozConversacion(
  plan: PlanExplicador,
  carpeta: string,
  trabajo: string,
  firma: string,
): Promise<VozGuardada> {
  const gente = plan.presentadores ?? [];
  const palabras: VozGuardada["palabras"] = [];
  const tramos: NonNullable<VozGuardada["tramos"]> = [];
  const piezas: string[] = [];
  const lineas: Parameters<typeof unirLineas>[0] = [];
  let cursor = 0;
  let costo = 0;
  for (const [i, p] of plan.partes.entries()) {
    const dir = path.join(carpeta, `linea-${i + 1}`);
    const quien = typeof p !== "string" && "quien" in p ? gente[p.quien] : undefined;
    const texto = typeof p === "string" ? p : p.texto;
    // Solo lo que cambia la voz: quién, a qué ritmo y qué dice (el plano no).
    const firmaLinea = JSON.stringify([quien?.voz ?? plan.voz, plan.letras_por_segundo, texto]);
    const guardada = path.join(dir, "linea.json");
    type Linea = { palabras: VozGuardada["palabras"]; duracionMs: number; costoUsd: number; firma: string };
    let linea: Linea | null = null;
    if (existsSync(guardada)) {
      const l = JSON.parse(await readFile(guardada, "utf8")) as Linea;
      if (l.firma === firmaLinea) linea = { ...l, costoUsd: 0 };
    }
    if (!linea) {
      const r = await generarVoz(
        [{ texto }],
        dir,
        async () => {},
        quien?.voz ?? plan.voz,
        "es",
        plan.letras_por_segundo,
      );
      if (r.vozDePrueba) throw new Error("Falta la clave de ElevenLabs: la voz salió de prueba.");
      linea = {
        firma: firmaLinea,
        palabras: r.palabras.map((w) => ({ t: w.text, ini: w.startMs, fin: w.endMs })),
        duracionMs: r.duracionMs,
        costoUsd: r.costoUsd,
      };
      await writeFile(guardada, JSON.stringify(linea, null, 2));
    }
    costo += linea.costoUsd;
    piezas.push(path.join(dir, "voz.mp3"));
    // Sin silencios a propósito (C-SIN-HUECO): cada línea se recorta a su sonido real y se pega a la siguiente.
    lineas.push({
      palabras: linea.palabras,
      duracionMs: linea.duracionMs,
      sonido: await bordesDelSonido(path.join(dir, "voz.mp3")),
    });
  }
  // Las líneas se pegan (C-VOZ-PEGADA): cada una recortada a sus palabras y la siguiente a `pausa_turno_ms`.
  const unidas = unirLineas(lineas, plan.pausa_turno_ms);
  const malos = huecosDeMas(
    unidas.tramos.map((t) => ({
      inicioMs: t.inicioMs + MARGEN_LINEA.antesMs,
      finMs: t.finMs - MARGEN_LINEA.despuesMs,
    })),
  );
  if (malos.length)
    throw new Error(
      `Quedan silencios de más entre voces (C-VOZ-PEGADA): ${malos.map((m) => `${m.huecoMs} ms en ${(m.despuesDeMs / 1000).toFixed(1)} s`).join(", ")}`,
    );
  const entradas = piezas.flatMap((p) => ["-i", p]);
  const filtro =
    unidas.tramos
      .map(
        (t, i) =>
          `[${i}:a]atrim=start=${t.recorteMs / 1000}:duration=${t.largoMs / 1000},asetpts=PTS-STARTPTS,aresample=44100,aformat=channel_layouts=mono,afade=t=in:d=0.01,afade=t=out:st=${Math.max(0, t.largoMs / 1000 - 0.015)}:d=0.015,apad=pad_dur=${i < unidas.tramos.length - 1 ? plan.pausa_turno_ms / 1000 : 0}[a${i}]`,
      )
      .join(";") +
    ";" +
    piezas.map((_, i) => `[a${i}]`).join("") +
    `concat=n=${piezas.length}:v=0:a=1[out]`;
  palabras.push(...unidas.palabras);
  for (const t of unidas.tramos)
    tramos.push({ inicioMs: t.inicioMs, finMs: t.finMs, recorteMs: t.recorteMs });
  cursor = unidas.duracionMs;
  await exec("ffmpeg", [
    "-y",
    "-v",
    "error",
    ...entradas,
    "-filter_complex",
    filtro,
    "-map",
    "[out]",
    "-c:a",
    "libmp3lame",
    "-b:a",
    "192k",
    path.join(trabajo, "voz.mp3"),
  ]);
  return { firma, palabras, tramos, duracionMs: cursor, costoUsd: costo };
}

/**
 * Los presentadores hablando: cada línea con su clip (OmniHuman 1.5 sobre verde, 16 ¢/s, mueve boca y manos),
 * mejorado a 1080p (0,72 ¢/s) y sin fondo. Se paga una sola vez por línea: si el clip ya está, se salta. Quien
 * escucha usa su primer cuadro quieto, así no cambia de tamaño al pasar de hablar a escuchar.
 */
async function pasoPresentadores(plan: PlanExplicador, carpetaPlan: string, trabajo: string): Promise<void> {
  const sharp = (await import("sharp")).default;
  const { telaParaFigura } = await import("@compartido/croma");
  const { generarAvatar } = await import("./avatar");
  const { mejorarClip } = await import("./avatar-mejorar");
  const { detectarCroma, medidasDeVideo, quitarCroma } = await import("./croma");
  const gente = plan.presentadores ?? [];
  const dir = path.join(trabajo, "hablando");
  await mkdir(dir, { recursive: true });
  // La foto de cada uno sobre su verde, una sola vez.
  const verdes: string[] = [];
  for (const [i, p] of gente.entries()) {
    // Lienzo ancho (C-MANOS-ADENTRO, 6 dic 2026): con 896 de ancho, al abrir los brazos o saludar las manos se salían
    // del cuadro y salían cortadas. Con 1200 hay espacio a los lados y la persona queda del mismo alto. El nombre
    // cambia para no mezclar con los verdes viejos de los clips ya hechos.
    const verde = path.join(dir, `verde-${i}-ancho.png`);
    if (!existsSync(verde)) {
      const lienzo = LIENZO_PRESENTADOR;
      const figura = await sharp(path.join(carpetaPlan, p.imagen))
        .resize({ width: lienzo.ancho - 40, height: lienzo.alto - 40, fit: "inside" })
        .png()
        .toBuffer();
      const meta = await sharp(figura).metadata();
      const px = await sharp(figura).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
      const tela = telaParaFigura(px.data, px.info.width, px.info.height);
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
    }
    verdes.push(verde);
  }
  const lineas = plan.partes.flatMap((p, i) =>
    typeof p !== "string" && "quien" in p ? [{ i, quien: p.quien, gesto: p.gesto }] : [],
  );
  // C-GESTOS-1: cada línea con su gesto, sin repetir en el video ni con los videos anteriores.
  const archivoHistorial = plan.historial_gestos ? path.join(carpetaPlan, plan.historial_gestos) : null;
  // El historial guarda, por persona, los gestos ya usados, y en «_de» de qué video y línea salió cada uno: así, al
  // rehacer una línea de ESTE video con su mismo gesto, no cuenta como repetido.
  const crudoHistorial =
    archivoHistorial && existsSync(archivoHistorial)
      ? (JSON.parse(await readFile(archivoHistorial, "utf8")) as Record<string, unknown>)
      : {};
  const de = (crudoHistorial._de ?? {}) as Record<string, string>;
  const historial: Record<string, string[]> = {};
  for (const [nombre, lista] of Object.entries(crudoHistorial))
    if (nombre !== "_de" && Array.isArray(lista)) historial[nombre] = lista as string[];
  const delVideo = (i: number) => de[`${plan.archivo}#${i + 1}`];
  const pendientes = lineas.filter(({ i }) => !existsSync(path.join(dir, `linea-${i + 1}.webm`)));
  if (pendientes.length) {
    // Para revisar, se sacan del historial los gestos que ya eran de estas mismas líneas de este video.
    const sinPropios: Record<string, string[]> = {};
    for (const [nombre, lista] of Object.entries(historial))
      sinPropios[nombre] = lista.filter((g) => !pendientes.some((l) => delVideo(l.i) === g && l.gesto === g));
    const problemas = revisarGestos(plan, sinPropios, new Set(pendientes.map((l) => l.i)));
    if (problemas.length) throw new Error(`C-GESTOS-1:\n- ${problemas.join("\n- ")}`);
  }
  let costo = 0;
  const unaLinea = async ({ i, quien, gesto }: { i: number; quien: number; gesto?: string }) => {
    const webm = path.join(dir, `linea-${i + 1}.webm`);
    if (existsSync(webm)) return;
    const audio = path.join(trabajo, "voz", `linea-${i + 1}`, "voz.mp3");
    const crudo = path.join(dir, `linea-${i + 1}-verde.mp4`);
    if (!existsSync(crudo)) {
      const r = await generarAvatar({
        imagen: verdes[quien] as string,
        audio,
        // OmniHuman 1.5: boca, manos y cuerpo (C-AVATAR-CUERPO). FlashTalk, que era el de antes, lo
        // retiró fal.ai el 4 dic 2026 y devolvía «endpoint deprecated».
        modelo: "fal-ai/bytedance/omnihuman/v1.5",
        // El gesto de la línea (C-GESTOS-1) y una boca bien sincronizada (Richard: «fíjate en los movimientos de
        // la boca»). El cuerpo se queda en su sitio para que el recorte y el tamaño no salten entre líneas.
        prompt: gesto ? indicacionGesto(gesto) : undefined,
        salida: crudo,
      });
      costo += r.costoUsd;
    }
    const hd = path.join(dir, `linea-${i + 1}-hd.mp4`);
    // OmniHuman ya entrega 1440 px de lado: no se mejora (el mejorador exige un lado menor de 1080).
    const bruto = await medidasDeVideo(crudo);
    const yaEsGrande = Math.min(bruto.ancho, bruto.alto) >= 1080;
    if (!yaEsGrande && !existsSync(hd)) {
      const r = await mejorarClip({ clip: crudo, salida: hd });
      costo += r.costoUsd;
    }
    const final = yaEsGrande ? crudo : hd;
    const m = await medidasDeVideo(final);
    const croma = await detectarCroma(final, m.duracionSeg);
    await quitarCroma(final, webm, croma?.color ?? "#00b140", { alto: 1600 });
    console.log(`  línea ${i + 1}: lista`);
  };
  // De a cuatro a la vez: cada clip tarda unos minutos en la nube.
  for (let k = 0; k < lineas.length; k += 4) await Promise.all(lineas.slice(k, k + 4).map(unaLinea));
  // Los gestos nuevos quedan en el historial para que el próximo video no los repita (C-GESTOS-1).
  if (archivoHistorial && pendientes.length) {
    for (const { i, quien, gesto } of pendientes) {
      const nombre = gente[quien]?.nombre ?? `presentador ${quien}`;
      if (!gesto) continue;
      if (!(historial[nombre] ?? []).includes(gesto))
        historial[nombre] = [...(historial[nombre] ?? []), gesto];
      de[`${plan.archivo}#${i + 1}`] = gesto;
    }
    await writeFile(archivoHistorial, JSON.stringify({ ...historial, _de: de }, null, 2));
  }
  // El cuadro quieto de cada uno: el primero de su primera línea, con su transparencia.
  for (const [q] of gente.entries()) {
    const primera = lineas.find((l) => l.quien === q);
    const quieto = path.join(dir, `quieto-${q}.png`);
    if (primera && !existsSync(quieto))
      await exec("ffmpeg", [
        "-y",
        "-v",
        "error",
        "-c:v",
        "libvpx-vp9",
        "-i",
        path.join(dir, `linea-${primera.i + 1}.webm`),
        "-frames:v",
        "1",
        quieto,
      ]);
  }
  console.log(`presentadores: ${lineas.length} líneas · nuevo $${costo.toFixed(2)}`);
}

async function pasoVoz(plan: PlanExplicador, trabajo: string): Promise<VozGuardada> {
  const firma = JSON.stringify([
    plan.voz,
    plan.letras_por_segundo,
    plan.partes,
    plan.presentadores?.map((p) => p.voz),
    plan.pausa_turno_ms,
  ]);
  const json = path.join(trabajo, "voz.json");
  if (existsSync(json)) {
    const g = JSON.parse(await readFile(json, "utf8")) as VozGuardada;
    if (g.firma === firma) return g;
  }
  const carpeta = path.join(trabajo, "voz");
  // Toda voz se hace por líneas y se pega sin huecos (C-VOZ-PEGADA), sea de una persona o de una conversación.
  const g = await vozConversacion(plan, carpeta, trabajo, firma);
  await writeFile(json, JSON.stringify(g, null, 2));
  return g;
}

/** Huella de los archivos de la plantilla (si cambian, el video se vuelve a armar aunque el plan sea el mismo). */
async function huellaPlantilla(): Promise<string> {
  const { createHash } = await import("node:crypto");
  const h = createHash("sha256");
  for (const f of ["remotion/Explicador.tsx", "remotion/explicador-tipos.ts"])
    h.update(await readFile(path.join(path.dirname(new URL(import.meta.url).pathname), f)));
  return h.digest("hex").slice(0, 16);
}

async function propsDe(
  plan: PlanExplicador,
  carpetaPlan: string,
  trabajo: string,
  voz: VozGuardada,
  formato: "9x16" | "16x9",
) {
  const rel = (p: string) => path.relative(carpetaPlan, p);
  const duracionMs = voz.duracionMs + plan.cola_ms;
  const momentos = momentosConHora(plan, voz.palabras, duracionMs);
  for (const [i, m] of plan.momentos.entries()) {
    const destino = momentos[i];
    const imagenPersonaje =
      m.personaje ??
      (m.completa ? m.imagen : undefined) ??
      (m.tipo === "cierre" ? m.imagenCierre : undefined);
    if (destino && imagenPersonaje) {
      // La forma real del personaje: así entra entero, sin recortar (C-PERSONAJE-ENTERO).
      const meta = await sharp(path.join(carpetaPlan, imagenPersonaje)).metadata();
      if (meta.width && meta.height) destino.aspecto = meta.width / meta.height;
    }
    if (m.mapa && destino)
      destino.mapa = JSON.parse(
        await readFile(path.join(carpetaPlan, "mapa", `${m.mapa}.json`), "utf8"),
      ) as MapaExplicador;
  }
  const sfx = path.join(carpetaPlan, "sfx");
  await mkdir(sfx, { recursive: true });
  const efectos: PropsExplicador["efectos"] = [];
  for (const [i, m] of plan.momentos.entries()) {
    const archivo =
      m.sonido ?? (m.tipo === "cifra" ? "boom.mp3" : (CORTES[i % CORTES.length] ?? "whoosh-1.mp3"));
    if (!existsSync(path.join(sfx, archivo)))
      await copyFile(path.join(SFX, archivo), path.join(sfx, archivo));
    const t = momentos[i];
    if (t && i > 0)
      efectos.push({
        ms: t.inicioMs,
        archivo: `sfx/${archivo}`,
        volumen: archivo === "boom.mp3" ? 0.32 : 0.22,
      });
  }
  const cierre = momentos.find((m) => m.tipo === "cierre");
  const props: PropsExplicador = {
    ...MEDIDAS[formato],
    duracionMs,
    acento: plan.acento,
    oscuro: plan.oscuro,
    logo: plan.logo,
    audio: rel(path.join(trabajo, "voz.mp3")),
    musica: plan.musica,
    musicaVolumen: plan.musica_volumen,
    musicaSubeMs: cierre ? cierre.inicioMs + 1500 : duracionMs,
    palabras: voz.palabras,
    momentos,
    efectos,
    presentadores_alto: plan.presentadores_alto,
    subtitulos_abajo: plan.subtitulos_abajo,
    presentadores_centrados: plan.presentadores_centrados,
    presentadores: plan.presentadores?.map((p, q) => ({
      imagen: existsSync(path.join(trabajo, "hablando", `quieto-${q}.png`))
        ? rel(path.join(trabajo, "hablando", `quieto-${q}.png`))
        : p.imagen,
      video: p.video,
      lado: p.lado,
      nombre: p.nombre,
      rol: p.rol,
    })),
    turnos: [],
  };
  // Cada línea con su clip (si ya se hizo con --paso presentadores) y el cuadro exacto con que arranca ese clip.
  for (const [i, p] of plan.partes.entries()) {
    const t = voz.tramos?.[i];
    if (typeof p === "string" || !("quien" in p) || !t) continue;
    const clip = path.join(trabajo, "hablando", `linea-${i + 1}.webm`);
    let imagen: string | undefined;
    if (existsSync(clip)) {
      const recorte = t.recorteMs ?? 0;
      const cuadro = path.join(trabajo, "hablando", `linea-${i + 1}-inicio-${Math.round(recorte)}.png`);
      if (!existsSync(cuadro))
        await exec("ffmpeg", [
          "-y",
          "-v",
          "error",
          "-c:v",
          "libvpx-vp9",
          "-ss",
          ((recorte + (2 * 1000) / 30) / 1000).toFixed(3),
          "-i",
          clip,
          "-frames:v",
          "1",
          cuadro,
        ]);
      if (existsSync(cuadro)) imagen = rel(cuadro);
    }
    props.turnos?.push({
      quien: p.quien,
      inicioMs: t.inicioMs,
      finMs: t.finMs,
      plano: p.plano,
      video: existsSync(clip) ? rel(clip) : undefined,
      imagen,
      recorteMs: t.recorteMs ?? 0,
    });
  }
  if (plan.partes.some((p) => typeof p !== "string") && !voz.tramos)
    throw new Error("La voz guardada no trae sus tramos: hay que rehacerla para ubicar a cada presentador.");
  return props;
}

/** −14 LUFS con pico de −1,5 dBTP en dos pasadas; la imagen se copia tal cual (ya sale en yuv420p tv). */
async function nivelarAudio(entrada: string, salida: string): Promise<void> {
  const filtro = "loudnorm=I=-14:TP=-1.5:LRA=11";
  const m = await exec("ffmpeg", [
    "-hide_banner",
    "-nostats",
    "-i",
    entrada,
    "-af",
    `${filtro}:print_format=json`,
    "-vn",
    "-f",
    "null",
    "-",
  ]);
  // ffmpeg imprime la medición como un bloque JSON y después más líneas: se toma el bloque que trae «input_i».
  const bloque = [...m.stderr.matchAll(/\{[^{}]*"input_i"[^{}]*\}/g)].pop()?.[0];
  if (!bloque) throw new Error("ffmpeg no devolvió la medición del volumen.");
  const datos = JSON.parse(bloque) as Record<string, string>;
  const af = `${filtro}:measured_I=${datos.input_i}:measured_TP=${datos.input_tp}:measured_LRA=${datos.input_lra}:measured_thresh=${datos.input_thresh}:offset=${datos.target_offset}:linear=true`;
  await exec("ffmpeg", [
    "-y",
    "-v",
    "error",
    "-i",
    entrada,
    "-af",
    af,
    "-c:v",
    "copy",
    "-c:a",
    "aac",
    "-b:a",
    "192k",
    "-ar",
    "48000",
    "-movflags",
    "+faststart",
    salida,
  ]);
}

async function principal() {
  const args = process.argv.slice(2);
  const rutaPlan = path.resolve(args[0] ?? "");
  const paso = args[args.indexOf("--paso") + 1];
  const plan = esquemaPlanExplicador.parse(JSON.parse(await readFile(rutaPlan, "utf8")));
  const carpetaPlan = path.dirname(rutaPlan);
  const trabajo = path.join(carpetaPlan, "trabajo", plan.archivo);
  await mkdir(trabajo, { recursive: true });
  const voz = await pasoVoz(plan, trabajo);
  console.log(`voz: ${(voz.duracionMs / 1000).toFixed(1)} s · $${voz.costoUsd.toFixed(3)}`);
  if (paso === "presentadores") {
    await pasoPresentadores(plan, carpetaPlan, trabajo);
    return;
  }
  if (paso === "voz") {
    console.log(voz.palabras.map((p) => p.t).join(" "));
    return;
  }
  const { empaquetar } = await import("./render");
  const { renderMedia, renderStill, selectComposition } = await import("@remotion/renderer");
  const { COLOR_REMOTION, comprobarFormatoDeVideo } = await import("./formato-video");
  // Las propiedades escriben archivos nuevos (el cuadro con que arranca cada clip): se calculan ANTES de empaquetar,
  // porque el empaquetador copia la carpeta pública en ese momento y lo que se escriba después no lo encuentra.
  for (const formato of plan.formatos) await propsDe(plan, carpetaPlan, trabajo, voz, formato);
  const serveUrl = await empaquetar(carpetaPlan);
  const soloFormato = args.includes("--formato") ? args[args.indexOf("--formato") + 1] : null;
  for (const formato of plan.formatos) {
    if (soloFormato && formato !== soloFormato) continue;
    const props = await propsDe(plan, carpetaPlan, trabajo, voz, formato);
    const rutaProps = path.join(trabajo, `props-${formato}.json`);
    const textoProps = JSON.stringify(props, null, 2);
    await writeFile(rutaProps, textoProps);
    const comp = await selectComposition({ serveUrl, id: "Explicador", inputProps: props });
    if (paso === "cuadros") {
      const en = (args[args.indexOf("--en") + 1] ?? "0").split(",").map(Number);
      const dir = path.join(trabajo, `cuadros-${formato}`);
      await mkdir(dir, { recursive: true });
      for (const ms of en) {
        const frame = Math.min(comp.durationInFrames - 1, Math.round((ms / 1000) * 30));
        await renderStill({
          composition: comp,
          serveUrl,
          output: path.join(dir, `${String(ms).padStart(6, "0")}.png`),
          frame,
          inputProps: props,
        });
      }
      console.log(`cuadros en ${dir}`);
      continue;
    }
    const crudo = path.join(trabajo, `${plan.archivo}-${formato}-crudo.mp4`);
    // Si nada cambió desde el último ARMADO, se reusa (armar tarda varios minutos). La firma es la del crudo, no la
    // de `props-*.json`: el paso de cuadros también escribe ese archivo, y comparar con él reusaba un crudo viejo
    // después de corregir el plan (C-ARMADO-FRESCO, 2 dic 2026).
    const firmaCrudo = `${crudo}.props.json`;
    // La firma lleva también la huella de la plantilla: corregir solo la plantilla (sin tocar el plan) reusaba el
    // crudo viejo y el arreglo no salía (6 dic 2026).
    // Y la huella de los clips de quien habla (C-CLIP-FRESCO, 7 dic 2026): rehacer el clip de una línea con el mismo
    // nombre no cambia las props, y el crudo viejo salía con el clip de antes.
    const firmaAhora = `${textoProps}\n// plantilla ${await huellaPlantilla()}\n// clips ${await huellaCarpeta(path.join(trabajo, "hablando"))}`;
    if (
      !crudoAlDia(
        existsSync(crudo),
        existsSync(firmaCrudo) ? await readFile(firmaCrudo, "utf8") : null,
        firmaAhora,
      )
    ) {
      await renderMedia({
        composition: comp,
        serveUrl,
        codec: "h264",
        crf: 20,
        ...COLOR_REMOTION,
        outputLocation: crudo,
        inputProps: props,
        chromiumOptions: { gl: "angle" },
      });
      await writeFile(firmaCrudo, firmaAhora);
    }
    const final = path.join(trabajo, `${plan.archivo}-${formato}.mp4`);
    await nivelarAudio(crudo, final);
    await comprobarFormatoDeVideo(final);
    const peso = (await stat(final)).size / 1e6;
    console.log(`${formato}: ${final} · ${(props.duracionMs / 1000).toFixed(1)} s · ${peso.toFixed(1)} MB`);
  }
}

if (process.argv[1] && import.meta.url.endsWith(path.basename(process.argv[1]))) {
  principal().catch((e) => {
    console.error(e instanceof Error ? e.message : e);
    process.exit(1);
  });
}
