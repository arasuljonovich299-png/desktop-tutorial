import React from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig, interpolate } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { loadFont } from "@remotion/google-fonts/LuckiestGuy";
import { ACTS, Beat } from "./Acts";
import { World, worldSeed, BIOMES } from "./World";
import { cl, eo, eio, back, h2, V3, BOX, M } from "./lib";
import { Blocky, CAST, Pet } from "./Blocky";
import { Portal, PORTAL_COL, Chest, Burst, Sparkles, Egg, Key, TreasureMap, Door, Rocket, Trophy, Platform } from "./Props";

const { fontFamily: LUCK } = loadFont();
export type Game = {
  id: string; name: string; title: string; total: number; goal: string; goalMax: number; pet: string; chapters: string[]; hook: string[];
  thumb: { biome: string; act: string; arg?: string; l1: string; l2: string; badge: string; t?: number }; beats: Beat[];
};

type CamSpec = { pos: V3; look: V3; fov: number; roll?: number };
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const camFor = (type: string, S: V3, T: V3 | undefined, t: number, d: number, seed: number, shake = 0): CamSpec => {
  const u = cl(t / Math.max(0.1, d)), sg = seed % 2 ? 1 : -1, tg = T || add(S, [0, 2, 8]);
  let c: CamSpec;
  const around = (a: number, R: number, h: number, lookH = 2.3, fov = 40): CamSpec => ({ pos: add(S, [Math.sin(a) * R, h, Math.cos(a) * R]), look: add(S, [0, lookH, 0]), fov });
  switch (type) {
    case "front": c = around(sg * 0.28 + u * 0.08 * sg, 8.8 - 2.2 * eio(u), 2.7); break;
    case "front3q": c = around(sg * 0.75 - u * 0.15 * sg, 9.5 - 1.5 * eio(u), 3.3, 2.2, 42); break;
    case "close": c = around(sg * 0.32, 4.6 - 0.7 * u, 3.1, 2.95, 34); break;
    case "low": c = around(sg * 0.5 + u * 0.2 * sg, 6.4, 0.6, 3.1, 56); break;
    case "two": c = around(sg * 0.12 + u * 0.06, 10.5 - u, 2.9, 2.3, 42); break;
    case "ots2": c = { pos: add(S, [-6.8, 3.9, -5.2]), look: add(S, [1.4, 2.4, 0]), fov: 38 }; break;
    case "lead": c = { pos: add(S, [1.8 * sg, 2.9, 9.5]), look: add(S, [0, 2.2, 0]), fov: 45 }; break;
    case "follow": c = { pos: add(S, [0.8 * sg, 4.2, -9.5]), look: add(S, [0, 2, 6]), fov: 48 }; break;
    case "side": c = { pos: add(S, [12 * sg, 3.2, 2]), look: add(S, [0, 2, 2]), fov: 44 }; break;
    case "lowrun": c = { pos: add(S, [3 * sg, 0.8, 6.5]), look: add(S, [0, 2.6, -2]), fov: 62 }; break;
    case "drone": { const a = seed * 1.3 + t * 0.12; c = { pos: add(S, [Math.sin(a) * 26, 16, Math.cos(a) * 26]), look: add(S, [0, 1, 4]), fov: 45 }; break; }
    case "high": c = { pos: add(S, [10 * sg, 17 - u * 2, -9]), look: add(S, [0, 0.5, 2]), fov: 45 }; break;
    case "crane": c = { pos: add(S, [7 * sg, 1.5 + 14 * eio(u), 12 + 3 * u]), look: add(S, [0, 2, 0]), fov: 46 }; break;
    case "orbit": { const a = seed * 0.9 + t * 0.5 * sg; c = { pos: add(S, [Math.sin(a) * 10, 3.6, Math.cos(a) * 10]), look: add(S, [0, 2.1, 0]), fov: 42 }; break; }
    case "top": c = { pos: add(S, [0, 24 - 5 * u, -3]), look: add(S, [0, 0, 0.5]), fov: 48 }; break;
    case "ots": { const dx = tg[0] - S[0], dz = tg[2] - S[2], L = Math.hypot(dx, dz) || 1, nx = dx / L, nz = dz / L;
      c = { pos: [S[0] - nx * 4.8 + nz * 1.8 * sg, S[1] + 3.8, S[2] - nz * 4.8 - nx * 1.8 * sg], look: tg, fov: 46 }; break; }
    case "tgt": c = { pos: add(tg, [2.8 * sg, 1.7 + u * 0.4, -5.6 + 1.4 * eio(u)]), look: add(tg, [0, 0.3, 0]), fov: 40 }; break;
    case "dutch": c = { ...around(sg * 0.4, 5.2 - u, 2.6, 2.8, 42), roll: 0.22 * sg }; break;
    case "wideb": c = { pos: add(S, [15 * sg, 5, -7]), look: add(tg, [0, -1, 0]), fov: 50 }; break;
    default: c = around(0.3, 8, 2.7);
  }
  if (shake) { const k = t * 31; c.pos = add(c.pos, [Math.sin(k * 1.7) * shake, Math.sin(k * 2.3) * shake, Math.sin(k * 1.1) * shake]); }
  return c;
};
const Cam: React.FC<{ c: CamSpec }> = ({ c }) => {
  const { camera } = useThree() as any;
  camera.position.set(c.pos[0], c.pos[1], c.pos[2]);
  camera.up.set(0, 1, 0);
  camera.lookAt(c.look[0], c.look[1], c.look[2]);
  if (c.roll) camera.rotateZ(c.roll);
  camera.fov = c.fov; camera.near = 0.2; camera.far = 1200;
  camera.updateProjectionMatrix();
  return null;
};

