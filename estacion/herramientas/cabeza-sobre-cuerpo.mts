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
    // Ni el borde verdoso o celeste de esa camisa (quedaba un filo celeste junto al cuello de la camisa nueva).
    if (y > cuelloDesde! && g > r + 4 && b > r + 4) m = 0;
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
// El borde de la foto en el cuello trae un halo (gris o claro): se come 4 puntos de borde por lado, y ese hueco lo
// llena después la prolongación de su propio cuello (paso 4).
{
  const alfa = Uint8Array.from({ length: W * H }, (_, k) => d[k * 4 + 3]!);
  for (let y = cuelloDesde! + 40; y < H; y++)
    for (let x = 0; x < W; x++) {
      let min = 255;
      for (let dx = -4; dx <= 4; dx++)
        min = Math.min(min, alfa[y * W + Math.max(0, Math.min(W - 1, x + dx))]!);
      if (min < 128) d[(y * W + x) * 4 + 3] = 0;
    }
}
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
// La piel del cuerpo (cuello, brazos y manos) al tono de su cara, PAREJA. Antes se multiplicaba cada canal solo en los
// puntos que parecían piel: los brillos quedaban grises y blanquecinos, a parches, y Richard vio que a las manos «se
// les cae la pintura» (30 nov 2026). Ahora cada punto guarda su luz (la textura, las venas, los pelos) y toma el color
// de su cara (75 %) con un poco del suyo (25 %), y la zona de piel va con borde suave, sin saltos entre un punto y otro.
{
  const lum = (r: number, g: number, b: number) => 0.3 * r + 0.59 * g + 0.11 * b;
  const lCara = lum(tonoCara[0]!, tonoCara[1]!, tonoCara[2]!);
  const media = pielCuerpo.map((v) => v / Math.max(1, cuentaCuerpo));
  const lCuerpo = lum(media[0]!, media[1]!, media[2]!);
  const escala = Math.min(1.25, Math.max(0.8, lCara / Math.max(1, lCuerpo)));
  // Zona de piel: con color cálido (rojo sobre azul) y color de verdad (la pared clara también es tibia y se teñía);
  // ni camisa negra ni fondo gris. Luego se agranda y suaviza.
  const zona = Buffer.alloc(CW * CH);
  for (let y = Math.max(0, gy1! - 200); y < CH; y++)
    for (let x = 0; x < CW; x++) {
      const i = (y * CW + x) * 3;
      const [r, g, b] = [c[i]!, c[i + 1]!, c[i + 2]!];
      if (r > b + 12 && r >= g && lum(r, g, b) > 35 && Math.max(r, g, b) - Math.min(r, g, b) > 20)
        zona[y * CW + x] = 255;
    }
  const zonaSuave = await sharp(zona, { raw: { width: CW, height: CH, channels: 1 } })
    .dilate(2)
    .blur(2.5)
    .extractChannel(0)
    .raw()
    .toBuffer();
  // Un canal por punto: si sharp devuelve más, la zona sale corrida y tiñe la pared en vez de la piel.
  if (zonaSuave.length !== CW * CH)
    throw new Error(`La zona de piel salió con ${zonaSuave.length / (CW * CH)} canales.`);
  for (let y = 0; y < CH; y++)
    for (let x = 0; x < CW; x++) {
      const m = zonaSuave[y * CW + x]! / 255;
      if (m <= 0.01) continue;
      const i = (y * CW + x) * 3;
      const [r, g, b] = [c[i]!, c[i + 1]!, c[i + 2]!];
      const l = lum(r, g, b);
      const l2 = Math.min(250, l * escala);
      for (let k = 0; k < 3; k++) {
        const propio = l > 1 ? c[i + k]! / l : 1;
        const deLaCara = tonoCara[k]! / lCara;
        const nuevo = l2 * (0.75 * deLaCara + 0.25 * propio);
        c[i + k] = Math.max(0, Math.min(255, Math.round(c[i + k]! * (1 - m) + nuevo * m)));
      }
    }
}
const fondo = [0, 1, 2].map((k) => c[(Math.round(gy1! * 0.5) * CW + 20) * 3 + k]!);
const oscuro = (x: number, y: number) => {
  const i = (y * CW + x) * 3;
  // La camisa negra: oscura Y sin color. La sombra marrón del cuello generado no es camisa (se colaba por delante).
  const [r, g, b] = [c[i]!, c[i + 1]!, c[i + 2]!];
  return 0.3 * r + 0.59 * g + 0.11 * b < 45 && Math.max(r, g, b) - Math.min(r, g, b) < 22;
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
    capa[o + 3] = y > camisaDesde! - 15 && lum < 45 && oscuro(x, y) ? 255 : 0;
  }
