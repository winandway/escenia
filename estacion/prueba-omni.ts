import { generarAvatar } from "./src/avatar";
const base = "/Users/windocellc/Motor-Escenia/publicidad/divoox/lanzamiento";
const r = await generarAvatar({
  imagen: base + "/camila-cintura.png",
  audio: base + "/trabajo/lanzamiento-final4/voz/linea-1/voz.mp3",
  modelo: "fal-ai/bytedance/omnihuman/v1.5",
  salida: "/tmp/prueba-omni/camila-linea1.mp4",
  avisar: (t) => console.log(t),
});
console.log(JSON.stringify(r));
