// Borra un texto claro de una prenda oscura (por ejemplo «TUCANÍ» en la manga de Juan, 2 dic 2026) y rellena con la
// tela de alrededor, siguiendo sus sombras: promedio de los vecinos que no son letra, en pasadas de afuera hacia
// adentro, con un grano leve. Uso: npx tsx herramientas/borrar-texto-ropa.mts entrada.png salida.png x1 y1 x2 y2
import sharp from "sharp";
const [entrada, salida, ...n] = process.argv.slice(2);
const [x1, y1, x2, y2] = n.map(Number) as [number, number, number, number];
const { data, info } = await sharp(entrada!).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const d = Buffer.from(data);
const W = info.width;
const H = info.height;
const letra = new Uint8Array(W * H);
for (let y = y1; y < y2; y++)
  for (let x = x1; x < x2; x++) {
    const i = (y * W + x) * 4;
    const [r, g, b] = [d[i]!, d[i + 1]!, d[i + 2]!];
    if (r > 60 && g > 60 && b > 60 && Math.abs(r - g) < 40) letra[y * W + x] = 1;
  }
// La letra más su borde gris (5 puntos).
let falta = new Uint8Array(W * H);
for (let y = y1; y < y2; y++)
  for (let x = x1; x < x2; x++)
    for (let dy = -5; dy <= 5 && !falta[y * W + x]; dy++)
      for (let dx = -5; dx <= 5; dx++)
        if (letra[(y + dy) * W + x + dx]) {
          falta[y * W + x] = 1;
          break;
        }
const R = 6;
for (let pasada = 0; pasada < 40; pasada++) {
  const siguiente = Uint8Array.from(falta);
  let quedan = 0;
  for (let y = y1; y < y2; y++)
    for (let x = x1; x < x2; x++) {
      const k0 = y * W + x;
      if (!falta[k0] || d[k0 * 4 + 3]! < 30) continue;
      const s = [0, 0, 0];
      let w = 0;
      for (let dy = -R; dy <= R; dy++)
        for (let dx = -R; dx <= R; dx++) {
          const xx = x + dx;
          const k = (y + dy) * W + xx;
          if (xx >= x2 + 2 || xx < x1 - 6 || falta[k] || d[k * 4 + 3]! < 200) continue;
          const peso = 1 / (1 + dx * dx + dy * dy);
          for (let q = 0; q < 3; q++) s[q] += d[k * 4 + q]! * peso;
          w += peso;
        }
      if (w < 0.3) {
        quedan++;
        continue;
      }
      const ruido = (Math.random() - 0.5) * 4;
      for (let q = 0; q < 3; q++) d[k0 * 4 + q] = Math.max(0, Math.min(255, Math.round(s[q]! / w + ruido)));
      siguiente[k0] = 0;
    }
  falta = siguiente;
  if (!quedan) break;
}
await sharp(d, { raw: { width: W, height: H, channels: 4 } }).png().toFile(salida!);
console.log("listo", salida);
