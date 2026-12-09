import React, { useMemo } from "react";
import * as THREE from "three";
import { BOX, SPH, CYL, CONE, PYR, OCT, M, GOLD, canvasTex, h2, hs } from "./lib";
import { Blocky, npcLook } from "./Blocky";

type Biome = {
  g: [string, string]; path?: string; sky: [string, string]; fog: [string, number, number]; sun: number; hemi: number; night?: boolean;
  props: [string, number][]; water?: [string, number]; indoor?: [string, string]; stars?: boolean; land?: string; maze?: boolean; npc?: number;
};
export const BIOMES: Record<string, Biome> = {
  town: { g: ["#7ad65c", "#6ecb50"], path: "#b8bec6", sky: ["#2fa8ff", "#d8f3ff"], fog: ["#cdeeff", 60, 190], sun: 2.6, hemi: 1.1, land: "school", npc: 0.04,
    props: [["house", 0.16], ["tree", 0.2], ["bush", 0.1], ["lamp", 0.05], ["flower", 0.1], ["block", 0.03]] },
  school: { g: ["#7ad65c", "#6ecb50"], path: "#c9b8a0", sky: ["#45b3ff", "#e6f7ff"], fog: ["#d6f1ff", 60, 190], sun: 2.6, hemi: 1.1, land: "school", npc: 0.05,
    props: [["tree", 0.22], ["bush", 0.14], ["bench", 0.06], ["flower", 0.1], ["lamp", 0.05]] },
  forest: { g: ["#4fa83d", "#469a35"], path: "#9c7a54", sky: ["#58c4ff", "#e9fbff"], fog: ["#cfe9d8", 40, 150], sun: 2.3, hemi: 1.0, land: "mountain",
    props: [["tree", 0.3], ["pine", 0.22], ["mushroom", 0.08], ["rock", 0.06], ["bush", 0.12]] },
  desert: { g: ["#f3d38a", "#ebc877"], path: "#d6ae66", sky: ["#3fb9ff", "#fff1c9"], fog: ["#fff0cf", 70, 210], sun: 3.0, hemi: 1.1, land: "pyramid",
    props: [["cactus", 0.14], ["rock", 0.08], ["skull", 0.02], ["bush", 0.03]] },
  snow: { g: ["#f7fbff", "#e8f1fa"], path: "#c6dcef", sky: ["#7cc3ff", "#f2f9ff"], fog: ["#eef6ff", 45, 160], sun: 2.2, hemi: 1.15, land: "mountain",
    props: [["snowpine", 0.26], ["snowman", 0.05], ["rock", 0.04], ["ice", 0.06]] },
  lava: { g: ["#3d2b2b", "#332323"], path: "#544040", sky: ["#2a0606", "#ff6a3d"], fog: ["#5a1d0e", 35, 140], sun: 1.6, hemi: 0.6, water: ["#ff5a14", 1], land: "volcano",
    props: [["lavapool", 0.16], ["rock", 0.14], ["redcrystal", 0.07], ["deadtree", 0.04]] },
  candy: { g: ["#ffb6dc", "#ffc8e6"], path: "#ffffff", sky: ["#ff8fd0", "#fff1fb"], fog: ["#ffe4f4", 55, 180], sun: 2.4, hemi: 1.2, land: "cake",
    props: [["lollipop", 0.15], ["gumdrop", 0.13], ["cane", 0.08], ["donut", 0.05]] },
  space: { g: ["#9a9a9a", "#8c8c8c"], path: "#b5b5b5", sky: ["#04010d", "#1c0a40"], fog: ["#0c0620", 70, 220], sun: 2.2, hemi: 0.45, stars: true, night: true, land: "planet",
    props: [["crater", 0.14], ["rock", 0.08], ["purplecrystal", 0.06], ["flagpole", 0.01]] },
  beach: { g: ["#f7e3a6", "#f1da95"], path: "#e9cf86", sky: ["#2fb2ff", "#e3f8ff"], fog: ["#d7f3ff", 60, 200], sun: 2.8, hemi: 1.1, water: ["#1fa8f0", 0], land: "lighthouse",
    props: [["palm", 0.16], ["rock", 0.04], ["umbrella", 0.05], ["crate", 0.03]] },
  pirate: { g: ["#f2dc9b", "#ead28a"], path: "#d8bd78", sky: ["#3ab0f5", "#fff3d6"], fog: ["#e7f4ff", 60, 200], sun: 2.7, hemi: 1.05, water: ["#158bd6", 0], land: "ship",
    props: [["palm", 0.18], ["barrel", 0.07], ["crate", 0.07], ["rock", 0.05]] },
  cave: { g: ["#4a4352", "#403947"], path: "#5a5266", sky: ["#0e0b14", "#251d33"], fog: ["#120e1a", 20, 90], sun: 1.0, hemi: 0.95, night: true, land: "none",
    props: [["crystal", 0.16], ["rock", 0.22], ["glowshroom", 0.08]] },
  sky: { g: ["#ffffff", "#eef5ff"], path: "#fff7c9", sky: ["#6ccfff", "#ffffff"], fog: ["#e8f7ff", 55, 180], sun: 2.6, hemi: 1.3, land: "rainbow",
    props: [["cloud", 0.18], ["island", 0.08], ["block", 0.03]] },
  maze: { g: ["#7cc95a", "#71be50"], path: "#d9c48f", sky: ["#3fb0ff", "#e1f6ff"], fog: ["#d4f0ff", 50, 170], sun: 2.6, hemi: 1.1, maze: true, land: "none", props: [] },
  hall: { g: ["#e9e9e9", "#d7d7d7"], sky: ["#cfe8ff", "#ffffff"], fog: ["#f3f6fa", 40, 120], sun: 1.6, hemi: 1.3, indoor: ["#9fd0f5", "#fafafa"], land: "none",
    props: [["locker", 0.32], ["desk", 0.1], ["plant", 0.06], ["block", 0.02]] },
  toystore: { g: ["#ffffff", "#ffd8ea"], sky: ["#fff3e0", "#ffffff"], fog: ["#fff3e6", 45, 130], sun: 1.6, hemi: 1.35, indoor: ["#ffcc80", "#fff8e1"], land: "none",
    props: [["shelf", 0.24], ["toyblock", 0.12], ["teddy", 0.06], ["ball", 0.08], ["robot", 0.04]] },
  city: { g: ["#3e3e4a", "#373741"], path: "#26262c", sky: ["#070b26", "#3b2a6b"], fog: ["#1b1638", 50, 170], sun: 0.9, hemi: 0.55, night: true, stars: true, land: "none", npc: 0.03,
    props: [["building", 0.38], ["lamp", 0.12], ["car", 0.04]] },
  arena: { g: ["#6fcf50", "#64c246"], path: "#d84a2b", sky: ["#2aa4ff", "#e3f6ff"], fog: ["#d6f1ff", 60, 200], sun: 2.8, hemi: 1.1, land: "stadium", npc: 0.05,
    props: [["stands", 0.22], ["flag", 0.08], ["cone", 0.05]] },
};

