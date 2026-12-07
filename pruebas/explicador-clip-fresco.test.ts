/* eslint-disable security/detect-non-literal-fs-filename -- rutas de una carpeta temporal de la prueba */
import { mkdtempSync, readFileSync, utimesSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { huellaCarpeta } from "../estacion/src/huella";

// C-CLIP-FRESCO (7 dic 2026, comercial de Maracay): se rehízo el clip de la última línea de Juan con el mismo nombre
// y el video armado siguió saliendo con el clip viejo (la cámara se le iba a la cara). La firma del armado no miraba
// los clips. Ahora lleva la huella de la carpeta «hablando».
describe("C-CLIP-FRESCO: rehacer un clip vuelve a armar el video", () => {
  it("la huella cambia si un clip se rehace con el mismo nombre", async () => {
    const dir = mkdtempSync(path.join(tmpdir(), "clip-fresco-"));
    const clip = path.join(dir, "linea-7.webm");
    writeFileSync(clip, "clip viejo");
    utimesSync(clip, 1_000, 1_000);
    const antes = await huellaCarpeta(dir);
    writeFileSync(clip, "clip nuevo, otro largo");
    utimesSync(clip, 2_000, 2_000);
    expect(await huellaCarpeta(dir)).not.toBe(antes);
  });

  it("la huella no cambia si nada cambió", async () => {
    const dir = mkdtempSync(path.join(tmpdir(), "clip-fresco-"));
    writeFileSync(path.join(dir, "linea-1.webm"), "x");
    expect(await huellaCarpeta(dir)).toBe(await huellaCarpeta(dir));
  });

  it("la firma del armado lleva la huella de los clips", () => {
    const fuente = readFileSync("estacion/src/explicador.ts", "utf8");
    expect(fuente).toMatch(/\/\/ clips \$\{await huellaCarpeta\(path\.join\(trabajo, "hablando"\)\)\}/);
  });
});
