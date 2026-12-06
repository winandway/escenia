import { mejorarClip } from "./src/avatar-mejorar";
const r = await mejorarClip({
  clip: "/Users/windocellc/Downloads/294b369a-4ab5-43d9-b274-646ad18b8b85.MP4",
  salida: "/Users/windocellc/Motor-Escenia/publicidad/divoox/motorizado-real/motorizado-hd.mp4",
  avisar: (t) => console.log(t),
});
console.log(JSON.stringify(r));
