import * as THREE from "three";

export const BOX = new THREE.BoxGeometry(1, 1, 1);
export const SPH = new THREE.SphereGeometry(0.5, 20, 14);
export const CYL = new THREE.CylinderGeometry(0.5, 0.5, 1, 20);
export const CONE = new THREE.ConeGeometry(0.5, 1, 18);
export const PYR = new THREE.ConeGeometry(0.71, 1, 4);
export const OCT = new THREE.OctahedronGeometry(0.5, 0);
export const TOR = new THREE.TorusGeometry(1, 0.14, 12, 48);
export const PLANE = new THREE.PlaneGeometry(1, 1);

const mats = new Map<string, THREE.Material>();
// cached standard material; e = emissive strength
export const M = (c: string, e = 0, rough = 0.75, metal = 0, op = 1) => {
  const k = `${c}|${e}|${rough}|${metal}|${op}`;
  let m = mats.get(k);
  if (!m) {
    m = new THREE.MeshStandardMaterial({
      color: c, roughness: rough, metalness: metal,
      emissive: e ? new THREE.Color(c) : new THREE.Color("#000"), emissiveIntensity: e,
      transparent: op < 1, opacity: op, depthWrite: op >= 1,
    });
    mats.set(k, m);
  }
  return m;
};
export const GOLD = () => M("#ffc93c", 0.25, 0.3, 0.6);

// deterministic hashing
export const hs = (s: string) => {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
};
export const h2 = (a: number, b: number, s = 0) => {
  let h = Math.imul(a | 0, 374761393) ^ Math.imul(b | 0, 668265263) ^ Math.imul(s | 0, 2246822519);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};
export const rng = (seed: number) => {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};
export const pick = <T,>(arr: T[], r: number) => arr[Math.floor(r * arr.length) % arr.length];
export const cl = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const eo = (x: number) => 1 - Math.pow(1 - cl(x), 3);
export const eio = (x: number) => { x = cl(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
export const back = (x: number) => { x = cl(x); const c = 1.9; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
export type V3 = [number, number, number];

const texs = new Map<string, THREE.Texture>();
export const canvasTex = (key: string, w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, rep?: [number, number]) => {
  let t = texs.get(key);
  if (!t) {
    const c = document.createElement("canvas");
    c.width = w; c.height = h;
    draw(c.getContext("2d")!);
    t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.magFilter = THREE.NearestFilter;
    t.anisotropy = 8;
    if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); }
    texs.set(key, t);
  }
  return t;
};
const tmats = new Map<string, THREE.Material>();
export const TM = (key: string, tex: THREE.Texture, e = 0) => {
  let m = tmats.get(key);
  if (!m) {
    m = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.85, emissive: e ? new THREE.Color("#fff") : new THREE.Color("#000"), emissiveMap: e ? tex : null, emissiveIntensity: e });
    tmats.set(key, m);
  }
  return m;
};
