// node game.mjs stills g01 [sec,sec...] | node game.mjs video g01 [g02...] | node game.mjs thumb g01 [...] | node game.mjs bench g00
import { bundle } from "@remotion/bundler";
import { renderStill, renderMedia, getCompositions } from "@remotion/renderer";
import path from "path";
import fs from "fs";
const [mode, ...rest] = process.argv.slice(2);
const OUT = "C:/Users/user/InThisTown/out/long";
const ST = "C:/Users/user/AppData/Local/Temp/claude/s/548308779984/scratchpad/gst";
fs.mkdirSync(OUT, { recursive: true }); fs.mkdirSync(ST, { recursive: true });
const chromiumOptions = { gl: process.env.GL || "angle" };
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts") });
const comps = await getCompositions(serveUrl, { chromiumOptions });
const ids = rest.filter((x) => /^g\d\d$/.test(x));
const find = (pre) => comps.find((c) => c.id.startsWith(pre));
for (const id of ids) {
  const c = find(id + "-"), g = c.defaultProps.g;
  if (mode === "stills") {
    const secs = (rest.find((x) => x.includes(",") || /^\d+(\.\d+)?$/.test(x)) || "").split(",").filter(Boolean).map(Number);
    const fr = secs.length ? secs.map((s) => Math.round(s * 30)) : g.beats.filter((_, i) => i % Math.max(1, Math.floor(g.beats.length / 12)) === 0).map((b) => Math.round((b.s + 1.4) * 30));
    for (const f of fr) await renderStill({ composition: c, serveUrl, output: `${ST}/${id}_${String(f).padStart(5, "0")}.jpg`, frame: f, scale: 0.5, imageFormat: "jpeg", chromiumOptions });
    console.log("stills", id, fr.length);
  } else if (mode === "thumb") {
    const t = find("thumb-" + id);
    await renderStill({ composition: t, serveUrl, output: `${OUT}/${g.name}_thumb.png`, frame: 30, chromiumOptions });
    console.log("thumb", id);
  } else {
    const out = `${OUT}/InThisTown_${g.name}.mp4`;
    if (fs.existsSync(out) && process.env.SKIP) { console.log("skip", id); continue; }
    const t0 = Date.now();
    const frameRange = mode === "bench" ? [0, 299] : undefined;
    let last = 0;
    await renderMedia({ composition: c, serveUrl, codec: "h264", outputLocation: mode === "bench" ? `${ST}/${id}_bench.mp4` : out, crf: 21, concurrency: Number(process.env.CONC || 4), audioBitrate: "192k", chromiumOptions, frameRange, x264Preset: "fast",
      onProgress: ({ progress }) => { const p = Math.floor(progress * 20); if (p > last) { last = p; console.log(id, (p * 5) + "%", ((Date.now() - t0) / 1000).toFixed(0) + "s"); } } });
    console.log("video", id, ((Date.now() - t0) / 1000).toFixed(0) + "s");
  }
}