const capaCamisa = await sharp(capa, { raw: { width: CW, height: CH, channels: 4 } })
  .blur(0.8)
  .png()
  .toBuffer();
// 4) Costura invisible: se pega la cabeza y, dentro del cuello de la camisa, lo que su cuello no tapa se llena con
// SU cuello prolongado hacia los lados (el color de su borde, fila por fila) y oscurecido hacia la camisa, como la
// sombra natural de un cuello. Así no queda borde, halo ni otro tono (Richard, 30 nov 2026: «el pescuezo»).
const cabezaRaw = await sharp(cabeza).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const HW = cabezaRaw.info.width;
const HH = cabezaRaw.info.height;
const alfaCabeza = (x: number, y: number) => {
  const hx = x - left!;
  const hy = y - top!;
  if (hx < 0 || hy < 0 || hx >= HW || hy >= HH) return 0;
  return cabezaRaw.data[(hy * HW + hx) * 4 + 3]! / 255;
};
const unido = await sharp(c, { raw: { width: CW, height: CH, channels: 3 } })
  .composite([{ input: cabeza, left: left!, top: top! }])
  .removeAlpha()
  .raw()
  .toBuffer();
if (unido.length !== CW * CH * 3)
  throw new Error(`La unión salió con ${unido.length / (CW * CH)} canales; se esperaban 3.`);
const lleno = Buffer.from(unido);
const desde = Math.max(camisaDesde! - 40, top! + Math.round(cuelloDesde! * s!));
let sinCuelloDesde = gy2!; // la primera fila donde su cuello ya no llega (de ahí para abajo, relleno vertical)
for (let y = desde; y < gy2!; y++) {
  // Los dos lados del cuello de la camisa en esta fila (o el fondo si todavía no hay camisa).
  let xl = -1;
  let xr = -1;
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
  if (xl < 0 || xr - xl < 40) continue;
  // Su cuello en esta fila: de dónde a dónde la cabeza pegada tapa del todo.
  let nl = -1;
  let nr = -1;
  for (let x = xl; x <= xr; x++)
    if (alfaCabeza(x, y) > 0.97) {
      if (nl < 0) nl = x;
      nr = x;
    }
  if (nl < 0) {
    sinCuelloDesde = Math.min(sinCuelloDesde, y);
    // Su cuello ya no llega a esta fila: sigue el de la fila de arriba, un poco más en sombra (sin franja).
    for (let x = xl + 1; x < xr; x++) {
      const i = (y * CW + x) * 3;
      const arriba = ((y - 1) * CW + x) * 3;
      for (let q = 0; q < 3; q++) lleno[i + q] = Math.round(lleno[arriba + q]! * 0.998);
    }
    continue;
  }
  const tono = (desdeX: number, paso: number) => {
    const t = [0, 0, 0];
    for (let k = 6; k < 14; k++) {
      const i = (y * CW + desdeX + paso * k) * 3;
      for (let q = 0; q < 3; q++) t[q] += unido[i + q]! / 8;
    }
    return t;
  };
  const izq = tono(nl, 1);
  const der = tono(nr, -1);
  for (let x = xl + 1; x < xr; x++) {
    const a0 = alfaCabeza(x, y);
    if (a0 > 0.97) continue;
    // El borde semitransparente de la foto trae su raya oscura: pesa poco en la mezcla.
    const a = a0 < 0.6 ? 0 : (a0 - 0.6) / 0.37;
    const lado = x < nl ? izq : der;
    const lejos = x < nl ? nl - x : x - nr;
    const sombra = 1 - Math.min(0.22, lejos * 0.006);
    const i = (y * CW + x) * 3;
    for (let q = 0; q < 3; q++) lleno[i + q] = Math.round(unido[i + q]! * a + lado[q]! * sombra * (1 - a));
  }
}
const suavizado = await sharp(lleno, { raw: { width: CW, height: CH, channels: 3 } })
  .blur(1.2)
  .removeAlpha()
  .raw()
  .toBuffer();
