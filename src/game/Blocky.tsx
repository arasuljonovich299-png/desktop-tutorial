import React from "react";
import * as THREE from "three";
import { BOX, SPH, CONE, CYL, M, GOLD, canvasTex, V3 } from "./lib";

export type Look = { skin: string; shirt: string; pants: string; hair: string; shoes: string; girl?: boolean; acc?: string; eye?: string; logo?: string };
export const CAST: Record<string, Look> = {
  H: { skin: "#f2c39b", shirt: "#2f80ff", pants: "#263a66", hair: "#5a3820", shoes: "#ffffff", acc: "cap", logo: "#ffd23c" },
  Z: { skin: "#c98d62", shirt: "#ff4fa3", pants: "#6b3fd1", hair: "#2b1a12", shoes: "#ffd23c", girl: true, acc: "bow" },
  R: { skin: "#f5d0b0", shirt: "#e53935", pants: "#222222", hair: "#f0d040", shoes: "#111111", acc: "glasses" },
  G: { skin: "#e8b48a", shirt: "#3fa34d", pants: "#6d4c2f", hair: "#dddddd", shoes: "#4e342e", acc: "beard" },
  P: { skin: "#f0c8a0", shirt: "#7e57c2", pants: "#37474f", hair: "#8d6e63", shoes: "#212121", acc: "crown" },
  B: { skin: "#5b2a86", shirt: "#2b2b2b", pants: "#1a1a1a", hair: "#111111", shoes: "#111111", eye: "#ff2a2a" },
};
const NPC_SHIRTS = ["#ff9800", "#00bcd4", "#8bc34a", "#e91e63", "#9c27b0", "#ffeb3b", "#3f51b5", "#795548", "#009688", "#f44336"];
const NPC_SKIN = ["#f2c39b", "#c98d62", "#8d5a3b", "#f5d0b0", "#e0ac69"];
export const npcLook = (i: number): Look => ({
  skin: NPC_SKIN[i % 5], shirt: NPC_SHIRTS[i % 10], pants: ["#263238", "#3e2723", "#1a237e", "#4a148c"][i % 4],
  hair: ["#2b1a12", "#5a3820", "#f0d040", "#111", "#a0522d"][(i * 3) % 5], shoes: "#fff", girl: i % 3 === 1, acc: ["", "cap", "", "bow", "glasses", ""][i % 6],
});

// face texture: expr = happy|talk|wow|scared|sad|cool|angry
const face = (look: Look, expr: string) =>
  canvasTex(`face|${look.skin}|${look.eye}|${expr}|${look.girl}`, 64, 64, (g) => {
    g.fillStyle = look.skin; g.fillRect(0, 0, 64, 64);
    const eye = look.eye || "#1b1b1b";
    if (expr === "cool") { g.fillStyle = "#111"; g.fillRect(8, 18, 48, 12); g.fillStyle = "#4fc3f7"; g.fillRect(12, 20, 16, 5); g.fillRect(36, 20, 16, 5); }
    else if (look.eye) { g.fillStyle = eye; g.fillRect(12, 20, 14, 8); g.fillRect(38, 20, 14, 8); }
    else {
      const big = expr === "wow" || expr === "scared";
      g.fillStyle = "#fff"; g.fillRect(12, big ? 15 : 18, 13, big ? 16 : 13); g.fillRect(39, big ? 15 : 18, 13, big ? 16 : 13);
      g.fillStyle = eye; g.fillRect(16, big ? 19 : 21, 7, big ? 9 : 8); g.fillRect(43, big ? 19 : 21, 7, big ? 9 : 8);
      g.fillStyle = "#fff"; g.fillRect(17, 22, 2, 2); g.fillRect(44, 22, 2, 2);
      if (look.girl) { g.fillStyle = eye; g.fillRect(10, 15, 4, 3); g.fillRect(50, 15, 4, 3); }
      if (expr === "angry") { g.fillStyle = "#2b1a12"; g.save(); g.translate(18, 13); g.rotate(0.35); g.fillRect(-8, -2, 16, 4); g.restore(); g.save(); g.translate(46, 13); g.rotate(-0.35); g.fillRect(-8, -2, 16, 4); g.restore(); }
    }
    g.fillStyle = look.eye ? "#ff2a2a" : "#7a2e2e";
    if (expr === "talk") { g.fillRect(24, 40, 16, 12); g.fillStyle = "#ff8a80"; g.fillRect(27, 47, 10, 4); }
    else if (expr === "wow" || expr === "scared") { g.fillRect(27, 40, 10, 14); }
    else if (expr === "sad") { g.fillRect(22, 46, 20, 4); g.fillRect(20, 49, 4, 4); g.fillRect(40, 49, 4, 4); }
    else if (look.eye) { for (let i = 0; i < 5; i++) g.fillRect(18 + i * 6, 42 + (i % 2) * 4, 5, 5); }
    else { g.fillRect(20, 42, 24, 4); g.fillRect(18, 38, 4, 5); g.fillRect(42, 38, 4, 5); }
    if (!look.eye && expr !== "cool") { g.fillStyle = "rgba(255,120,120,0.45)"; g.fillRect(6, 34, 9, 5); g.fillRect(49, 34, 9, 5); }
  });
