import sharp from "sharp";
import { mkdir } from "node:fs/promises";
const base = "/Users/windocellc/Motor-Escenia/publicidad/divoox/lanzamiento/cards";
await mkdir(base, { recursive: true });
const logo = "/Users/windocellc/Motor-Escenia/publicidad/divoox/clientes-guayana/logo-divoox.png";
const badge = "/Users/windocellc/Motor-Escenia/publicidad/kipuu/google-play/disponible-en-google-play.png";

const fondo = (w, h, titulo, sub, extra = "") =>
  Buffer.from(
    `<svg width="${w}" height="${h}" xmlns="http://www.w3.org/2000/svg"><defs><radialGradient id="g" cx="50%" cy="38%" r="80%"><stop offset="0%" stop-color="#3a0a0e"/><stop offset="55%" stop-color="#160607"/><stop offset="100%" stop-color="#0b0b0b"/></radialGradient></defs><rect width="100%" height="100%" fill="url(#g)"/><rect x="0" y="${h - 14}" width="${w}" height="14" fill="#E30613"/><text x="50%" y="46%" text-anchor="middle" font-family="Arial" font-weight="bold" font-size="${Math.round(w * 0.32)}" fill="white">${titulo}</text><text x="50%" y="56%" text-anchor="middle" font-family="Arial" font-weight="bold" font-size="${Math.round(w * 0.085)}" fill="#E30613">${sub}</text>${extra}</svg>`,
  );

const lg = await sharp(logo).resize({ width: 280 }).png().toBuffer();
const badgeImg = await sharp(badge).resize({ width: 420 }).png().toBuffer();

// $5
await sharp(
  fondo(
    1080,
    1920,
    "$5",
    "GRATIS",
    `<text x="50%" y="66%" text-anchor="middle" font-family="Arial" font-weight="bold" font-size="58" fill="white">PARA TUS PRIMEROS VIAJES</text><text x="50%" y="86%" text-anchor="middle" font-family="Arial" font-weight="bold" font-size="42" fill="white">Descarga Divoox y pide tu carrera</text>`,
  ),
)
  .composite([{ input: lg, left: 60, top: 70 }])
  .png()
  .toFile(`${base}/card-5.png`);

// 12 DIC
await sharp(
  fondo(
    1080,
    1920,
    "12 DIC",
    "LANZAMIENTO OFICIAL",
    `<text x="50%" y="66%" text-anchor="middle" font-family="Arial" font-weight="bold" font-size="70" fill="white">Pero ya puedes pedir</text>`,
  ),
)
  .composite([{ input: lg, left: 60, top: 70 }])
  .png()
  .toFile(`${base}/card-12.png`);

// número
await sharp(
  fondo(
    1080,
    1920,
    "0412 1817 669",
    "GERENTE DE ZONA",
    `<text x="50%" y="66%" text-anchor="middle" font-family="Arial" font-weight="bold" font-size="64" fill="white">WhatsApp</text>`,
  ),
)
  .composite([{ input: lg, left: 60, top: 70 }])
  .png()
  .toFile(`${base}/card-numero.png`);

// fin
await sharp(
  fondo(
    1080,
    1920,
    "DESCARGA DIVOOX",
    "EN GOOGLE PLAY",
    `<text x="50%" y="72%" text-anchor="middle" font-family="Arial" font-weight="bold" font-size="44" fill="white">Divoox: tu carrera, a donde quieras</text>`,
  ),
)
  .composite([
    { input: lg, left: 60, top: 70 },
    { input: badgeImg, left: 330, top: 1260 },
  ])
  .png()
  .toFile(`${base}/end-card.png`);

// tarjetas de app
async function appCard(screen, nombre, salida) {
  const W = 360,
    H = 660;
  const fondoCard = Buffer.from(
    `<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg"><rect width="${W}" height="${H}" rx="28" fill="#0b0b0b" fill-opacity="0.94"/><rect x="0" y="${H - 86}" width="${W}" height="86" rx="0" fill="#E30613"/><text x="50%" y="${H - 36}" text-anchor="middle" font-family="Arial" font-weight="bold" font-size="30" fill="white">${nombre}</text></svg>`,
  );
  const mask = Buffer.from(
    `<svg width="300" height="500"><rect width="300" height="500" rx="22" fill="#fff"/></svg>`,
  );
  const shot = await sharp(screen)
    .resize(300, 500, { fit: "cover" })
    .composite([{ input: mask, blend: "dest-in" }])
    .png()
    .toBuffer();
  await sharp(fondoCard)
    .composite([{ input: shot, left: 30, top: 30 }])
    .png()
    .toFile(`${base}/${salida}`);
}
const cap = "/Users/windocellc/Motor-Escenia/publicidad/divoox/marca/capturas-app/pantallas";
await appCard(`${cap}/cliente/08-mototaxi-en-camino-mapa.png`, "DIVOOX", "app-cliente.png");
await appCard(`${cap}/driver/04b-oferta-entrante.png`, "DIVOOX DRIVER", "app-driver.png");
await appCard(`${cap}/cliente/13-comida-restaurantes.png`, "DIVOOX MERCHANT", "app-merchant.png");

// franja de nombre
const franja = Buffer.from(
  `<svg width="760" height="130" xmlns="http://www.w3.org/2000/svg"><rect width="760" height="130" rx="22" fill="#0b0b0b" fill-opacity="0.78"/><rect x="0" y="0" width="14" height="130" fill="#E30613"/><text x="44" y="86" font-family="Arial" font-weight="bold" font-size="52" fill="white">RICHARD · DIVOOX</text></svg>`,
);
await sharp(franja).png().toFile(`${base}/lower-third.png`);
console.log("ok");
