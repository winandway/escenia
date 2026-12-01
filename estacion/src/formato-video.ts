// El formato de color de TODO video que sale del motor (C-COLOR-1, 1 dic 2026).
//
// Remotion, sin decirle nada, sacaba los videos en «yuvj420p» (rango completo, el de las fotos JPEG). En muchos
// celulares, y al compartirlos por WhatsApp, esos videos se ven NEGROS: lo vio Richard con los de Yuswaldo. El rango
// que entiende todo el mundo es el limitado («tv»), en yuv420p y BT.709. Aquí viven las opciones únicas para Remotion
// y para ffmpeg, y el control que para la entrega si un video sale con otro formato.
import { execFile } from "node:child_process";
import { promisify } from "node:util";

const exec = promisify(execFile);

/** Para `renderMedia` de Remotion: yuv420p de rango limitado, BT.709. */
export const COLOR_REMOTION = { pixelFormat: "yuv420p", colorSpace: "bt709" } as const;

/** Para ffmpeg al recodificar: pasa de rango completo a limitado si hace falta y marca BT.709. */
export const COLOR_FFMPEG = [
  "-vf",
  "scale=in_range=auto:out_range=tv,format=yuv420p",
  "-pix_fmt",
  "yuv420p",
  "-color_range",
  "tv",
  "-colorspace",
  "bt709",
  "-color_primaries",
  "bt709",
  "-color_trc",
  "bt709",
] as const;

export type FormatoDeVideo = { pix_fmt?: string; color_range?: string };

/** Qué tiene de malo el formato de un video (null si sirve para celulares y WhatsApp). */
export function problemaDeFormato(f: FormatoDeVideo): string | null {
  if (f.pix_fmt !== "yuv420p")
    return `sale en ${f.pix_fmt ?? "un formato desconocido"}; tiene que ser yuv420p (con yuvj o yuv444 se ve negro en muchos celulares y en WhatsApp)`;
  if (f.color_range && f.color_range !== "tv" && f.color_range !== "unknown")
    return `sale con rango de color «${f.color_range}»; tiene que ser limitado («tv»)`;
  return null;
}

/** Mide el video con ffprobe y para con un error claro si su formato de color no sirve. */
export async function comprobarFormatoDeVideo(ruta: string): Promise<void> {
  const { stdout } = await exec("ffprobe", [
    "-v",
    "error",
    "-select_streams",
    "v:0",
    "-show_entries",
    "stream=pix_fmt,color_range",
    "-of",
    "json",
    ruta,
  ]);
  const flujo = (JSON.parse(stdout) as { streams?: FormatoDeVideo[] }).streams?.[0] ?? {};
  const problema = problemaDeFormato(flujo);
  if (problema) throw new Error(`El video ${ruta} ${problema}. No se entrega así (C-COLOR-1).`);
}
