import React from "react";
import { BOX, SPH, CYL, CONE, OCT, TOR, M, GOLD, canvasTex, TM, h2, cl, eo, back, V3 } from "./lib";

// open: 0..1 lid angle; burst: seconds since opening (or <0)
export const Chest: React.FC<{ pos?: V3; ry?: number; s?: number; open: number; tier?: number; burst?: number }> = ({ pos = [0, 0, 0], ry = 0, s = 1, open, tier = 0, burst = -1 }) => {
  const wood = M(["#8b5a2b", "#5d6d7e", "#6a1b9a", "#1e88e5"][tier % 4], 0, 0.8);
  const trim = tier === 1 ? M("#cfd8dc", 0.1, 0.3, 0.7) : GOLD();
  const glow = ["#ffd54f", "#b3e5fc", "#ea80fc", "#80d8ff"][tier % 4];
  return (
    <group position={pos} rotation={[0, ry, 0]} scale={s}>
      <mesh geometry={BOX} material={wood} position={[0, 0.55, 0]} scale={[2, 1.1, 1.3]} castShadow />
      <mesh geometry={BOX} material={trim} position={[0, 0.55, 0]} scale={[2.06, 0.18, 1.36]} />
      <mesh geometry={BOX} material={trim} position={[0.8, 0.55, 0]} scale={[0.16, 1.14, 1.36]} />
      <mesh geometry={BOX} material={trim} position={[-0.8, 0.55, 0]} scale={[0.16, 1.14, 1.36]} />
      <group position={[0, 1.1, -0.65]} rotation={[-open * 1.9, 0, 0]}>
        <mesh geometry={BOX} material={wood} position={[0, 0.3, 0.65]} scale={[2, 0.6, 1.3]} castShadow />
        <mesh geometry={BOX} material={trim} position={[0, 0.3, 0.65]} scale={[2.06, 0.62, 0.16]} />
        <mesh geometry={BOX} material={trim} position={[0, 0.15, 1.31]} scale={[0.36, 0.4, 0.06]} />
      </group>
      {open > 0.05 ? (<>
        <mesh geometry={BOX} material={M(glow, 3)} position={[0, 1.08, 0]} scale={[1.7, 0.05, 1.0]} />
        <pointLight color={glow} intensity={30 * open} distance={9} position={[0, 2, 0]} />
        <mesh geometry={CONE} material={M(glow, 1.5, 0.5, 0, 0.22 * open)} position={[0, 2.6, 0]} rotation={[Math.PI, 0, 0]} scale={[2.4, 3.2, 1.6]} />
      </>) : null}
      {burst >= 0 ? <Burst t={burst} pos={[0, 1.2, 0]} n={22} cols={["#ffd23c", "#ffe082", glow, "#ffffff"]} coin /> : null}
    </group>
  );
};

// particles flying out with gravity
export const Burst: React.FC<{ t: number; pos?: V3; n?: number; cols?: string[]; coin?: boolean; up?: number; seed?: number; spread?: number }> = ({ t, pos = [0, 0, 0], n = 18, cols = ["#ffd23c", "#ff4fa3", "#4fc3f7", "#76ff03"], coin, up = 7, seed = 1, spread = 3.2 }) => {
  if (t < 0 || t > 2.6) return null;
  return (
    <group position={pos}>
      {Array.from({ length: n }, (_, i) => {
        const a = h2(i, seed, 3) * 6.283, v = spread * (0.5 + h2(i, seed, 4)), vy = up * (0.6 + 0.5 * h2(i, seed, 5));
        const x = Math.cos(a) * v * t, z = Math.sin(a) * v * t, y = vy * t - 6 * t * t;
        if (y < -1.5) return null;
        const c = cols[i % cols.length];
        return coin
          ? <mesh key={i} geometry={CYL} material={i % 3 ? GOLD() : M(c, 0.8)} position={[x, y, z]} rotation={[t * 9 + i, t * 5, 1.57]} scale={[0.42, 0.08, 0.42]} />
          : <mesh key={i} geometry={BOX} material={M(c, 0.9)} position={[x, y, z]} rotation={[t * 8 + i, t * 6, i]} scale={0.22 + 0.12 * h2(i, seed, 6)} />;
      })}
    </group>
  );
};