export const stateAt = (g: Game, T: number) => {
  const B = g.beats;
  let i = 0;
  for (let k = 0; k < B.length; k++) if (B[k].s <= T) i = k; else break;
  const b = B[i], next = B[i + 1] ? B[i + 1].s : g.total;
  const dur = next - b.s, t = Math.max(0, T - b.s);
  const n = dur > 10 ? 3 : dur > 5.2 ? 2 : 1, sl = dur / n, si = Math.min(n - 1, Math.floor(t / sl));
  return { i, b, dur, t, si, st: t - si * sl, sl };
};

export const Scene3D: React.FC<{ g: Game; b: Beat; t: number; d: number; si: number; st: number; sl: number; T: number; w: number; h: number; camType?: string }> = ({ g, b, t, d, si, st, sl, T, w, h, camType }) => {
  const talking = b.words.some((x) => T >= x.s - 0.04 && T <= x.e + 0.04);
  const other = b.who !== "H" && b.who !== "N" ? b.who : (b.cast || "Z");
  let act = b.act;
  if (act === "talk" && b.who !== "H" && b.who !== "N") act = "duo";
  else if (act === "talk" && b.who === "H" && !b.clip) act = ["talk", "walk", "talk", b.ch > 0 ? "duo" : "walk", "look"][b.k % 5];
  const fn = ACTS[act] || ACTS.talk;
  const seed = worldSeed(b.biome + (b.src_ch ?? b.ch) + g.id);
  const out = fn({ t, d, b, talkH: talking && b.who === "H", talkO: talking && b.who !== "H", other, seed, pet: g.pet });
  const type = camType || out.cams[(b.k * 7 + si * 3 + b.ch * 5) % out.cams.length];
  const indoor = !!(BIOMES[b.biome] || {}).indoor;
  // indoor rooms: walls at x=+-16.5, ceiling at y=12.5 -> keep the camera inside
  const fix = (c: any) => (indoor ? { ...c, pos: [Math.max(-14.5, Math.min(14.5, c.pos[0])), Math.min(10.8, c.pos[1]), c.pos[2]] } : c);
  const cam = fix(camFor(type, out.subj, out.tgt, st, sl, b.k + si * 7 + b.ch, out.shake || 0));
  // keep the camera's line of sight clear: sample the shot at start/mid/end (constant per shot, no popping)
  const clr: number[][] = [];
  for (const k of [0, 0.5, 1]) {
    const ts = Math.min(d, t - st + sl * k), o = k === 0.5 ? out : fn({ t: ts, d, b, talkH: false, talkO: false, other, seed, pet: g.pet });
    const c = fix(camFor(type, o.subj, o.tgt, ts - (t - st), sl, b.k + si * 7 + b.ch, 0));
    clr.push([c.pos[0], c.pos[2], c.look[0], c.look[2]], [c.pos[0], c.pos[2], o.subj[0], o.subj[2]]);
  }
  return (
    <ThreeCanvas width={w} height={h} shadows="percentage" gl={{ antialias: true, preserveDrawingBuffer: true }} camera={{ fov: 45, near: 0.2, far: 1200, position: [0, 3, 10] }}>
      <Cam c={cam} />
      <World biome={b.biome} fz={b.kc * 26 + (b.src_ch ?? b.ch) * 500} t={T} seed={seed} clr={clr} />
      {out.el}
    </ThreeCanvas>
  );
};