const headMats = new Map<string, THREE.Material[]>();
const headMat = (look: Look, expr: string) => {
  const k = `${look.skin}|${look.eye}|${look.girl}|${expr}`;
  let a = headMats.get(k);
  if (!a) {
    const s = M(look.skin, look.eye ? 0.05 : 0, 0.7);
    a = [s, s, s, s, new THREE.MeshStandardMaterial({ map: face(look, expr), roughness: 0.7 }), s];
    headMats.set(k, a);
  }
  return a;
};

type Pose = { la: V3; ra: V3; ll: V3; rl: V3; y: number; rx: number; ry: number; rz: number; hx: number; hy: number };
export const pose = (anim: string, t: number, ph = 0): Pose => {
  const p: Pose = { la: [0, 0, 0.06], ra: [0, 0, -0.06], ll: [0, 0, 0], rl: [0, 0, 0], y: 0, rx: 0, ry: 0, rz: 0, hx: 0, hy: 0 };
  const s = Math.sin, T = t + ph;
  switch (anim) {
    case "walk": { const w = s(T * 9); p.ll[0] = w * 0.65; p.rl[0] = -w * 0.65; p.la[0] = -w * 0.55; p.ra[0] = w * 0.55; p.y = Math.abs(s(T * 9)) * 0.09; break; }
    case "run": { const w = s(T * 15); p.ll[0] = w * 1.05; p.rl[0] = -w * 1.05; p.la[0] = -w * 1.2; p.ra[0] = w * 1.2; p.y = Math.abs(w) * 0.18; p.rx = 0.22; break; }
    case "talk": p.ra = [-0.5 - 0.35 * Math.max(0, s(T * 3.1)), 0, -0.25]; p.la = [-0.15 - 0.15 * Math.max(0, s(T * 2.3 + 1)), 0, 0.15]; p.ry = s(T * 0.9) * 0.08; p.hx = s(T * 2.2) * 0.05; p.y = Math.abs(s(T * 3)) * 0.02; break;
    case "wave": p.ra = [0, 0, -2.6 + s(T * 10) * 0.35]; p.hy = 0.1; break;
    case "cheer": p.la = [-2.95 + s(T * 12) * 0.2, 0, 0.2]; p.ra = [-2.95 - s(T * 12) * 0.2, 0, -0.2]; p.y = Math.abs(s(T * 6)) * 0.7; p.ll[0] = -0.3 * Math.abs(s(T * 6)); p.rl[0] = -0.3 * Math.abs(s(T * 6)); break;
    case "dance": { const w = s(T * 7); p.la = [-1.5 - w * 1.2, 0, 0.4]; p.ra = [-1.5 + w * 1.2, 0, -0.4]; p.ry = s(T * 3.5) * 0.5; p.y = Math.abs(w) * 0.2; p.ll[2] = w * 0.25; p.rl[2] = w * 0.25; p.rz = w * 0.1; break; }
    case "point": p.ra = [-1.55, 0, -0.05]; p.la = [-0.1, 0, 0.1]; p.hy = 0.05; break;
    case "think": p.ra = [-2.25, 0.4, -0.5]; p.la = [-0.6, 0, 0.6]; p.hx = 0.12; p.hy = s(T * 1.2) * 0.25; break;
    case "scared": p.la = [-1.9, 0, 0.5]; p.ra = [-1.9, 0, -0.5]; p.rx = -0.18; p.rz = s(T * 40) * 0.04; p.y = 0.05 + Math.abs(s(T * 20)) * 0.05; break;
    case "flail": p.la = [-2 + s(T * 22) * 1.2, 0, 0.6]; p.ra = [-2 - s(T * 21) * 1.2, 0, -0.6]; p.ll[0] = s(T * 20) * 0.7; p.rl[0] = -s(T * 20) * 0.7; p.rz = s(T * 7) * 0.3; break;
    case "fly": p.la = [0, 0, 1.5]; p.ra = [0, 0, -1.5]; p.rx = 1.25; p.ll[0] = 0.15; p.rl[0] = 0.25; p.y = s(T * 2.5) * 0.3; break;
    case "superman": p.la = [-3.05, 0, 0.1]; p.ra = [-3.05, 0, -0.1]; p.rx = 1.35; p.y = s(T * 3) * 0.2; break;
    case "jump": p.la = [-2.7, 0, 0.5]; p.ra = [-2.7, 0, -0.5]; p.ll[0] = -0.5; p.rl[0] = 0.3; break;
    case "sit": p.ll[0] = -1.5; p.rl[0] = -1.5; p.y = -0.6; p.la[0] = -0.5; p.ra[0] = -0.5; break;
    case "crouch": p.ll[0] = -1.2; p.rl[0] = -1.2; p.y = -0.75; p.rx = 0.35; p.la[0] = -1.2; p.ra[0] = -1.2; p.hy = s(T * 2) * 0.4; break;
    case "grab": p.la = [-1.45, 0, 0.12]; p.ra = [-1.45, 0, -0.12]; p.rx = 0.08; break;
    case "push": { const w = s(T * 9); p.la = [-1.5, 0, 0.1]; p.ra = [-1.5, 0, -0.1]; p.rx = 0.35; p.ll[0] = w * 0.5; p.rl[0] = -w * 0.5; break; }
    case "swim": p.la = [T * 8, 0, 0.3]; p.ra = [T * 8 + Math.PI, 0, -0.3]; p.rx = 1.3; p.ll[0] = s(T * 12) * 0.4; p.rl[0] = -s(T * 12) * 0.4; break;
    case "stomp": { const w = s(T * 4); p.ll[0] = w * 0.5; p.rl[0] = -w * 0.5; p.la = [-1.2 - w * 0.6, 0, 0.5]; p.ra = [-1.2 + w * 0.6, 0, -0.5]; p.y = Math.abs(w) * 0.25; break; }
    case "look": p.hy = s(T * 1.6) * 0.75; p.ry = s(T * 0.8) * 0.2; break;
    case "spin": p.ry = T * 9; p.la = [0, 0, 1.4]; p.ra = [0, 0, -1.4]; break;
    case "sad": p.hx = 0.35; p.la = [0.1, 0, 0.05]; p.ra = [0.1, 0, -0.05]; break;
    case "lay": p.rx = -1.57; p.y = 0.3; p.la = [-2.8, 0, 0.4]; p.ra = [-2.8, 0, -0.4]; break;
    default: p.la[0] = s(T * 1.8) * 0.05; p.ra[0] = -s(T * 1.8) * 0.05; p.y = s(T * 2) * 0.015;
  }
  return p;
};