const ground = (a: string, b: string, path: boolean) => canvasTex(`gr|${a}|${b}|${path}`, 64, 64, (g) => {
  for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { g.fillStyle = (i + j) % 2 ? b : a; g.fillRect(i * 32, j * 32, 32, 32); }
  g.fillStyle = "rgba(0,0,0,0.07)";
  for (let i = 0; i < 2; i++) { g.fillRect(i * 32, 0, 2, 64); g.fillRect(0, i * 32, 64, 2); }
  g.fillStyle = "rgba(255,255,255,0.08)";
  for (let k = 0; k < 24; k++) g.fillRect((k * 37) % 62, (k * 53) % 62, 2, 2);
}, [path ? 2 : 100, 100]);

const skyGeo = new Map<string, THREE.BufferGeometry>();
const SkyDome: React.FC<{ top: string; bot: string }> = ({ top, bot }) => {
  const geo = useMemo(() => {
    const k = top + bot;
    let g = skyGeo.get(k);
    if (!g) {
      g = new THREE.SphereGeometry(420, 32, 20);
      const p = g.attributes.position, c = new THREE.Color(), A = new THREE.Color(top), B = new THREE.Color(bot), cols: number[] = [];
      for (let i = 0; i < p.count; i++) { const y = p.getY(i) / 420; c.copy(B).lerp(A, Math.pow(Math.max(0, y), 0.6)); if (y < 0) c.copy(B); cols.push(c.r, c.g, c.b); }
      g.setAttribute("color", new THREE.Float32BufferAttribute(cols, 3));
      skyGeo.set(k, g);
    }
    return g;
  }, [top, bot]);
  return <mesh geometry={geo}><meshBasicMaterial vertexColors side={THREE.BackSide} fog={false} depthWrite={false} /></mesh>;
};
let starGeo: THREE.BufferGeometry | null = null;
const Stars = () => {
  if (!starGeo) {
    const a: number[] = [];
    for (let i = 0; i < 1400; i++) { const u = h2(i, 1, 7) * 2 - 1, th = h2(i, 2, 7) * 6.283, r = 380, s = Math.sqrt(1 - u * u); a.push(Math.cos(th) * s * r, Math.abs(u) * r * 0.9 + 10, Math.sin(th) * s * r); }
    starGeo = new THREE.BufferGeometry(); starGeo.setAttribute("position", new THREE.Float32BufferAttribute(a, 3));
  }
  return <points geometry={starGeo}><pointsMaterial color="#ffffff" size={2.2} sizeAttenuation={false} fog={false} /></points>;
};