export const Confetti: React.FC<{ t: number; pos?: V3; n?: number; w?: number }> = ({ t, pos = [0, 0, 0], n = 60, w = 12 }) => (
  <group position={pos}>
    {Array.from({ length: n }, (_, i) => {
      const y = 12 - ((t * (2.2 + h2(i, 9, 1) * 1.5) + h2(i, 9, 2) * 12) % 13);
      const x = (h2(i, 9, 3) - 0.5) * w + Math.sin(t * 2 + i) * 0.5, z = (h2(i, 9, 4) - 0.5) * w;
      return <mesh key={i} geometry={BOX} material={M(["#ff3d71", "#ffd23c", "#3dd6ff", "#7cff4f", "#b04fff"][i % 5], 0.6)} position={[x, y, z]} rotation={[t * 4 + i, t * 3, i]} scale={[0.25, 0.04, 0.14]} />;
    })}
  </group>
);

export const Sparkles: React.FC<{ t: number; pos?: V3; r?: number; n?: number; col?: string; h?: number }> = ({ t, pos = [0, 0, 0], r = 1.6, n = 14, col = "#fff59d", h = 3 }) => (
  <group position={pos}>
    {Array.from({ length: n }, (_, i) => {
      const a = i * 2.4 + t * (0.8 + (i % 3) * 0.3), y = ((t * 0.8 + h2(i, 4, 1) * h) % h);
      const s = 0.1 + 0.12 * Math.abs(Math.sin(t * 4 + i));
      return <mesh key={i} geometry={OCT} material={M(col, 2)} position={[Math.cos(a) * r, y, Math.sin(a) * r]} rotation={[t * 3, t * 2 + i, 0]} scale={s} />;
    })}
  </group>
);

const spiral = (c1: string, c2: string) => canvasTex(`spiral|${c1}|${c2}`, 256, 256, (g) => {
  g.fillStyle = c1; g.fillRect(0, 0, 256, 256);
  g.strokeStyle = c2; g.lineWidth = 16; g.beginPath();
  for (let a = 0; a < 40; a += 0.05) { const r = a * 3.1; g.lineTo(128 + Math.cos(a) * r, 128 + Math.sin(a) * r); }
  g.stroke();
});
export const PORTAL_COL: Record<string, [string, string]> = {
  fire: ["#ff6d00", "#ffd180"], ice: ["#00b0ff", "#e1f5fe"], sky: ["#d500f9", "#ffccff"], green: ["#00e676", "#ccff90"], gold: ["#ffc400", "#fff8e1"], space: ["#651fff", "#b388ff"],
};
export const Portal: React.FC<{ t: number; pos?: V3; ry?: number; s?: number; kind?: string; on?: number }> = ({ t, pos = [0, 0, 0], ry = 0, s = 1, kind = "green", on = 1 }) => {
  const [c1, c2] = PORTAL_COL[kind] || PORTAL_COL.green;
  const tex = spiral(c1, c2);
  return (
    <group position={pos} rotation={[0, ry, 0]} scale={s}>
      {[-1.9, 1.9].map((x) => <mesh key={x} geometry={BOX} material={M("#78909c")} position={[x, 1.8, 0]} scale={[0.7, 3.6, 0.7]} castShadow />)}
      <mesh geometry={BOX} material={M("#90a4ae")} position={[0, 3.8, 0]} scale={[4.6, 0.7, 0.8]} castShadow />
      {[0, 1, 2, 3, 4, 5].map((i) => <mesh key={i} geometry={BOX} material={M(c1, 1.2 * on)} position={[-1.5 + i * 0.6, 3.8, 0.42]} scale={[0.3, 0.3, 0.05]} />)}
      <group position={[0, 2.0, 0]} rotation={[0, 0, t * 2.5]}>
        <mesh geometry={TOR} material={M(c1, 1.6 * on)} scale={[1.55, 1.55, 1.2]} />
        <mesh rotation={[0, 0, 0]} scale={[2.9 * on, 2.9 * on, 1]}>
          <circleGeometry args={[0.5, 48]} />
          <meshStandardMaterial map={tex} emissive="#ffffff" emissiveMap={tex} emissiveIntensity={1.1} side={2} />
        </mesh>
      </group>
      <pointLight color={c1} intensity={40 * on} distance={14} position={[0, 2, 1.5]} />
      {on > 0.3 ? <Sparkles t={t} pos={[0, 0.2, 0]} r={2.2} col={c2} h={4} /> : null}
    </group>
  );
};

