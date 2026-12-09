import React from "react";
import type { Theme } from "./themes";
import { FLOOR, H, W, Paint, rnd, dark, light } from "./util";

type P = { p: Paint; th: Theme; t: number };

const mk = (p: Paint) => ({
  R: (x: number, y: number, w: number, h: number, c: string, d = 0, rx = 0, role?: string, key?: any) => (
    <rect key={key} x={x} y={y} width={w} height={h} rx={rx} {...p(c, d, role)} />
  ),
  C: (cx: number, cy: number, r: number, c: string, d = 0, key?: any) => <circle key={key} cx={cx} cy={cy} r={r} {...p(c, d)} />,
  E: (cx: number, cy: number, rx: number, ry: number, c: string, d = 0, key?: any) => (
    <ellipse key={key} cx={cx} cy={cy} rx={rx} ry={ry} {...p(c, d)} />
  ),
  G: (pts: number[][], c: string, d = 0, key?: any) => <polygon key={key} points={pts.map((q) => q.join(",")).join(" ")} {...p(c, d)} />,
});

const Sky = ({ p, c = "#8fd3ff", h = FLOOR }: { p: Paint; c?: string; h?: number }) => <rect x={0} y={0} width={W} height={h} {...p(c, 1, "sky")} />;
const Floor = ({ p, c, y = FLOOR }: { p: Paint; c: string; y?: number }) => <rect x={-20} y={y} width={W + 40} height={H - y + 20} {...p(c, 0.3, "floor")} />;
const Wall = ({ p, c }: { p: Paint; c: string }) => <rect x={0} y={0} width={W} height={FLOOR} {...p(c, 1, "wall")} />;

const Cloud = ({ p, x, y, s, k }: { p: Paint; x: number; y: number; s: number; k: number }) => (
  <g key={k} transform={`translate(${x},${y}) scale(${s})`}>
    <ellipse cx={0} cy={0} rx={110} ry={55} {...p("#ffffff", 0.9)} />
    <ellipse cx={-70} cy={15} rx={70} ry={42} {...p("#ffffff", 0.9)} />
    <ellipse cx={75} cy={18} rx={75} ry={40} {...p("#ffffff", 0.9)} />
  </g>
);

const Tree = ({ p, x, y, s = 1, k }: { p: Paint; x: number; y: number; s?: number; k?: any }) => (
  <g key={k} transform={`translate(${x},${y}) scale(${s})`}>
    <rect x={-22} y={-160} width={44} height={160} {...p("#8b5a2b", 0.7)} />
    <circle cx={0} cy={-210} r={110} {...p("#52b788", 0.7)} />
    <circle cx={-70} cy={-160} r={70} {...p("#40916c", 0.7)} />
    <circle cx={70} cy={-165} r={72} {...p("#40916c", 0.7)} />
  </g>
);

const Pine = ({ p, x, y, s = 1, snow = false, k }: { p: Paint; x: number; y: number; s?: number; snow?: boolean; k?: any }) => (
  <g key={k} transform={`translate(${x},${y}) scale(${s})`}>
    <rect x={-16} y={-60} width={32} height={60} {...p("#6b4226", 0.7)} />
    <polygon points="0,-360 -120,-60 120,-60" {...p("#2d6a4f", 0.7)} />
    {snow && <polygon points="0,-360 -50,-235 50,-235" {...p("#ffffff", 0.7)} />}
  </g>
);

const House = ({ p, x, y, c, roof, s = 1, lit = false, k }: { p: Paint; x: number; y: number; c: string; roof: string; s?: number; lit?: boolean; k?: any }) => (
  <g key={k} transform={`translate(${x},${y}) scale(${s})`}>
    <rect x={-150} y={-260} width={300} height={260} {...p(c, 0.6)} />
    <polygon points="-180,-255 0,-420 180,-255" {...p(roof, 0.6)} />
    <rect x={-40} y={-140} width={80} height={140} {...p("#6b4226", 0.6)} />
    <rect x={-120} y={-210} width={60} height={60} {...p(lit ? "#ffd166" : "#bde0fe", 0.6)} />
    <rect x={60} y={-210} width={60} height={60} {...p(lit ? "#ffd166" : "#bde0fe", 0.6)} />
  </g>
);

