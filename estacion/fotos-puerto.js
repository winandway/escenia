import sharp from "sharp";
const dir = "/Users/windocellc/Motor-Escenia/publicidad/divoox/lanzamiento/fotos";
for (const n of [1,2,3]) {
  const src = `${dir}/puerto-ordaz-${n}.jpg`;
  const out = `${dir}/puerto-ordaz-${n}-full.jpg`;
  const bg = await sharp(src).resize(1080, 1920, { fit: "cover" }).blur(28).modulate({ brightness: 0.45, saturation: 0.9 }).toBuffer();
  const fg = await sharp(src).resize({ width: 940, height: 1340, fit: "inside" }).toBuffer();
  const meta = await sharp(fg).metadata();
  const card = await sharp({ create: { width: (meta.width ?? 940) + 16, height: (meta.height ?? 1340) + 16, channels: 4, background: "#E30613" } })
    .composite([{ input: fg, left: 8, top: 8 }]).png().toBuffer();
  await sharp(bg).composite([{ input: card, gravity: "center" }]).jpeg({ quality: 90 }).toFile(out);
  console.log(out, meta.width, meta.height);
}