export const Coin: React.FC<{ t: number; pos?: V3; s?: number }> = ({ t, pos = [0, 0, 0], s = 1 }) => (
  <group position={[pos[0], pos[1] + Math.sin(t * 3 + pos[0]) * 0.15, pos[2]]} rotation={[0, t * 3 + pos[2], 0]} scale={s}>
    <mesh geometry={CYL} material={GOLD()} rotation={[1.57, 0, 0]} scale={[0.8, 0.14, 0.8]} castShadow />
    <mesh geometry={BOX} material={M("#ffe082", 0.5)} position={[0, 0, 0.08]} scale={[0.15, 0.45, 0.02]} />
  </group>
);

export const Gem: React.FC<{ t: number; pos?: V3; s?: number; col?: string }> = ({ t, pos = [0, 0, 0], s = 1, col = "#00e5ff" }) => (
  <group position={[pos[0], pos[1] + Math.sin(t * 2) * 0.25, pos[2]]} scale={s}>
    <mesh geometry={OCT} material={M(col, 1.2, 0.15, 0.3)} rotation={[0, t * 1.5, 0]} scale={[1.2, 1.7, 1.2]} castShadow />
    <pointLight color={col} intensity={20} distance={8} />
    <Sparkles t={t} pos={[0, -1, 0]} r={1.3} col="#ffffff" />
  </group>
);

export const Key: React.FC<{ t: number; pos?: V3; s?: number; col?: string }> = ({ t, pos = [0, 0, 0], s = 1, col }) => {
  const m = col ? M(col, 0.6, 0.3, 0.5) : GOLD();
  return (
    <group position={[pos[0], pos[1] + Math.sin(t * 2.4) * 0.2, pos[2]]} rotation={[0, t * 1.8, 0.3]} scale={s}>
      <mesh geometry={TOR} material={m} position={[0, 0.9, 0]} scale={[0.45, 0.45, 1.6]} />
      <mesh geometry={BOX} material={m} position={[0, -0.1, 0]} scale={[0.18, 1.6, 0.18]} />
      <mesh geometry={BOX} material={m} position={[0.22, -0.65, 0]} scale={[0.3, 0.15, 0.15]} />
      <mesh geometry={BOX} material={m} position={[0.2, -0.35, 0]} scale={[0.25, 0.15, 0.15]} />
      <pointLight color={col || "#ffd54f"} intensity={12} distance={6} />
    </group>
  );
};

