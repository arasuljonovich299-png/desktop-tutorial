import React from "react";
import type { Theme } from "./themes";
import { FEET, Paint, dark, hash, light } from "./util";

const SKINS = ["#f1c27d", "#e0ac69", "#c68642", "#8d5524", "#ffdbac", "#d29b6a"];

type Pose = { aL: number; aR: number; lL: number; lR: number; y: number; rot: number; tilt: number; dx: number };

export const poseAt = (pose: string, t: number, seed: number, bounce: boolean): Pose => {
  const s = Math.sin, ph = seed * 1.3;
  const P: Pose = { aL: 6 + s(t * 2 + ph) * 3, aR: 6 - s(t * 2 + ph) * 3, lL: 0, lR: 0, y: s(t * 2.2 + ph) * 5, rot: 0, tilt: 0, dx: 0 };
  switch (pose) {
    case "talk": P.aR = 45 + s(t * 6 + ph) * 22; P.aL = 12; P.tilt = s(t * 3) * 3; break;
    case "shock": P.aL = 140; P.aR = 140; P.y = -Math.abs(s(t * 12)) * 30 * Math.exp(-t * 2.5); P.tilt = -4; break;
    case "sad": P.aL = 2; P.aR = 2; P.tilt = 10; P.y = 8; P.rot = 2; break;
    case "cheer": P.aL = 155 + s(t * 9) * 10; P.aR = 155 - s(t * 9) * 10; P.y = -Math.abs(s(t * 7 + ph)) * 50; break;
    case "dance": P.aL = 90 + 60 * s(t * 6); P.aR = 90 - 60 * s(t * 6); P.rot = s(t * 6) * 9; P.y = -Math.abs(s(t * 6)) * 28; P.lL = s(t * 6) * 15; P.lR = -s(t * 6) * 15; break;
    case "wave": P.aR = 150 + s(t * 10) * 25; P.aL = 8; break;
    case "think": P.aR = 125; P.aL = 20; P.tilt = 9; break;
    case "point": P.aR = 92; P.aL = 10; P.rot = -3; break;
    case "walk": P.lL = s(t * 8) * 24; P.lR = -s(t * 8) * 24; P.aL = 10 - s(t * 8) * 20; P.aR = 10 + s(t * 8) * 20; P.y = -Math.abs(s(t * 8)) * 10; P.dx = s(t * 0.8) * 40; break;
    case "run": P.lL = s(t * 15) * 45; P.lR = -s(t * 15) * 45; P.aL = 30 - s(t * 15) * 45; P.aR = 30 + s(t * 15) * 45; P.y = -Math.abs(s(t * 15)) * 22; P.rot = 9; break;
    case "jump": P.y = -Math.abs(s(t * 5)) * 140; P.aL = 150; P.aR = 150; P.lL = -10; P.lR = 10; break;
    case "float": P.y = -220 + s(t * 2) * 28; P.aL = 70 + s(t * 2) * 10; P.aR = 70 - s(t * 2) * 10; P.lL = -8 + s(t * 2) * 6; P.lR = 8; break;
    case "sleep": P.tilt = 14; P.y = 4 + s(t * 1.5) * 4; P.aL = 4; P.aR = 4; break;
    case "angry": P.aL = 28; P.aR = 28; P.dx = s(t * 40) * 5; P.tilt = -3; break;
  }
  if (bounce) { P.y -= Math.abs(s(t * 7)) * 22; P.aL += s(t * 7) * 12; P.aR -= s(t * 7) * 12; }
  return P;
};

