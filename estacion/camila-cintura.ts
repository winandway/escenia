import { imagenConReferencias } from "./src/imagenes";
const r = await imagenConReferencias(
  "La misma mujer de la foto de referencia, con el mismo rostro, el mismo cabello rubio largo, el mismo uniforme blanco y negro con el logo Divoox en el pecho, y las mismas botas negras. De cuerpo entero, de pie, de frente. Una mano apoyada en la cintura y la otra relajada al costado del cuerpo. Fondo verde plano uniforme, sin sombras ni objetos. Luz de estudio suave.",
  ["../publicidad/divoox/lanzamiento/camila-limpia.png"],
  "../publicidad/divoox/lanzamiento/camila-cintura.jpg",
);
console.log("costo", r);
