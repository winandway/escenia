import { execFileSync } from "node:child_process";
import { mejorarClip } from "./src/avatar-mejorar";
import { quitarCroma, detectarCroma, medidasDeVideo } from "./src/croma";
const T = "../publicidad/divoox/clientes-guayana/trabajo/plan-camila-ya-llegamos-base";
execFileSync(
  "npx",
  [
    "tsx",
    "src/publicidad.ts",
    "../publicidad/divoox/clientes-guayana/plan-camila-ya-llegamos-base.json",
    "--paso",
    "avatar",
  ],
  { stdio: "inherit" },
);
const hd = `${T}/avatar-verde-1080.mp4`;
const r = await mejorarClip({ clip: `${T}/avatar-verde.mp4`, salida: hd, avisar: (t) => console.log(t) });
console.log("mejora", r.costoUsd);
const m = await medidasDeVideo(hd);
const c = await detectarCroma(hd, m.duracionSeg);
const sin = "../publicidad/divoox/camila/camila-ya-llegamos-sin-cola.webm";
console.log(await quitarCroma(hd, sin, c?.color ?? "#00ff00", { alto: 1600 }));
execFileSync("ffmpeg", [
  "-v",
  "error",
  "-y",
  "-c:v",
  "libvpx-vp9",
  "-i",
  sin,
  "-vf",
  "tpad=stop_mode=clone:stop_duration=6",
  "-c:v",
  "libvpx-vp9",
  "-pix_fmt",
  "yuva420p",
  "-b:v",
  "6M",
  "-auto-alt-ref",
  "0",
  "-an",
  "../publicidad/divoox/camila/camila-ya-llegamos.webm",
]);
console.log("listo");
