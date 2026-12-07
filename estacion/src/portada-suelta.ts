// Portada de impacto SUELTA (sin trabajo, sin panel, sin base): para los videos diarios
// (Caprichoso TV, Consejos Divoox) que no pasan por el panel. Deja un PNG vertical 1080x1920
// listo para subirlo como miniatura en Metricool (Facebook y YouTube) o elegirlo de portada.
// Uso (desde estacion/):
//   npx tsx src/portada-suelta.ts --foto <ruta.jpg> --salida <ruta.png> --etiqueta "RITCHIE VALENS" \
//     --cifra 17 --linea AÑOS --remate "*LA BAMBA* NACIÓ" [--acercar 1.1] [--color #d00000]
import { cp, mkdir, mkdtemp } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { encuadre } from "@compartido/portada";
import { recortar, renderizarPortada } from "./portadas";
import type { PropsPortada } from "./remotion/props";
import { empaquetar } from "./render";

const opcion = (n: string): string | null => {
  const i = process.argv.indexOf(n);
  return i === -1 ? null : (process.argv[i + 1] ?? null);
};

async function principal() {
  const foto = opcion("--foto");
  const salida = opcion("--salida");
  if (!foto || !salida)
    throw new Error("Uso: --foto <ruta> --salida <ruta.png> --etiqueta … --cifra … --linea … --remate …");
  const publica = await mkdtemp(path.join(os.tmpdir(), "portada-suelta-"));
  await mkdir(path.join(publica, "portada"), { recursive: true });
  const origen = path.join(publica, "portada", "origen.jpg");
  await cp(foto, origen);
  const recorte = await recortar(origen, path.join(publica, "portada", "sujeto.png"));
  const cara = recorte.caras[0] ?? { x: 0.35, y: 0.08, ancho: 0.3, alto: 0.2 };
  const sitio = encuadre("vertical", recorte, cara, Number(opcion("--acercar")) || 1);
  const props: PropsPortada = {
    formato: "vertical",
    sujeto: { ruta: "portada/sujeto.png", ...sitio, espejo: false },
    trama: "puntos",
    fondoFoto: null,
    objeto: null,
    etiqueta: opcion("--etiqueta") ?? "",
    cifra: opcion("--cifra") ?? "",
    linea: opcion("--linea") ?? "",
    remate: opcion("--remate") ?? "",
    logo: null,
    chips: [],
    fondo: [opcion("--color") ?? "#d00000", opcion("--color-oscuro") ?? "#14000a"],
    acento: opcion("--acento") ?? "#ffd60a",
  };
  const serveUrl = await empaquetar(publica);
  await renderizarPortada(serveUrl, props, salida, null);
  console.log(`Portada: ${salida}`);
}
principal().catch((e: unknown) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});