const Limb: React.FC<{ at: V3; rot: V3; size: V3; mat: THREE.Material; mat2?: THREE.Material; cap?: number }> = ({ at, rot, size, mat, mat2, cap = 0.25 }) => (
  <group position={at} rotation={rot}>
    <mesh geometry={BOX} material={mat} position={[0, -size[1] / 2, 0]} scale={size} castShadow />
    {mat2 ? <mesh geometry={BOX} material={mat2} position={[0, -size[1] + cap / 2 - 0.01, 0]} scale={[size[0] + 0.03, cap, size[2] + 0.03]} castShadow /> : null}
  </group>
);

export const Blocky: React.FC<{ look: Look; anim?: string; t: number; pos?: V3; ry?: number; s?: number; expr?: string; ph?: number; aura?: string }> = ({ look, anim = "idle", t, pos = [0, 0, 0], ry = 0, s = 1, expr = "happy", ph = 0, aura }) => {
  const p = pose(anim, t, ph);
  const skin = M(look.skin, look.eye ? 0.05 : 0, 0.7), shirt = M(look.shirt), pants = M(look.pants), shoes = M(look.shoes), hair = M(look.hair, 0, 0.9);
  return (
    <group position={[pos[0], pos[1] + p.y * s, pos[2]]} rotation={[0, ry + p.ry, 0]} scale={s}>
      <group rotation={[p.rx, 0, p.rz]} position={[0, 0, 0]}>
        <Limb at={[0.27, 1.2, 0]} rot={p.ll} size={[0.46, 1.2, 0.48]} mat={pants} mat2={shoes} />
        <Limb at={[-0.27, 1.2, 0]} rot={p.rl} size={[0.46, 1.2, 0.48]} mat={pants} mat2={shoes} />
        <mesh geometry={BOX} material={shirt} position={[0, 1.82, 0]} scale={[1.04, 1.25, 0.54]} castShadow />
        {look.logo ? <mesh geometry={BOX} material={M(look.logo, 0.2)} position={[0, 1.95, 0.275]} scale={[0.4, 0.4, 0.02]} rotation={[0, 0, 0.785]} /> : null}
        {look.girl ? <mesh geometry={BOX} material={shirt} position={[0, 1.15, 0]} scale={[1.12, 0.35, 0.62]} castShadow /> : null}
        <Limb at={[0.74, 2.38, 0]} rot={p.la} size={[0.42, 1.16, 0.44]} mat={shirt} mat2={skin} cap={0.32} />
        <Limb at={[-0.74, 2.38, 0]} rot={p.ra} size={[0.42, 1.16, 0.44]} mat={shirt} mat2={skin} cap={0.32} />
        <group position={[0, 2.46, 0]} rotation={[p.hx, p.hy, 0]}>
          <mesh geometry={BOX} material={headMat(look, expr)} position={[0, 0.5, 0]} scale={[0.98, 0.98, 0.98]} castShadow />
          <mesh geometry={BOX} material={hair} position={[0, 1.02, -0.04]} scale={[1.06, 0.22, 1.08]} castShadow />
          <mesh geometry={BOX} material={hair} position={[0, 0.72, -0.5]} scale={[1.06, look.girl ? 1.2 : 0.62, 0.14]} castShadow />
          {look.girl ? <mesh geometry={BOX} material={hair} position={[0, 0.25, -0.52]} scale={[0.8, 0.8, 0.14]} /> : null}
          {look.acc === "cap" ? (<>
            <mesh geometry={BOX} material={M(look.shirt)} position={[0, 1.12, 0]} scale={[1.08, 0.28, 1.08]} castShadow />
            <mesh geometry={BOX} material={M(look.shirt)} position={[0, 1.02, 0.68]} scale={[0.98, 0.08, 0.5]} castShadow />
          </>) : null}
          {look.acc === "bow" ? (<>
            <mesh geometry={BOX} material={M("#ffd23c", 0.1)} position={[0.32, 1.18, 0.05]} scale={[0.34, 0.26, 0.14]} rotation={[0, 0, 0.4]} />
            <mesh geometry={BOX} material={M("#ffd23c", 0.1)} position={[0.62, 1.18, 0.05]} scale={[0.34, 0.26, 0.14]} rotation={[0, 0, -0.4]} />
          </>) : null}
          {look.acc === "glasses" ? <mesh geometry={BOX} material={M("#111", 0, 0.3)} position={[0, 0.62, 0.5]} scale={[0.94, 0.16, 0.05]} /> : null}
          {look.acc === "beard" ? <mesh geometry={BOX} material={M("#eeeeee")} position={[0, 0.2, 0.42]} scale={[0.9, 0.42, 0.22]} /> : null}
          {look.acc === "crown" ? (<group position={[0, 1.3, 0]}>
            <mesh geometry={CYL} material={GOLD()} scale={[0.9, 0.3, 0.9]} />
            {[0, 1, 2, 3, 4].map((i) => <mesh key={i} geometry={CONE} material={GOLD()} position={[Math.sin(i * 1.256) * 0.4, 0.28, Math.cos(i * 1.256) * 0.4]} scale={[0.18, 0.3, 0.18]} />)}
          </group>) : null}
          {look.acc === "helmet" ? <mesh geometry={SPH} material={M("#e0f7ff", 0.1, 0.1, 0.2, 0.35)} position={[0, 0.55, 0]} scale={1.75} /> : null}
        </group>
        {aura ? <mesh geometry={SPH} material={M(aura, 1.2, 0.5, 0, 0.18)} position={[0, 1.8, 0]} scale={[2.6, 4.2, 2.6]} /> : null}
      </group>
    </group>
  );
};

