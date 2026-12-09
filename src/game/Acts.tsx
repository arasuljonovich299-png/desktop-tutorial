import React from "react";
import { Blocky, CAST, Pet, PET_KINDS } from "./Blocky";
import { Chest, Burst, Confetti, Sparkles, Portal, Coin, Gem, Key, Door, Egg, Trophy, Rocket, Finish, Platform, Shop, Raft, TreasureMap } from "./Props";
import { M, BOX, SPH, CONE, cl, eo, eio, back, lerp, h2, V3 } from "./lib";

export type Beat = {
  k: number; s: number; e: number; act: string; biome: string; ch: number; who: string; text: string; words: { w: string; s: number; e: number }[];
  pop?: string; arg?: string; kc: number; goal?: number; coins?: number; cast?: string; clip?: string; src_ch?: number;
};
export type Out = { el: React.ReactNode; subj: V3; tgt?: V3; cams: string[]; shake?: number };
type Ctx = { t: number; d: number; b: Beat; talkH: boolean; talkO: boolean; other: string; seed: number; pet: string };

const H = (c: Ctx, anim: string, pos: V3 = [0, 0, 0], ry = 0, expr?: string, extra: any = {}) =>
  <Blocky look={CAST.H} anim={c.talkH && (anim === "idle" || anim === "look") ? "talk" : anim} t={c.t} pos={pos} ry={ry} expr={expr || (c.talkH && Math.sin(c.t * 19) > -0.2 ? "talk" : "happy")} {...extra} />;
const O = (c: Ctx, who: string, anim: string, pos: V3, ry = 0, expr?: string) =>
  <Blocky look={CAST[who] || CAST.Z} anim={c.talkO && who === c.other && anim === "idle" ? "talk" : anim} t={c.t} ph={1.3} pos={pos} ry={ry} expr={expr || (c.talkO && who === c.other && Math.sin(c.t * 17) > -0.2 ? "talk" : who === "B" ? "angry" : "happy")} />;

const walkZ = (t: number, v: number) => t * v;

