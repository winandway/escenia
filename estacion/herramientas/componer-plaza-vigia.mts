// El fondo de los videos de El Vigía (2 dic 2026): la foto REAL de la Plaza La Cordillera (Ciarapavon, CC BY-SA 4.0,
// Wikimedia Commons) encuadrada para que la LOCOMOTORA entera cruce el cuadro a la altura de la cadera de la
// presentadora (se ve a los dos lados de ella: chimenea a la izquierda, cabina «4» y «La Cordillera» a la derecha), y
// un vehículo genérico sin marca casi de frente: la moto a escala real a su lado (ella mide 1540 puntos ≈ 1,70 m) y
// el carro unos metros detrás, con la perspectiva natural (de lado, a escala real, no caben en un video vertical).
// Uso (desde estacion/): npx tsx herramientas/componer-plaza-vigia.mts moto|carro salida.png
import sharp from "sharp";

const B = "/Users/windocellc/Motor-Escenia/publicidad/divoox/vigia-elensi/graficos";
const [tipo, salida, variante = "completo"] = process.argv.slice(2) as [string, string, string?];
const W = 1080;
const H = 1920;
// En la foto original (2992×4000) la locomotora va de x 560 a 2320 y de y 1900 a 2560.
// La locomotora a la altura de la CABEZA de la presentadora (donde ella es angosta): se ve a los dos lados. Con
// escala 0,73 su parte de arriba queda en y≈400 y la foto alcanza hasta abajo del video.
// Con 0,68 entra la máquina entera, de la chimenea al cartel «La Cordillera»; la foto llega justo hasta abajo.
const escala = 0.68;
const recorte = {
  left: 690,
  top: Math.round(4000 - H / escala),
  width: Math.round(W / escala),
  height: Math.round(H / escala),
};
const fondo = await sharp(`${B}/fotos/plaza-original.jpg`)
  .extract(recorte)
  .resize(W, H)
  .modulate({ brightness: 0.95, saturation: 1.05 })
  .toBuffer();

const PX_POR_METRO = 1540 / 1.7;
const v = await sharp(`${B}/vehiculos/${tipo}-frente-sin-fondo.png`)
  .trim({ threshold: 5 })
  .toBuffer({ resolveWithObject: true });
// La moto (1,15 m hasta los espejos) un poco detrás de ella; el carro (1,45 m) unos 2 m más atrás (a la mitad).
// Carro «completo»: entero, del ancho del video (sale más chico que a escala); «grande»: casi a escala, se sale de los bordes.
const alto = Math.round(tipo === "moto" ? 1.15 * PX_POR_METRO * 0.92 : 1.45 * PX_POR_METRO * (variante === "grande" ? 0.62 : 0.45));
let veh = await sharp(v.data).resize({ height: alto }).modulate({ brightness: 0.88 }).toBuffer({ resolveWithObject: true });
if (variante !== "grande" && veh.info.width > W - 10) veh = await sharp(veh.data).resize({ width: W - 10 }).toBuffer({ resolveWithObject: true });
const suelo = tipo === "moto" ? H - 22 : H - 70;
const left = tipo === "moto" ? W - veh.info.width - 6 : Math.round((W - veh.info.width) / 2) + (variante === "grande" ? 120 : 0);
const top = suelo - veh.info.height;
const sombraSvg = `<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg"><ellipse cx="${left + veh.info.width / 2}" cy="${suelo - 4}" rx="${veh.info.width * 0.52}" ry="${Math.max(14, veh.info.width * 0.07)}" fill="rgba(0,0,0,0.5)"/></svg>`;
const sombra = await sharp(Buffer.from(sombraSvg)).blur(16).png().toBuffer();
// Lo que se sale del cuadro (el carro grande) se recorta: el composite exige que quepa.
const dx = Math.max(0, -left);
const ancho = Math.min(veh.info.width - dx, W - Math.max(0, left));
const pieza = await sharp(veh.data).extract({ left: dx, top: 0, width: ancho, height: veh.info.height }).toBuffer();
await sharp(fondo)
  .composite([
    { input: sombra, left: 0, top: 0 },
    { input: pieza, left: Math.max(0, left), top },
  ])
  .png()
  .toFile(salida);
console.log("listo", salida, `${veh.info.width}×${veh.info.height}`, left, top);
