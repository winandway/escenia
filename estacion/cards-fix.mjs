import sharp from "sharp";
const base = "/Users/windocellc/Motor-Escenia/publicidad/divoox/lanzamiento/cards";
const logo = "/Users/windocellc/Motor-Escenia/publicidad/divoox/clientes-guayana/logo-divoox.png";
const badge = "/Users/windocellc/Motor-Escenia/publicidad/kipuu/google-play/disponible-en-google-play.png";
const lg = await sharp(logo).resize({ width: 280 }).png().toBuffer();
const badgeImg = await sharp(badge).resize({ width: 420 }).png().toBuffer();
const wrap = (inner) =>
  Buffer.from(
    `<svg width="1080" height="1920" xmlns="http://www.w3.org/2000/svg"><defs><radialGradient id="g" cx="50%" cy="38%" r="80%"><stop offset="0%" stop-color="#3a0a0e"/><stop offset="55%" stop-color="#160607"/><stop offset="100%" stop-color="#0b0b0b"/></radialGradient></defs><rect width="100%" height="100%" fill="url(#g)"/>${inner}<rect x="0" y="1906" width="1080" height="14" fill="#E30613"/></svg>`,
  );
const T = (x, y, size, fill, text, weight = "bold") =>
  `<text x="${x}" y="${y}" text-anchor="middle" font-family="Arial" font-weight="${weight}" font-size="${size}" fill="${fill}">${text}</text>`;
await sharp(
  wrap(
    T("50%", 760, 300, "white", "12 DIC") +
      T("50%", 860, 62, "#E30613", "LANZAMIENTO OFICIAL") +
      T("50%", 1010, 58, "white", "Pero ya puedes pedir"),
  ),
)
  .composite([{ input: lg, left: 60, top: 70 }])
  .png()
  .toFile(`${base}/card-12.png`);
await sharp(
  wrap(
    T("50%", 760, 112, "white", "0412 1817 669") +
      T("50%", 850, 56, "#E30613", "GERENTE DE ZONA") +
      T("50%", 1010, 62, "white", "WhatsApp"),
  ),
)
  .composite([{ input: lg, left: 60, top: 70 }])
  .png()
  .toFile(`${base}/card-numero.png`);
await sharp(
  wrap(
    T("50%", 760, 92, "white", "DESCARGA DIVOOX") +
      T("50%", 850, 54, "#E30613", "EN GOOGLE PLAY") +
      T("50%", 1620, 38, "white", "Divoox: tu carrera, a donde quieras", "normal") +
      `<text x="50%" y="1840" text-anchor="middle" font-family="Arial" font-size="20" fill="rgba(255,255,255,.55)">Google Play y el logotipo de Google Play son marcas de Google LLC.</text>`,
  ),
)
  .composite([
    { input: lg, left: 60, top: 70 },
    { input: badgeImg, left: 330, top: 1120 },
  ])
  .png()
  .toFile(`${base}/end-card.png`);
console.log("ok");