// ---------------------------------------------------------------- 2D overlays
const stroke = (px: number, col = "#000") => ({ WebkitTextStroke: `${px}px ${col}`, paintOrder: "stroke fill" as const });
const BigText: React.FC<{ text: string; size: number; grad?: [string, string]; rot?: number; style?: React.CSSProperties }> = ({ text, size, grad = ["#fff36b", "#ffb300"], rot = -3, style }) => (
  <div style={{ fontFamily: LUCK, fontSize: size, lineHeight: 1.0, textAlign: "center", transform: `rotate(${rot}deg)`, ...style }}>
    <span style={{ position: "relative", display: "inline-block", filter: `drop-shadow(0 ${size * 0.06}px 0 #000)` }}>
      <span style={{ position: "absolute", left: 0, top: 0, right: 0, color: "#000", WebkitTextStroke: `${size * 0.2}px #000`, whiteSpace: "pre" }}>{text}</span>
      <span style={{ position: "relative", background: `linear-gradient(180deg, ${grad[0]} 20%, ${grad[1]} 85%)`, WebkitBackgroundClip: "text", color: "transparent", whiteSpace: "pre" }}>{text}</span>
    </span>
  </div>
);
const CoinIcon: React.FC<{ s: number }> = ({ s }) => (
  <div style={{ width: s, height: s, borderRadius: "50%", background: "radial-gradient(circle at 35% 35%, #fff6a8, #ffc400 55%, #e09000)", border: `${s * 0.08}px solid #8a5a00`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: LUCK, color: "#8a5a00", fontSize: s * 0.55 }}>$</div>
);
export const ArrowSvg: React.FC<{ w: number; rot: number; style?: React.CSSProperties }> = ({ w, rot, style }) => (
  <svg width={w} height={w * 0.6} viewBox="-20 -20 340 220" style={{ filter: "drop-shadow(0 8px 0 rgba(0,0,0,0.4))", ...style }}>
    <g transform={`rotate(${rot} 150 90)`}><path d="M10 60 L170 60 L170 10 L290 90 L170 170 L170 120 L10 120 Z" fill="#ff1f1f" stroke="#fff" strokeWidth={14} strokeLinejoin="round" /></g>
  </svg>
);
const Arrow: React.FC<{ t: number }> = ({ t }) => {
  const o = cl(t * 4) * cl((2.6 - t) * 4), bob = Math.sin(t * 9) * 16;
  return <ArrowSvg w={300} rot={160} style={{ position: "absolute", right: 250 + bob, top: 250 + bob * 0.4, opacity: o, transform: `scale(${back(t * 3)})` }} />;
};
const SpeedLines: React.FC<{ f: number; o: number }> = ({ f, o }) => (
  <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, opacity: o }}>
    {Array.from({ length: 34 }, (_, i) => { const a = h2(i, Math.floor(f / 2), 3) * 6.283, r0 = 560 + h2(i, f, 5) * 200, r1 = r0 + 300 + h2(i, f, 6) * 400;
      return <line key={i} x1={960 + Math.cos(a) * r0} y1={540 + Math.sin(a) * r0 * 0.6} x2={960 + Math.cos(a) * r1} y2={540 + Math.sin(a) * r1 * 0.6} stroke="white" strokeOpacity={0.55} strokeWidth={3 + (i % 3) * 3} strokeLinecap="round" />; })}
  </svg>
);
const TARGET_ACTS = new Set(["chest", "portal", "key", "gem", "door", "egg", "trophy", "map", "rocket"]);

