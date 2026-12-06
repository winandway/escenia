import { chromium } from "playwright";
const b = await chromium.launch({ channel: "chrome" });
const p = await b.newPage();
await p.goto("file:///Users/windocellc/Motor-Escenia/publicidad/divoox/lanzamiento/plan-mejora.html");
await p.waitForTimeout(400);
await p.pdf({
  path: "/tmp/plan-mejora.pdf",
  format: "A4",
  landscape: true,
  printBackground: true,
  margin: { top: 0, right: 0, bottom: 0, left: 0 },
});
await b.close();