const Face: React.FC<{ face: string; talk: number; t: number; skin: string; line?: string }> = ({ face, talk, t, skin, line }) => {
  const ink = line ?? "#1a1a1a";
  const eyes = () => {
    switch (face) {
      case "happy": return <g fill="none" stroke={ink} strokeWidth={10} strokeLinecap="round"><path d="M-62,-525 q20,-26 40,0" /><path d="M22,-525 q20,-26 40,0" /></g>;
      case "shock": return <g><circle cx={-42} cy={-530} r={24} fill="#fff" stroke={ink} strokeWidth={5} /><circle cx={42} cy={-530} r={24} fill="#fff" stroke={ink} strokeWidth={5} /><circle cx={-42} cy={-528} r={10} fill={ink} /><circle cx={42} cy={-528} r={10} fill={ink} /></g>;
      case "cool": return <g><rect x={-88} y={-555} width={176} height={20} fill={ink} /><rect x={-82} y={-545} width={72} height={38} rx={8} fill={ink} /><rect x={10} y={-545} width={72} height={38} rx={8} fill={ink} /><rect x={-70} y={-540} width={18} height={8} fill="#fff" opacity={0.6} /></g>;
      case "love": return <g fill="#e63946">{[-42, 42].map((x) => <path key={x} transform={`translate(${x},-530) scale(${1 + Math.sin(t * 8) * 0.12})`} d="M0,14 C-30,-6 -18,-30 0,-14 C18,-30 30,-6 0,14 Z" />)}</g>;
      case "sleepy": return <g stroke={ink} strokeWidth={9} strokeLinecap="round"><line x1={-62} y1={-525} x2={-22} y2={-525} /><line x1={22} y1={-525} x2={62} y2={-525} /></g>;
      case "angry": return <g><rect x={-54} y={-535} width={22} height={26} fill={ink} /><rect x={32} y={-535} width={22} height={26} fill={ink} /><line x1={-70} y1={-570} x2={-25} y2={-552} stroke={ink} strokeWidth={10} /><line x1={70} y1={-570} x2={25} y2={-552} stroke={ink} strokeWidth={10} /></g>;
      case "sad":
      case "cry": return <g><rect x={-54} y={-535} width={22} height={28} rx={4} fill={ink} /><rect x={32} y={-535} width={22} height={28} rx={4} fill={ink} /><line x1={-70} y1={-552} x2={-25} y2={-566} stroke={ink} strokeWidth={8} /><line x1={70} y1={-552} x2={25} y2={-566} stroke={ink} strokeWidth={8} /></g>;
      default: {
        const blink = (t * 1.0) % 3.2 < 0.12 ? 0.15 : 1;
        return <g><rect x={-54} y={-540 + 15 * (1 - blink)} width={22} height={32 * blink} rx={4} fill={ink} /><rect x={32} y={-540 + 15 * (1 - blink)} width={22} height={32 * blink} rx={4} fill={ink} /></g>;
      }
    }
  };
  const mouth = () => {
    if (talk > 0.02) return <g><ellipse cx={0} cy={-462} rx={30} ry={6 + 24 * talk} fill="#5a1a1a" /><ellipse cx={0} cy={-452 + 10 * talk} rx={16} ry={5 + 8 * talk} fill="#e5737a" /></g>;
    switch (face) {
      case "happy": case "love": return <path d="M-40,-478 Q0,-420 40,-478 Z" fill="#5a1a1a" stroke={ink} strokeWidth={4} />;
      case "shock": return <ellipse cx={0} cy={-460} rx={22} ry={28} fill="#5a1a1a" />;
      case "sad": return <path d="M-30,-450 Q0,-482 30,-450" fill="none" stroke={ink} strokeWidth={9} strokeLinecap="round" />;
      case "cry": return <path d="M-34,-448 Q-17,-470 0,-452 Q17,-470 34,-448" fill="none" stroke={ink} strokeWidth={9} strokeLinecap="round" />;
      case "cool": return <path d="M-26,-466 Q10,-452 34,-474" fill="none" stroke={ink} strokeWidth={9} strokeLinecap="round" />;
      case "angry": return <path d="M-32,-458 L-16,-468 L0,-458 L16,-468 L32,-458" fill="none" stroke={ink} strokeWidth={8} />;
      case "sleepy": return <ellipse cx={0} cy={-460} rx={12} ry={10} fill="#5a1a1a" />;
      default: return <path d="M-34,-474 Q0,-440 34,-474" fill="none" stroke={ink} strokeWidth={9} strokeLinecap="round" />;
    }
  };
  return (
    <g>
      {eyes()}
      {mouth()}
      {(face === "happy" || face === "love" || face === "smile") && !line && <g fill="#ff8fab" opacity={0.45}><ellipse cx={-70} cy={-480} rx={18} ry={11} /><ellipse cx={70} cy={-480} rx={18} ry={11} /></g>}
      {face === "cry" && [0, 1].map((i) => {
        const y = ((t * 160 + i * 60) % 120);
        return <path key={i} transform={`translate(${i ? 44 : -44},${-505 + y})`} d="M0,-14 C-10,0 -10,10 0,12 C10,10 10,0 0,-14 Z" fill="#4cc9f0" opacity={1 - y / 120} />;
      })}
      {skin === "" && null}
    </g>
  );
};

