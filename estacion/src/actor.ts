// Actor con licencia hablando (C-ACTOR-LICENCIA): un avatar público de HeyGen, que es una persona real
// con permiso firmado, dice nuestro audio. No se sube ninguna cara: solo el nombre del actor y la voz.
// Pasa por el candado de modelos y de segundos de compartido/modelos.ts.
import { execFile } from "node:child_process";
import { existsSync } from "node:fs";
import { appendFile, mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { promisify } from "node:util";
import { asegurarModeloActor, costoActorUsd } from "@compartido/modelos";
import { PEDIDOS_FAL, subirAFal, urlDeFal } from "./avatar";
import { config } from "./config";

const exec = promisify(execFile);
const ESPERA_MAXIMA_MS = 30 * 60_000;

export type Formato = "9:16" | "4:5" | "1:1" | "16:9";

export async function generarActor(e: {
  actor: string;
  audio: string;
  salida: string;
  formato?: Formato;
  movimiento?: string;
  modelo?: string;
  avisar?: (t: string) => void;
}): Promise<{ ruta: string; segundos: number; costoUsd: number }> {
  if (!config.FAL_KEY) throw new Error("Falta FAL_KEY en estacion/.env.");
  const modelo = asegurarModeloActor(e.modelo ?? "heygen/avatar-6/identity-to-video");
  if (!existsSync(e.audio)) throw new Error(`No existe el audio ${e.audio}.`);
  const { stdout } = await exec("ffprobe", [
    "-v",
    "error",
    "-show_entries",
    "format=duration",
    "-of",
    "csv=p=0",
    e.audio,
  ]);
  const segundos = Number(stdout.trim());
  const costoUsd = costoActorUsd(modelo, segundos);
  const avisar = e.avisar ?? (() => {});
  avisar(`actor «${e.actor}»: ${segundos.toFixed(1)} s, $${costoUsd.toFixed(2)}`);
  const cab = { authorization: `Key ${config.FAL_KEY}`, "content-type": "application/json" };
  const audioUrl = await subirAFal(e.audio, config.FAL_KEY);
  const cuerpo: Record<string, unknown> = {
    avatar: e.actor,
    audio_url: audioUrl,
    aspect_ratio: e.formato ?? "9:16",
    resolution: "1080p",
    ...(e.movimiento ? { motion_prompt: e.movimiento } : {}),
  };
  const envio = await fetch(`https://queue.fal.run/${modelo}`, {
    method: "POST",
    headers: cab,
    body: JSON.stringify(cuerpo),
  });
  if (!envio.ok)
    throw new Error(
      `fal.ai respondió ${envio.status} al encolar el actor: ${(await envio.text()).slice(0, 300)}`,
    );
  const cola = (await envio.json()) as { request_id: string; status_url: string; response_url: string };
  await mkdir(path.dirname(e.salida), { recursive: true });
  await appendFile(
    path.join(path.dirname(e.salida), PEDIDOS_FAL),
    `${JSON.stringify({ ...cola, salida: e.salida, modelo, costoUsd, fecha: new Date().toISOString() })}\n`,
  );
  const inicio = Date.now();
  for (;;) {
    if (Date.now() - inicio > ESPERA_MAXIMA_MS)
      throw new Error(`fal.ai tardó más de 30 minutos (pedido ${cola.request_id}).`);
    const est = (await (await fetch(urlDeFal(cola.status_url), { headers: cab })).json()) as {
      status: string;
    };
    if (est.status === "COMPLETED") break;
    if (est.status === "FAILED") throw new Error("fal.ai no pudo generar el actor.");
    await new Promise((r) => setTimeout(r, 5000));
  }
  const res = await fetch(urlDeFal(cola.response_url), { headers: cab });
  const json = (await res.json()) as { video?: { url: string }; detail?: unknown };
  const url = json.video?.url;
  if (!url) throw new Error(`fal.ai devolvió una respuesta sin video: ${JSON.stringify(json).slice(0, 300)}`);
  const d = await fetch(url);
  if (!d.ok) throw new Error(`No se pudo bajar el video del actor (${d.status}).`);
  await writeFile(e.salida, Buffer.from(await d.arrayBuffer()));
  return { ruta: e.salida, segundos, costoUsd };
}