export const Door: React.FC<{ pos?: V3; ry?: number; s?: number; open: number; col?: string; glow?: string }> = ({ pos = [0, 0, 0], ry = 0, s = 1, open, col = "#6d4c41", glow = "#fff3c4" }) => (
  <group position={pos} rotation={[0, ry, 0]} scale={s}>
    <mesh geometry={BOX} material={M("#9e9e9e")} position={[0, 4.4, 0]} scale={[5.4, 0.8, 1]} castShadow />
    <mesh geometry={BOX} material={M("#9e9e9e")} position={[2.4, 2.2, 0]} scale={[0.8, 4.4, 1]} castShadow />
    <mesh geometry={BOX} material={M("#9e9e9e")} position={[-2.4, 2.2, 0]} scale={[0.8, 4.4, 1]} castShadow />
    <mesh geometry={BOX} material={M(glow, 2.5)} position={[0, 2, -0.3]} scale={[4, 4, 0.1]} />
    <group position={[2, 0, 0.1]} rotation={[0, open * 1.6, 0]}>
      <mesh geometry={BOX} material={M(col)} position={[-1, 2, 0]} scale={[2, 4, 0.3]} castShadow />
      <mesh geometry={SPH} material={GOLD()} position={[-1.7, 2, 0.2]} scale={0.25} />
    </group>
    <group position={[-2, 0, 0.1]} rotation={[0, -open * 1.6, 0]}>
      <mesh geometry={BOX} material={M(col)} position={[1, 2, 0]} scale={[2, 4, 0.3]} castShadow />
      <mesh geometry={SPH} material={GOLD()} position={[1.7, 2, 0.2]} scale={0.25} />
    </group>
    {open > 0.1 ? <pointLight color={glow} intensity={35 * open} distance={12} position={[0, 2, 1.5]} /> : null}
  </group>
);

export const Egg: React.FC<{ t: number; pos?: V3; s?: number; col?: string; crack: number }> = ({ t, pos = [0, 0, 0], s = 1, col = "#ffd23c", crack }) => {
  const wob = crack < 1 ? Math.sin(t * (6 + crack * 20)) * 0.12 * cl(crack * 3) : 0;
  const tex = canvasTex(`egg|${col}`, 64, 64, (g) => {
    g.fillStyle = col; g.fillRect(0, 0, 64, 64); g.fillStyle = "rgba(255,255,255,0.55)";
    for (let i = 0; i < 9; i++) { g.beginPath(); g.arc((i * 23) % 64, (i * 37) % 64, 5, 0, 7); g.fill(); }
  });
  const sep = crack >= 1 ? eo((crack - 1) * 2) : 0;
  return (
    <group position={pos} scale={s} rotation={[0, 0, wob]}>
      {crack < 1 ? (
        <mesh position={[0, 1.15, 0]} scale={[1.6, 2.2, 1.6]} castShadow><sphereGeometry args={[0.5, 24, 18]} /><meshStandardMaterial map={tex} roughness={0.4} emissive={col} emissiveIntensity={0.15 + crack * 0.6} /></mesh>
      ) : (<>
        <mesh position={[0, 0.6 - sep * 0.3, 0]} scale={[1.6, 1.2, 1.6]}><sphereGeometry args={[0.5, 24, 18, 0, 6.3, 1.57, 1.57]} /><meshStandardMaterial map={tex} side={2} /></mesh>
        <mesh position={[sep * 1.5, 1.6 + sep * 1.4, 0]} rotation={[0, 0, -sep * 1.2]} scale={[1.6, 2.2, 1.6]}><sphereGeometry args={[0.5, 24, 18, 0, 6.3, 0, 1.2]} /><meshStandardMaterial map={tex} side={2} /></mesh>
      </>)}
      {crack > 0.4 ? <pointLight color={col} intensity={25 * cl(crack)} distance={8} position={[0, 1.4, 1.2]} /> : null}
    </group>
  );
};

export const Trophy: React.FC<{ t: number; pos?: V3; s?: number }> = ({ t, pos = [0, 0, 0], s = 1 }) => (
  <group position={pos} rotation={[0, t * 0.8, 0]} scale={s}>
    <mesh geometry={BOX} material={M("#4e342e")} position={[0, 0.3, 0]} scale={[1.6, 0.6, 1.6]} castShadow />
    <mesh geometry={CYL} material={GOLD()} position={[0, 0.9, 0]} scale={[0.4, 0.7, 0.4]} castShadow />
    <mesh geometry={CYL} material={GOLD()} position={[0, 1.9, 0]} scale={[1.4, 1.4, 1.4]} castShadow />
    <mesh geometry={TOR} material={GOLD()} position={[0.85, 2, 0]} rotation={[0, 0, 0]} scale={[0.4, 0.4, 1]} />
    <mesh geometry={TOR} material={GOLD()} position={[-0.85, 2, 0]} scale={[0.4, 0.4, 1]} />
    <mesh geometry={OCT} material={M("#ff1744", 1)} position={[0, 2, 0.72]} scale={0.35} />
    <pointLight color="#ffd54f" intensity={18} distance={8} position={[0, 2.5, 1.5]} />
    <Sparkles t={t} pos={[0, 0.5, 0]} r={1.6} />
  </group>
);

