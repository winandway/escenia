import { imagenConReferencias } from "./src/imagenes";
const r = await imagenConReferencias(
  "Mantén EXACTAMENTE el mismo rostro de la mujer de la primera foto de referencia: los mismos ojos abiertos y bien definidos, mirando a la cámara, el mismo color de ojos, las mismas cejas, la misma nariz, la misma sonrisa y el mismo cabello rubio largo y ondulado. La misma chaqueta blanca con vivos rojos, el mismo top negro con el logo Divoox y las mismas botas altas negras. De cuerpo entero, de pie, de frente. Una mano apoyada en la cintura y la otra relajada al costado. Fondo verde plano uniforme, sin sombras. Luz de estudio suave. Ojos naturales, sin deformaciones.",
  [
    "../publicidad/divoox/lanzamiento/camila-limpia.png",
    "../publicidad/divoox/lanzamiento/camila-cintura.jpg",
  ],
  "../publicidad/divoox/lanzamiento/camila-cintura2.jpg",
);
console.log("costo", r);
