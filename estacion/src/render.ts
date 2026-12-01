// Render con Remotion en la Mac.
// Se empaqueta POR TRABAJO, con la carpeta pública de ese trabajo: Remotion
// copia el publicDir al empaquetar, así que un archivo escrito después de
// empaquetar no existe para él (nos pasó con voz.mp3 → 404).
import { bundle } from "@remotion/bundler";
import { renderMedia, renderStill, selectComposition } from "@remotion/renderer";
import { COLOR_REMOTION, comprobarFormatoDeVideo } from "./formato-video";
import { stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import type { PropsVideo } from "./remotion/props";

const aqui = path.dirname(fileURLToPath(import.meta.url));

export function empaquetar(carpetaPublica: string): Promise<string> {
  return bundle({
    entryPoint: path.join(aqui, "remotion/index.ts"),
    publicDir: carpetaPublica,
    onProgress: () => {},
  });
}

export async function renderizar(
  composicion: "TechExplainer" | "TechExplainerShort" | "MiniDocumental" | "Cancion",
  props: PropsVideo,
  carpetaPublica: string,
  salida: string,
  avisar: (progreso: number) => void,
  serveUrl?: string,
): Promise<{ bytes: number; duracionSeg: number }> {
  // Un solo empaquetado por trabajo: el video largo y sus shorts comparten el mismo.
  serveUrl ??= await empaquetar(carpetaPublica);
  const comp = await selectComposition({ serveUrl, id: composicion, inputProps: props });
  await renderMedia({
    composition: comp,
    serveUrl,
    codec: "h264",
    // Calidad alta pero sin pasarse de peso: ~40–60 MB por video de 2–3 min en vez de 110+.
    crf: 23,
    ...COLOR_REMOTION,
    outputLocation: salida,
    inputProps: props,
    onProgress: ({ progress }) => avisar(progress),
    chromiumOptions: { gl: "angle" },
  });
  await comprobarFormatoDeVideo(salida);
  const info = await stat(salida);
  return { bytes: info.size, duracionSeg: comp.durationInFrames / comp.fps };
}

/** Renderiza la miniatura (1280×720, PNG) con el mismo empaquetado. */
export async function renderizarMiniatura(
  props: PropsVideo,
  serveUrl: string,
  salida: string,
): Promise<void> {
  const comp = await selectComposition({ serveUrl, id: "Miniatura", inputProps: props });
  await renderStill({ composition: comp, serveUrl, output: salida, inputProps: props, imageFormat: "png" });
}
