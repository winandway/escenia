// La cabeza ORIGINAL de una persona sobre un cuerpo generado (docs/PUBLICIDAD.md, «Cara real con cuerpo»).
// Seedream hace un cuerpo creíble pero cambia la cara; aquí se borra la cabeza generada, se pega la de la foto
// (ya sin fondo) y la piel del cuerpo (cuello y brazos) se pasa al tono de su cara, para que no quede una franja de
// otro color a los lados del cuello (lo vio Richard el 29 nov 2026 en el video de Yuswaldo).
//
// Uso (desde estacion/):
//   npx tsx herramientas/cabeza-sobre-cuerpo.mts <cabeza-sin-fondo.png> <cuerpo.png> <salida.png> <escala> <x> <y> \
//     <cuello-desde-y> <cuello-x1> <cuello-x2> <cuello-hasta-y> <cabeza-generada x1,y1,x2,y2> <camisa-desde-y>
// Las medidas del cuello van en puntos de la foto original; la caja de la cabeza generada y la camisa, en el cuerpo.
import sharp from "sharp";

const [cabezaRuta, cuerpoRuta, salida] = process.argv.slice(2, 5) as [string, string, string];
const n = process.argv.slice(5).map((v) => v.split(",").map(Number));
const [[s], [left], [top], [cuelloDesde], [cx1], [cx2], [cuelloHasta], caja, [camisaDesde]] = n as number[][];
const [gx1, gy1, gx2, gy2] = caja as [number, number, number, number];

const suave = (v: number, a: number, b: number) => (v <= a ? 1 : v >= b ? 0 : 1 - (v - a) / (b - a));
const esPiel = (r: number, g: number, b: number) => {
  const lum = 0.3 * r + 0.59 * g + 0.11 * b;
  return r > g && g >= b - 4 && r - b > 18 && lum > 45 && lum < 235;
};

// 1) La cabeza: la figura de la foto; debajo de la quijada solo el cuello, angostándose de a poco.
const cab = await sharp(cabezaRuta).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const W = cab.info.width;
const H = cab.info.height;
const d = Buffer.from(cab.data);
const piel = [0, 0, 0];
let cuenta = 0;
for (let y = 0; y < H; y++)
  for (let x = 0; x < W; x++) {
    const i = (y * W + x) * 4;
    const [r, g, b] = [d[i]!, d[i + 1]!, d[i + 2]!];
    let m = 1;
    if (y > cuelloDesde!) {
      // De la quijada al cuello en 80 puntos: sin escalón.
      const t = Math.min(1, (y - cuelloDesde!) / 80);
      const izq = cx1! * t;
      const der = W - (W - cx2!) * t;
      const dx = Math.max(0, izq - x, x - der);
      m = suave(dx, 0, 40) * suave(y, cuelloHasta! - 60, cuelloHasta!);
    }
    if (g > r + 8 && g > b + 8) m = 0; // nada de una camisa verde
    // Debajo de la quijada, nada de la pared de la foto (clara o gris, sin color): se veía como un brillo o una raya.
    if (
      y > cuelloDesde! + 40 &&
      ((0.3 * r + 0.59 * g + 0.11 * b > 165 && Math.max(r, g, b) - Math.min(r, g, b) < 40) ||
        Math.max(r, g, b) - Math.min(r, g, b) < 20)
    )
      m = 0;
    d[i + 3] = Math.round(d[i + 3]! * m);
    // El tono de su piel: el cuello y la quijada (de cuello-desde-y para abajo, dentro del cuello).
    if (
      y > cuelloDesde! - 60 &&
      y < cuelloHasta! - 60 &&
      x > cx1! &&
      x < cx2! &&
      d[i + 3]! > 200 &&
      esPiel(r, g, b)
    ) {
      piel[0] += r;
      piel[1] += g;
      piel[2] += b;
      cuenta++;
    }
  }
const tonoCara = piel.map((c) => c / Math.max(1, cuenta));
const cabeza = await sharp(d, { raw: { width: W, height: H, channels: 4 } })
  .resize(Math.round(W * s!))
  .png()
  .toBuffer();

