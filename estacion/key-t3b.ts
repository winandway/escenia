import { detectarCroma, quitarCroma } from "./src/croma";
const c = await detectarCroma("/tmp/rich-takes/seg3.mp4", 8.7);
console.log(c);
if (!c) throw new Error("sin croma");
const r = await quitarCroma("/tmp/rich-takes/seg3.mp4", "/tmp/rich-takes/key3c.webm", c.color, {
  alto: 1500,
  zona: c.zona,
});
console.log(r);