// ---------------------------------------------------------------- prop library (local coords, base at y=0)
const P: Record<string, (r: (k: number) => number, t: number) => React.ReactNode> = {
  tree: (r) => { const h = 2.5 + r(1) * 2, c = ["#3fae49", "#58c24a", "#2e9a43", "#7bc950"][Math.floor(r(2) * 4)]; return (<>
    <mesh geometry={BOX} material={M("#7b5233")} position={[0, h / 2, 0]} scale={[0.9, h, 0.9]} castShadow />
    <mesh geometry={BOX} material={M(c)} position={[0, h + 1.2, 0]} scale={[3.6, 2.6, 3.6]} castShadow />
    <mesh geometry={BOX} material={M(c)} position={[0, h + 2.9, 0]} scale={[2.2, 1.2, 2.2]} castShadow /></>); },
  deadtree: (r) => (<><mesh geometry={BOX} material={M("#2b1d18")} position={[0, 2, 0]} scale={[0.6, 4, 0.6]} castShadow />
    <mesh geometry={BOX} material={M("#2b1d18")} position={[0.8, 3.2, 0]} rotation={[0, 0, -0.8]} scale={[0.35, 2, 0.35]} castShadow /></>),
  pine: (r) => (<><mesh geometry={BOX} material={M("#6b4429")} position={[0, 1, 0]} scale={[0.7, 2, 0.7]} castShadow />
    {[0, 1, 2].map((i) => <mesh key={i} geometry={CONE} material={M("#2f7d3a")} position={[0, 2.6 + i * 1.5, 0]} scale={[3.6 - i * 0.9, 2.4, 3.6 - i * 0.9]} castShadow />)}</>),
  snowpine: (r) => (<><mesh geometry={BOX} material={M("#6b4429")} position={[0, 1, 0]} scale={[0.7, 2, 0.7]} castShadow />
    {[0, 1, 2].map((i) => <mesh key={i} geometry={CONE} material={M(i === 2 ? "#ffffff" : "#2f6d4a")} position={[0, 2.6 + i * 1.5, 0]} scale={[3.6 - i * 0.9, 2.4, 3.6 - i * 0.9]} castShadow />)}
    <mesh geometry={CONE} material={M("#ffffff")} position={[0, 3.1, 0]} scale={[3.7, 0.5, 3.7]} /></>),
  house: (r) => { const c = ["#ff8a65", "#ffd54f", "#90caf9", "#ce93d8", "#a5d6a7", "#ffffff"][Math.floor(r(3) * 6)], roof = ["#c62828", "#5d4037", "#1565c0", "#37474f"][Math.floor(r(4) * 4)], w = 5 + r(5) * 2; return (<>
    <mesh geometry={BOX} material={M(c)} position={[0, 2.2, 0]} scale={[w, 4.4, 5]} castShadow receiveShadow />
    <mesh geometry={PYR} material={M(roof)} position={[0, 5.6, 0]} rotation={[0, 0.785, 0]} scale={[w * 1.05, 2.6, 5.6]} castShadow />
    <mesh geometry={BOX} material={M("#6d4c41")} position={[0, 1.1, 2.52]} scale={[1.2, 2.2, 0.1]} />
    <mesh geometry={BOX} material={M("#fff59d", 0.6)} position={[-w / 4 - 0.3, 2.8, 2.52]} scale={[1.1, 1.1, 0.1]} />
    <mesh geometry={BOX} material={M("#fff59d", 0.6)} position={[w / 4 + 0.3, 2.8, 2.52]} scale={[1.1, 1.1, 0.1]} />
    <mesh geometry={BOX} material={M("#9e9e9e")} position={[w / 3, 6.4, -1]} scale={[0.7, 1.6, 0.7]} castShadow /></>); },
  bush: (r) => <mesh geometry={BOX} material={M(r(1) > 0.5 ? "#4caf50" : "#66bb6a")} position={[0, 0.7, 0]} scale={[1.8, 1.4, 1.8]} castShadow />,
  flower: (r) => (<><mesh geometry={BOX} material={M("#2e7d32")} position={[0, 0.4, 0]} scale={[0.12, 0.8, 0.12]} />
    <mesh geometry={BOX} material={M(["#ff4081", "#ffeb3b", "#ffffff", "#7c4dff"][Math.floor(r(2) * 4)], 0.15)} position={[0, 0.9, 0]} scale={[0.5, 0.35, 0.5]} /></>),
  lamp: (r, t) => (<><mesh geometry={BOX} material={M("#37474f")} position={[0, 2.5, 0]} scale={[0.25, 5, 0.25]} castShadow />
    <mesh geometry={BOX} material={M("#fff3b0", 2)} position={[0, 5.1, 0]} scale={[0.7, 0.5, 0.7]} /></>),
  block: (r) => <mesh geometry={BOX} material={M(["#ff5252", "#448aff", "#ffd740", "#69f0ae", "#e040fb"][Math.floor(r(2) * 5)])} position={[0, 0.75, 0]} rotation={[0, r(3) * 3, 0]} scale={1.5} castShadow />,
  bench: () => (<><mesh geometry={BOX} material={M("#8d6e63")} position={[0, 0.8, 0]} scale={[3, 0.25, 1]} castShadow /><mesh geometry={BOX} material={M("#8d6e63")} position={[0, 1.4, -0.45]} scale={[3, 0.9, 0.15]} castShadow />
    <mesh geometry={BOX} material={M("#424242")} position={[1.2, 0.4, 0]} scale={[0.15, 0.8, 0.9]} /><mesh geometry={BOX} material={M("#424242")} position={[-1.2, 0.4, 0]} scale={[0.15, 0.8, 0.9]} /></>),
  rock: (r) => (<><mesh geometry={BOX} material={M("#8a8f96")} position={[0, 0.6, 0]} rotation={[0, r(1) * 3, 0.1]} scale={[2 + r(2), 1.3, 1.8]} castShadow />
    <mesh geometry={BOX} material={M("#9ea3aa")} position={[0.5, 1.2, 0.2]} rotation={[0.2, r(3), 0]} scale={[1.1, 0.9, 1]} castShadow /></>),
  mushroom: (r) => (<><mesh geometry={CYL} material={M("#fff8e1")} position={[0, 0.8, 0]} scale={[0.6, 1.6, 0.6]} castShadow />
    <mesh geometry={SPH} material={M("#e53935")} position={[0, 1.7, 0]} scale={[2.2, 1.3, 2.2]} castShadow />
    <mesh geometry={BOX} material={M("#ffffff")} position={[0.4, 2.2, 0.5]} scale={0.3} /></>),
  glowshroom: (r) => (<><mesh geometry={CYL} material={M("#d1c4e9")} position={[0, 0.7, 0]} scale={[0.4, 1.4, 0.4]} />
    <mesh geometry={SPH} material={M("#18ffff", 1.4)} position={[0, 1.5, 0]} scale={[1.6, 0.9, 1.6]} /></>),
  cactus: (r) => (<><mesh geometry={BOX} material={M("#43a047")} position={[0, 1.8, 0]} scale={[0.9, 3.6, 0.9]} castShadow />
    <mesh geometry={BOX} material={M("#43a047")} position={[0.8, 2.3, 0]} scale={[0.7, 0.5, 0.6]} castShadow /><mesh geometry={BOX} material={M("#43a047")} position={[1.0, 2.9, 0]} scale={[0.5, 1.4, 0.5]} castShadow />
    <mesh geometry={BOX} material={M("#43a047")} position={[-0.8, 1.6, 0]} scale={[0.7, 0.5, 0.6]} castShadow /><mesh geometry={BOX} material={M("#43a047")} position={[-1.0, 2.1, 0]} scale={[0.5, 1.2, 0.5]} castShadow /></>),
  skull: () => <mesh geometry={BOX} material={M("#f5f5f5")} position={[0, 0.4, 0]} scale={[0.9, 0.8, 0.9]} castShadow />,
  snowman: () => (<>{[[1.1, 0.9], [0.8, 2.3], [0.6, 3.4]].map(([s, y], i) => <mesh key={i} geometry={SPH} material={M("#ffffff")} position={[0, y, 0]} scale={s * 2} castShadow />)}
    <mesh geometry={CONE} material={M("#ff9800")} position={[0, 3.4, 0.7]} rotation={[1.57, 0, 0]} scale={[0.25, 0.7, 0.25]} />
    <mesh geometry={CYL} material={M("#212121")} position={[0, 4.2, 0]} scale={[0.9, 0.9, 0.9]} /></>),
  ice: (r) => <mesh geometry={OCT} material={M("#b3e5fc", 0.4, 0.1, 0.2, 0.85)} position={[0, 1.4, 0]} rotation={[0, r(1) * 3, 0.2]} scale={[1.2, 2.8, 1.2]} castShadow />,
  lavapool: (r, t) => <mesh geometry={BOX} material={M("#ff6d00", 1.6 + Math.sin(t * 3 + r(1) * 6) * 0.3)} position={[0, 0.06, 0]} scale={[3 + r(2) * 2, 0.12, 2.5 + r(3) * 2]} />,
  redcrystal: (r) => (<><mesh geometry={OCT} material={M("#ff1744", 1.2)} position={[0, 1.5, 0]} rotation={[0, r(1) * 3, 0.15]} scale={[1, 3, 1]} /></>),
  crystal: (r) => { const c = ["#00e5ff", "#d500f9", "#76ff03", "#ffea00"][Math.floor(r(1) * 4)]; return (<>
    {[0, 1, 2].map((i) => <mesh key={i} geometry={OCT} material={M(c, 1.3, 0.1)} position={[(i - 1) * 0.7, 1.2 + (i % 2) * 0.6, 0]} rotation={[0, i, (i - 1) * 0.35]} scale={[0.8, 2.6 - (i % 2) * 0.6, 0.8]} />)}</>); },
  purplecrystal: (r) => (<><mesh geometry={OCT} material={M("#b388ff", 1.3)} position={[0, 1.4, 0]} rotation={[0, r(1) * 3, 0.2]} scale={[1, 2.8, 1]} /></>),
  crater: (r) => (<><mesh geometry={CYL} material={M("#7b7b7b")} position={[0, 0.1, 0]} scale={[4 + r(1) * 2, 0.3, 4 + r(1) * 2]} receiveShadow /><mesh geometry={CYL} material={M("#666666")} position={[0, 0.2, 0]} scale={[3 + r(1) * 1.5, 0.12, 3 + r(1) * 1.5]} /></>),
  flagpole: () => (<><mesh geometry={BOX} material={M("#eeeeee")} position={[0, 3, 0]} scale={[0.15, 6, 0.15]} /><mesh geometry={BOX} material={M("#ff1744")} position={[1.1, 5.2, 0]} scale={[2, 1.3, 0.05]} /></>),
  lollipop: (r) => (<><mesh geometry={BOX} material={M("#ffffff")} position={[0, 2, 0]} scale={[0.25, 4, 0.25]} castShadow />
    <mesh geometry={CYL} material={M(["#ff4081", "#40c4ff", "#ffea00", "#b2ff59"][Math.floor(r(1) * 4)], 0.2)} position={[0, 4.5, 0]} rotation={[1.57, 0, 0]} scale={[2.4, 0.4, 2.4]} castShadow /></>),
  gumdrop: (r) => <mesh geometry={CONE} material={M(["#ff5252", "#69f0ae", "#ffd740", "#e040fb", "#40c4ff"][Math.floor(r(1) * 5)], 0.25, 0.3)} position={[0, 0.9, 0]} scale={[2, 1.8, 2]} castShadow />,
  cane: () => (<>{[0, 1, 2, 3, 4, 5].map((i) => <mesh key={i} geometry={BOX} material={M(i % 2 ? "#ffffff" : "#e53935")} position={[0, 0.5 + i, 0]} scale={[0.5, 1, 0.5]} castShadow />)}
    <mesh geometry={BOX} material={M("#e53935")} position={[0.6, 6, 0]} scale={[1.5, 0.5, 0.5]} castShadow /></>),
  donut: (r) => <mesh position={[0, 1.2, 0]} rotation={[0.3, r(1) * 3, 0]} castShadow><torusGeometry args={[1, 0.5, 12, 24]} /><meshStandardMaterial color={["#ff80ab", "#8d6e63", "#ffe082"][Math.floor(r(2) * 3)]} /></mesh>,
  palm: (r) => (<><group rotation={[0, 0, 0.15]}>{[0, 1, 2, 3, 4].map((i) => <mesh key={i} geometry={BOX} material={M(i % 2 ? "#a1887f" : "#8d6e63")} position={[i * 0.12, 0.6 + i * 1.1, 0]} scale={[0.6, 1.1, 0.6]} castShadow />)}</group>
    {[0, 1, 2, 3, 4].map((i) => <mesh key={i} geometry={BOX} material={M("#43a047")} position={[0.9 + Math.cos(i * 1.26) * 1.4, 5.7, Math.sin(i * 1.26) * 1.4]} rotation={[0, -i * 1.26, -0.4]} scale={[3, 0.15, 0.9]} castShadow />)}</>),
  umbrella: (r) => (<><mesh geometry={BOX} material={M("#eeeeee")} position={[0, 1.6, 0]} scale={[0.15, 3.2, 0.15]} /><mesh geometry={CONE} material={M(r(1) > 0.5 ? "#ff5252" : "#40c4ff")} position={[0, 3.4, 0]} scale={[3.5, 1, 3.5]} castShadow /></>),
  crate: () => <mesh geometry={BOX} material={M("#a1744a")} position={[0, 0.8, 0]} scale={1.6} castShadow />,
  barrel: () => (<><mesh geometry={CYL} material={M("#8d5a2b")} position={[0, 0.9, 0]} scale={[1.3, 1.8, 1.3]} castShadow /><mesh geometry={CYL} material={M("#424242")} position={[0, 0.9, 0]} scale={[1.34, 0.15, 1.34]} /></>),
  cloud: (r) => (<group position={[0, 1 + r(1) * 3, 0]}>{[0, 1, 2, 3].map((i) => <mesh key={i} geometry={BOX} material={M("#ffffff", 0.15)} position={[(i - 1.5) * 1.3, (i % 2) * 0.6, (i % 3) * 0.4]} scale={[2, 1.4 + (i % 2) * 0.5, 2]} castShadow />)}</group>),
  island: (r) => (<group position={[0, 2 + r(1) * 4, 0]}>
    <mesh geometry={BOX} material={M("#6ccf4e")} scale={[5, 1, 5]} castShadow /><mesh geometry={PYR} material={M("#795548")} position={[0, -2, 0]} rotation={[Math.PI, 0.785, 0]} scale={[6, 3, 6]} castShadow />
    <mesh geometry={BOX} material={M("#7b5233")} position={[0, 1.5, 0]} scale={[0.6, 2, 0.6]} castShadow /><mesh geometry={BOX} material={M("#43a047")} position={[0, 3, 0]} scale={[2.2, 1.6, 2.2]} castShadow /></group>),
  locker: (r) => (<>{[0, 1, 2].map((i) => <mesh key={i} geometry={BOX} material={M(["#1e88e5", "#e53935", "#43a047", "#fb8c00"][Math.floor(r(1) * 4)], 0, 0.5, 0.3)} position={[(i - 1) * 1.05, 2.2, 0]} scale={[1, 4.4, 1]} castShadow />)}
    {[0, 1, 2].map((i) => <mesh key={"v" + i} geometry={BOX} material={M("#263238")} position={[(i - 1) * 1.05, 3.6, 0.51]} scale={[0.6, 0.08, 0.02]} />)}</>),
  desk: () => (<><mesh geometry={BOX} material={M("#c8a165")} position={[0, 1.4, 0]} scale={[2.4, 0.2, 1.4]} castShadow />{[[-1, -0.5], [1, -0.5], [-1, 0.5], [1, 0.5]].map(([x, z], i) => <mesh key={i} geometry={BOX} material={M("#616161")} position={[x, 0.7, z]} scale={[0.12, 1.4, 0.12]} />)}
    <mesh geometry={BOX} material={M("#ff7043")} position={[0.4, 1.65, 0]} scale={[0.8, 0.3, 0.6]} /></>),
  plant: () => (<><mesh geometry={CYL} material={M("#8d6e63")} position={[0, 0.5, 0]} scale={[1, 1, 1]} castShadow /><mesh geometry={SPH} material={M("#43a047")} position={[0, 1.6, 0]} scale={[1.6, 1.8, 1.6]} castShadow /></>),
  shelf: (r) => (<><mesh geometry={BOX} material={M("#8d6e63")} position={[0, 3, 0]} scale={[4, 6, 1.4]} castShadow />
    {[0, 1, 2].map((k) => [0, 1, 2, 3].map((i) => <mesh key={k * 4 + i} geometry={i % 2 ? SPH : BOX} material={M(["#ff4081", "#40c4ff", "#ffea00", "#69f0ae", "#e040fb"][(i + k + Math.floor(r(1) * 5)) % 5], 0.15)} position={[-1.4 + i * 0.95, 1.3 + k * 1.8, 0.75]} scale={0.7} />))}</>),
  toyblock: (r) => (<>{[0, 1, 2].map((i) => <mesh key={i} geometry={BOX} material={M(["#ff5252", "#448aff", "#ffd740", "#69f0ae"][(i + Math.floor(r(1) * 4)) % 4])} position={[(i % 2) * 0.4, 0.8 + i * 1.6, 0]} rotation={[0, i * 0.4, 0]} scale={1.6} castShadow />)}</>),
  teddy: () => (<><mesh geometry={SPH} material={M("#a1887f")} position={[0, 1.6, 0]} scale={[2.6, 3, 2.2]} castShadow /><mesh geometry={SPH} material={M("#a1887f")} position={[0, 3.8, 0.2]} scale={2} castShadow />
    <mesh geometry={SPH} material={M("#8d6e63")} position={[0.7, 4.7, 0]} scale={0.8} /><mesh geometry={SPH} material={M("#8d6e63")} position={[-0.7, 4.7, 0]} scale={0.8} />
    <mesh geometry={BOX} material={M("#111")} position={[0.35, 4, 1.15]} scale={0.2} /><mesh geometry={BOX} material={M("#111")} position={[-0.35, 4, 1.15]} scale={0.2} /><mesh geometry={BOX} material={M("#e53935")} position={[0, 3, 1.1]} scale={[1.2, 0.35, 0.2]} /></>),
  ball: (r) => <mesh geometry={SPH} material={M(["#ff5252", "#448aff", "#ffd740"][Math.floor(r(1) * 3)], 0.1, 0.3)} position={[0, 1, 0]} scale={2} castShadow />,
  robot: () => (<><mesh geometry={BOX} material={M("#b0bec5", 0, 0.3, 0.6)} position={[0, 1.8, 0]} scale={[1.6, 2, 1.2]} castShadow /><mesh geometry={BOX} material={M("#90a4ae", 0, 0.3, 0.6)} position={[0, 3.3, 0]} scale={[1.2, 1, 1]} castShadow />
    <mesh geometry={BOX} material={M("#00e5ff", 2)} position={[0, 3.35, 0.51]} scale={[0.8, 0.2, 0.02]} /><mesh geometry={BOX} material={M("#607d8b")} position={[0.4, 0.4, 0]} scale={[0.4, 0.8, 0.4]} /><mesh geometry={BOX} material={M("#607d8b")} position={[-0.4, 0.4, 0]} scale={[0.4, 0.8, 0.4]} /></>),
  building: (r) => { const h = 10 + r(1) * 22, w = 6 + r(2) * 3, c = ["#37474f", "#455a64", "#4e342e", "#283593", "#424242"][Math.floor(r(3) * 5)];
    const win = canvasTex(`win|${c}`, 64, 128, (g) => { g.fillStyle = c; g.fillRect(0, 0, 64, 128); for (let y = 4; y < 128; y += 12) for (let x = 4; x < 64; x += 12) { g.fillStyle = h2(x, y, 3) > 0.45 ? "#ffe082" : "#1a1a2a"; g.fillRect(x, y, 7, 8); } });
    return <mesh geometry={BOX} position={[0, h / 2, 0]} scale={[w, h, w]} castShadow><meshStandardMaterial map={win} emissive="#ffffff" emissiveMap={win} emissiveIntensity={0.9} /></mesh>; },
  car: (r) => { const c = ["#e53935", "#1e88e5", "#fdd835", "#ffffff"][Math.floor(r(1) * 4)]; return (<group rotation={[0, 1.57 * Math.round(r(2)), 0]}>
    <mesh geometry={BOX} material={M(c, 0, 0.3, 0.4)} position={[0, 0.8, 0]} scale={[2, 0.9, 4]} castShadow /><mesh geometry={BOX} material={M(c, 0, 0.3, 0.4)} position={[0, 1.6, -0.2]} scale={[1.8, 0.8, 2]} castShadow />
    <mesh geometry={BOX} material={M("#90caf9", 0.3, 0.1)} position={[0, 1.6, 0.82]} scale={[1.7, 0.6, 0.05]} />
    {[[-1, -1.3], [1, -1.3], [-1, 1.3], [1, 1.3]].map(([x, z], i) => <mesh key={i} geometry={CYL} material={M("#212121")} position={[x, 0.4, z]} rotation={[0, 0, 1.57]} scale={[0.8, 0.3, 0.8]} />)}
    <mesh geometry={BOX} material={M("#fff9c4", 2)} position={[0.6, 0.9, 2.01]} scale={[0.4, 0.25, 0.02]} /><mesh geometry={BOX} material={M("#fff9c4", 2)} position={[-0.6, 0.9, 2.01]} scale={[0.4, 0.25, 0.02]} /></group>); },
  stands: (r) => (<>{[0, 1, 2, 3].map((i) => <mesh key={i} geometry={BOX} material={M(i % 2 ? "#90a4ae" : "#b0bec5")} position={[0, 0.5 + i, -i * 1.2]} scale={[4.8, 1, 1.2]} castShadow />)}
    {[0, 1, 2].map((i) => <mesh key={"p" + i} geometry={BOX} material={M(["#ff5252", "#448aff", "#ffd740", "#69f0ae"][(i + Math.floor(r(1) * 4)) % 4])} position={[(i - 1) * 1.5, 2 + (i % 2), -1.2 - (i % 2) * 1.2]} scale={[0.7, 1.2, 0.5]} />)}</>),
  flag: (r, t) => (<><mesh geometry={BOX} material={M("#eeeeee")} position={[0, 3, 0]} scale={[0.15, 6, 0.15]} /><mesh geometry={BOX} material={M(["#ff1744", "#2979ff", "#ffea00"][Math.floor(r(1) * 3)])} position={[1, 5.3, 0]} rotation={[0, Math.sin(t * 3) * 0.2, 0]} scale={[2, 1.2, 0.05]} /></>),
  cone: () => (<><mesh geometry={CONE} material={M("#ff6d00")} position={[0, 0.6, 0]} scale={[0.8, 1.2, 0.8]} castShadow /><mesh geometry={BOX} material={M("#ff6d00")} position={[0, 0.05, 0]} scale={[1, 0.1, 1]} /></>),
};