const Window = ({ p, x, y, w, h, sky = "#8fd3ff" }: { p: Paint; x: number; y: number; w: number; h: number; sky?: string }) => (
  <g>
    <rect x={x} y={y} width={w} height={h} {...p("#ffffff", 0.8)} />
    <rect x={x + 14} y={y + 14} width={w - 28} height={h - 28} {...p(sky, 0.9)} />
    <rect x={x + w / 2 - 6} y={y} width={12} height={h} {...p("#ffffff", 0.8)} />
    <rect x={x} y={y + h / 2 - 6} width={w} height={12} {...p("#ffffff", 0.8)} />
  </g>
);

export const Background: React.FC<{ name: string } & P> = ({ name, p, th, t }) => {
  const { R, C, E, G } = mk(p);
  const drift = (sp: number, off: number, span = W + 400) => ((t * sp + off) % span) - 200;
  const stars = (n: number, seed: number, maxY = FLOOR) =>
    Array.from({ length: n }, (_, i) => {
      const tw = 0.5 + 0.5 * Math.sin(t * 3 + i * 1.7);
      return <circle key={"s" + i} cx={rnd(seed + i) * W} cy={rnd(seed + i * 3.1) * maxY} r={2 + rnd(i * 7.7) * 5 * tw} fill={th.mode === "line" ? th.line : "#fffbe6"} opacity={0.5 + 0.5 * tw} />;
    });
  const snowfall = (n: number) =>
    Array.from({ length: n }, (_, i) => {
      const y = ((t * (60 + rnd(i) * 80) + rnd(i * 2) * H) % (H + 40)) - 20;
      const x = rnd(i * 5) * W + Math.sin(t * 1.5 + i) * 20;
      return <circle key={"f" + i} cx={x} cy={y} r={4 + rnd(i * 3) * 7} fill={th.mode === "line" ? th.line : "#ffffff"} opacity={0.85} />;
    });
  switch (name) {
    case "classroom":
      return (
        <g>
          <Wall p={p} c="#f4e1c1" />
          {R(0, FLOOR - 40, W, 40, "#b5835a", 0.8)}
          {R(120, 260, 840, 460, "#8b5a2b", 0.9, 10)}
          {R(140, 280, 800, 420, "#2f5d50", 0.9)}
          {R(200, 690, 680, 18, "#d9c7a7", 0.9)}
          <text x={540} y={470} textAnchor="middle" fontSize={64} fill={th.mode === "line" ? th.line : "#f4f1e8"} fontFamily={th.font2} opacity={0.8}>
            2 + 2 = ?
          </text>
          {C(930, 170, 62, "#ffffff", 0.9)}
          <line x1={930} y1={170} x2={930} y2={130} stroke="#333" strokeWidth={6} transform={`rotate(${t * 40},930,170)`} />
          {R(40, 760, 150, 200, "#ffb703", 0.9, 8)}
          {R(890, 760, 150, 200, "#8ecae6", 0.9, 8)}
          <Floor p={p} c="#c98b55" />
          {[0, 1, 2].map((i) => R(110 + i * 330, FLOOR + 10, 210, 26, "#e9c46a", 0.6, 4, undefined, "d" + i))}
        </g>
      );
    case "hallway":
      return (
        <g>
          <Wall p={p} c="#cfe3f0" />
          {Array.from({ length: 8 }, (_, i) =>
            <g key={i}>
              {R(i * 135 + 4, 430, 128, FLOOR - 430, i % 2 ? "#3a86ff" : "#4cc9f0", 0.8, 6)}
              {[0, 1, 2].map((j) => R(i * 135 + 30, 480 + j * 22, 76, 8, "#1d3557", 0.8, 2, undefined, j))}
              {R(i * 135 + 100, 760, 12, 50, "#d9d9d9", 0.8, 3)}
            </g>
          )}
          {R(0, 380, W, 40, "#ffd166", 0.8)}
          <Floor p={p} c="#d9d4cc" />
          {Array.from({ length: 6 }, (_, i) => <line key={i} x1={0} y1={FLOOR + 60 + i * 130} x2={W} y2={FLOOR + 60 + i * 130} stroke={th.mode === "line" ? th.line : "#bdb6aa"} strokeWidth={4} opacity={0.6} />)}
        </g>
      );
    case "cafeteria":
      return (
        <g>
          <Wall p={p} c="#ffe8c2" />
          {R(160, 240, 760, 320, "#e76f51", 0.9, 12)}
          <text x={540} y={340} textAnchor="middle" fontSize={70} fill={th.mode === "line" ? th.line : "#fff"} fontFamily={th.font}>
            MENU
          </text>
          <text x={540} y={430} textAnchor="middle" fontSize={44} fill={th.mode === "line" ? th.line : "#fff"} fontFamily={th.font2} opacity={0.9}>
            PIZZA · TACOS · ???
          </text>
          {R(60, 760, W - 120, 220, "#8d99ae", 0.85, 10)}
          {R(60, 740, W - 120, 30, "#adb5bd", 0.85, 6)}
          <Floor p={p} c="#f2f2f2" />
          {Array.from({ length: 32 }, (_, i) => ((i + Math.floor(i / 8)) % 2 ? R((i % 8) * 135, FLOOR + Math.floor(i / 8) * 190, 135, 190, "#e63946", 0.4, 0, undefined, i) : null))}
          {R(90, FLOOR - 70, 900, 50, "#457b9d", 0.6, 8)}
        </g>
      );
    case "kitchen":
      return (
        <g>
          <Wall p={p} c="#fff3b0" />
          {Array.from({ length: 6 }, (_, i) => R(60 + i * 160, 200, 140, 250, "#90be6d", 0.9, 8, undefined, "c" + i))}
          <Window p={p} x={330} y={520} w={300} h={260} />
          {R(780, 480, 250, FLOOR - 480, "#e0e1dd", 0.8, 16)}
          {R(800, 640, 210, 8, "#adb5bd", 0.8)}
          {R(0, 900, 760, 250, "#8ecae6", 0.8, 6)}
          {R(0, 880, 760, 40, "#577590", 0.8, 6)}
          {C(160, 865, 40, "#333", 0.8)}
          <Floor p={p} c="#e9c46a" />
          {Array.from({ length: 8 }, (_, i) => <line key={i} x1={i * 150} y1={FLOOR} x2={i * 150 - 200} y2={H} stroke={th.mode === "line" ? th.line : "#d4a84b"} strokeWidth={5} opacity={0.6} />)}
        </g>
      );
    case "bedroom":
      return (
        <g>
          <Wall p={p} c="#c8b6ff" />
          <Window p={p} x={620} y={240} w={330} h={330} sky={t >= 0 ? "#1b2a4a" : "#8fd3ff"} />
          {C(860, 330, 40, "#fff3b0", 0.9)}
          {R(110, 300, 200, 260, "#ffd6a5", 0.9, 8)}
          {C(210, 400, 60, "#ff6b6b", 0.9)}
          {R(60, 860, 480, 260, "#6d6875", 0.8, 14)}
          {R(70, 830, 170, 80, "#ffffff", 0.8, 30)}
          {R(220, 880, 320, 200, "#e5989b", 0.8, 14)}
          {R(860, 780, 30, 300, "#6c584c", 0.8)}
          {G([[810, 790], [940, 790], [900, 690], [850, 690]], "#ffd166", 0.8)}
          <Floor p={p} c="#b08968" />
          {E(560, 1500, 330, 90, "#e07a5f", 0.4)}
        </g>
      );
    case "street":
      return (
        <g>
          <Sky p={p} />
          {C(900, 180, 80, "#ffd166", 1)}
          <Cloud p={p} x={drift(25, 100)} y={250} s={1} k={1} />
          <Cloud p={p} x={drift(18, 700)} y={420} s={0.7} k={2} />
          <House p={p} x={190} y={FLOOR - 40} c="#f4a261" roof="#e63946" k={1} />
          <House p={p} x={560} y={FLOOR - 40} c="#a8dadc" roof="#457b9d" s={0.9} k={2} />
          <House p={p} x={920} y={FLOOR - 40} c="#ffd6a5" roof="#6a4c93" s={1.05} k={3} />
          <Tree p={p} x={380} y={FLOOR - 40} s={0.7} />
          {R(-20, FLOOR - 40, W + 40, 130, "#d9d9d9", 0.5, undefined, undefined)}
          <Floor p={p} c="#5c5c5c" y={FLOOR + 90} />
          {Array.from({ length: 6 }, (_, i) => R(i * 220 - ((t * 120) % 220), 1600, 120, 22, "#ffd166", 0.2, 4, undefined, "l" + i))}
        </g>
      );
    case "park":
      return (
        <g>
          <Sky p={p} c="#9be1ff" />
          <Cloud p={p} x={drift(20, 300)} y={260} s={1.1} k={1} />
          {E(250, FLOOR + 40, 500, 180, "#95d5b2", 0.8)}
          {E(850, FLOOR + 60, 520, 200, "#74c69d", 0.8)}
          <Tree p={p} x={130} y={FLOOR + 30} s={1} />
          <Tree p={p} x={930} y={FLOOR + 40} s={1.15} />
          <Floor p={p} c="#7cc46a" y={FLOOR + 30} />
          {E(780, 1330, 220, 60, "#48cae4", 0.4)}
          {R(160, 1230, 300, 26, "#8b5a2b", 0.4, 6)}
          {R(180, 1256, 16, 80, "#5c3d1e", 0.4)}
          {R(424, 1256, 16, 80, "#5c3d1e", 0.4)}
        </g>
      );
    case "playground":
      return (
        <g>
          <Sky p={p} c="#a2d2ff" />
          <Cloud p={p} x={drift(22, 500)} y={220} s={1} k={1} />
          {R(700, 520, 24, 620, "#e63946", 0.7)}
          {R(960, 520, 24, 620, "#e63946", 0.7)}
          {R(690, 500, 304, 30, "#e63946", 0.7, 6)}
          <line x1={790} y1={530} x2={790 + Math.sin(t * 2) * 40} y2={920} stroke={th.mode === "line" ? th.line : "#333"} strokeWidth={6} />
          <line x1={890} y1={530} x2={890 + Math.sin(t * 2) * 40} y2={920} stroke={th.mode === "line" ? th.line : "#333"} strokeWidth={6} />
          {R(770 + Math.sin(t * 2) * 40, 915, 140, 20, "#ffd166", 0.7, 4)}
          {G([[80, 1140], [380, 700], [430, 730], [160, 1140]], "#ffb703", 0.7)}
          {R(370, 690, 120, 450, "#3a86ff", 0.7, 8)}
          <Floor p={p} c="#b7e4c7" />
          {E(300, 1400, 260, 70, "#f4d58d", 0.4)}
        </g>
      );
    case "gym":
      return (
        <g>
          <Wall p={p} c="#f8d49b" />
          {[0, 1, 2, 3].map((i) => R(0, 560 + i * 110, W, 80, i % 2 ? "#e9c46a" : "#f4a261", 0.9, 0, undefined, i))}
          {R(420, 170, 240, 160, "#ffffff", 0.85, 6)}
          {R(500, 250, 80, 60, "#e63946", 0.85)}
          {E(540, 345, 70, 12, "#e76f51", 0.85)}
          <Floor p={p} c="#e0a96d" />
          <ellipse cx={540} cy={1500} rx={380} ry={150} fill="none" stroke={th.mode === "line" ? th.line : "#fff"} strokeWidth={8} opacity={0.8} />
          <line x1={0} y1={1260} x2={W} y2={1260} stroke={th.mode === "line" ? th.line : "#fff"} strokeWidth={8} opacity={0.8} />
        </g>
      );
    case "stage":
      return (
        <g>
          <Wall p={p} c="#2b0f3a" />
          {G([[0, 0], [280, 0], [200, FLOOR], [0, FLOOR]], "#c1121f", 0.8)}
          {G([[W, 0], [W - 280, 0], [W - 200, FLOOR], [W, FLOOR]], "#c1121f", 0.8)}
          {R(0, 0, W, 120, "#9d0208", 0.8)}
          <polygon points={`${540 + Math.sin(t) * 60},0 ${300 + Math.sin(t) * 40},${FLOOR + 400} ${780 + Math.sin(t) * 40},${FLOOR + 400}`} fill="#fff6c9" opacity={0.18} />
          <Floor p={p} c="#8b5a2b" />
          {Array.from({ length: 7 }, (_, i) => C(90 + i * 150, FLOOR + 20, 18, "#ffd166", 0.4, i))}
        </g>
      );
    case "bus":
      return (
        <g>
          <Wall p={p} c="#ffd166" />
          {[0, 1, 2].map((i) => (
            <g key={i}>
              {R(60 + i * 340, 300, 300, 300, "#e9ecef", 0.9, 20)}
              {R(78 + i * 340, 318, 264, 264, "#9be1ff", 0.9, 14)}
              <Tree p={p} x={((150 + i * 340 - t * 300) % 1300 + 1300) % 1300 - 100} y={590} s={0.45} />
            </g>
          ))}
          {[0, 1].map((i) => R(40 + i * 700, 760, 300, 380, "#2a9d8f", 0.8, 20, undefined, "s" + i))}
          {R(530, 0, 20, FLOOR, "#adb5bd", 0.8)}
          <Floor p={p} c="#495057" />
        </g>
      );
    case "library":
      return (
        <g>
          <Wall p={p} c="#e9d8a6" />
          {[0, 1, 2].map((s) => (
            <g key={s}>
              {R(40 + s * 340, 180, 320, 960, "#7f4f24", 0.85, 6)}
              {[0, 1, 2, 3].map((r) =>
                Array.from({ length: 7 }, (_, b) =>
                  R(56 + s * 340 + b * 42, 210 + r * 230, 36, 190 - (b % 3) * 18, ["#e63946", "#457b9d", "#2a9d8f", "#e9c46a", "#6a4c93", "#f4a261"][(b + r + s) % 6], 0.85, 3, undefined, `${r}-${b}`)
                )
              )}
            </g>
          ))}
          <Floor p={p} c="#9b2226" />
        </g>
      );
    case "office":
      return (
        <g>
          <Wall p={p} c="#d8e2dc" />
          {Array.from({ length: 9 }, (_, i) => R(i * 120, 700, 110, 450, "#b08968", 0.9, 0, undefined, i))}
          <Window p={p} x={90} y={220} w={320} h={360} />
          {R(560, 260, 400, 120, "#264653", 0.9, 10)}
          <text x={760} y={340} textAnchor="middle" fontSize={56} fill={th.mode === "line" ? th.line : "#ffd166"} fontFamily={th.font}>
            PRINCIPAL
          </text>
          {R(180, 900, 720, 250, "#6f4518", 0.7, 10)}
          {R(160, 880, 760, 40, "#8b5a2b", 0.7, 8)}
          <Floor p={p} c="#7d8597" />
        </g>
      );
    case "sky":
      return (
        <g>
          <Sky p={p} c="#7ec8ff" h={H} />
          {C(860, 220, 90, "#ffd166", 1)}
          <Cloud p={p} x={drift(60, 0)} y={500} s={1.3} k={1} />
          <Cloud p={p} x={drift(45, 600)} y={900} s={0.9} k={2} />
          <Cloud p={p} x={drift(70, 300)} y={1300} s={1.1} k={3} />
          {[0, 1, 2, 3, 4].map((i) => R(i * 230, 1750 - (i % 2) * 60, 200, 300, ["#f4a261", "#a8dadc", "#ffd6a5", "#e76f51", "#90be6d"][i], 0.8, 4, undefined, "h" + i))}
        </g>
      );
    case "snow":
      return (
        <g>
          <Sky p={p} c="#bfd7ea" />
          {E(250, FLOOR + 30, 520, 200, "#f1f5f9", 0.8)}
          {E(880, FLOOR + 50, 480, 170, "#e2e8f0", 0.8)}
          <Pine p={p} x={120} y={FLOOR + 40} s={1.1} snow />
          <Pine p={p} x={960} y={FLOOR + 30} s={0.9} snow />
          <Pine p={p} x={760} y={FLOOR - 10} s={0.6} snow />
          <Floor p={p} c="#ffffff" y={FLOOR + 30} />
          {snowfall(45)}
        </g>
      );
    case "space":
      return (
        <g>
          <Sky p={p} c="#0b0630" h={H} />
          {stars(90, 3, H)}
          {E(300, 500, 320, 160, "#7b2cbf", 1)}
          {E(780, 1300, 300, 150, "#3a0ca3", 1)}
          {C(820, 400, 120, "#f72585", 0.9)}
          <ellipse cx={820} cy={400} rx={200} ry={40} fill="none" stroke={th.mode === "line" ? th.line : "#ffd6ff"} strokeWidth={10} transform="rotate(-18,820,400)" />
          {C(200, 1500, 70, "#4cc9f0", 0.9)}
        </g>
      );
    case "night":
      return (
        <g>
          <Sky p={p} c="#0d1b2a" />
          {stars(60, 9, FLOOR - 200)}
          {C(860, 220, 80, "#fff3b0", 1)}
          <House p={p} x={190} y={FLOOR} c="#415a77" roof="#1b263b" lit k={1} />
          <House p={p} x={560} y={FLOOR} c="#3d5a80" roof="#1b263b" s={0.9} lit k={2} />
          <House p={p} x={920} y={FLOOR} c="#4a4e69" roof="#22223b" s={1.05} lit k={3} />
          <Floor p={p} c="#1b263b" />
          {R(-20, FLOOR, W + 40, 60, "#778da9", 0.5)}
        </g>
      );
    default:
      return <Wall p={p} c={light(dark("#cccccc", 0), 0)} />;
  }
};
