import sharp from "sharp";
const src = "/Users/windocellc/Motor-Escenia/publicidad/divoox/lanzamiento/camila-cintura.jpg";
const out = "/Users/windocellc/Motor-Escenia/publicidad/divoox/lanzamiento/camila-cintura.png";
const { data, info } = await sharp(src).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const { width, height } = info;
const buf = Buffer.from(data);
for (let i = 0; i < buf.length; i += 4) {
  const r = buf[i] ?? 0,
    g = buf[i + 1] ?? 0,
    b = buf[i + 2] ?? 0;
  const dominante = g - Math.max(r, b);
  if (dominante > 12) {
    // verde del fondo: se vuelve transparente
    const a = Math.max(0, 255 - dominante * 6);
    buf[i + 3] = Math.min(buf[i + 3] ?? 255, a);
    // quitar el rebote verde de los bordes
    const m = Math.max(r, b);
    buf[i + 1] = Math.min(g, m + Math.max(0, 30 - dominante));
  }
}
await sharp(buf, { raw: { width, height, channels: 4 } })
  .trim()
  .png()
  .toFile(out);
const meta = await sharp(out).metadata();
console.log(out, meta.width, meta.height);
