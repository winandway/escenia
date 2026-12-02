// Una escena de calle para los videos con presentadora o presentador de pie (El Vigía, 2 dic 2026): una foto REAL
// recortada a 1080×1920 (centro horizontal `foco` de 0 a 1) con un vehículo genérico sin marca casi de frente,
// apoyado en el piso a la derecha y con su sombra: la moto a escala real junto a quien presenta (1540 puntos ≈
// 1,70 m) y el carro entero, un poco detrás. Uso (desde estacion/):
//   npx tsx herramientas/componer-escenario.mts foto.jpg salida.png moto|carro|ninguno [foco=0.5] [brillo=0.95]
import sharp from "sharp";

const V = "/Users/windocellc/Motor-Escenia/publicidad/divoox/vigia-elensi/graficos/vehiculos";
const [foto, salida, tipo, focoTxt = "0.5", brilloTxt = "0.95"] = process.argv.slice(2) as string[];
const W = 1080;
const H = 1920;
const m = await sharp(foto!).metadata();
const escala = Math.max(W / (m.width ?? W), H / (m.height ?? H));
const ancho = Math.round((m.width ?? W) * escala);
const alto = Math.round((m.height ?? H) * escala);
const left = Math.round(Math.min(ancho - W, Math.max(0, Number(focoTxt) * ancho - W / 2)));
const fondo = await sharp(foto!)
  .resize(ancho, alto)
  .extract({ left, top: alto - H, width: W, height: H })
  .modulate({ brightness: Number(brilloTxt), saturation: 1.05 })
  .toBuffer();
if (tipo === "ninguno") {
  await sharp(fondo).png().toFile(salida!);
  process.exit(0);
}
const PX_POR_METRO = 1540 / 1.7;
const v = await sharp(`${V}/${tipo}-frente-sin-fondo.png`).trim({ threshold: 5 }).toBuffer({ resolveWithObject: true });
const altoV = Math.round(tipo === "moto" ? 1.15 * PX_POR_METRO * 0.92 : 1.45 * PX_POR_METRO * 0.45);
let veh = await sharp(v.data).resize({ height: altoV }).modulate({ brightness: 0.88 }).toBuffer({ resolveWithObject: true });
if (veh.info.width > W - 10) veh = await sharp(veh.data).resize({ width: W - 10 }).toBuffer({ resolveWithObject: true });
const suelo = tipo === "moto" ? H - 22 : H - 70;
const x = tipo === "moto" ? W - veh.info.width - 6 : Math.round((W - veh.info.width) / 2);
const y = suelo - veh.info.height;
const sombra = await sharp(
  Buffer.from(
    `<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg"><ellipse cx="${x + veh.info.width / 2}" cy="${suelo - 4}" rx="${veh.info.width * 0.52}" ry="${Math.max(14, veh.info.width * 0.07)}" fill="rgba(0,0,0,0.5)"/></svg>`,
  ),
)
  .blur(16)
  .png()
  .toBuffer();
await sharp(fondo)
  .composite([
    { input: sombra, left: 0, top: 0 },
    { input: veh.data, left: x, top: y },
  ])
  .png()
  .toFile(salida!);
console.log("listo", salida);
