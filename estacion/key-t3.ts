import { quitarCroma } from "./src/croma";
const r = await quitarCroma("/tmp/rich-takes/seg3.mp4", "/tmp/rich-takes/key3n.webm", "0x57B375", {
  alto: 1500,
  zona: { x0: 0, x1: 0.86, y0: 0.16 },
});
console.log(r);
