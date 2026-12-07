// La huella de una carpeta (C-CLIP-FRESCO, 7 dic 2026): nombre, tamaño y fecha de cada archivo. Cambia si se rehace
// un archivo con el mismo nombre; el armado del Explicador la usa para no reusar un video con clips viejos.
import { existsSync } from "node:fs";
import { readdir, stat } from "node:fs/promises";
import { createHash } from "node:crypto";
import path from "node:path";

export async function huellaCarpeta(dir: string): Promise<string> {
  if (!existsSync(dir)) return "sin-carpeta";
  const h = createHash("sha256");
  for (const nombre of (await readdir(dir)).sort()) {
    const info = await stat(path.join(dir, nombre));
    h.update(`${nombre}|${info.size}|${Math.round(info.mtimeMs)}\n`);
  }
  return h.digest("hex").slice(0, 16);
}
