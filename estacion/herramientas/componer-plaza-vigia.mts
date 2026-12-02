// El fondo de los videos de El Vigía: la foto REAL de la Plaza La Cordillera (su locomotora, el ícono de la
// ciudad; Ciarapavon, CC BY-SA 4.0, Wikimedia Commons) en vertical, con un vehículo genérico (sin marca)
// apoyado en el piso a la derecha y su sombra. Uso: npx tsx componer-plaza.mts moto|carro salida.png
import sharp from "sharp";
const B = "/Users/windocellc/Motor-Escenia/publicidad/divoox/vigia-elensi/graficos";
const [tipo, salida] = process.argv.slice(2) as [string, string];
const W = 1080, H = 1920;
// La foto (1600 de ancho en Commons) a 1920 de alto; se recorta a 1080 de ancho dejando la locomotora.
// Un poco más grande que el video: abajo se corta el techo de un carro que trae la foto.
const foto = await sharp(`${B}/fotos/plaza-la-cordillera-el-ferrocarril.jpg`).resize({ height: 2080 }).toBuffer({ resolveWithObject: true });
const izquierda = Math.round(foto.info.width * 0.2);
const fondo = await sharp(foto.data).extract({ left: izquierda, top: 0, width: W, height: H }).modulate({ brightness: 0.92, saturation: 1.05 }).toBuffer();
// El vehículo sin fondo, recortado a lo que ocupa.
const v = await sharp(`${B}/vehiculos/${tipo}-sin-fondo.png`).trim({ threshold: 5 }).toBuffer({ resolveWithObject: true });
const ancho = tipo === "moto" ? 560 : 720;
const veh = await sharp(v.data).resize({ width: ancho }).modulate({ brightness: 0.86 }).toBuffer({ resolveWithObject: true });
// A la derecha de la presentadora (ella va centrada para que sus manos abiertas quepan): el carro sale un poco del borde.
const left = W - ancho + (tipo === "moto" ? 0 : 90);
const suelo = H - 28;
const top = suelo - veh.info.height;
// Sombra: una elipse oscura y difusa bajo las ruedas.
const sombraSvg = `<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg"><ellipse cx="${left + ancho / 2}" cy="${suelo - 6}" rx="${ancho * 0.46}" ry="${ancho * 0.06}" fill="rgba(0,0,0,0.55)"/></svg>`;
const sombra = await sharp(Buffer.from(sombraSvg)).blur(18).png().toBuffer();
await sharp(fondo)
  .composite([
    { input: sombra, left: 0, top: 0 },
    { input: veh.data, left: Math.max(-200, left), top },
  ])
  .png()
  .toFile(salida);
console.log("listo", salida, veh.info.width, veh.info.height, left, top);