const Landmark: React.FC<{ kind: string; t: number }> = ({ kind, t }) => {
  switch (kind) {
    case "school": return (<group position={[-32, 0, 34]} rotation={[0, 0.9, 0]}>
      <mesh geometry={BOX} material={M("#e57373")} position={[0, 6, 0]} scale={[26, 12, 10]} castShadow /><mesh geometry={BOX} material={M("#ef9a9a")} position={[0, 15, 0]} scale={[8, 6, 8]} castShadow />
      <mesh geometry={CYL} material={M("#ffffff", 0.4)} position={[0, 15, 4.05]} rotation={[1.57, 0, 0]} scale={[4, 0.2, 4]} /><mesh geometry={BOX} material={M("#212121")} position={[0.8, 15.4, 4.2]} rotation={[0, 0, -0.8]} scale={[0.25, 1.8, 0.05]} />
      {[-9, -4.5, 4.5, 9].map((x) => [3.5, 8].map((y) => <mesh key={x + "_" + y} geometry={BOX} material={M("#bbdefb", 0.5)} position={[x, y, 5.05]} scale={[2.6, 2.2, 0.1]} />))}
      <mesh geometry={BOX} material={M("#5d4037")} position={[0, 2, 5.05]} scale={[3.5, 4, 0.1]} /><mesh geometry={BOX} material={M("#ffd54f", 0.4)} position={[0, 10.6, 5.1]} scale={[12, 1.6, 0.1]} /></group>);
    case "mountain": return (<group position={[-60, 0, 80]}>{[[0, 0, 40, 34], [30, 10, 30, 26], [-28, 6, 34, 28]].map(([x, z, s, h], i) => (<group key={i} position={[x, 0, z]}>
      <mesh geometry={PYR} material={M("#78909c")} position={[0, h / 2, 0]} scale={[s, h, s]} /><mesh geometry={PYR} material={M("#ffffff")} position={[0, h * 0.82, 0]} scale={[s * 0.38, h * 0.36, s * 0.38]} /></group>))}</group>);
    case "pyramid": return (<group position={[-40, 0, 70]}><mesh geometry={PYR} material={M("#e8c170")} position={[0, 16, 0]} rotation={[0, 0.785, 0]} scale={[44, 32, 44]} castShadow /><mesh geometry={PYR} material={M("#dcb35e")} position={[38, 9, 20]} rotation={[0, 0.785, 0]} scale={[24, 18, 24]} /></group>);
    case "volcano": return (<group position={[-50, 0, 80]}><mesh geometry={CONE} material={M("#3e2723")} position={[0, 20, 0]} scale={[60, 40, 60]} /><mesh geometry={CYL} material={M("#ff6d00", 3)} position={[0, 40, 0]} scale={[10, 1, 10]} />
      <pointLight color="#ff6d00" intensity={200} distance={120} position={[0, 46, 0]} />{[0, 1, 2, 3, 4].map((i) => { const y = ((t * 6 + i * 9) % 45); return <mesh key={i} geometry={BOX} material={M("#ff9100", 2)} position={[Math.sin(i * 2) * y * 0.15, 40 + y, Math.cos(i) * y * 0.1]} scale={1.6} />; })}</group>);
    case "cake": return (<group position={[-36, 0, 60]}>{[0, 1, 2].map((i) => <mesh key={i} geometry={CYL} material={M(["#ff80ab", "#ffffff", "#ce93d8"][i], 0.1)} position={[0, 4 + i * 7, 0]} scale={[30 - i * 8, 8, 30 - i * 8]} castShadow />)}
      <mesh geometry={CYL} material={M("#fff59d")} position={[0, 26, 0]} scale={[1.2, 6, 1.2]} /><mesh geometry={CONE} material={M("#ffab00", 3)} position={[0, 30, 0]} scale={[1.2, 2.4, 1.2]} /></group>);
    case "planet": return (<group><mesh geometry={SPH} material={M("#ff7043", 0.35)} position={[-120, 90, 200]} scale={90} /><mesh position={[-120, 90, 200]} rotation={[1.2, 0.3, 0]}><torusGeometry args={[70, 6, 4, 64]} /><meshStandardMaterial color="#ffcc80" emissive="#ffcc80" emissiveIntensity={0.3} /></mesh>
      <mesh geometry={SPH} material={M("#4fc3f7", 0.4)} position={[150, 60, 260]} scale={40} /></group>);
    case "lighthouse": return (<group position={[30, 0, 60]}>{[0, 1, 2, 3, 4].map((i) => <mesh key={i} geometry={CYL} material={M(i % 2 ? "#e53935" : "#ffffff")} position={[0, 2.5 + i * 5, 0]} scale={[6 - i * 0.6, 5, 6 - i * 0.6]} castShadow />)}
      <mesh geometry={CYL} material={M("#fff59d", 3)} position={[0, 27, 0]} scale={[3, 3, 3]} /></group>);
    case "ship": return (<group position={[32, 0, 34]} rotation={[0, -0.5, 0]}>
      <mesh geometry={BOX} material={M("#5d4037")} position={[0, 2, 0]} scale={[8, 4, 22]} castShadow /><mesh geometry={BOX} material={M("#4e342e")} position={[0, 4.5, -8]} scale={[8, 3, 6]} castShadow />
      {[-5, 4].map((z) => (<group key={z}><mesh geometry={BOX} material={M("#3e2723")} position={[0, 12, z]} scale={[0.6, 18, 0.6]} castShadow /><mesh geometry={BOX} material={M("#fafafa")} position={[0, 13, z + 0.4]} scale={[9, 9, 0.2]} castShadow /></group>))}
      <mesh geometry={BOX} material={M("#111111")} position={[0, 21.5, 4]} scale={[3, 2, 0.1]} /><mesh geometry={BOX} material={M("#ffffff")} position={[0, 21.5, 4.08]} scale={[0.8, 0.8, 0.02]} /></group>);
    case "rainbow": return (<group position={[-20, 0, 90]}>{["#ff1744", "#ff9100", "#ffea00", "#00e676", "#2979ff", "#d500f9"].map((c, i) => (
      <mesh key={c} position={[0, 0, 0]}><torusGeometry args={[60 - i * 3, 1.5, 6, 64, Math.PI]} /><meshStandardMaterial color={c} emissive={c} emissiveIntensity={0.4} /></mesh>))}</group>);
    case "stadium": return (<group position={[0, 0, 0]}>{[-1, 1].map((sx) => <group key={sx} position={[sx * 26, 0, 20]}>{[0, 1, 2, 3, 4].map((i) => <mesh key={i} geometry={BOX} material={M(i % 2 ? "#455a64" : "#546e7a")} position={[sx * i * 1.6, 1 + i * 1.6, 0]} scale={[1.6, 2 + i * 3.2, 120]} />)}</group>)}</group>);
    default: return null;
  }
};