const Overlay: React.FC<{ g: Game; T: number; f: number }> = ({ g, T, f }) => {
  const { i, b, t } = stateAt(g, T);
  const prev = g.beats[i - 1];
  // captions: groups of 3 words
  let cap: React.ReactNode = null;
  if (b.words.length && T <= b.words[b.words.length - 1].e + 0.25) {
    let wi = 0;
    for (let k = 0; k < b.words.length; k++) if (b.words[k].s <= T + 0.02) wi = k;
    const g0 = Math.floor(wi / 3) * 3, grp = b.words.slice(g0, g0 + 3), gs = b.words[g0].s;
    const col = { H: "#ffe14d", Z: "#ff7fd1", R: "#ff6b5b", G: "#7dff7a", P: "#c99bff", B: "#ff4040", N: "#7fe3ff" }[b.who] || "#ffe14d";
    cap = (
      <div style={{ position: "absolute", bottom: 70, width: "100%", textAlign: "center", fontFamily: LUCK, fontSize: 74, transform: `scale(${0.85 + 0.15 * back((T - gs) * 6)})` }}>
        {grp.map((w, k) => { const on = g0 + k === wi; return <span key={k} style={{ display: "inline-block", margin: "0 14px", color: on ? col : "#ffffff", transform: on ? "scale(1.12) rotate(-2deg)" : "none", ...stroke(11), textShadow: "0 6px 0 #000" }}>{w.w.toUpperCase()}</span>; })}
      </div>
    );
  }
  // HUD counters
  let coins = 0, goal = 0, lastGoal = -99;
  for (const x of g.beats) { if (x.s + 1.1 > T) break; coins += x.coins || 0; if (x.goal) { goal += x.goal; lastGoal = x.s + 1.1; } }
  const gp = cl(1 - (T - lastGoal) / 0.6);
  const chStart = b.kc === 0 && b.ch > 0 && t < 2.8 && !b.clip;
  const flash = (prev && (prev.biome !== b.biome || prev.ch !== b.ch || b.clip) && t < 0.3) ? 1 - t / 0.3 : 0;
  const speed = ["run", "race", "fly", "slide", "obby"].includes(b.act) ? 0.8 : 0;
  const popT = t - (chStart ? 2.9 : 0.25);
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, rgba(0,0,0,0) 62%, rgba(0,0,0,0.38) 100%)" }} />
      {speed ? <SpeedLines f={f} o={speed} /> : null}
      {cap}
      <div style={{ position: "absolute", left: 36, top: 30, display: "flex", alignItems: "center", gap: 14, background: "rgba(0,0,0,0.45)", padding: "10px 26px 10px 14px", borderRadius: 40, border: "4px solid rgba(255,255,255,0.85)" }}>
        <CoinIcon s={58} /><span style={{ fontFamily: LUCK, fontSize: 50, color: "#ffe14d", ...stroke(6) }}>{coins.toLocaleString("en-US")}</span>
      </div>
      <div style={{ position: "absolute", right: 36, top: 30, background: "linear-gradient(180deg,#3ad1ff,#1677ff)", padding: "8px 30px", borderRadius: 22, border: "5px solid #fff", boxShadow: "0 7px 0 #0b3d91", transform: `scale(${1 + gp * 0.25}) rotate(${gp * 4}deg)` }}>
        <span style={{ fontFamily: LUCK, fontSize: 48, color: "#fff", ...stroke(6) }}>{g.goal} {Math.min(goal, g.goalMax)}/{g.goalMax}</span>
      </div>
      {TARGET_ACTS.has(b.act) && t < 2.6 && !b.clip ? <Arrow t={t} /> : null}
      {b.clip ? (
        <div style={{ position: "absolute", left: 60, bottom: 70, display: "flex", alignItems: "center", gap: 18, background: "rgba(0,0,0,0.55)", border: "5px solid #fff", borderRadius: 24, padding: "10px 30px", transform: `rotate(-2deg) scale(${back(t * 4)})` }}>
          <div style={{ width: 34, height: 34, borderRadius: "50%", background: "#ff1744", opacity: Math.sin(f / 4) > 0 ? 1 : 0.3 }} />
          <span style={{ fontFamily: LUCK, fontSize: 62, color: "#fff", ...stroke(6) }}>{b.clip}</span>
        </div>
      ) : null}
      {b.pop && popT > 0 && popT < 2.3 ? (
        <div style={{ position: "absolute", top: 150, width: "100%", transform: `scale(${back(popT * 3.2) * (popT > 2 ? 1 - (popT - 2) * 3 : 1)})` }}>
          <BigText text={b.pop} size={150} rot={-4 + Math.sin(popT * 3) * 1.5} />
        </div>
      ) : null}
      {chStart ? (
        <div style={{ position: "absolute", top: 330, left: 0, width: "100%", transform: `translateX(${(1 - eo(t * 2.2)) * -1900 + (t > 2.3 ? (t - 2.3) * 4000 : 0)}px)` }}>
          <div style={{ margin: "0 auto", width: 1300, background: "linear-gradient(90deg,#ff3d00,#ff9100)", border: "8px solid #fff", borderRadius: 30, padding: "18px 0 24px", boxShadow: "0 14px 0 rgba(0,0,0,0.4)", transform: "rotate(-2deg)" }}>
            <div style={{ fontFamily: LUCK, fontSize: 60, color: "#fff59d", textAlign: "center", ...stroke(7) }}>LEVEL {b.ch}</div>
            <div style={{ fontFamily: LUCK, fontSize: 104, color: "#fff", textAlign: "center", ...stroke(10) }}>{g.chapters[b.ch]}</div>
          </div>
        </div>
      ) : null}
      {T < 4.2 && i <= 1 ? (
        <div style={{ position: "absolute", top: 120, width: "100%", opacity: cl((4.2 - T) * 3), transform: `scale(${back(T * 2)})` }}>
          <BigText text={g.hook[0]} size={170} />
          <BigText text={g.hook[1]} size={130} grad={["#ffffff", "#9be7ff"]} rot={2} style={{ marginTop: 10 }} />
        </div>
      ) : null}
      {b.act === "outro" ? (
        <div style={{ position: "absolute", bottom: 200, width: "100%", display: "flex", justifyContent: "center", transform: `scale(${back(t * 2) * (1 + Math.sin(t * 6) * 0.04)})` }}>
          <div style={{ background: "#ff0000", borderRadius: 26, padding: "22px 70px", fontFamily: LUCK, fontSize: 96, color: "#fff", border: "8px solid #fff", boxShadow: "0 12px 0 #7a0000", ...stroke(4) }}>SUBSCRIBE</div>
        </div>
      ) : null}
      {flash ? <AbsoluteFill style={{ background: "#fff", opacity: flash }} /> : null}
      {T < 0.25 ? <AbsoluteFill style={{ background: "#000", opacity: 1 - T * 4 }} /> : null}
      {T > g.total - 0.6 ? <AbsoluteFill style={{ background: "#000", opacity: cl((T - (g.total - 0.6)) / 0.6) }} /> : null}
    </AbsoluteFill>
  );
};

