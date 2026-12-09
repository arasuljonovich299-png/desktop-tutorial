// node render.mjs stills [ids...]  |  node render.mjs video [ids...]
import { bundle } from "@remotion/bundler";
import { renderStill, renderMedia, selectComposition, getCompositions } from "@remotion/renderer";
import path from "path";
import fs from "fs";
const mode = process.argv[2];
const want = process.argv.slice(3);
const OUT = "C:/Users/user/InThisTown/out";
const ST = "C:/Users/user/AppData/Local/Temp/claude/s/548308779984/scratchpad/st";
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts") });
const comps = (await getCompositions(serveUrl)).filter((c) => !want.length || want.some((w) => c.id.startsWith(w)));
for (const c of comps) {
  const ep = c.defaultProps.ep;
  if (mode === "stills") {
    const fr = (ep.frames ?? [Math.round((ep.lines[0].s + 1.2) * 30), Math.round((ep.lines[3].s + 0.9) * 30), Math.round((ep.lines[7].s + 0.9) * 30)]);
    for (const f of fr) {
      await renderStill({ composition: c, serveUrl, output: `${ST}/${ep.id}_${f}.png`, frame: f, scale: 0.3 });
    }
    console.log("still", c.id);
  } else {
    const out = `${OUT}/InThisTown_${ep.name}.mp4`;
    if (fs.existsSync(out) && process.env.SKIP) { console.log("skip", c.id); continue; }
    const t0 = Date.now();
    await renderMedia({ composition: c, serveUrl, codec: "h264", outputLocation: out, crf: 20, concurrency: 6, audioBitrate: "192k" });
    console.log("video", c.id, ((Date.now() - t0) / 1000).toFixed(0) + "s", (fs.statSync(out).size / 1e6).toFixed(1) + "MB");
  }
}
