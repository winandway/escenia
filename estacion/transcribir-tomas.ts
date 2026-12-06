import { writeFile } from "node:fs/promises";
import { transcribir } from "./src/transcribir";
const files: [string, number][] = [
  ["t1", 183.31],
  ["t2", 77.316],
  ["t3", 84.986],
];
for (const [n, d] of files) {
  const r = await transcribir(`/tmp/rich-takes/${n}.mp3`, d);
  await writeFile(`/tmp/rich-takes/${n}.json`, JSON.stringify(r, null, 1));
  console.log("==", n, "costo", r.costoUsd.toFixed(3));
  console.log(r.texto);
  console.log("");
}