export const ACTS: Record<string, (c: Ctx) => Out> = {
  talk: (c) => ({ el: H(c, "idle"), subj: [0, 0, 0], cams: ["front", "close", "front3q", "low", "close"] }),
  intro: (c) => ({ el: <>{H(c, c.t < 1.2 ? "wave" : "idle")}<Sparkles t={c.t} r={2.4} col="#ffffff" /></>, subj: [0, 0, 0], cams: ["front", "close"] }),
  duo: (c) => ({ el: <>{H(c, "idle", [-1.4, 0, 0], 0.45)}{O(c, c.other, "idle", [1.4, 0, 0], -0.45)}</>, subj: [0, 0, 0], cams: ["two", "close", "two", "ots2"] }),
  trio: (c) => ({ el: <>{H(c, "idle", [-2.2, 0, 0], 0.4)}{O(c, "Z", "idle", [0, 0, -0.8], 0)}{O(c, c.other === "Z" ? "G" : c.other, "idle", [2.2, 0, 0], -0.4)}</>, subj: [0, 0, 0], cams: ["two", "front"] }),
  walk: (c) => { const z = walkZ(c.t, 3.2); return { el: <>{H(c, "walk", [0, 0, z])}{c.b.cast ? O(c, c.b.cast, "walk", [2, 0, z - 0.6]) : null}</>, subj: [0, 0, z], cams: ["lead", "side", "follow", "drone"] }; },
  run: (c) => { const z = walkZ(c.t, 7); return { el: <>{H(c, "run", [0, 0, z], 0, "wow")}{c.b.cast ? O(c, c.b.cast, "run", [2.2, 0, z - 1.5]) : null}</>, subj: [0, 0, z], cams: ["lead", "side", "lowrun", "follow"] }; },
  look: (c) => ({ el: H(c, "look", [0, 0, 0], 0, "wow"), subj: [0, 0, 0], cams: ["orbit", "drone", "high"] }),
  wide: (c) => ({ el: H(c, "walk", [0, 0, walkZ(c.t, 2)]), subj: [0, 0, walkZ(c.t, 2)], cams: ["drone", "high", "crane"] }),
  point: (c) => ({ el: <>{H(c, "point", [0, 0, 0], 0)}<Sparkles t={c.t} pos={[0, 0, 14]} r={3} col="#fff59d" /></>, subj: [0, 0, 0], tgt: [0, 2, 14], cams: ["ots", "front3q"] }),
  cheer: (c) => ({ el: <>{H(c, "cheer", [0, 0, 0], 0, "wow")}{c.b.cast ? O(c, c.b.cast, "cheer", [2, 0, -0.5]) : null}<Confetti t={c.t} /></>, subj: [0, 0, 0], cams: ["low", "orbit", "front"] }),
  dance: (c) => ({ el: <>{H(c, "dance", [0, 0, 0], 0, "cool")}{c.b.cast ? O(c, c.b.cast, "dance", [2.2, 0, -0.5]) : null}<Confetti t={c.t} n={30} /></>, subj: [0, 0, 0], cams: ["orbit", "low", "front"] }),
  scared: (c) => ({ el: H(c, "scared", [0, 0, -cl(c.t) * 1.2], 0, "scared"), subj: [0, 0, 0], cams: ["dutch", "close", "front"], shake: 0.06 }),
  think: (c) => ({ el: <>{H(c, "think")}{[0, 1, 2].map((i) => <mesh key={i} geometry={BOX} material={M("#fff59d", 0.8)} position={[0.9 + i * 0.5, 4 + i * 0.6 + Math.sin(c.t * 3 + i) * 0.1, 0]} scale={0.18 + i * 0.1} />)}</>, subj: [0, 0, 0], cams: ["close", "front3q"] }),
  sad: (c) => ({ el: H(c, "sad", [0, 0, 0], 0, "sad"), subj: [0, 0, 0], cams: ["high", "close"] }),
  jump: (c) => {
    const n = Math.floor(c.t / 1.1), u = (c.t % 1.1) / 1.1, z0 = n * 5, z1 = z0 + 5, y0 = (n % 3) * 1.2, y1 = ((n + 1) % 3) * 1.2;
    const z = lerp(z0, z1, u), y = lerp(y0, y1, u) + Math.sin(u * Math.PI) * 3.2 + 0.4;
    const col = c.b.arg || ["#8bc34a", "#ffb300", "#4fc3f7", "#ec407a"][c.b.ch % 4];
    return { el: <>{H(c, u < 0.85 ? "jump" : "idle", [0, y, z], 0, "wow")}{Array.from({ length: 9 }, (_, i) => <Platform key={i} pos={[0, (i % 3) * 1.2, i * 5]} s={[3, 0.8, 3]} col={col} />)}</>, subj: [0, y, z], cams: ["side", "lowrun", "follow", "drone"] };
  },
  obby: (c) => {
    const n = Math.floor(c.t / 0.9), u = (c.t % 0.9) / 0.9, z = lerp(n * 4.5, (n + 1) * 4.5, u), x = Math.sin(n * 1.7) * 1.5, y = Math.sin(u * Math.PI) * 2.6 + 0.4;
    return { el: <>{H(c, "jump", [x, y + 6, z], 0, "wow")}{Array.from({ length: 10 }, (_, i) => <Platform key={i} pos={[Math.sin(i * 1.7) * 1.5, 6, i * 4.5]} s={[2.4, 0.6, 2.4]} col={["#ff1744", "#ffea00", "#00e5ff", "#76ff03"][i % 4]} e={0.15} />)}
      <mesh geometry={BOX} material={M("#ff5a14", 1.8)} position={[0, 0.5, 20]} scale={[30, 0.4, 60]} /></>, subj: [x, y + 6, z], cams: ["side", "follow", "lowrun", "high"] };
  },
  fall: (c) => { const y = Math.max(-0.2, 6 - 9 * c.t * c.t); return { el: <>{H(c, c.t < 1.2 ? "flail" : "lay", [0, y, 0], c.t * 2, "scared")}{c.t > 0.8 ? <Burst t={c.t - 0.8} pos={[0, 0.3, 0]} n={10} cols={["#ffffff", "#bdbdbd"]} up={3} /> : null}</>, subj: [0, 2, 0], cams: ["high", "front", "top"], shake: c.t > 0.8 && c.t < 1.2 ? 0.25 : 0 }; },
  chest: (c) => {
    const op = eo((c.t - 1.0) / 0.5), tier = Number(c.b.arg || c.b.kc % 4);
    return { el: <>{H(c, c.t < 0.9 ? "walk" : c.t < 1.4 ? "grab" : "cheer", [0, 0, Math.min(c.t, 0.9) * 2.2], 0, c.t > 1 ? "wow" : undefined)}<Chest pos={[0, 0, 4.6]} ry={Math.PI} open={op} tier={tier} burst={c.t - 1.05} /></>, subj: [0, 0, 1.5], tgt: [0, 1, 4.6], cams: ["ots", "tgt", "side", "high"] };
  },
  chests: (c) => {
    const opened = Math.floor(c.t / 0.7);
    return { el: <>{H(c, "cheer", [0, 0, 0], 0, "wow")}{Array.from({ length: 7 }, (_, i) => { const a = -1.2 + i * 0.4, op = eo((c.t - i * 0.7) / 0.3); return <Chest key={i} pos={[Math.sin(a) * 6, 0, Math.cos(a) * 6]} ry={a + Math.PI} s={0.8} open={op} tier={i % 4} burst={c.t - i * 0.7 - 0.1} />; })}</>, subj: [0, 0, 0], tgt: [0, 1, 5], cams: ["high", "orbit", "crane"] };
  },
  coins: (c) => ({ el: <>{H(c, c.t < 0.3 ? "idle" : "cheer", [0, 0, 0], 0, "wow")}
    {Array.from({ length: 16 }, (_, i) => { const a = i * 0.39, u = cl(c.t * 0.9 - i * 0.05), r = 6 * (1 - eio(u)); return u < 1 ? <Coin key={i} t={c.t + i} pos={[Math.cos(a) * r, 1.6 + Math.sin(u * Math.PI) * 3 + (1 - u) * 1.5, Math.sin(a) * r + 1]} s={0.7} /> : null; })}
    <Sparkles t={c.t} r={1.4} col="#ffd54f" /></>, subj: [0, 0, 0], cams: ["low", "orbit", "front"] }),
  gem: (c) => ({ el: <>{H(c, c.t < 1.2 ? "walk" : "point", [0, 0, Math.min(c.t, 1.2) * 1.8], 0, "wow")}<Gem t={c.t} pos={[0, 2.2, 6]} col={c.b.arg || "#00e5ff"} /></>, subj: [0, 0, 1.5], tgt: [0, 2.2, 6], cams: ["tgt", "ots", "low"] }),
  key: (c) => { const g = c.t > 2; return { el: <>{H(c, g ? "cheer" : "walk", [0, 0, Math.min(c.t, 1.6) * 2], 0, "wow")}{!g ? <Key t={c.t} pos={[0, 2, 5]} s={1.2} col={c.b.arg} /> : <Key t={c.t} pos={[0, 5.4 + Math.sin(c.t * 4) * 0.2, 3.2]} s={0.7} col={c.b.arg} />}{g ? <Burst t={c.t - 2} pos={[0, 4, 3.2]} n={16} /> : null}</>, subj: [0, 0, 2], tgt: [0, 2, 5], cams: ["tgt", "ots", "side"] }; },
  portal: (c) => {
    const kind = c.b.arg || "green", inside = c.t > c.d - 1.0, z = c.t < c.d - 2 ? Math.min(c.t * 1.1, 2) : lerp(2, 7.5, cl((c.t - (c.d - 2)) / 1.2));
    return { el: <>{!inside || c.t < c.d - 0.6 ? H(c, c.t < c.d - 2 ? "point" : "run", [0, 0, z], 0, "wow") : null}<Portal t={c.t} pos={[0, 0, 8]} ry={Math.PI} kind={kind} on={eo(c.t / 0.8)} /></>, subj: [0, 0, z], tgt: [0, 2, 8], cams: ["ots", "tgt", "side", "wideb"] };
  },
  door: (c) => ({ el: <>{H(c, c.t < 1.5 ? "walk" : "point", [0, 0, Math.min(c.t, 1.5) * 1.6], 0, "wow")}<Door pos={[0, 0, 7]} ry={Math.PI} open={eo((c.t - 1.2) / 1.2)} col={c.b.arg || "#6d4c41"} /></>, subj: [0, 0, 2], tgt: [0, 2, 7], cams: ["ots", "tgt", "side"] }),
  egg: (c) => {
    const crack = c.t < 1 ? 0 : c.t < c.d - 1.6 ? (c.t - 1) / (c.d - 2.6) : 1 + (c.t - (c.d - 1.6));
    const kind = c.b.arg || c.pet;
    return { el: <>{H(c, crack >= 1 ? "cheer" : "idle", [-2, 0, 0], 0.5, crack > 0.6 ? "wow" : undefined)}<Egg t={c.t} pos={[1.2, 0, 3]} col={["#ffd23c", "#40c4ff", "#e040fb", "#69f0ae", "#ff5252"][c.b.kc % 5]} crack={crack} />
      {crack >= 1 ? <Pet kind={kind} t={c.t} pos={[1.2, 0, 3.4]} ry={-0.6} s={back((crack - 1) * 2) * 1.4} glow /> : null}{crack >= 1 ? <Burst t={crack - 1} pos={[1.2, 1.5, 3]} n={24} /> : null}</>, subj: [0, 0, 1.5], tgt: [1.2, 1.2, 3], cams: ["tgt", "front3q", "low"] };
  },
  pet: (c) => { const z = walkZ(c.t, 2.6); const kind = c.b.arg || c.pet; return { el: <>{H(c, "walk", [0, 0, z])}<Pet kind={kind} t={c.t} pos={[1.6, 0, z - 0.4]} s={1.3} glow /></>, subj: [0.8, 0, z], cams: ["lead", "side", "low"] }; },
  pets: (c) => ({ el: <>{H(c, "cheer", [0, 0, 0], 0, "wow")}{PET_KINDS.slice(0, 8).map((k, i) => { const a = (i / 8) * 6.28 + c.t * 0.4; return <Pet key={k} kind={k} t={c.t + i} pos={[Math.cos(a) * 4, 0, Math.sin(a) * 4]} ry={-a} s={1.1} />; })}</>, subj: [0, 0, 0], cams: ["high", "orbit", "low"] }),
  race: (c) => {
    const v = 7.2, zh = c.t * v, zr = c.t * (v - 0.5 + Math.sin(c.t * 1.3) * 0.6), fin = c.d * v - 2;
    return { el: <>{H(c, "run", [-1.6, 0, zh], 0, "wow")}{O(c, c.b.cast || "R", "run", [1.6, 0, zr], 0, "angry")}<Finish pos={[0, 0, fin]} />{zh > fin ? <Confetti t={c.t} pos={[0, 0, fin]} /> : null}</>, subj: [0, 0, (zh + zr) / 2], cams: ["lead", "side", "drone", "lowrun"] };
  },
  boss: (c) => { const bz = 10 - c.t * 1.2; return { el: <>{H(c, c.t < 1.5 ? "scared" : "run", [Math.sin(c.t * 2) * 1.5, 0, c.t < 1.5 ? 0 : -(c.t - 1.5) * 3], 0, "scared")}
    <Blocky look={CAST.B} anim="stomp" t={c.t} pos={[0, 0, bz]} ry={Math.PI} s={3} expr="angry" /><pointLight color="#ff1744" intensity={30} distance={14} position={[0, 9, bz - 2]} /></>, subj: [0, 3, 3], tgt: [0, 6, bz], cams: ["low", "ots", "dutch", "wideb"], shake: Math.abs(Math.sin(c.t * 4)) > 0.95 ? 0.2 : 0.03 }; },
  hide: (c) => { const peek = Math.sin(c.t * 1.8) > 0.3; return { el: <>{H(c, "crouch", [0, 0, 0], 0, "scared")}<mesh geometry={BOX} material={M("#a1744a")} position={[0, 1, 1.4]} scale={[2.6, 2, 1.2]} castShadow />
    {O(c, c.b.cast || "R", "walk", [lerp(-12, 12, c.t / c.d), 0, 7], Math.PI / 2, "angry")}{peek ? null : null}</>, subj: [0, 0, 0], tgt: [0, 2, 7], cams: ["low", "side", "high"] }; },
  seek: (c) => ({ el: <>{H(c, "look", [0, 0, walkZ(c.t, 1.6)], 0)}{c.b.cast ? O(c, c.b.cast, "crouch", [5, 0, 9], -0.8, "scared") : null}</>, subj: [0, 0, walkZ(c.t, 1.6)], tgt: [5, 1, 9], cams: ["ots", "follow", "side"] }),
  fly: (c) => { const z = c.t * 6, y = 9 + Math.sin(c.t * 1.2) * 1.5; return { el: <>{H(c, "superman", [0, y, z], 0, "cool")}{c.b.cast ? O(c, c.b.cast, "fly", [3, y - 1, z - 2]) : null}<Sparkles t={c.t} pos={[0, y - 1, z - 2]} r={1} col="#ffffff" /></>, subj: [0, y, z], cams: ["side", "lead", "drone", "follow"] }; },
  upgrade: (c) => ({ el: <>{H(c, c.t < 0.8 ? "idle" : "cheer", [0, 0, 0], 0, "cool", { aura: c.b.arg || "#ffea00", s: 1 + eo((c.t - 0.8) / 1) * 0.25 })}<Sparkles t={c.t} r={2} n={24} col={c.b.arg || "#ffea00"} h={5} />{c.t > 0.8 ? <Burst t={c.t - 0.8} pos={[0, 2, 0]} n={20} /> : null}</>, subj: [0, 0, 0], cams: ["low", "orbit", "front"] }),
  shop: (c) => ({ el: <>{H(c, "idle", [0, 0, 0], 0)}<Shop pos={[0, 0, 4.5]} ry={Math.PI} t={c.t} />{O(c, "G", "idle", [0, 0, 6.2], Math.PI)}</>, subj: [0, 0, 1], tgt: [0, 2, 5.5], cams: ["ots", "front3q", "tgt"] }),
  trophy: (c) => ({ el: <>{H(c, "cheer", [-2, 0, 0], 0.4, "wow")}{c.b.cast ? O(c, c.b.cast, "cheer", [2, 0, 0], -0.4) : null}<Trophy t={c.t} pos={[0, 0, 3.5]} s={1.3} /><Confetti t={c.t} /></>, subj: [0, 0, 1], tgt: [0, 2, 3.5], cams: ["low", "tgt", "orbit"] }),
  rocket: (c) => { const f = cl((c.t - 1) / 1), lift = Math.max(0, c.t - 2.2) ** 2 * 3; return { el: <>{H(c, c.t < 2 ? "point" : "cheer", [-6, 0, 0], 0.9, "wow")}<Rocket t={c.t} pos={[0, 0, 4]} fire={f} lift={lift} />
    {c.t > 1 ? <Burst t={(c.t - 1) % 1.4} pos={[0, 0.5, 4]} n={16} cols={["#bdbdbd", "#eeeeee", "#ffab00"]} up={2} spread={5} seed={Math.floor(c.t / 1.4)} /> : null}</>, subj: [-3, 2, 2], tgt: [0, 5 + lift, 4], cams: ["low", "wideb", "tgt"], shake: f > 0 ? 0.08 : 0 }; },
  build: (c) => { const n = Math.floor(c.t * 5); return { el: <>{H(c, "push", [-3, 0, 0], 0.9)}{Array.from({ length: Math.min(n, 40) }, (_, i) => { const lx = i % 5, ly = Math.floor(i / 10), lz = Math.floor(i / 5) % 2; const u = cl((c.t * 5 - i) / 1);
      return <mesh key={i} geometry={BOX} material={M(["#ff5252", "#448aff", "#ffd740", "#69f0ae", "#e040fb"][i % 5])} position={[lx * 1.05, 0.5 + ly * 1.05 + (1 - eo(u)) * 4, 3 + lz * 1.05]} castShadow />; })}</>, subj: [0, 0, 2], tgt: [2, 2, 3.5], cams: ["front3q", "orbit", "tgt"] }; },
  slide: (c) => { const u = cl(c.t / c.d), z = u * 30, y = 12 * (1 - u); return { el: <>{H(c, "sit", [0, y + 1.1, z], 0, "wow")}{Array.from({ length: 16 }, (_, i) => <mesh key={i} geometry={BOX} material={M(["#ff1744", "#ff9100", "#ffea00", "#00e676", "#2979ff", "#d500f9"][i % 6], 0.2)} position={[0, 12 * (1 - i / 15) + 0.3, (i / 15) * 30]} rotation={[0.38, 0, 0]} scale={[3, 0.4, 2.2]} receiveShadow />)}</>, subj: [0, y, z], cams: ["side", "follow", "lowrun"] }; },
  boat: (c) => ({ el: <>{H(c, "point", [0, 0.9, 0.5], 0, "wow")}<Raft pos={[0, 0, 0]} t={c.t} /><mesh geometry={BOX} material={M("#1fa8f0", 0.3, 0.1, 0, 0.92)} position={[0, 0.1, 0]} scale={[120, 0.2, 120]} /></>, subj: [0, 1, 0], tgt: [0, 2, 20], cams: ["front3q", "drone", "side"] }),
  map: (c) => ({ el: <>{H(c, "grab", [0, 0, 0], 0, "wow")}<TreasureMap t={c.t} pos={[0, 3.6, 1.6]} s={1.3} parts={Number(c.b.arg || 4)} /></>, subj: [0, 0, 0], tgt: [0, 3.6, 1.6], cams: ["tgt", "ots", "front"] }),
  crowd: (c) => ({ el: <>{H(c, "cheer", [0, 0, 0], 0, "wow")}{Array.from({ length: 12 }, (_, i) => { const a = Math.PI * (0.15 + i * 0.06), r = 6 + (i % 3) * 1.6; return <Blocky key={i} look={CAST[["Z", "R", "G", "P"][i % 4]]} anim={i % 2 ? "cheer" : "wave"} t={c.t} ph={i} pos={[Math.cos(a) * r * (i % 2 ? 1 : -1), 0, Math.sin(a) * r]} ry={i % 2 ? -2 : 2} />; })}<Confetti t={c.t} w={16} /></>, subj: [0, 0, 0], cams: ["low", "high", "orbit"] }),
  sleep: (c) => ({ el: <>{H(c, "lay", [0, 0, 0], 0, "sad")}{[0, 1, 2].map((i) => <mesh key={i} geometry={BOX} material={M("#ffffff", 0.6)} position={[0.5 + i * 0.4, 1.8 + ((c.t * 0.8 + i * 0.4) % 1.5), 0]} scale={[0.4, 0.4, 0.05]} />)}</>, subj: [0, 0, 0], cams: ["high", "front"] }),
  swim: (c) => ({ el: <>{H(c, "swim", [0, 0.3, c.t * 2], 0, "happy")}<mesh geometry={BOX} material={M("#1fa8f0", 0.3, 0.1, 0, 0.8)} position={[0, 0.6, 10]} scale={[60, 0.4, 80]} /></>, subj: [0, 0.3, c.t * 2], cams: ["side", "follow"] }),
  spin: (c) => ({ el: <>{H(c, "spin", [0, 0, 0], 0, "wow")}<Sparkles t={c.t} r={2} n={20} /></>, subj: [0, 0, 0], cams: ["orbit", "top"] }),
  outro: (c) => ({ el: <>{H(c, "wave", [-1.6, 0, 0], 0.3)}{O(c, "Z", "wave", [1.6, 0, 0], -0.3)}<Confetti t={c.t} n={40} /></>, subj: [0, 0, 0], cams: ["front", "low"] }),
};
export const ACT_NAMES = Object.keys(ACTS);