export const Long: React.FC<{ g: Game }> = ({ g }) => {
  const f = useCurrentFrame(), { width, height, fps } = useVideoConfig();
  const T = f / fps;
  const s = stateAt(g, T);
  const punch = s.b.pop && s.t > 0.25 && s.t < 0.6 ? 1 + 0.05 * Math.sin(((s.t - 0.25) / 0.35) * Math.PI) : 1;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <AbsoluteFill style={{ transform: `scale(${punch})`, filter: "saturate(1.12) contrast(1.04)" }}>
        <Scene3D g={g} b={s.b} t={s.t} d={s.dur} si={s.si} st={s.st} sl={s.sl} T={T} w={width} h={height} />
      </AbsoluteFill>
      <Overlay g={g} T={T} f={f} />
      <Audio src={staticFile(`${g.id}.wav`)} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- thumbnail 1280x720
// thumbnail hero shot: Max (big, wow) on the left, the hero object on the right, arrow at the object
const ThumbScene: React.FC<{ g: Game }> = ({ g }) => {
  const th = g.thumb, t = 1.6, a = th.act, arg = th.arg || "";
  const Mx = (anim: string, pos: V3, ry: number, expr = "wow", s = 1.15) => <Blocky look={CAST.H} anim={anim} t={t} pos={pos} ry={ry} s={s} expr={expr} />;
  let hero: React.ReactNode = null, max = Mx("cheer", [-1.4, 0, 1.2], 0.45), glow = "#fff3a0", cam: CamSpec = { pos: [1.2, 3.4, 11.5], look: [1.2, 3.5, 0], fov: 42 };
  if (a === "portal") hero = <><Portal t={t} kind={arg || "fire"} on={1} pos={[3.6, 0, -0.6]} ry={-0.4} s={1.05} /><Sparkles t={t} pos={[3.6, 0, 0]} r={3} n={24} /></>, glow = (PORTAL_COL[arg] || ["#ff7043"])[0];
  else if (a === "chest") hero = <><Chest open={1} tier={Number(arg) || 3} burst={0.7} pos={[3.3, 0, 0.6]} ry={-0.55} s={1.5} /><Burst t={0.75} pos={[3.3, 1.6, 0.6]} coin n={26} up={6} /></>, glow = "#ffd23c";
  else if (a === "egg") hero = <><Egg t={t} crack={0.6} col="#ffd23c" pos={[2.6, 0, 0.8]} s={1.5} /><Pet kind="unicorn" t={t} pos={[5.2, 0, -0.6]} ry={-0.6} s={1.4} glow /><Pet kind="dragon" t={t + 0.3} pos={[4.6, 0, 2.6]} ry={-0.8} s={1.2} glow /><Pet kind="phoenix" t={t + 0.6} pos={[6.6, 1.8, -2]} ry={-0.5} s={1.2} glow /><Sparkles t={t} pos={[3.6, 0, 0.5]} r={3.2} n={26} /></>, glow = "#ff80ff";
  else if (a === "key") hero = <><Key t={t} col={arg || "#ffd23c"} pos={[3.2, 2.8, 0.8]} s={2.4} /><Sparkles t={t} pos={[3.2, 1.2, 0.8]} r={2} n={20} /></>, glow = arg || "#ffd23c";
  else if (a === "map") hero = <><TreasureMap t={t} parts={4} pos={[2.8, 2.6, 1.4]} s={1.5} /><Chest open={1} tier={3} burst={0.7} pos={[5.2, 0, -0.6]} ry={-0.6} s={1.4} /><Burst t={0.75} pos={[5.2, 1.6, -0.6]} coin n={22} up={5} /></>, glow = "#ffd23c";
  else if (a === "door") hero = <><Door open={0.75} col={arg || "#ffd23c"} glow="#fff3c4" pos={[3.6, 0, -0.4]} ry={-0.45} s={1.35} /><Sparkles t={t} pos={[3.6, 0, 0.6]} r={2.6} n={20} /></>, glow = "#fff3c4";
  else if (a === "rocket") { hero = <><Rocket t={t} fire={1} lift={0} pos={[4.2, 0, -2]} s={0.9} /><Sparkles t={t} pos={[4.2, 0, -1]} r={3} n={24} col="#ffab40" /></>; glow = "#ff9100"; cam = { pos: [1.2, 4.4, 14], look: [1.2, 4.6, 0], fov: 44 }; }
  else if (a === "race") { max = Mx("run", [-0.6, 0, 1.6], 0.5, "happy", 1.2); hero = <><Blocky look={CAST.R} anim="run" t={t + 0.4} pos={[-4.6, 0, -2.2]} ry={0.5} s={1.1} expr="angry" /><Trophy t={t} pos={[4, 0, 0]} s={1.8} /><Sparkles t={t} pos={[4, 0, 0]} r={2} n={18} /></>; glow = "#ffd23c"; }
  else if (a === "obby") { max = Mx("jump", [-1.4, 0.9, 1.4], 0.45); hero = <><Platform pos={[-1.4, 0.4, 1.4]} s={[3, 0.8, 3]} col="#90a4ae" /><Platform pos={[2.4, 1.2, -0.4]} s={[2.4, 0.8, 2.4]} col="#ffb74d" e={0.2} /><Platform pos={[5.2, 2.2, -2]} s={[2.6, 0.8, 2.6]} col="#ffd23c" e={0.3} /><Trophy t={t} pos={[5.2, 2.6, -2]} s={1.6} /><Sparkles t={t} pos={[5.2, 2.6, -2]} r={2} n={18} /></>; glow = "#ff7043"; }
  else if (a === "seek") { max = Mx("look", [-1.8, 0, 1.4], 0.6); hero = <><mesh geometry={BOX} material={M("#a1744a")} position={[3.0, 1.0, 0.8]} scale={[2.4, 2, 1.4]} castShadow /><Blocky look={CAST.Z} anim="crouch" t={t} pos={[4.9, 0, 0.5]} ry={-1.1} expr="scared" s={1.1} /><Pet kind="bunny" t={t} pos={[6.7, 0, 1.6]} ry={-0.8} s={1.2} /></>; glow = "#ffd0f5"; }
  return (
    <ThreeCanvas width={1280} height={720} shadows="percentage" gl={{ antialias: true, preserveDrawingBuffer: true }} camera={{ fov: 42, near: 0.2, far: 1200, position: [0, 3, 10] }}>
      <Cam c={cam} />
      <World biome={th.biome} fz={60} t={t} seed={worldSeed(th.biome + g.id)} clr={[[cam.pos[0], cam.pos[2], 0, -2], [cam.pos[0], cam.pos[2], 5, -2]]} />
      <pointLight position={[3.4, 3, 2.5]} intensity={60} distance={14} color={glow} />
      {max}
      {hero}
    </ThreeCanvas>
  );
};
export const Thumb: React.FC<{ g: Game }> = ({ g }) => {
  const th = g.thumb;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <AbsoluteFill style={{ filter: "saturate(1.35) contrast(1.1)" }}>
        <ThumbScene g={g} />
      </AbsoluteFill>
      <div style={{ position: "absolute", left: 40, top: 22, width: 820 }}>
        <BigText text={th.l1} size={124} rot={-4} style={{ textAlign: "left" }} />
        <BigText text={th.l2} size={108} grad={["#ffffff", "#ffd0f5"]} rot={-2} style={{ textAlign: "left", marginTop: 4 }} />
      </div>
      <div style={{ position: "absolute", left: 50, bottom: 40, background: "linear-gradient(180deg,#3ad1ff,#1677ff)", border: "7px solid #fff", borderRadius: 20, padding: "6px 30px", boxShadow: "0 9px 0 #0b3d91", transform: "rotate(-3deg)" }}>
        <span style={{ fontFamily: LUCK, fontSize: 62, color: "#fff", ...stroke(7) }}>{th.badge}</span>
      </div>
      <ArrowSvg w={250} rot={35} style={{ position: "absolute", left: 600, top: 250 }} />
      <div style={{ position: "absolute", right: 24, top: 20, background: "#ff1744", border: "6px solid #fff", borderRadius: 16, padding: "2px 18px", transform: "rotate(8deg)", fontFamily: LUCK, fontSize: 50, color: "#fff", ...stroke(5) }}>NEW!</div>
      <AbsoluteFill style={{ border: "16px solid transparent", borderImage: "linear-gradient(135deg,#ff1744,#ff9100,#ffea00,#00e676,#2979ff,#d500f9) 1", borderRadius: 0 }} />
    </AbsoluteFill>
  );
};