// ---------------------------------------------------------------- pets
export const PET_KINDS = ["dog", "cat", "bunny", "dragon", "unicorn", "panda", "fox", "owl", "turtle", "slime", "penguin", "phoenix"];
const PETC: Record<string, [string, string, string]> = {
  dog: ["#c8894f", "#7a4a26", "#111"], cat: ["#9e9e9e", "#ffb6c1", "#2e7d32"], bunny: ["#ffffff", "#ffb6c1", "#111"], dragon: ["#3ddc84", "#ffeb3b", "#d32f2f"],
  unicorn: ["#ffffff", "#ff80ff", "#5e35b1"], panda: ["#ffffff", "#111111", "#111"], fox: ["#ff7a1a", "#ffffff", "#111"], owl: ["#8d6e63", "#ffcc80", "#111"],
  turtle: ["#4caf50", "#795548", "#111"], slime: ["#76ff03", "#b2ff59", "#111"], penguin: ["#263238", "#ffffff", "#111"], phoenix: ["#ff5722", "#ffeb3b", "#111"],
};
export const Pet: React.FC<{ kind: string; t: number; pos?: V3; ry?: number; s?: number; hop?: boolean; glow?: boolean }> = ({ kind, t, pos = [0, 0, 0], ry = 0, s = 1, hop = true, glow }) => {
  const [a, b, e] = PETC[kind] || PETC.dog;
  const A = M(a, glow ? 0.25 : 0.02), B = M(b, glow ? 0.3 : 0.02), E = M(e);
  const y = hop ? Math.abs(Math.sin(t * 6)) * 0.35 : 0;
  const w = Math.sin(t * 12) * 0.4;
  if (kind === "slime") {
    const sq = 1 + Math.sin(t * 6) * 0.12;
    return (<group position={[pos[0], pos[1] + y * 0.6, pos[2]]} rotation={[0, ry, 0]} scale={s}>
      <mesh geometry={BOX} material={M(a, 0.3, 0.2, 0, 0.8)} position={[0, 0.5 * sq, 0]} scale={[1.1 / sq, sq, 1.1 / sq]} castShadow />
      <mesh geometry={BOX} material={E} position={[0.22, 0.62, 0.56]} scale={[0.16, 0.22, 0.02]} />
      <mesh geometry={BOX} material={E} position={[-0.22, 0.62, 0.56]} scale={[0.16, 0.22, 0.02]} />
    </group>);
  }
  const bird = kind === "owl" || kind === "penguin" || kind === "phoenix";
  return (
    <group position={[pos[0], pos[1] + y, pos[2]]} rotation={[0, ry, 0]} scale={s}>
      {bird ? (<>
        <mesh geometry={BOX} material={A} position={[0, 0.75, 0]} scale={[0.9, 1.1, 0.8]} castShadow />
        <mesh geometry={BOX} material={B} position={[0, 0.65, 0.41]} scale={[0.6, 0.7, 0.02]} />
        <mesh geometry={BOX} material={M("#ff9800")} position={[0, 0.95, 0.5]} scale={[0.18, 0.14, 0.2]} />
        <mesh geometry={BOX} material={A} position={[0.5, 0.8, 0]} rotation={[0, 0, 0.4 + w]} scale={[0.15, 0.7, 0.6]} castShadow />
        <mesh geometry={BOX} material={A} position={[-0.5, 0.8, 0]} rotation={[0, 0, -0.4 - w]} scale={[0.15, 0.7, 0.6]} castShadow />
        <mesh geometry={BOX} material={M("#fff")} position={[0.2, 1.1, 0.41]} scale={[0.2, 0.2, 0.02]} />
        <mesh geometry={BOX} material={M("#fff")} position={[-0.2, 1.1, 0.41]} scale={[0.2, 0.2, 0.02]} />
        <mesh geometry={BOX} material={E} position={[0.2, 1.1, 0.42]} scale={[0.1, 0.12, 0.02]} />
        <mesh geometry={BOX} material={E} position={[-0.2, 1.1, 0.42]} scale={[0.1, 0.12, 0.02]} />
      </>) : (<>
        <mesh geometry={BOX} material={A} position={[0, 0.6, 0]} scale={[0.75, 0.6, kind === "turtle" ? 1.0 : 1.15]} castShadow />
        {kind === "turtle" ? <mesh geometry={SPH} material={B} position={[0, 0.85, 0]} scale={[1.1, 0.6, 1.3]} castShadow /> : null}
        {kind === "panda" ? <mesh geometry={BOX} material={B} position={[0, 0.62, 0]} scale={[0.78, 0.4, 0.5]} /> : null}
        {[[0.25, 0.4], [-0.25, 0.4], [0.25, -0.4], [-0.25, -0.4]].map(([x, z], i) => (
          <mesh key={i} geometry={BOX} material={kind === "panda" ? B : A} position={[x, 0.17, z]} rotation={[(i % 2 ? w : -w) * 0.6, 0, 0]} scale={[0.2, 0.36, 0.2]} castShadow />
        ))}
        <group position={[0, 1.05, 0.55]}>
          <mesh geometry={BOX} material={A} scale={[0.7, 0.65, 0.6]} castShadow />
          <mesh geometry={BOX} material={M("#fff")} position={[0.17, 0.08, 0.3]} scale={[0.18, 0.2, 0.02]} />
          <mesh geometry={BOX} material={M("#fff")} position={[-0.17, 0.08, 0.3]} scale={[0.18, 0.2, 0.02]} />
          <mesh geometry={BOX} material={E} position={[0.17, 0.06, 0.31]} scale={[0.1, 0.13, 0.02]} />
          <mesh geometry={BOX} material={E} position={[-0.17, 0.06, 0.31]} scale={[0.1, 0.13, 0.02]} />
          <mesh geometry={BOX} material={kind === "panda" ? E : M("#3a2a2a")} position={[0, -0.12, 0.33]} scale={[0.14, 0.1, 0.04]} />
          {kind === "bunny" ? (<>
            <mesh geometry={BOX} material={A} position={[0.15, 0.62, -0.05]} scale={[0.14, 0.7, 0.1]} />
            <mesh geometry={BOX} material={A} position={[-0.15, 0.62, -0.05]} scale={[0.14, 0.7, 0.1]} />
          </>) : (<>
            <mesh geometry={kind === "cat" || kind === "fox" ? CONE : BOX} material={kind === "panda" ? B : B} position={[0.22, 0.42, 0]} scale={[0.18, 0.26, 0.16]} />
            <mesh geometry={kind === "cat" || kind === "fox" ? CONE : BOX} material={kind === "panda" ? B : B} position={[-0.22, 0.42, 0]} scale={[0.18, 0.26, 0.16]} />
          </>)}
          {kind === "unicorn" ? <mesh geometry={CONE} material={GOLD()} position={[0, 0.55, 0.15]} rotation={[0.4, 0, 0]} scale={[0.12, 0.5, 0.12]} /> : null}
          {kind === "dragon" ? <mesh geometry={BOX} material={B} position={[0, 0.4, -0.1]} scale={[0.1, 0.3, 0.5]} /> : null}
        </group>
        {kind === "dragon" ? (<>
          <mesh geometry={BOX} material={B} position={[0.55, 1.0, 0]} rotation={[0, 0, 0.5 + w]} scale={[0.8, 0.08, 0.6]} castShadow />
          <mesh geometry={BOX} material={B} position={[-0.55, 1.0, 0]} rotation={[0, 0, -0.5 - w]} scale={[0.8, 0.08, 0.6]} castShadow />
        </>) : null}
        <mesh geometry={BOX} material={kind === "fox" ? B : A} position={[0, 0.8, -0.65]} rotation={[0.6 + w * 0.5, w, 0]} scale={[0.14, 0.14, 0.5]} />
      </>)}
      {glow ? <pointLight color={a} intensity={6} distance={5} position={[0, 1, 0]} /> : null}
    </group>
  );
};