const segD = (px: number, pz: number, q: number[]) => {
  const [ax, az, bx, bz] = q, dx = bx - ax, dz = bz - az, L = dx * dx + dz * dz || 1;
  const u = Math.max(0, Math.min(1, ((px - ax) * dx + (pz - az) * dz) / L));
  return Math.hypot(px - ax - u * dx, pz - az - u * dz);
};
const BIG = new Set(["building", "house", "stands", "tree", "palm", "pine", "snowpine", "shelf", "deadtree", "lighthouse", "ball", "teddy", "robot", "island", "cloud"]);
export const World: React.FC<{ biome: string; fz: number; t: number; seed: number; clr?: number[][] }> = ({ biome, fz, t, seed, clr = [] }) => {
  const hidden = (x: number, z: number, rad: number) => clr.some((q) => segD(x, z, q) < rad);
  const B = BIOMES[biome] || BIOMES.town;
  const gtex = ground(B.g[0], B.g[1], false);
  gtex.offset.set(0, -fz / 4);
  const ptex = B.path ? ground(B.path, B.path === "#ffffff" ? "#ffe0f0" : shade(B.path), true) : null;
  if (ptex) ptex.offset.set(0, -fz / 4);
  const C = 5, j0 = Math.floor((fz - 50) / C), j1 = Math.floor((fz + 110) / C);
  const items: React.ReactNode[] = [];
  const tot = B.props.reduce((a, p) => a + p[1], 0);
  const ix = B.indoor ? 2 : 13;
  for (let j = j0; j <= j1; j++) for (let i = -ix; i <= ix; i++) {
    if (i === 0) continue;
    const x = i * C + (h2(i, j, seed) - 0.5) * 2, z = j * C + (h2(i, j, seed + 1) - 0.5) * 2;
    if (Math.abs(x) < 6.2) continue;
    if (B.water && x > 11) continue;
    const r = (k: number) => h2(i * 7 + k, j * 13 - k, seed + 99);
    if (B.maze) {
      if (j % 4 === 0 && Math.abs(i) < 6) continue;
      if (h2(i, j, seed + 5) < 0.72 && !hidden(x, z - fz, 4.2)) items.push(<mesh key={`${i}_${j}`} geometry={BOX} material={M(h2(i, j, 3) > 0.5 ? "#2e7d32" : "#388e3c")} position={[x - (x > 0 ? 0 : 0), 2.5, z - fz]} scale={[C, 5, C]} castShadow receiveShadow />);
      continue;
    }
    let u = h2(i, j, seed + 2);
    if (u > tot) {
      if (B.npc && u < tot + B.npc && !B.indoor) {
        const k = Math.floor(r(9) * 1000);
        if (hidden(x, z - fz, 1.4)) continue;
        items.push(<Blocky key={`n${i}_${j}`} look={npcLook(k)} anim={k % 3 === 0 ? "wave" : k % 3 === 1 ? "walk" : "idle"} t={t + k} pos={[x, 0, z - fz]} ry={r(8) * 6.28} />);
      }
      continue;
    }
    let kind = B.props[0][0];
    for (const [k, w] of B.props) { if (u < w) { kind = k; break; } u -= w; }
    const f = P[kind];
    if (!f) continue;
    const s = kind === "building" || kind === "house" ? 1 : 0.85 + r(6) * 0.4;
    if (hidden(x, z - fz, kind === "building" ? 5.2 : BIG.has(kind) ? 3.6 : 2.8)) continue;
    items.push(<group key={`${i}_${j}`} position={[x, 0, z - fz]} rotation={[0, B.indoor || kind === "house" || kind === "stands" ? (x > 0 ? -Math.PI / 2 : Math.PI / 2) : r(7) * 6.28, 0]} scale={s}>{f(r, t)}</group>);
  }
  const N = !!B.night;
  return (
    <>
      <SkyDome top={B.sky[0]} bot={B.sky[1]} />
      {B.stars ? <Stars /> : null}
      <fog attach="fog" args={B.fog} />
      <hemisphereLight args={[B.sky[1], B.g[0], B.hemi]} />
      <ambientLight intensity={N ? 0.25 : 0.35} />
      <directionalLight position={[28, 46, -18]} intensity={B.sun} color={biome === "lava" ? "#ffb08a" : N ? "#c5cae9" : "#fff6e5"} castShadow
        shadow-mapSize={[4096, 4096]} shadow-camera-left={-55} shadow-camera-right={55} shadow-camera-top={55} shadow-camera-bottom={-55} shadow-camera-near={1} shadow-camera-far={160} shadow-bias={-0.0004} shadow-normalBias={0.04} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 30]} receiveShadow scale={[400, 400, 1]}>
        <planeGeometry args={[1, 1]} /><meshStandardMaterial map={gtex} roughness={0.95} />
      </mesh>
      {ptex && !B.indoor ? (<mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 30]} receiveShadow scale={[8, 400, 1]}>
        <planeGeometry args={[1, 1]} /><meshStandardMaterial map={ptex} roughness={0.95} /></mesh>) : null}
      {B.water ? (<mesh rotation={[-Math.PI / 2, 0, 0]} position={[111, 0.06 + Math.sin(t * 1.5) * 0.04, 30]} scale={[200, 400, 1]}>
        <planeGeometry args={[1, 1]} /><meshStandardMaterial color={B.water[0]} emissive={B.water[1] ? B.water[0] : "#0a3d62"} emissiveIntensity={B.water[1] ? 1.4 : 0.35} roughness={0.15} metalness={0.1} /></mesh>) : null}
      {B.water ? <mesh geometry={BOX} material={M(B.water[1] ? "#ffd180" : "#ffffff", B.water[1] ? 1.5 : 0.3)} position={[11.2, 0.08, 30]} scale={[0.6, 0.06, 400]} /> : null}
      {B.indoor ? (<>
        {[-1, 1].map((sx) => <mesh key={sx} geometry={BOX} material={M(B.indoor![0])} position={[sx * 16.5, 6, 30]} scale={[1, 12, 400]} receiveShadow />)}
        {[-1, 1].map((sx) => Array.from({ length: 14 }, (_, k) => { const z = Math.floor(fz / 12) * 12 + k * 12 - 40 - fz; return <mesh key={sx + "w" + k} geometry={BOX} material={M("#ffffff", 0.3)} position={[sx * 15.95, 8.5, z]} scale={[0.1, 2, 7]} />; }))}
        <mesh geometry={BOX} material={M(B.indoor[1])} position={[0, 12.5, 30]} scale={[34, 1, 400]} />
        {Array.from({ length: 14 }, (_, k) => { const z = Math.floor(fz / 10) * 10 + k * 10 - 40 - fz; return <mesh key={"l" + k} geometry={BOX} material={M("#ffffff", 2.2)} position={[0, 11.95, z]} scale={[6, 0.1, 2]} />; })}
        <pointLight position={[0, 10, 6]} intensity={60} distance={45} color="#fff8e7" />
      </>) : null}
      {B.land !== "none" && B.land ? <Landmark kind={B.land} t={t} /> : null}
      {items}
    </>
  );
};
function shade(c: string) { const n = parseInt(c.slice(1), 16); const f = (v: number) => Math.max(0, Math.round(v * 0.9)); return "#" + [(n >> 16) & 255, (n >> 8) & 255, n & 255].map(f).map((v) => v.toString(16).padStart(2, "0")).join(""); }
export const worldSeed = (s: string) => hs(s) % 100000;