// 2) El cuerpo: la piel (cuello y brazos) al tono de su cara, y la cabeza generada borrada al color del fondo.
const cuerpo = await sharp(cuerpoRuta).removeAlpha().raw().toBuffer({ resolveWithObject: true });
const CW = cuerpo.info.width;
const CH = cuerpo.info.height;
const c = Buffer.from(cuerpo.data);
const pielCuerpo = [0, 0, 0];
let cuentaCuerpo = 0;
for (let y = camisaDesde!; y < CH; y++)
  for (let x = 0; x < CW; x++) {
    const i = (y * CW + x) * 3;
    if (esPiel(c[i]!, c[i + 1]!, c[i + 2]!)) {
      pielCuerpo[0] += c[i]!;
      pielCuerpo[1] += c[i + 1]!;
      pielCuerpo[2] += c[i + 2]!;
      cuentaCuerpo++;
    }
  }
const ganancia = tonoCara.map((t, k) => t / Math.max(1, pielCuerpo[k]! / Math.max(1, cuentaCuerpo)));
for (let y = 0; y < CH; y++)
  for (let x = 0; x < CW; x++) {
    const i = (y * CW + x) * 3;
    if (y > gy1! - 200 && esPiel(c[i]!, c[i + 1]!, c[i + 2]!))
      for (let k = 0; k < 3; k++) c[i + k] = Math.min(255, Math.round(c[i + k]! * ganancia[k]!));
  }
const fondo = [0, 1, 2].map((k) => c[(Math.round(gy1! * 0.5) * CW + 20) * 3 + k]!);
const oscuro = (x: number, y: number) => {
  const i = (y * CW + x) * 3;
  return 0.3 * c[i]! + 0.59 * c[i + 1]! + 0.11 * c[i + 2]! < 45;
};
for (let y = gy1!; y < gy2!; y++) {
  // Dentro del cuello de la camisa (entre su lado izquierdo y el derecho) va su piel: si no, queda una rendija
  // clara entre la quijada y la camisa. Afuera de la camisa, el fondo.
  let xl = -1;
  let xr = -1;
  if (y >= camisaDesde!) {
    for (let x = gx1!; x < gx2!; x++)
      if (oscuro(x, y)) {
        xl = x;
        break;
      }
    for (let x = gx2! - 1; x >= gx1!; x--)
      if (oscuro(x, y)) {
        xr = x;
        break;
      }
  }
  for (let x = gx1!; x < gx2!; x++) {
    if (oscuro(x, y) && y >= camisaDesde!) continue;
    const i = (y * CW + x) * 3;
    const adentro = xl >= 0 && xr - xl > 40 && x > xl && x < xr;
    for (let k = 0; k < 3; k++) c[i + k] = adentro ? Math.round(tonoCara[k]! * 0.92) : fondo[k]!;
  }
}

// 3) El cuello negro de la camisa generada va por delante de la cabeza pegada.
const capa = Buffer.alloc(CW * CH * 4);
for (let y = 0; y < CH; y++)
  for (let x = 0; x < CW; x++) {
    const i = (y * CW + x) * 3;
    const o = (y * CW + x) * 4;
    const lum = 0.3 * c[i]! + 0.59 * c[i + 1]! + 0.11 * c[i + 2]!;
    capa[o] = c[i]!;
    capa[o + 1] = c[i + 1]!;
    capa[o + 2] = c[i + 2]!;
    capa[o + 3] = y > camisaDesde! - 15 && lum < 45 ? 255 : 0;
  }
const capaCamisa = await sharp(capa, { raw: { width: CW, height: CH, channels: 4 } })
  .blur(0.8)
  .png()
  .toBuffer();
await sharp(c, { raw: { width: CW, height: CH, channels: 3 } })
  .composite([
    { input: cabeza, left: left!, top: top! },
    { input: capaCamisa, left: 0, top: 0 },
  ])
  .png()
  .toFile(salida);
console.log(
  `listo ${salida} · tono de la cara ${tonoCara.map(Math.round).join(",")} · ganancia ${ganancia.map((g) => g.toFixed(2)).join(",")}`,
);
