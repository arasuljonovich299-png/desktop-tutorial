import type { Theme } from "./themes";

export const W = 1080;
export const H = 1920;
export const FLOOR = 1150;
export const FEET = 1560;

export const hex2rgb = (h: string): number[] => {
  let s = h.replace("#", "");
  if (s.length === 3) s = s.split("").map((c) => c + c).join("");
  const n = parseInt(s.slice(0, 6), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};
export const rgb2hex = (a: number[]) =>
  "#" + a.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0")).join("");
export const mix = (a: string, b: string, t: number) => {
  if (!a.startsWith("#") || !b.startsWith("#")) return a;
  const A = hex2rgb(a), B = hex2rgb(b);
  return rgb2hex(A.map((v, i) => v + (B[i] - v) * t));
};
export const gray = (a: string) => {
  if (!a.startsWith("#")) return a;
  const [r, g, b] = hex2rgb(a);
  const y = 0.3 * r + 0.59 * g + 0.11 * b;
  return rgb2hex([y, y, y]);
};
export const light = (a: string, t: number) => mix(a, "#ffffff", t);
export const dark = (a: string, t: number) => mix(a, "#000000", t);
export const hash = (s: string) => {
  let h = 7;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h;
};
export const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const easeOutBack = (x: number) => {
  const c1 = 1.70158, c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
};
export const easeOut = (x: number) => 1 - Math.pow(1 - clamp(x), 3);
export const easeInOut = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
export const bounceOut = (x: number) => {
  const n1 = 7.5625, d1 = 2.75;
  if (x < 1 / d1) return n1 * x * x;
  if (x < 2 / d1) return n1 * (x -= 1.5 / d1) * x + 0.75;
  if (x < 2.5 / d1) return n1 * (x -= 2.25 / d1) * x + 0.9375;
  return n1 * (x -= 2.625 / d1) * x + 0.984375;
};
export const rnd = (seed: number) => {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
};

const POP = ["#ff1f8e", "#ffe600", "#00b3ff", "#ff3b30", "#ffffff", "#1a1a1a", "#3ddc84"];
const nearest = (c: string, pal: string[]) => {
  const A = hex2rgb(c);
  let best = pal[0], bd = 1e9;
  for (const p of pal) {
    const B = hex2rgb(p);
    const d = (A[0] - B[0]) ** 2 + (A[1] - B[1]) ** 2 + (A[2] - B[2]) ** 2;
    if (d < bd) { bd = d; best = p; }
  }
  return best;
};

export type Paint = (c: string, d?: number, role?: string) => Record<string, any>;

// Uslubga qarab rangni bo'yash: d = chuqurlik (0 old, 1 uzoq), role = sky | wall | floor
export const makePaint = (th: Theme): Paint => (c, d = 0, role) => {
  const ow = th.ow ?? 0;
  const base: Record<string, any> = { strokeLinejoin: "round", strokeLinecap: "round" };
  if (th.dash) base.strokeDasharray = th.dash;
  const st = (s: string | undefined, w: number) => (s && w ? { stroke: s, strokeWidth: w } : { stroke: "none" });
  switch (th.mode) {
    case "line": {
      if (role === "sky" || role === "wall") return { ...base, fill: "none", stroke: "none" };
      return { ...base, fill: role === "floor" ? "none" : "rgba(255,255,255,0.0)", stroke: th.line, strokeWidth: ow * (1 - 0.35 * d) };
    }
    case "neon": {
      if (role === "sky" || role === "wall") return { ...base, fill: mix("#0a0118", c, 0.12), stroke: "none" };
      if (role === "floor") return { ...base, fill: "#12042a", stroke: "none" };
      return { ...base, fill: mix("#0a0118", c, 0.22), stroke: light(c, 0.25), strokeWidth: 5 };
    }
    case "glow": {
      if (role === "sky" || role === "wall") return { ...base, fill: mix("#06142e", c, 0.12), stroke: "none" };
      if (role === "floor") return { ...base, fill: "#0b2140", stroke: "none" };
      return { ...base, fill: mix("#0b2140", c, 0.35), stroke: mix(c, "#9ffff0", 0.6), strokeWidth: 3 };
    }
    case "sil": {
      if (role === "sky") return { ...base, fill: th.sky ?? c, stroke: "none" };
      return { ...base, fill: mix("#2b0f3a", "#ff9a6b", d * 0.55), stroke: "none" };
    }
    case "mono":
      return { ...base, fill: mix(gray(c), "#ffffff", 0.15), ...st(role ? undefined : th.outline, ow) };
    case "ink":
      return { ...base, fill: mix(gray(c), "#ffffff", 0.55), ...st(role === "sky" ? undefined : th.outline, role ? 3 : ow) };
    case "pastel":
      return { ...base, fill: light(c, role ? 0.5 : 0.38), stroke: "none" };
    case "water":
      return { ...base, fill: light(c, role ? 0.35 : 0.18), ...st(th.outline, ow), strokeOpacity: 0.7 };
    case "crayon":
      return { ...base, fill: light(c, 0.1), stroke: dark(c, 0.35), strokeWidth: 7 };
    case "pop": {
      const q = role === "sky" ? "#00b3ff" : role === "floor" ? "#ffe600" : nearest(c, POP);
      return { ...base, fill: q, ...st(role === "sky" ? undefined : th.outline, ow) };
    }
    case "glass":
      return { ...base, fill: mix(c, rgb2hex(hex2rgb(c).map((v) => (v > 128 ? 255 : v * 0.6))), 0.5), ...st(th.outline, role === "sky" ? 0 : ow) };
    default:
      return { ...base, fill: role ? c : c, ...st(role === "sky" ? undefined : th.outline, ow * (1 - 0.3 * d)) };
  }
};