export const Rocket: React.FC<{ t: number; pos?: V3; s?: number; fire?: number; lift?: number }> = ({ t, pos = [0, 0, 0], s = 1, fire = 0, lift = 0 }) => (
  <group position={[pos[0], pos[1] + lift, pos[2]]} scale={s}>
    <mesh geometry={CYL} material={M("#eceff1", 0, 0.4, 0.3)} position={[0, 4, 0]} scale={[2, 6, 2]} castShadow />
    <mesh geometry={CONE} material={M("#e53935")} position={[0, 8, 0]} scale={[2, 2, 2]} castShadow />
    <mesh geometry={CYL} material={M("#4fc3f7", 0.6)} position={[0, 5.5, 0.96]} rotation={[1.57, 0, 0]} scale={[0.8, 0.1, 0.8]} />
    {[0, 1, 2, 3].map((i) => <mesh key={i} geometry={BOX} material={M("#e53935")} position={[Math.sin(i * 1.57) * 1.2, 1.3, Math.cos(i * 1.57) * 1.2]} rotation={[0, i * 1.57, 0]} scale={[0.15, 2, 1.2]} castShadow />)}
    {fire > 0 ? (<>
      <mesh geometry={CONE} material={M("#ffab00", 3, 0.5, 0, 0.85)} position={[0, -0.6 - fire, 0]} rotation={[Math.PI, 0, 0]} scale={[1.6, 2 + fire * 2 + Math.sin(t * 40) * 0.4, 1.6]} />
      <mesh geometry={CONE} material={M("#fff59d", 4)} position={[0, -0.3, 0]} rotation={[Math.PI, 0, 0]} scale={[0.9, 1.4 + fire, 0.9]} />
      <pointLight color="#ff9100" intensity={60 * fire} distance={20} position={[0, -1, 0]} />
    </>) : null}
  </group>
);

const checker = () => canvasTex("checker", 64, 64, (g) => { for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { g.fillStyle = (i + j) % 2 ? "#111" : "#fff"; g.fillRect(i * 8, j * 8, 8, 8); } });
export const Finish: React.FC<{ pos?: V3; w?: number }> = ({ pos = [0, 0, 0], w = 10 }) => (
  <group position={pos}>
    {[-w / 2, w / 2].map((x) => <mesh key={x} geometry={BOX} material={M("#eeeeee")} position={[x, 3, 0]} scale={[0.5, 6, 0.5]} castShadow />)}
    <mesh geometry={BOX} material={TM("chk", checker())} position={[0, 5.6, 0]} scale={[w, 1.2, 0.2]} castShadow />
    <mesh geometry={BOX} material={TM("chk", checker())} position={[0, 0.03, 0]} scale={[w, 0.05, 1]} />
  </group>
);

export const Platform: React.FC<{ pos: V3; s?: V3; col?: string; e?: number }> = ({ pos, s = [3, 0.8, 3], col = "#8bc34a", e = 0 }) => (
  <group position={pos}>
    <mesh geometry={BOX} material={M(col, e)} scale={s} castShadow receiveShadow />
    <mesh geometry={BOX} material={M("#5d4037")} position={[0, -s[1] / 2 - 0.3, 0]} scale={[s[0] * 0.8, 0.6, s[2] * 0.8]} castShadow />
  </group>
);

