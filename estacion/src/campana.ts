// Versión de CAMPAÑA de un anuncio (docs/CAMPANA.md): el presentador a pantalla completa con el gancho,
// las pantallas de la app con él en un círculo, su llamado y el cierre quieto con el QR. Sale en 9:16
// (Reels y Stories) y 4:5 (feed) desde el mismo plan, la misma voz y el mismo presentador.
// Uso (desde estacion/):
//   npx tsx src/campana.ts ../publicidad/divoox/campana-meta/plan-2-regateo.json --paso presentador
//   npx tsx src/campana.ts ../publicidad/divoox/campana-meta/plan-2-regateo.json --paso armar
//   npx tsx src/campana.ts <plan> --paso cuadros --en 0,2500,9000   (cuadros sueltos, sin armar)
// La voz se hace antes con el motor de Publicidad (`publicidad.ts <base> --paso voz`), con el plan base.
import { execFile } from "node:child_process";
import { existsSync } from "node:fs";
import { copyFile, mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { promisify } from "node:util";
import type { PropsCampana } from "./remotion/Campana";
import { inicioDeFrase, type Palabra } from "./campana-plan";
import { bloquesDeSubtitulos } from "./monigotes-plan";

const exec = promisify(execFile);
const RECURSOS = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../recursos");

type Linea = { texto: string; estilo: "oscuro" | "acento" | "blanco"; palabra?: string };
export type PlanCampana = {
  /** El plan de Publicidad que tiene la voz, el logo, el color, la música y el cierre. */
  base: string;
  /** Nombre del archivo final, sin formato ni extensión: Divoox_<tema>_CAMPANA_v1. */
  archivo: string;
  /** La foto 9:16 del presentador (la MISMA en todos los videos de la campaña). */
  foto: string;
  /** El modelo que hace hablar al presentador (C-AVATAR-BAJA): por defecto Kling Avatar v2 Standard desde el 6 dic 2026. */
  modelo_avatar?: string;
  /**
   * La persona de cuerpo entero SIN fondo, ya hablando (WebM con alfa, relativo al plan). Si está, sale de pie
   * (gancho, llamado y al lado del teléfono) en vez de a pantalla completa y en el círculo (Camila, 2 dic 2026).
   */
  figura?: string;
  gancho: Linea[];
  /** Tramos a pantalla completa después de las pantallas: empiezan en su `frase`. */
  llamados: { frase: string; lineas: Linea[] }[];
  escenas: {
    frase: string;
    imagen: string;
    titulo: string;
    senales?: { x: number; y: number; ancho: number; alto: number; texto?: string }[];
  }[];
  qr: string;
  qr_url: string;
  qr_texto: string[];
  cola_ms: number;
  /** Foto real detrás de la presentadora (1080×1920), con movimiento de cámara; ella en `cx` (puntos). */
  escenario?: {
    imagen: string;
    cx: number;
    cambios?: { frase: string; imagen: string }[];
    /** «caminar»: la calle se aleja y se desliza con un vaivén de paso, para que se vea que ella avanza (6 dic 2026). */
    movimiento?: "suave" | "caminar";
    /** Crédito de la foto en pantalla (obligatorio con CC BY-SA). */
    credito?: string;
  };
  /** El cierre con presentadora: los tres pasos, la línea de arriba y si va sin la insignia de Google Play. */
  cierre_pasos?: string[];
  cierre_cabecera?: string;
  sin_insignia?: boolean;
};

async function duracionSeg(ruta: string): Promise<number> {
  const { stdout } = await exec("ffprobe", [
    "-v",
    "error",
    "-show_entries",
    "format=duration",
    "-of",
    "csv=p=0",
    ruta,
  ]);
  return Number(stdout.trim());
}

async function medidas(ruta: string): Promise<{ ancho: number; alto: number }> {
  const { stdout } = await exec("ffprobe", [
    "-v",
    "error",
    "-select_streams",
    "v:0",
    "-show_entries",
    "stream=width,height",
    "-of",
    "csv=p=0",
    ruta,
  ]);
  const [a, h] = stdout.trim().split(",").map(Number);
  return { ancho: a ?? 0, alto: h ?? 0 };
}

async function cargar(rutaPlan: string) {
  const carpeta = path.dirname(path.resolve(rutaPlan));
  const plan = JSON.parse(await readFile(rutaPlan, "utf8")) as PlanCampana;
  const rutaBase = path.resolve(carpeta, plan.base);
  const carpetaBase = path.dirname(rutaBase);
  const base = JSON.parse(await readFile(rutaBase, "utf8")) as {
    acento: string;
    logo: string;
    musica?: string;
    paleta?: { fondo?: [string, string] };
    cierre: { imagen?: string; insignia?: { imagen: string; legal?: string } };
  };
  const nombreBase = path.basename(rutaBase, ".json");
  const trabajoBase = path.join(carpetaBase, "trabajo", nombreBase);
  const voz = JSON.parse(await readFile(path.join(trabajoBase, "voz.json"), "utf8")) as {
    rutaMp3: string;
    palabras: Palabra[];
    duracionMs: number;
    costoUsd: number;
  };
  const nombre = path.basename(rutaPlan, ".json");
  const trabajo = path.join(carpeta, "trabajo", nombre);
  await mkdir(trabajo, { recursive: true });
  return { carpeta, plan, base, carpetaBase, voz, trabajo, nombre };
}

/** El presentador hablando (FlashTalk, 2 ¢/s) con la voz entera, mejorado a 1080p (0,72 ¢/s). */
async function pasoPresentador(rutaPlan: string) {
  const { carpeta, plan, voz, trabajo } = await cargar(rutaPlan);
  const { generarAvatar } = await import("./avatar");
  const { mejorarClip } = await import("./avatar-mejorar");
  const clip = path.join(trabajo, "presentador.mp4");
  let costo = 0;
  if (!existsSync(clip)) {
    const r = await generarAvatar({
      imagen: path.resolve(carpeta, plan.foto),
      audio: voz.rutaMp3,
      modelo: plan.modelo_avatar ?? "fal-ai/kling-video/ai-avatar/v2/standard",
      salida: clip,
      avisar: (t) => console.log(`  ${t}`),
    });
    costo += r.costoUsd;
  }
  const hd = path.join(trabajo, "presentador-1080.mp4");
  if (!existsSync(hd)) {
    const r = await mejorarClip({ clip, salida: hd, avisar: (t) => console.log(`  ${t}`) });
    costo += r.costoUsd;
  }
  console.log(`Presentador listo: ${hd} · nuevo $${costo.toFixed(3)}`);
}

async function caraDelPresentador(trabajo: string, video: string, m: { ancho: number; alto: number }) {
  const json = path.join(trabajo, "cara.json");
  if (existsSync(json))
    return JSON.parse(await readFile(json, "utf8")) as { x: number; y: number; lado: number };
  const cuadro = path.join(trabajo, "cuadro-cara.png");
  await exec("ffmpeg", ["-y", "-v", "error", "-ss", "0.5", "-i", video, "-frames:v", "1", cuadro]);
  const { detectarCara } = await import("./quitar-fondo");
  const c = await detectarCara(cuadro);
  if (!c) throw new Error("No encuentro la cara del presentador en su video.");
  // El círculo muestra la cara con su pelo: un cuadrado de 1,3 veces el alto de la cara.
  const cara = {
    x: Math.round((c.x + c.ancho / 2) * m.ancho),
    y: Math.round((c.y + c.alto * 0.45) * m.alto),
    lado: Math.round(c.alto * m.alto * 1.3),
  };
  await writeFile(json, JSON.stringify(cara, null, 2));
  return cara;
}

type Formato = "9x16" | "4x5" | "16x9";

async function armarProps(rutaPlan: string, formato: Formato) {
  const { carpeta, plan, base, carpetaBase, voz, trabajo } = await cargar(rutaPlan);
  const publica = path.join(trabajo, "publico");
  await mkdir(publica, { recursive: true });
  const copiar = async (origen: string, nombre: string) => {
    await copyFile(origen, path.join(publica, nombre));
    return nombre;
  };
  const video = plan.figura ? path.resolve(carpeta, plan.figura) : path.join(trabajo, "presentador-1080.mp4");
  if (!existsSync(video)) throw new Error("Falta el presentador: corre --paso presentador.");
  const m = await medidas(video);
  // Con la figura no hay círculo: la cara no se busca.
  const cara = plan.figura ? { x: 0, y: 0, lado: 1 } : await caraDelPresentador(trabajo, video, m);

  const ps = voz.palabras;
  const finVoz = Math.max(...ps.map((w) => w.endMs));
  const inicios: number[] = [];
  for (const e of plan.escenas)
    inicios.push(inicioDeFrase(ps, e.frase, (inicios[inicios.length - 1] ?? -1) + 1));
  const llamados = plan.llamados.map((l) => inicioDeFrase(ps, l.frase, inicios[0] ?? 0));
  const brollDesde = inicios[0] ?? 0;
  const brollHasta = llamados[0] ?? finVoz;
  const cierreMs = finVoz + 350;
  const encender = (lineas: Linea[], desde: number) =>
    lineas.map((l) => (l.palabra ? inicioDeFrase(ps, l.palabra, desde) : desde));

  const pasos = base.cierre.imagen ? path.resolve(carpetaBase, base.cierre.imagen) : null;
  const insignia = base.cierre.insignia;
  if (!pasos || !insignia) throw new Error("El plan base no tiene la imagen del cierre o la insignia.");
  const mPasos = await import("sharp").then(async ({ default: sharp }) => sharp(pasos).metadata());
  const mIns = await import("sharp").then(async ({ default: sharp }) =>
    sharp(path.resolve(carpetaBase, insignia.imagen)).metadata(),
  );

  // Tramos de voz para bajar la música: se parte donde hay un silencio de más de 250 ms.
  const vozTramos: { desdeMs: number; hastaMs: number }[] = [];
  for (const w of ps.filter((x) => x.text.trim())) {
    const ultimo = vozTramos[vozTramos.length - 1];
    if (ultimo && w.startMs - ultimo.hastaMs < 250) ultimo.hastaMs = w.endMs;
    else vozTramos.push({ desdeMs: w.startMs, hastaMs: w.endMs });
  }

  const props: PropsCampana = {
    ancho: formato === "16x9" ? 1920 : 1080,
    alto: formato === "9x16" ? 1920 : formato === "16x9" ? 1080 : 1350,
    acento: base.acento,
    fondo: base.paleta?.fondo ?? ["#140608", "#2a0407"],
    logo: await copiar(path.resolve(carpetaBase, base.logo), "logo.png"),
    audio: await copiar(voz.rutaMp3, "voz.wav"),
    musica: base.musica ? await copiar(path.resolve(carpetaBase, base.musica), "musica.mp3") : null,
    // La voz queda arriba y la música unos 18 dB más abajo mientras se habla; sube en el cierre.
    musicaVolumen: { conVoz: 0.1, sinVoz: 0.28, cierre: 0.4 },
    vozTramos,
    whoosh: existsSync(path.join(RECURSOS, "sfx", "whoosh-1.mp3"))
      ? await copiar(path.join(RECURSOS, "sfx", "whoosh-1.mp3"), "whoosh.mp3")
      : null,
    presentador: {
      video: await copiar(video, plan.figura ? "presentador.webm" : "presentador.mp4"),
      ancho: m.ancho,
      alto: m.alto,
      cara,
      figura: Boolean(plan.figura),
    },
    completos: [
      { desdeMs: 0, hastaMs: brollDesde, lineas: plan.gancho, encender: encender(plan.gancho, 0) },
      ...plan.llamados.map((l, k) => ({
        desdeMs: llamados[k] ?? 0,
        hastaMs: llamados[k + 1] ?? cierreMs,
        lineas: l.lineas,
        encender: encender(l.lineas, llamados[k] ?? 0),
      })),
    ],
    escenas: await Promise.all(
      plan.escenas.map(async (e, k) => ({
        desdeMs: inicios[k] ?? 0,
        hastaMs: inicios[k + 1] ?? brollHasta,
        imagen: await copiar(path.resolve(carpeta, e.imagen), `escena-${k + 1}${path.extname(e.imagen)}`),
        titulo: e.titulo,
        senales: e.senales ?? [],
      })),
    ),
    subtitulos: bloquesDeSubtitulos(ps).filter(
      (b) => b.inicioMs >= brollDesde - 50 && b.inicioMs < brollHasta,
    ),
    cierre: {
      desdeMs: cierreMs,
      pasos: await copiar(pasos, "pasos.png"),
      pasosAncho: mPasos.width ?? 1800,
      pasosAlto: mPasos.height ?? 1200,
      insignia: {
        imagen: await copiar(path.resolve(carpetaBase, insignia.imagen), "insignia.png"),
        ancho: mIns.width ?? 646,
        alto: mIns.height ?? 250,
        legal: insignia.legal ?? "",
      },
      qr: await copiar(path.resolve(carpeta, plan.qr), "qr.png"),
      qrTexto: plan.qr_texto,
      ...(plan.cierre_pasos ? { pasosTexto: plan.cierre_pasos } : {}),
      ...(plan.cierre_cabecera ? { cabecera: plan.cierre_cabecera } : {}),
      ...(plan.sin_insignia ? { sinInsignia: true } : {}),
    },
    ...(plan.escenario
      ? {
          escenario: {
            imagen: await copiar(path.resolve(carpeta, plan.escenario.imagen), "escenario.png"),
            cx: plan.escenario.cx,
            ...(plan.escenario.movimiento ? { movimiento: plan.escenario.movimiento } : {}),
            ...(plan.escenario.credito ? { credito: plan.escenario.credito } : {}),
            cambios: await Promise.all(
              (plan.escenario.cambios ?? []).map(async (c, k) => ({
                desdeMs: inicioDeFrase(ps, c.frase),
                imagen: await copiar(path.resolve(carpeta, c.imagen), `escenario-${k + 1}.png`),
              })),
            ),
          },
        }
      : {}),
    duracionMs: cierreMs + plan.cola_ms,
  };
  await writeFile(path.join(trabajo, `props-${formato}.json`), JSON.stringify(props, null, 2));
  return { props, publica, trabajo, plan, carpeta, voz };
}

async function pasoArmar(rutaPlan: string, formatos: Formato[], cuadros: number[] | null) {
  const { empaquetar } = await import("./render");
  const { renderMedia, renderStill, selectComposition } = await import("@remotion/renderer");
  const { COLOR_REMOTION, COLOR_FFMPEG, comprobarFormatoDeVideo } = await import("./formato-video");
  for (const formato of formatos) {
    const { props, publica, trabajo, plan, carpeta } = await armarProps(rutaPlan, formato);
    const serveUrl = await empaquetar(publica);
    const comp = await selectComposition({ serveUrl, id: "Campana", inputProps: props });
    if (cuadros) {
      const dir = path.join(trabajo, `cuadros-${formato}`);
      await mkdir(dir, { recursive: true });
      for (const c of cuadros) {
        const salida = path.join(dir, `${String(c).padStart(5, "0")}.png`);
        await renderStill({
          composition: comp,
          serveUrl,
          output: salida,
          frame: Math.round((c / 1000) * 30),
          inputProps: props,
        });
      }
      console.log(`Cuadros en ${dir}`);
      continue;
    }
    const crudo = path.join(trabajo, `crudo-${formato}.mp4`);
    await renderMedia({
      composition: comp,
      serveUrl,
      codec: "h264",
      crf: 16,
      ...COLOR_REMOTION,
      outputLocation: crudo,
      inputProps: props,
    });
    // Entrega: H.264 30 fps a unos 10 Mbps, AAC 48 kHz, −14 LUFS con pico de −1 dBTP (dos pasadas).
    const medida = await exec("ffmpeg", [
      "-hide_banner",
      "-i",
      crudo,
      "-af",
      "loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json",
      "-vn",
      "-f",
      "null",
      "-",
    ]);
    // El informe de loudnorm es el último bloque {…} que trae "input_i" (después puede venir más texto).
    const desde = medida.stderr.lastIndexOf("{", medida.stderr.lastIndexOf('"input_i"'));
    const hasta = medida.stderr.indexOf("}", desde);
    const j = JSON.parse(medida.stderr.slice(desde, hasta + 1)) as Record<string, string>;
    const salida = path.join(carpeta, "entregas", `${plan.archivo}_${formato}.mp4`);
    await mkdir(path.dirname(salida), { recursive: true });
    await exec("ffmpeg", [
      "-y",
      "-v",
      "error",
      "-i",
      crudo,
      "-c:v",
      "libx264",
      "-profile:v",
      "high",
      // C-COLOR-1: rango limitado; con «-pix_fmt yuv420p» solo, ffmpeg dejaba la marca de rango completo (negro en WhatsApp).
      ...COLOR_FFMPEG,
      "-r",
      "30",
      // 10 Mbps parejos (el encargo pide de 8 a 12): con tasa media, el cierre quieto la bajaba a 7.
      "-b:v",
      "10M",
      "-minrate",
      "10M",
      "-maxrate",
      "10M",
      "-bufsize",
      "10M",
      "-x264-params",
      "nal-hrd=cbr",
      "-af",
      `loudnorm=I=-14:TP=-1.5:LRA=11:measured_I=${j.input_i}:measured_TP=${j.input_tp}:measured_LRA=${j.input_lra}:measured_thresh=${j.input_thresh}:offset=${j.target_offset}:linear=true,aresample=48000`,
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
    await comprobarFormatoDeVideo(salida);
    console.log(`Listo ${formato}: ${salida} · ${(await duracionSeg(salida)).toFixed(1)} s`);
  }
}

async function main() {
  const rutaPlan = process.argv[2];
  if (!rutaPlan)
    throw new Error(
      "Uso: campana.ts plan.json --paso presentador|armar|cuadros [--formato 9x16|4x5|16x9] [--formatos 9x16,16x9]",
    );
  const opcion = (n: string) => {
    const i = process.argv.indexOf(n);
    return i === -1 ? null : (process.argv[i + 1] ?? null);
  };
  const paso = opcion("--paso") ?? "armar";
  const f = opcion("--formato");
  const formatos: Formato[] =
    f === "9x16" || f === "4x5" || f === "16x9"
      ? [f]
      : ((opcion("--formatos") ?? "9x16,4x5").split(",") as Formato[]);
  if (paso === "presentador") return pasoPresentador(rutaPlan);
  if (paso === "armar") return pasoArmar(rutaPlan, formatos, null);
  if (paso === "cuadros")
    return pasoArmar(rutaPlan, formatos, (opcion("--en") ?? "0").split(",").map(Number));
  throw new Error(`Paso desconocido: ${paso}`);
}

if (process.argv[1] && /campana\.(ts|js|mjs)$/.test(process.argv[1])) {
  main().catch((e: unknown) => {
    console.error(e instanceof Error ? e.message : e);
    process.exit(1);
  });
}