export const Avatar: React.FC<{
  name: string; def: any[]; x: number; pose: string; face: string; size: number; t: number; talk: number; th: Theme; p: Paint; idx: number;
}> = ({ name, def, x, pose, face, size, t, talk, th, p, idx }) => {
  const [shirt, hair, girl, sc0] = def;
  const sc = (sc0 || 1) * (size || 1) * 1.08;
  const skin = name === "sub" ? "#c0c7cf" : SKINS[hash(name) % SKINS.length];
  const pants = dark(shirt, 0.55);
  const P = poseAt(pose, t, hash(name) % 7 + idx, !!th.bounce);
  const r = th.round;
  const X = x * 1080 + P.dx, Y = FEET + P.y;
  const lineInk = th.mode === "line" ? th.line : th.mode === "neon" ? light(shirt, 0.4) : th.mode === "glow" ? "#bfffee" : th.mode === "sil" ? "#2b0f3a" : undefined;
  const leg = (dx: number, a: number) => (
    <g transform={`translate(${dx},-200) rotate(${a})`}>
      <rect x={-30} y={0} width={60} height={185} rx={Math.min(r, 26)} {...p(pants)} />
      <rect x={-36} y={168} width={74} height={34} rx={Math.min(r, 14)} {...p("#222222")} />
    </g>
  );
  const arm = (dx: number, a: number) => (
    <g transform={`translate(${dx},-398) rotate(${a})`}>
      <rect x={-27} y={-10} width={54} height={200} rx={Math.min(r, 26)} {...p(skin)} />
      <rect x={-29} y={-14} width={58} height={96} rx={Math.min(r, 26)} {...p(shirt)} />
    </g>
  );
  const sleeping = pose === "sleep";
  return (
    <g transform={`translate(${X},${Y}) scale(${sc})`}>
      {th.mode !== "line" && th.mode !== "sil" && <ellipse cx={0} cy={6 - P.y / sc} rx={130} ry={24} fill="#000" opacity={Math.max(0.06, 0.2 + P.y / 1400)} />}
      <g transform={`rotate(${P.rot},0,-200)`}>
        {leg(-42, P.lL)}
        {leg(42, P.lR)}
        {arm(-122, P.aL)}
        {arm(122, -P.aR)}
        <rect x={-100} y={-420} width={200} height={240} rx={Math.min(r, 40)} {...p(shirt)} />
        <rect x={-100} y={-235} width={200} height={50} rx={Math.min(r, 18)} {...p(pants)} />
        {name === "sub" && <rect x={-50} y={-370} width={100} height={70} rx={10} {...p("#4cc9f0")} />}
        <g transform={`rotate(${P.tilt},0,-420)`}>
          <rect x={-105} y={-625} width={210} height={210} rx={Math.min(r, 52)} {...p(skin)} />
          {name === "sub" ? (
            <g>
              <rect x={-8} y={-700} width={16} height={80} {...p("#888888")} />
              <circle cx={0} cy={-705} r={18} {...p("#ff006e")} />
            </g>
          ) : (
            <g>
              <rect x={-115} y={-645} width={230} height={70} rx={Math.min(r, 30)} {...p(hair)} />
              <rect x={-115} y={-600} width={60} height={42} rx={Math.min(r, 16)} {...p(hair)} />
              {girl ? (
                <g>
                  <rect x={-128} y={-610} width={44} height={200} rx={Math.min(r, 20)} {...p(hair)} />
                  <rect x={84} y={-610} width={44} height={200} rx={Math.min(r, 20)} {...p(hair)} />
                  <path d="M60,-650 l40,-26 l0,52 z M60,-650 l-40,-26 l0,52 z" transform="translate(30,0)" {...p("#ff4d8d")} />
                </g>
              ) : null}
            </g>
          )}
          <Face face={sleeping ? "sleepy" : face} talk={talk} t={t} skin={skin} line={lineInk} />
        </g>
      </g>
      {sleeping && [0, 1, 2].map((i) => {
        const k = (t * 0.7 + i / 3) % 1;
        return <text key={i} x={110 + k * 90} y={-650 - k * 220} fontSize={60 + k * 40} fontFamily={th.font2} fill={lineInk ?? "#3a86ff"} opacity={1 - k}>Z</text>;
      })}
    </g>
  );
};
