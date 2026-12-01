// C-COLOR-1 (1 dic 2026): ningún video sale en rango completo (yuvj) ni en yuv444. Esos videos se ven negros en
// muchos celulares y al compartirlos por WhatsApp (los de Yuswaldo).
import { execFileSync } from "node:child_process";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  COLOR_FFMPEG,
  COLOR_REMOTION,
  comprobarFormatoDeVideo,
  problemaDeFormato,
} from "../estacion/src/formato-video";

function hay(programa: string): boolean {
  try {
    execFileSync(programa, ["-version"], { stdio: "ignore" });
    return true;
  } catch {
    return false;
  }
}
const conFfmpeg = hay("ffmpeg") && hay("ffprobe");

describe("formato de color de los videos (C-COLOR-1)", () => {
  it("Remotion sale en yuv420p de rango limitado y BT.709", () => {
    expect(COLOR_REMOTION).toEqual({ pixelFormat: "yuv420p", colorSpace: "bt709" });
  });

  it("solo yuv420p de rango limitado sirve", () => {
    expect(problemaDeFormato({ pix_fmt: "yuv420p", color_range: "tv" })).toBeNull();
    expect(problemaDeFormato({ pix_fmt: "yuv420p", color_range: "unknown" })).toBeNull();
    expect(problemaDeFormato({ pix_fmt: "yuvj420p", color_range: "pc" })).toMatch(/yuvj420p/);
    expect(problemaDeFormato({ pix_fmt: "yuv444p", color_range: "tv" })).toMatch(/yuv444p/);
    expect(problemaDeFormato({ pix_fmt: "yuv420p", color_range: "pc" })).toMatch(/limitado/);
    expect(problemaDeFormato({})).toMatch(/desconocido/);
  });

  it.skipIf(!conFfmpeg)("un video yuvj se rechaza y, recodificado con COLOR_FFMPEG, se acepta", async () => {
    const dir = mkdtempSync(path.join(tmpdir(), "color-"));
    const malo = path.join(dir, "malo.mp4");
    const bueno = path.join(dir, "bueno.mp4");
    const fuente = ["-f", "lavfi", "-i", "testsrc2=size=64x64:rate=10:duration=0.5"];
    execFileSync("ffmpeg", ["-v", "error", "-y", ...fuente, "-c:v", "libx264", "-pix_fmt", "yuvj420p", malo]);
    await expect(comprobarFormatoDeVideo(malo)).rejects.toThrow(/C-COLOR-1/);
    execFileSync("ffmpeg", ["-v", "error", "-y", "-i", malo, "-c:v", "libx264", ...COLOR_FFMPEG, bueno]);
    await expect(comprobarFormatoDeVideo(bueno)).resolves.toBeUndefined();
  });
});