export const Shop: React.FC<{ pos?: V3; ry?: number; col?: string; t: number }> = ({ pos = [0, 0, 0], ry = 0, col = "#ff7043", t }) => (
  <group position={pos} rotation={[0, ry, 0]}>
    <mesh geometry={BOX} material={M("#8d6e63")} position={[0, 0.9, 0]} scale={[6, 1.8, 1.6]} castShadow />
    {[-2.8, 2.8].map((x) => <mesh key={x} geometry={BOX} material={M("#6d4c41")} position={[x, 2.6, -0.5]} scale={[0.3, 5.2, 0.3]} castShadow />)}
    {[0, 1, 2, 3, 4, 5].map((i) => <mesh key={i} geometry={BOX} material={M(i % 2 ? col : "#ffffff")} position={[-2.5 + i, 5.3, 0]} rotation={[0.35, 0, 0]} scale={[1, 0.25, 2.6]} castShadow />)}
    {[0, 1, 2, 3].map((i) => <mesh key={i} geometry={i % 2 ? OCT : BOX} material={M(["#00e5ff", "#ff4081", "#76ff03", "#ffd23c"][i], 0.6)} position={[-2.1 + i * 1.4, 2.2 + Math.sin(t * 2 + i) * 0.1, 0]} rotation={[0, t + i, 0]} scale={0.55} />)}
  </group>
);

export const Raft: React.FC<{ pos?: V3; t: number }> = ({ pos = [0, 0, 0], t }) => (
  <group position={[pos[0], pos[1] + Math.sin(t * 2) * 0.1, pos[2]]} rotation={[Math.sin(t * 1.3) * 0.04, 0, Math.sin(t * 1.7) * 0.05]}>
    {[-1.5, -0.5, 0.5, 1.5].map((x) => <mesh key={x} geometry={CYL} material={M("#a1887f")} position={[x, 0.2, 0]} rotation={[1.57, 0, 0]} scale={[0.9, 5, 0.9]} castShadow />)}
    <mesh geometry={BOX} material={M("#6d4c41")} position={[0, 2.5, -1]} scale={[0.2, 5, 0.2]} castShadow />
    <mesh geometry={BOX} material={M("#fafafa")} position={[0, 3.2, -0.8]} rotation={[0, 0, 0]} scale={[3, 2.6, 0.05]} castShadow />
  </group>
);

export const TreasureMap: React.FC<{ t: number; pos?: V3; s?: number; parts?: number }> = ({ t, pos = [0, 0, 0], s = 1, parts = 4 }) => {
  const tex = canvasTex("tmap", 128, 128, (g) => {
    g.fillStyle = "#f3d9a4"; g.fillRect(0, 0, 128, 128); g.strokeStyle = "#8d6e63"; g.lineWidth = 3; g.strokeRect(4, 4, 120, 120);
    g.fillStyle = "#7cb342"; g.beginPath(); g.ellipse(64, 64, 40, 30, 0.3, 0, 7); g.fill();
    g.strokeStyle = "#d32f2f"; g.setLineDash([6, 5]); g.beginPath(); g.moveTo(24, 100); g.quadraticCurveTo(70, 90, 80, 50); g.stroke();
    g.setLineDash([]); g.lineWidth = 5; g.beginPath(); g.moveTo(72, 42); g.lineTo(88, 58); g.moveTo(88, 42); g.lineTo(72, 58); g.stroke();
  });
  return (
    <group position={[pos[0], pos[1] + Math.sin(t * 2) * 0.15, pos[2]]} rotation={[-0.2, Math.sin(t) * 0.3, 0]} scale={s}>
      {Array.from({ length: parts }, (_, i) => (
        <mesh key={i} geometry={BOX} position={[(i % 2 - 0.5) * 1.02, (0.5 - Math.floor(i / 2)) * 1.02, 0]} scale={[1, 1, 0.03]}>
          <meshStandardMaterial map={tex} emissive="#ffffff" emissiveMap={tex} emissiveIntensity={0.25} />
        </mesh>
      ))}
    </group>
  );
};

export const Pop: React.FC<{ t: number; children: React.ReactNode }> = ({ t, children }) => <group scale={back(t * 2.5)}>{children}</group>;