const muySuave = await sharp(lleno, { raw: { width: CW, height: CH, channels: 3 } })
  .blur(5)
  .removeAlpha()
  .raw()
  .toBuffer();
// El suavizado solo en la franja del cuello (no en la cara ni en la camisa).
for (let y = desde; y < gy2!; y++)
  for (let x = gx1!; x < gx2!; x++) {
    const a = alfaCabeza(x, y);
    if (a > 0.97 || oscuro(x, y)) continue;
    const i = (y * CW + x) * 3;
    // Donde el relleno es vertical (debajo de su cuello) va más suave: si no, se ven rayitas.
    const fuente = y >= sinCuelloDesde ? muySuave : suavizado;
    for (let q = 0; q < 3; q++) lleno[i + q] = fuente[i + q]!;
  }
// 5) Textura: el relleno liso se veía plástico. Se le pasa el grano de SU cuello (solo lo muy fino: con más, se copiaban
// sus arrugas repetidas; la foto menos su versión suavizada, copiado de las filas de su cuello de más arriba), un grano leve y una sombra suave hacia la tela.
{
  const grueso = await sharp(unido, { raw: { width: CW, height: CH, channels: 3 } })
    .blur(1.4)
    .removeAlpha()
    .raw()
    .toBuffer();
  const alto = 70; // filas de su cuello que sirven de muestra (justo encima de donde termina)
  const y0 = Math.max(desde, sinCuelloDesde - alto - 10);
  // Las columnas de su cuello en la fila de muestra del medio.
  const ym = y0 + Math.floor(alto / 2);
  let c1 = -1;
  let c2 = -1;
  for (let x = gx1!; x < gx2!; x++)
    if (alfaCabeza(x, ym) > 0.99) {
      if (c1 < 0) c1 = x;
      c2 = x;
    }
  const ancho = Math.max(1, c2 - c1 - 20);
  let semilla = 7;
  const azar = () => ((semilla = (semilla * 16807) % 2147483647) / 2147483647) * 2 - 1;
  for (let y = desde; y < gy2!; y++) {
    let xl = -1;
    let xr = -1;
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
    if (xl < 0 || xr - xl < 40) continue;
    for (let x = xl + 1; x < xr; x++) {
      if (alfaCabeza(x, y) > 0.97) continue;
      const sy = y0 + ((y - y0) % alto);
      const sx = c1 + 10 + (Math.abs(x - c1) % ancho);
      const fuente = (sy * CW + sx) * 3;
      const borde = Math.min(x - xl, xr - x);
      const sombra = 1 - 0.16 * Math.max(0, 1 - borde / 22);
      const grano = azar() * 2.5;
      const i = (y * CW + x) * 3;
      for (let q = 0; q < 3; q++) {
        const fino = (unido[fuente + q]! - grueso[fuente + q]!) * 0.8;
        lleno[i + q] = Math.max(0, Math.min(255, Math.round((lleno[i + q]! + fino + grano) * sombra)));
      }
    }
  }
}
await sharp(lleno, { raw: { width: CW, height: CH, channels: 3 } })
  .composite([{ input: capaCamisa, left: 0, top: 0 }])
  .png()
  .toFile(salida);
console.log(`listo ${salida} · tono de la cara ${tonoCara.map(Math.round).join(",")}`);
