import React from "react";
import { AbsoluteFill, Html5Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { getThemes, Theme } from "./themes";
import { Background } from "./Bg";
import { Avatar } from "./Avatar";
import { FLOOR, H, W, bounceOut, clamp, easeInOut, easeOut, easeOutBack, makePaint, rnd } from "./util";

const TR = 9; // o'tish kadrlari
const WF: Record<string, number> = { pixel: 1.0, arcade: 0.9, neon: 0.82, glitch: 0.82, memphis: 0.98, popart: 0.86, sticker: 0.82, manga: 0.92, comic: 0.5, crt: 0.5, silhouette: 0.5, infographic: 0.45, glass: 0.78, newspaper: 0.68, isometric: 0.66, clay: 0.6, rubberhose: 0.7 };
const wf = (th: Theme) => WF[th.key] ?? 0.62;
const MID = ["isogrid", "neongrid", "vaporgrid", "vaporsun", "bigsun"];
const UNDER = ["lined", "bpgrid", "paperwhite"];

/* ------------------------------------------------------------------ SVG filtrlar */
const Defs: React.FC<{ frame: number }> = ({ frame }) => {
  const seed = Math.floor(frame / 3) % 6;
  return (
    <svg width={0} height={0} style={{ position: "absolute" }}>
      <defs>
        <linearGradient id="sunset" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#5f2c82" />
          <stop offset="0.45" stopColor="#ff7e5f" />
          <stop offset="0.8" stopColor="#feb47b" />
          <stop offset="1" stopColor="#ffd194" />
        </linearGradient>
        <linearGradient id="vsun" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffe66d" />
          <stop offset="1" stopColor="#ff2fb5" />
        </linearGradient>
        <filter id="boil" x="-2%" y="-2%" width="104%" height="104%">
          <feTurbulence type="fractalNoise" baseFrequency="0.022" numOctaves={2} seed={seed} result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale={8} xChannelSelector="R" yChannelSelector="G" />
        </filter>
        <filter id="pixel" x="0" y="0" width="100%" height="100%">
          <feFlood x="5" y="5" height="2" width="2" />
          <feComposite width="12" height="12" />
          <feTile result="a" />
          <feComposite in="SourceGraphic" in2="a" operator="in" />
          <feMorphology operator="dilate" radius="6" />
        </filter>
        <filter id="water" x="-2%" y="-2%" width="104%" height="104%">
          <feTurbulence type="fractalNoise" baseFrequency="0.011" numOctaves={3} seed={4} result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale={16} xChannelSelector="R" yChannelSelector="G" result="d" />
          <feGaussianBlur in="d" stdDeviation="1.4" />
        </filter>
        <filter id="crayon" x="-2%" y="-2%" width="104%" height="104%">
          <feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves={2} seed={seed} result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale={9} xChannelSelector="R" yChannelSelector="G" result="d" />
          <feTurbulence type="fractalNoise" baseFrequency="0.7" numOctaves={1} seed={seed + 3} result="g" />
          <feColorMatrix in="g" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -1.6 1.45" result="m" />
          <feComposite in="d" in2="m" operator="in" />
        </filter>
        <filter id="bevel" x="-5%" y="-5%" width="110%" height="110%">
          <feGaussianBlur in="SourceAlpha" stdDeviation="9" result="b" />
          <feSpecularLighting in="b" surfaceScale="7" specularConstant="0.9" specularExponent="22" lightingColor="#ffffff" result="s">
            <fePointLight x={-1500} y={-2500} z={2600} />
          </feSpecularLighting>
          <feComposite in="s" in2="SourceAlpha" operator="in" result="s2" />
          <feComposite in="SourceGraphic" in2="s2" operator="arithmetic" k1={0} k2={1} k3={0.5} k4={0} />
        </filter>
        <filter id="fabric" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.55" numOctaves={2} seed={2} result="n" />
          <feColorMatrix in="n" type="matrix" values="0 0 0 0 0.5  0 0 0 0 0.5  0 0 0 0 0.5  0 0 0 0.35 0" result="g" />
          <feComposite in="g" in2="SourceGraphic" operator="in" result="g2" />
          <feBlend in="SourceGraphic" in2="g2" mode="multiply" />
        </filter>
        <filter id="noise" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={frame % 9} />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <filter id="papertex" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.04" numOctaves={4} seed={7} />
          <feColorMatrix type="saturate" values="0" />
        </filter>
      </defs>
    </svg>
  );
};

/* ------------------------------------------------------------------ Props (emoji) */
const propFilter = (th: Theme) => {
  switch (th.mode) {
    case "sil": return "brightness(0) opacity(.92)";
    case "line": return th.key === "notebook" ? "grayscale(1) sepia(1) hue-rotate(185deg) saturate(4) brightness(.9)" : "grayscale(1) brightness(2) contrast(.7)";
    case "neon": return "saturate(1.6) drop-shadow(0 0 14px #ff2bd6)";
    case "glow": return "drop-shadow(0 0 16px #9ffff0) brightness(1.1)";
    case "mono": case "ink": return "grayscale(1) contrast(1.4)";
    default: return "";
  }
};

const PropItem: React.FC<{ spec: string; i: number; t: number; th: Theme }> = ({ spec, i, t, th }) => {
  const [em, rest] = spec.split("@");
  const [pos, sz, anim] = (rest ?? "0.5,0.5:1:pop").split(":");
  const [xs, ys] = pos.split(",").map(Number);
  const size = Number(sz || 1) * 190;
  const tt = t - 0.12 - i * 0.22;
  if (tt < 0 && anim !== "rain") return null;
  let dx = 0, dy = 0, s = 1, rot = 0, op = 1;
  const inS = tt < 0.35 ? easeOutBack(clamp(tt / 0.35)) : 1;
  switch (anim) {
    case "pop": s = inS * (1 + Math.sin(tt * 3) * 0.03); break;
    case "float": s = inS; dy = Math.sin(tt * 2 + i) * 20; break;
    case "shake": s = inS; rot = Math.sin(tt * 26 + i) * 9; break;
    case "spin": s = inS; rot = tt * 160; break;
    case "grow": s = 0.25 + easeOut(tt / 1.6) * 0.75; break;
    case "fly": dx = -900 * (1 - easeOut(tt / 0.9)); dy = Math.sin(tt * 3) * 14; break;
    case "orbit": s = inS; dx = Math.cos(tt * 2.6 + i) * 130; dy = Math.sin(tt * 2.6 + i) * 60; break;
    case "drop": dy = -900 * (1 - bounceOut(clamp(tt / 0.9))); break;
    case "rain": {
      return (
        <>
          {Array.from({ length: 7 }, (_, j) => {
            const y = ((t * 520 + j * 310) % 2200) - 150;
            const x = (xs + (rnd(j + i * 9) - 0.5) * 0.9) * W;
            return <div key={j} style={{ position: "absolute", left: x - size * 0.3, top: y, fontSize: size * 0.6, lineHeight: 1, transform: `rotate(${t * 90 + j * 40}deg)` }}>{em}</div>;
          })}
        </>
      );
    }
  }
  return (
    <div style={{ position: "absolute", left: xs * W - size / 2 + dx, top: ys * H - size / 2 + dy, width: size, height: size, fontSize: size * 0.82, lineHeight: `${size}px`, textAlign: "center", transform: `scale(${s}) rotate(${rot}deg)`, opacity: op }}>
      {em}
    </div>
  );
};

/* ------------------------------------------------------------------ Katta matn */
const BigText: React.FC<{ text: string; t: number; th: Theme; y: number }> = ({ text, t, th, y }) => {
  const tt = t - 0.15;
  if (tt < 0) return null;
  const b = th.big;
  const s = tt < 0.3 ? 2.1 - 1.1 * easeOutBack(tt / 0.3) : 1 + Math.sin(tt * 4) * 0.015;
  const fs = Math.min(text.length > 16 ? 86 : text.length > 9 ? 108 : 140, 860 / (text.length * wf(th)));
  const base: React.CSSProperties = { fontFamily: th.font2, fontSize: fs, color: b.fg, lineHeight: 1.05, textAlign: "center", padding: "18px 40px", whiteSpace: "nowrap" };
  let st: React.CSSProperties = {};
  let back: React.ReactNode = null;
  switch (b.shape) {
    case "burst":
      back = <svg style={{ position: "absolute", left: "50%", top: "50%", transform: `translate(-50%,-50%) rotate(${tt * 20}deg)` }} width={900} height={560} viewBox="-450 -280 900 560"><polygon points={Array.from({ length: 28 }, (_, i) => { const r = i % 2 ? 190 : 280; const a = (i / 28) * Math.PI * 2; return `${Math.cos(a) * r * 1.5},${Math.sin(a) * r * 0.95}`; }).join(" ")} fill={b.bg} stroke={b.stroke} strokeWidth={10} /></svg>;
      st = { WebkitTextStroke: `6px ${b.stroke}`, paintOrder: "stroke fill", transform: "rotate(-5deg)" }; break;
    case "neon": st = { color: "#fff", textShadow: `0 0 10px ${b.stroke}, 0 0 24px ${b.stroke}, 0 0 48px ${b.stroke}` }; break;
    case "pixel": case "arcade": st = { background: b.bg, border: `8px solid ${b.stroke}`, boxShadow: "10px 10px 0 #000", fontSize: fs * 0.95 }; break;
    case "chalk": st = { WebkitTextStroke: `2px ${b.stroke}`, opacity: 0.95, transform: "rotate(-3deg)" }; break;
    case "stamp": st = { border: `8px solid ${b.fg}`, borderRadius: 12, transform: "rotate(-8deg)", fontSize: fs * 0.8 }; break;
    case "headline": st = { borderTop: "6px solid #111", borderBottom: "6px solid #111", background: b.bg, fontSize: fs * 0.8 }; break;
    case "splash": st = { textShadow: `0 0 30px ${b.fg}55`, transform: "rotate(-4deg)", fontSize: fs * 1.1 }; break;
    case "sticker": st = { background: b.bg, borderRadius: 40, border: "10px solid #fff", boxShadow: "6px 12px 10px rgba(0,0,0,.35)", transform: "rotate(-4deg)", fontSize: fs * 0.8 }; break;
    case "osd": st = { background: b.bg, fontSize: fs * 0.9, letterSpacing: 4 }; break;
    case "pill": st = { background: b.bg, borderRadius: 999, boxShadow: "0 16px 30px rgba(240,138,179,.45)", fontSize: fs * 0.75 }; break;
    case "block": st = { background: b.bg, boxShadow: "16px 16px 0 #81b29a", fontSize: fs * 0.75 }; break;
    case "scribble": st = { textDecoration: "underline wavy", textDecorationColor: "#ffb703", textDecorationThickness: 8, transform: "rotate(-3deg)" }; break;
    case "pop": st = { background: b.bg, border: "9px solid #111", boxShadow: "14px 14px 0 #ff1f8e", fontSize: fs * 0.8, transform: "rotate(-3deg)" }; break;
    case "clay": st = { background: b.bg, borderRadius: 60, boxShadow: "inset -10px -14px 0 rgba(0,0,0,.18), inset 10px 10px 0 rgba(255,255,255,.3), 0 14px 18px rgba(0,0,0,.3)", fontSize: fs * 0.8 }; break;
    case "circled": st = { border: `7px solid ${b.fg}`, borderRadius: "50%", padding: "30px 60px", transform: "rotate(-4deg)", fontSize: fs * 0.8 }; break;
    case "memphis": st = { background: b.bg, border: "7px solid #111", boxShadow: "-14px 14px 0 #ff3d7f, 14px -14px 0 #3fd0c9", fontSize: fs * 0.7 }; break;
    case "chrome": st = { background: "linear-gradient(180deg,#fff 0%,#9be7ff 45%,#ff71ce 55%,#fff 100%)", WebkitBackgroundClip: "text", color: "transparent", WebkitTextStroke: "3px #3a0ca3", fontStyle: "italic" }; break;
    case "glitch": st = { background: b.bg, textShadow: `${Math.sin(tt * 40) * 8}px 0 #ff003c, ${-Math.sin(tt * 40) * 8}px 0 #00ff9f`, fontSize: fs * 0.7 }; break;
    case "glasspanel": st = { background: b.bg, border: "12px solid #1d1d1d", boxShadow: "inset 0 0 40px rgba(255,220,120,.5)", fontSize: fs * 0.65 }; break;
    case "felt": st = { background: b.bg, borderRadius: 30, outline: "4px dashed rgba(255,255,255,.8)", outlineOffset: -16, fontSize: fs * 0.8 }; break;
    case "manga": st = { background: b.bg, transform: "skewX(-8deg)", fontSize: fs * 0.8, boxShadow: "10px 10px 0 #888" }; break;
    case "handwrite": st = { transform: "rotate(-3deg)", fontSize: fs * 0.85 }; break;
    case "fold": st = { background: `linear-gradient(135deg, ${b.bg} 50%, #1d3f4a 50%)`, fontSize: fs * 0.75 }; break;
    case "stat": st = { background: b.bg, borderRadius: 16, borderLeft: "18px solid #e63946", fontSize: fs * 0.8 }; break;
    case "banner": st = { background: b.bg, border: "8px solid #111", borderRadius: 18, boxShadow: "8px 8px 0 #111", fontSize: fs * 0.75 }; break;
    case "paper": st = { background: b.bg, transform: "rotate(-3deg)", boxShadow: "8px 10px 0 rgba(40,20,0,.3)", fontSize: fs * 0.8 }; break;
    default: st = { WebkitTextStroke: `5px ${b.stroke}`, paintOrder: "stroke fill" };
  }
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: y, display: "flex", justifyContent: "center", transform: `scale(${s})` }}>
      <div style={{ position: "relative" }}>
        {back}
        <div style={{ position: "relative", ...base, ...st }}>{text}</div>
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ Hook (IN THIS TOWN) */
const Hook: React.FC<{ rule: string; t: number; end: number; th: Theme; persist?: boolean }> = ({ rule, t, end, th, persist }) => {
  if (!persist && t > end + 0.4) return null;
  const inP = easeOutBack(clamp(t / 0.45));
  const outP = persist ? 0 : easeInOut(clamp((t - end) / 0.4));
  const h = th.hook;
  const [r1, r2] = rule.split("|");
  const wide = wf(th) >= 0.8;
  const rfs = wide ? 44 : Math.min(58, 930 / (Math.max(r1.length, r2.length) * wf(th)));
  const tfs = Math.min(70, 930 / (13 * wf(th)));
  const wrap: React.CSSProperties = { position: "absolute", left: 50, right: 50, top: 110, padding: "26px 30px", textAlign: "center", transform: `translateY(${-outP * 500}px) scale(${0.6 + 0.4 * inP})`, opacity: Math.min(1, inP + 0.001) * (1 - outP) };
  const title: React.CSSProperties = { fontFamily: th.font, fontSize: tfs, color: h.fg, letterSpacing: 2, lineHeight: 1.1 };
  const rs: React.CSSProperties = { fontFamily: th.font2, fontSize: rfs, color: h.accent, lineHeight: 1.12, marginTop: 10 };
  switch (h.box) {
    case "comic": Object.assign(wrap, { background: h.bg, border: "8px solid #111", boxShadow: "12px 12px 0 #111", transform: wrap.transform + " rotate(-2deg)" }); Object.assign(rs, { color: h.accent, WebkitTextStroke: "2px #111" }); break;
    case "neon": Object.assign(title, { textShadow: `0 0 12px ${h.fg}, 0 0 30px ${h.fg}`, fontSize: 64 }); Object.assign(rs, { textShadow: `0 0 10px ${h.accent}, 0 0 26px ${h.accent}`, color: "#e9feff" }); Object.assign(wrap, { border: `4px solid ${h.accent}`, borderRadius: 30, boxShadow: `0 0 26px ${h.accent}, inset 0 0 26px ${h.accent}` }); break;
    case "pixel": case "arcade": Object.assign(wrap, { background: h.bg, border: "8px solid #fff", boxShadow: "0 0 0 8px #000, 14px 14px 0 8px #000" }); Object.assign(title, { fontSize: Math.min(46, tfs) }); Object.assign(rs, { lineHeight: 1.45 }); break;
    case "chalk": Object.assign(title, { opacity: 0.9 }); Object.assign(rs, { color: h.accent }); break;
    case "blueprint": Object.assign(wrap, { border: "4px solid #e8f4ff", outline: "2px solid #e8f4ff", outlineOffset: 10 }); break;
    case "water": Object.assign(wrap, { background: "radial-gradient(ellipse at center, rgba(229,107,159,.25), rgba(255,255,255,0) 70%)" }); Object.assign(title, { fontSize: Math.min(84, tfs * 1.20) }); Object.assign(rs, { fontSize: Math.min(72, rfs * 1.24) }); break;
    case "sticker": Object.assign(wrap, { background: h.bg, borderRadius: 40, boxShadow: "6px 12px 10px rgba(0,0,0,.3)", transform: wrap.transform + " rotate(2deg)" }); Object.assign(rs, { fontSize: Math.min(50, rfs) }); break;
    case "crt": Object.assign(title, { fontSize: Math.min(92, tfs * 1.31), textShadow: "3px 0 #f00, -3px 0 #0ff" }); Object.assign(rs, { fontSize: Math.min(78, rfs * 1.34), color: "#fff" }); break;
    case "pill": Object.assign(wrap, { background: h.bg, borderRadius: 60, boxShadow: "0 18px 40px rgba(180,120,200,.35)" }); break;
    case "block": Object.assign(wrap, { background: h.bg, boxShadow: "18px 18px 0 #81b29a" }); break;
    case "crayon": Object.assign(rs, { textDecoration: "underline wavy", textDecorationColor: "#ffb703" }); break;
    case "pop": Object.assign(wrap, { background: h.bg, border: "9px solid #111", boxShadow: "16px 16px 0 #00b3ff" }); Object.assign(rs, { fontSize: Math.min(50, rfs) }); break;
    case "clay": Object.assign(wrap, { background: h.bg, borderRadius: 70, boxShadow: "inset -12px -16px 0 rgba(0,0,0,.18), inset 12px 12px 0 rgba(255,255,255,.3), 0 18px 20px rgba(0,0,0,.3)" }); break;
    case "sil": Object.assign(title, { fontSize: Math.min(84, tfs * 1.20), letterSpacing: 6 }); Object.assign(rs, { fontSize: Math.min(66, rfs * 1.14) }); break;
    case "note": Object.assign(wrap, { background: "#fff59d", transform: wrap.transform + " rotate(-2deg)", boxShadow: "6px 10px 0 rgba(0,0,0,.12)" }); break;
    case "memphis": Object.assign(wrap, { background: h.bg, border: "7px solid #111", boxShadow: "-16px 16px 0 #ff3d7f, 16px -16px 0 #ffd23f" }); Object.assign(title, { fontSize: Math.min(56, tfs) }); Object.assign(rs, { fontSize: Math.min(44, rfs) }); break;
    case "vapor": Object.assign(wrap, { background: h.bg, borderTop: "4px solid #ff71ce", borderBottom: "4px solid #01cdfe" }); Object.assign(title, { fontStyle: "italic", textShadow: "4px 4px 0 #ff71ce" }); break;
    case "glitch": Object.assign(wrap, { background: h.bg }); Object.assign(title, { textShadow: `${Math.sin(t * 30) * 6}px 0 #ff003c, ${-Math.sin(t * 30) * 6}px 0 #00ff9f` }); Object.assign(rs, { fontSize: Math.min(48, rfs) }); break;
    case "glass": Object.assign(wrap, { background: h.bg, border: "12px solid #1d1d1d", borderRadius: "220px 220px 12px 12px", paddingTop: 50, boxShadow: "inset 0 0 50px rgba(255,220,120,.45)" }); Object.assign(rs, { fontSize: Math.min(50, rfs) }); break;
    case "felt": Object.assign(wrap, { background: h.bg, borderRadius: 36, outline: "5px dashed rgba(255,255,255,.75)", outlineOffset: -18 }); break;
    case "manga": Object.assign(wrap, { background: h.bg, border: "8px solid #111", transform: wrap.transform + " skewX(-6deg)" }); break;
    case "marker": Object.assign(title, { fontSize: Math.min(76, tfs * 1.09) }); Object.assign(rs, { fontSize: Math.min(60, rfs * 1.03) }); break;
    case "book": Object.assign(title, { fontSize: Math.min(76, tfs * 1.09), fontStyle: "italic" }); break;
    case "origami": Object.assign(wrap, { background: `linear-gradient(135deg, ${h.bg} 50%, #c1121f 50%)` }); break;
    case "glowbox": Object.assign(title, { textShadow: "0 0 20px #5effd0" }); Object.assign(rs, { textShadow: "0 0 20px #ffe66d" }); break;
    case "info": Object.assign(wrap, { background: h.bg, borderRadius: 24, borderLeft: "20px solid #e63946", boxShadow: "0 14px 30px rgba(29,53,87,.18)", textAlign: "left" }); Object.assign(title, { fontSize: Math.min(80, tfs * 1.14) }); Object.assign(rs, { fontSize: Math.min(70, rfs * 1.21) }); break;
    case "hose": Object.assign(wrap, { background: h.bg, border: "8px solid #111", borderRadius: 30, boxShadow: "10px 10px 0 #111" }); Object.assign(rs, { fontSize: Math.min(50, rfs) }); break;
    case "paper": Object.assign(wrap, { background: h.bg, transform: wrap.transform + " rotate(-1.5deg)", boxShadow: "10px 12px 0 rgba(40,20,0,.28)" }); break;
  }
  return (
    <div style={wrap}>
      <div style={title}>IN THIS TOWN,</div>
      <div style={rs}>{wide ? `${r1} ${r2}` : <>{r1}<br />{r2}</>}</div>
    </div>
  );
};

/* ------------------------------------------------------------------ Subtitr (2 so'z) */
const STOP = new Set(["the", "and", "his", "her", "was", "with", "that", "this", "they", "then", "just", "into", "from", "your", "have", "what", "would", "very", "every", "town"]);
const Captions: React.FC<{ ep: any; T: number; th: Theme; y: number }> = ({ ep, T, th, y }) => {
  const chunks: { words: any[]; s: number; e: number }[] = [];
  for (const ln of ep.lines) {
    let cur: any[] = [];
    const ws = ln.words;
    ws.forEach((w: any, i: number) => {
      cur.push(w);
      const endP = /[.,!?]$/.test(w.w);
      if (cur.length >= 2 || endP || i === ws.length - 1) { chunks.push({ words: cur, s: cur[0].s, e: 0 }); cur = []; }
    });
    if (chunks.length) chunks[chunks.length - 1].e = ln.e + 0.15;
  }
  for (let i = 0; i < chunks.length; i++) if (!chunks[i].e) chunks[i].e = chunks[i + 1]?.s ?? chunks[i].s + 1;
  const c = chunks.find((ch) => T >= ch.s - 0.05 && T < ch.e);
  if (!c) return null;
  const c0 = th.cap;
  const pop = easeOutBack(clamp((T - c.s + 0.05) / 0.18));
  const nch = c.words.reduce((a, w) => a + w.w.replace(/[^A-Za-z0-9'%$]/g, "").length, 0) + (c.words.length - 1) * 0.6;
  const cfs = Math.min(104, 960 / (Math.max(1, nch) * wf(th) * 1.12));
  return (
    <div style={{ position: "absolute", left: 30, right: 30, top: y, display: "flex", justifyContent: "center", gap: cfs * 0.38, transform: `scale(${0.7 + 0.3 * pop}) rotate(${c0.rot ?? 0}deg)` }}>
      {c.words.map((w, i) => {
        const clean = w.w.replace(/[^A-Za-z0-9'%$]/g, "");
        const active = T >= w.s && T < w.e + 0.08;
        const imp = clean.length >= 5 && !STOP.has(clean.toLowerCase());
        return (
          <span key={i} style={{ fontFamily: th.font2, fontSize: cfs, textTransform: "uppercase", color: imp ? c0.hl : c0.fg, WebkitTextStroke: `${c0.sw}px ${c0.stroke}`, paintOrder: "stroke fill", background: c0.bg, padding: c0.bg ? "0 18px" : 0, borderRadius: 14, display: "inline-block", transform: `scale(${active ? 1.1 : 1})`, textShadow: th.key === "neon" ? `0 0 16px ${c0.stroke}` : th.key === "glow" ? "0 0 18px #5effd0" : undefined }}>
            {clean}
          </span>
        );
      })}
    </div>
  );
};

/* ------------------------------------------------------------------ Overlaylar */
const Overlay: React.FC<{ kind: string; t: number; frame: number; th: Theme; k: number; total: number; ep: any }> = ({ kind, t, frame, th, total, ep }) => {
  const full: React.CSSProperties = { position: "absolute", inset: 0, pointerEvents: "none" };
  switch (kind) {
    case "paper": return <svg style={{ ...full, mixBlendMode: "multiply", opacity: 0.16 }} width={W} height={H}><rect width={W} height={H} filter="url(#papertex)" /></svg>;
    case "grain": case "noise": return <svg style={{ ...full, mixBlendMode: "overlay", opacity: 0.22 }} width={W} height={H}><rect width={W} height={H} filter="url(#noise)" /></svg>;
    case "halftone": return <div style={{ ...full, backgroundImage: "radial-gradient(rgba(0,0,0,.28) 26%, transparent 31%)", backgroundSize: "14px 14px", mixBlendMode: "multiply", opacity: 0.45 }} />;
    case "halftonedark": return <div style={{ ...full, backgroundImage: "radial-gradient(rgba(0,0,0,.35) 30%, transparent 36%)", backgroundSize: "9px 9px", mixBlendMode: "multiply", opacity: 0.5 }} />;
    case "screentone": return <div style={{ ...full, backgroundImage: "radial-gradient(rgba(0,0,0,.4) 25%, transparent 30%)", backgroundSize: "11px 11px", mixBlendMode: "multiply", opacity: 0.35 }} />;
    case "bendots": return <div style={{ ...full, backgroundImage: "radial-gradient(#ff1f8e 30%, transparent 34%)", backgroundSize: "26px 26px", mixBlendMode: "multiply", opacity: 0.22 }} />;
    case "comicframe": return <div style={{ ...full, border: "24px solid #fff", boxShadow: "inset 0 0 0 9px #111" }} />;
    case "scanlight": return <div style={{ ...full, backgroundImage: "repeating-linear-gradient(0deg, rgba(0,0,0,.14) 0 3px, transparent 3px 7px)" }} />;
    case "scanlines": return <div style={{ ...full, backgroundImage: "repeating-linear-gradient(0deg, rgba(0,0,0,.32) 0 3px, transparent 3px 6px)" }} />;
    case "rollbar": return <div style={{ ...full, top: ((t * 260) % 2300) - 250, height: 240, bottom: "auto", background: "linear-gradient(180deg, transparent, rgba(255,255,255,.09), transparent)" }} />;
    case "crtvig": return <div style={{ ...full, background: "radial-gradient(ellipse at center, transparent 58%, rgba(0,0,0,.85) 100%)", borderRadius: 70, boxShadow: "inset 0 0 0 26px #000" }} />;
    case "crtosd": return t > 3.6 ? <div style={{ ...full }}><div style={{ position: "absolute", left: 60, top: 60, fontFamily: th.font2, fontSize: 66, color: "#9dff9d", textShadow: "2px 0 #f00, -2px 0 #0ff" }}>{Math.floor(t * 2) % 2 ? "PLAY ▶" : "PLAY"}</div><div style={{ position: "absolute", right: 60, top: 60, fontFamily: th.font2, fontSize: 66, color: "#9dff9d" }}>CH 03</div></div> : null;
    case "chalkdust": return <div style={{ ...full }}><svg style={{ ...full, mixBlendMode: "screen", opacity: 0.12 }} width={W} height={H}><rect width={W} height={H} filter="url(#noise)" /></svg><div style={{ ...full, background: "radial-gradient(ellipse at 30% 20%, rgba(255,255,255,.08), transparent 40%), radial-gradient(ellipse at 70% 80%, rgba(255,255,255,.07), transparent 45%)" }} /></div>;
    case "boardframe": return <div style={{ ...full, border: "26px solid #7a4b24", boxShadow: "inset 0 0 0 6px #5a3417, inset 0 0 60px rgba(0,0,0,.5)" }} />;
    case "dims": return (
      <svg style={full} width={W} height={H}>
        <g stroke="#e8f4ff" strokeWidth={3} fill="none" opacity={0.75}>
          <line x1={60} y1={1180} x2={60} y2={1560} /><line x1={45} y1={1180} x2={75} y2={1180} /><line x1={45} y1={1560} x2={75} y2={1560} />
          <line x1={120} y1={1820} x2={960} y2={1820} /><line x1={120} y1={1805} x2={120} y2={1835} /><line x1={960} y1={1805} x2={960} y2={1835} />
          <rect x={760} y={40} width={290} height={120} />
        </g>
        <text x={80} y={1380} fill="#e8f4ff" fontFamily={th.font2} fontSize={30} transform="rotate(-90,80,1380)">4'-2"</text>
        <text x={540} y={1808} fill="#e8f4ff" fontFamily={th.font2} fontSize={30} textAnchor="middle">12'-0" — SCALE 1:20</text>
        <text x={905} y={90} fill="#e8f4ff" fontFamily={th.font2} fontSize={28} textAnchor="middle">IN THIS TOWN</text>
        <text x={905} y={135} fill="#ffd166" fontFamily={th.font2} fontSize={26} textAnchor="middle">DWG {ep.id.toUpperCase()}</text>
      </svg>
    );
    case "bleed": return <div style={{ ...full, mixBlendMode: "multiply", opacity: 0.35, background: "radial-gradient(circle at 15% 25%, #f9c6d3, transparent 30%), radial-gradient(circle at 85% 70%, #b8e0f6, transparent 32%), radial-gradient(circle at 70% 15%, #fde2a7, transparent 25%)" }} />;
    case "tape": return <div style={full}>{[[40, 30, -35], [W - 200, 40, 30], [30, H - 110, 25], [W - 210, H - 100, -30]].map(([x, y, r], i) => <div key={i} style={{ position: "absolute", left: x, top: y, width: 180, height: 56, background: "rgba(255,240,180,.75)", transform: `rotate(${r}deg)`, boxShadow: "0 2px 4px rgba(0,0,0,.15)" }} />)}<div style={{ ...full, inset: 16, border: "6px dashed rgba(255,0,110,.35)", borderRadius: 30 }} /></div>;
    case "scrapbook": return null;
    case "bokeh": return <div style={full}>{Array.from({ length: 14 }, (_, i) => { const x = rnd(i) * W, y = (rnd(i + 3) * H - t * (20 + i * 3)) % H; const r = 30 + rnd(i * 7) * 70; return <div key={i} style={{ position: "absolute", left: x, top: (y + H) % H, width: r, height: r, borderRadius: "50%", background: ["#ffd6e8", "#d6f0ff", "#fff4c2"][i % 3], opacity: 0.35, filter: "blur(6px)" }} />; })}</div>;
    case "softvig": return <div style={{ ...full, background: "radial-gradient(ellipse at center, transparent 60%, rgba(40,20,10,.35) 100%)" }} />;
    case "birds": return <svg style={full} width={W} height={H}>{[0, 1, 2, 3].map((i) => { const x = ((t * 90 + i * 260) % 1400) - 200; const y = 300 + i * 60 + Math.sin(t * 2 + i) * 20; const f = Math.sin(t * 10 + i) * 14; return <path key={i} d={`M${x - 30},${y - f} Q${x - 15},${y - 12} ${x},${y} Q${x + 15},${y - 12} ${x + 30},${y - f}`} stroke="#2b0f3a" strokeWidth={6} fill="none" />; })}</svg>;
    case "doodles": return <svg style={{ ...full, filter: "url(#boil)" }} width={W} height={H}><g stroke="#1b3a8a" strokeWidth={5} fill="none" opacity={0.7}><path d="M60,1760 l20,-50 l20,50 l-50,-30 h60 z" /><path d="M960,1740 m-40,0 a40,40 0 1,0 80,0 a30,30 0 1,0 -60,0 a20,20 0 1,0 40,0" /><path d="M980,90 q30,-40 60,0 t60,0" /><path d="M40,100 l40,40 m0,-40 l-40,40" /></g></svg>;
    case "lined": return <div style={{ ...full, backgroundImage: "repeating-linear-gradient(180deg, transparent 0 62px, rgba(27,58,138,.22) 62px 65px)", backgroundPosition: "0 40px" }}><div style={{ position: "absolute", left: 120, top: 0, bottom: 0, width: 4, background: "rgba(230,57,70,.45)" }} /></div>;
    case "bpgrid": return <div style={{ ...full, backgroundImage: "linear-gradient(rgba(255,255,255,.14) 2px, transparent 2px), linear-gradient(90deg, rgba(255,255,255,.14) 2px, transparent 2px), linear-gradient(rgba(255,255,255,.05) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.05) 1px, transparent 1px)", backgroundSize: "120px 120px, 120px 120px, 24px 24px, 24px 24px" }} />;
    case "paperwhite": return <div style={{ ...full, background: "#fffdf7" }} />;
    case "memphis": return (
      <svg style={full} width={W} height={H}>
        {[[90, 260, 0], [980, 330, 1], [70, 1050, 2], [1000, 980, 3], [120, 1800, 1], [960, 1820, 0]].map(([x, y, s], i) => {
          const r = t * (i % 2 ? 30 : -24);
          const col = ["#ff3d7f", "#3fd0c9", "#ffd23f", "#7b5cff"][i % 4];
          return <g key={i} transform={`translate(${x},${y + Math.sin(t * 2 + i) * 14}) rotate(${r})`}>
            {s === 0 && <polygon points="0,-55 50,35 -50,35" fill={col} stroke="#111" strokeWidth={6} />}
            {s === 1 && <path d="M-70,0 q17,-30 35,0 t35,0 t35,0 t35,0" stroke={col} strokeWidth={14} fill="none" strokeLinecap="round" />}
            {s === 2 && <circle r={42} fill="none" stroke={col} strokeWidth={14} />}
            {s === 3 && <rect x={-40} y={-40} width={80} height={80} fill={col} stroke="#111" strokeWidth={6} />}
          </g>;
        })}
      </svg>
    );
    case "vhs": return <div style={full}>{t > 3.6 && <div style={{ position: "absolute", left: 60, top: 60, fontFamily: th.font2, fontSize: 54, color: "#fff", textShadow: "3px 0 #ff71ce, -3px 0 #01cdfe" }}>PLAY ▶ &nbsp;SP</div>}<div style={{ position: "absolute", left: 0, right: 0, top: ((t * 180) % 2400) - 200, height: 26, background: "rgba(255,255,255,.12)", filter: "blur(2px)" }} /></div>;
    case "glitch": {
      const on = rnd(Math.floor(frame / 2) + 3) > 0.86;
      if (!on) return null;
      return <div style={full}>{Array.from({ length: 5 }, (_, i) => <div key={i} style={{ position: "absolute", left: 0, right: 0, top: rnd(frame + i) * H, height: 10 + rnd(frame * 3 + i) * 50, background: ["#ff003c", "#00ff9f", "#fff", "#7a00ff", "#000"][i], opacity: 0.55, mixBlendMode: "screen", transform: `translateX(${(rnd(frame + i * 9) - 0.5) * 200}px)` }} />)}</div>;
    }
    case "leaded": {
      const cells: React.ReactNode[] = [];
      const cols = ["#7b1e3a", "#1d4e89", "#e0a526", "#2a7f62", "#6a2c91", "#c8553d"];
      const B = 70;
      let i = 0;
      for (let x = 0; x < W; x += 108) { cells.push(<rect key={i} x={x} y={0} width={108} height={B} fill={cols[i++ % 6]} />); cells.push(<rect key={i} x={x} y={H - B} width={108} height={B} fill={cols[i++ % 6]} />); }
      for (let y = B; y < H - B; y += 120) { cells.push(<rect key={i} x={0} y={y} width={B} height={120} fill={cols[i++ % 6]} />); cells.push(<rect key={i} x={W - B} y={y} width={B} height={120} fill={cols[i++ % 6]} />); }
      return (
        <svg style={full} width={W} height={H}>
          <g opacity={0.92} stroke="#1d1d1d" strokeWidth={8}>{cells}</g>
          <rect x={B} y={B} width={W - 2 * B} height={H - 2 * B} fill="none" stroke="#1d1d1d" strokeWidth={14} />
          <rect x={0} y={0} width={W} height={H} fill="none" stroke="#1d1d1d" strokeWidth={20} />
        </svg>
      );
    }
    case "rays": return <div style={{ ...full, mixBlendMode: "screen", opacity: 0.3, background: `linear-gradient(${110 + Math.sin(t * 0.5) * 6}deg, transparent 20%, rgba(255,240,180,.5) 30%, transparent 40%, transparent 55%, rgba(255,200,240,.4) 62%, transparent 72%)` }} />;
    case "speedlines": {
      const sd = Math.floor(frame / 2);
      return <svg style={{ ...full, opacity: 0.16 }} width={W} height={H}>{Array.from({ length: 48 }, (_, i) => { const a = (i / 48) * Math.PI * 2 + rnd(sd + i) * 0.08; const r0 = 520 + rnd(sd * 3 + i) * 200; return <line key={i} x1={540 + Math.cos(a) * r0} y1={960 + Math.sin(a) * r0 * 1.6} x2={540 + Math.cos(a) * 1600} y2={960 + Math.sin(a) * 2600} stroke="#000" strokeWidth={4 + rnd(i) * 8} />; })}</svg>;
    }
    case "leak": return <div style={{ ...full, mixBlendMode: "screen", opacity: 0.35 + Math.sin(t * 1.3) * 0.1, background: `radial-gradient(circle at ${20 + Math.sin(t * 0.7) * 15}% 10%, rgba(255,120,40,.7), transparent 40%), radial-gradient(circle at 95% ${80 + Math.cos(t * 0.6) * 10}%, rgba(255,60,90,.5), transparent 35%)` }} />;
    case "parchment": return <div style={full}><svg style={{ ...full, mixBlendMode: "multiply", opacity: 0.2 }} width={W} height={H}><rect width={W} height={H} filter="url(#papertex)" /></svg><div style={{ ...full, background: "rgba(233,216,180,.18)", mixBlendMode: "multiply" }} /></div>;
    case "facets": return <svg style={{ ...full, mixBlendMode: "soft-light", opacity: 0.55 }} width={W} height={H}>{Array.from({ length: 6 }, (_, r) => Array.from({ length: 4 }, (_, c) => { const x = c * 270, y = r * 320; return <g key={`${r}-${c}`}><polygon points={`${x},${y} ${x + 270},${y} ${x},${y + 320}`} fill="#fff" opacity={0.25 + rnd(r * 4 + c) * 0.2} /><polygon points={`${x + 270},${y} ${x + 270},${y + 320} ${x},${y + 320}`} fill="#000" opacity={0.15 + rnd(r * 7 + c) * 0.15} /></g>; }))}</svg>;
    case "fireflies": return <div style={full}>{Array.from({ length: 30 }, (_, i) => { const x = rnd(i) * W + Math.sin(t * (0.6 + rnd(i * 2)) + i) * 60; const y = rnd(i + 9) * H + Math.cos(t * (0.5 + rnd(i * 5)) + i) * 80; const g = 0.4 + 0.6 * Math.abs(Math.sin(t * 2 + i)); return <div key={i} style={{ position: "absolute", left: x, top: y, width: 14, height: 14, borderRadius: "50%", background: "#e9ff8a", opacity: g, boxShadow: "0 0 18px 8px rgba(200,255,120,.55)" }} />; })}</div>;
    case "fog": return <div style={{ ...full, background: "linear-gradient(0deg, rgba(80,200,200,.22), transparent 35%)" }} />;
    case "gridlight": return <div style={{ ...full, opacity: 0.5, backgroundImage: "linear-gradient(rgba(29,53,87,.08) 2px, transparent 2px), linear-gradient(90deg, rgba(29,53,87,.08) 2px, transparent 2px)", backgroundSize: "90px 90px" }} />;
    case "progress": return <div style={{ position: "absolute", left: 50, right: 50, top: 40, height: 22, borderRadius: 11, background: "rgba(29,53,87,.15)" }}><div style={{ width: `${clamp(t / total) * 100}%`, height: "100%", borderRadius: 11, background: "#e63946" }} /><div style={{ position: "absolute", right: 0, top: 26, fontFamily: th.font2, fontSize: 40, color: "#1d3557" }}>{Math.round(clamp(t / total) * 100)}%</div></div>;
    case "flicker": return <div style={{ ...full, background: "#fff", opacity: rnd(frame) * 0.07 }} />;
    case "scratches": return <svg style={full} width={W} height={H}>{Array.from({ length: 3 }, (_, i) => rnd(frame * 7 + i) > 0.5 ? <line key={i} x1={rnd(frame + i * 13) * W} y1={0} x2={rnd(frame + i * 13) * W + 6} y2={H} stroke="#000" strokeWidth={2 + rnd(i + frame) * 2} opacity={0.35} /> : null)}<circle cx={rnd(frame * 2) * W} cy={rnd(frame * 5) * H} r={4} fill="#000" opacity={0.4} /></svg>;
    case "irisvig": return <div style={{ ...full, background: "radial-gradient(ellipse 62% 48% at center, transparent 82%, #111 100%)" }} />;
    case "glowhaze": return <div style={{ ...full, mixBlendMode: "screen", background: "radial-gradient(ellipse at 50% 0%, rgba(255,43,214,.28), transparent 50%), radial-gradient(ellipse at 50% 100%, rgba(60,240,255,.2), transparent 45%)" }} />;
    default: return null;
  }
};

const MidLayer: React.FC<{ kind: string; t: number }> = ({ kind, t }) => {
  const full: React.CSSProperties = { position: "absolute", inset: 0 };
  switch (kind) {
    case "isogrid": return <svg style={{ ...full, opacity: 0.25 }} width={W} height={H}><g stroke="#fff" strokeWidth={4}>{Array.from({ length: 16 }, (_, i) => <line key={"a" + i} x1={-800 + i * 160} y1={FLOOR} x2={-800 + i * 160 + 1340} y2={H} />)}{Array.from({ length: 16 }, (_, i) => <line key={"b" + i} x1={1880 - i * 160} y1={FLOOR} x2={1880 - i * 160 - 1340} y2={H} />)}</g></svg>;
    case "neongrid": case "vaporgrid": {
      const col = kind === "neongrid" ? "#ff2bd6" : "#01cdfe";
      const off = (t * 0.6) % 1;
      return <svg style={{ ...full, opacity: 0.6 }} width={W} height={H}><g stroke={col} strokeWidth={3}>{Array.from({ length: 12 }, (_, i) => { const z = (i + off) / 12; const y = FLOOR + Math.pow(z, 2.2) * (H - FLOOR); return <line key={i} x1={0} y1={y} x2={W} y2={y} />; })}{Array.from({ length: 15 }, (_, i) => <line key={"v" + i} x1={540} y1={FLOOR} x2={-1400 + i * 280} y2={H} />)}</g></svg>;
    }
    case "vaporsun": return <svg style={full} width={W} height={H}><defs><clipPath id="vclip"><rect x={0} y={0} width={W} height={FLOOR} /></clipPath></defs><g clipPath="url(#vclip)" opacity={0.85}><circle cx={540} cy={760} r={260} fill="url(#vsun)" />{Array.from({ length: 6 }, (_, i) => <rect key={i} x={260} y={800 + i * 42 - ((t * 20) % 42)} width={560} height={8 + i * 3} fill="#2a0845" />)}</g></svg>;
    case "bigsun": return <svg style={full} width={W} height={H}><circle cx={540} cy={820} r={300} fill="#fff3b0" opacity={0.85} /></svg>;
    default: return null;
  }
};

/* ------------------------------------------------------------------ O'tishlar */
const transStyle = (kind: string, p: number, frame: number): [React.CSSProperties, React.ReactNode] => {
  const e = easeOut(p);
  if (p >= 1) return [{}, null];
  switch (kind) {
    case "slide": return [{ transform: `translateX(${(1 - e) * W}px) rotate(${(1 - e) * 4}deg)` }, null];
    case "burst": { const R = e * 2600; const pts = Array.from({ length: 24 }, (_, i) => { const r = i % 2 ? R * 0.6 : R; const a = (i / 24) * Math.PI * 2; return `${540 + Math.cos(a) * r}px ${960 + Math.sin(a) * r}px`; }).join(","); return [{ clipPath: `polygon(${pts})` }, null]; }
    case "flash": return [{}, <div key="fl" style={{ position: "absolute", inset: 0, background: "#ff9cf0", opacity: 1 - p }} />];
    case "pixel": return [{ opacity: Math.floor(p * 5) / 4, filter: `blur(${(1 - p) * 6}px)` }, null];
    case "wipe": return [{ clipPath: `inset(0 ${100 - e * 100}% 0 0)` }, null];
    case "spin": return [{ transform: `rotate(${(1 - e) * 540}deg) scale(${0.1 + 0.9 * e})` }, null];
    case "fade": return [{ opacity: e }, null];
    case "slap": return [{ transform: `scale(${1.35 - 0.35 * e}) rotate(${(1 - e) * -7}deg)`, opacity: Math.min(1, p * 3) }, null];
    case "tvoff": return [{ transform: `scaleY(${Math.max(0.01, e)})`, filter: `brightness(${1 + (1 - e) * 3})` }, null];
    case "bubble": return [{ clipPath: `circle(${e * 130}% at 50% 100%)` }, null];
    case "rise": return [{ transform: `translateY(${(1 - e) * 500}px)`, opacity: e }, null];
    case "scribble": { const X = e * (W + 700); return [{ clipPath: `polygon(0 0, ${X}px 0, ${X - 700}px 100%, 0 100%)` }, null]; }
    case "quad": { const n = Math.floor(p * 4) + 1; const rects = [[0, 0], [540, 0], [0, 960], [540, 960]].slice(0, n).map(([x, y]) => `M${x} ${y} h540 v960 h-540 z`).join(" "); return [{ clipPath: `path('${rects}')` }, null]; }
    case "squash": return [{ transform: `scaleX(${1 + 0.35 * (1 - e)}) scaleY(${e})`, transformOrigin: "50% 100%" }, null];
    case "flipup": return [{ transform: `perspective(2200px) rotateX(${(1 - e) * 95}deg)`, transformOrigin: "50% 0%" }, null];
    case "tiles": { const s = e * 120; const rects: string[] = []; for (let r = 0; r < 8; r++) for (let c = 0; c < 5; c++) { const cx = c * 216 + 108, cy = r * 240 + 120; const hs = s * 1.2 * (1 + 0.3 * ((r + c) % 2)); rects.push(`M${cx - hs} ${cy - hs} h${hs * 2} v${hs * 2} h${-hs * 2} z`); } return [{ clipPath: `path('${rects.join(" ")}')` }, null]; }
    case "swirl": return [{ transform: `rotate(${(1 - e) * -160}deg) scale(${0.2 + 0.8 * e})`, opacity: e }, null];
    case "glitch": return [{ transform: `translateX(${(rnd(frame) - 0.5) * 160 * (1 - p)}px)`, filter: `hue-rotate(${(1 - p) * 180}deg)`, opacity: rnd(frame * 3) > 0.3 ? 1 : 0 }, null];
    case "diamond": { const d = e * 160; return [{ clipPath: `polygon(50% ${50 - d}%, ${50 + d}% 50%, 50% ${50 + d}%, ${50 - d}% 50%)` }, null]; }
    case "slideup": return [{ transform: `translateY(${(1 - e) * H}px)` }, null];
    case "slash": { const X = e * 300; return [{ clipPath: `polygon(0 0, ${X}% 0, 0 ${X}%)` }, null]; }
    case "drop": return [{ transform: `translateY(${-(1 - bounceOut(p)) * 1500}px) rotate(${(1 - e) * -14}deg)` }, null];
    case "levelup": return [{}, <div key="lv" style={{ position: "absolute", inset: 0, background: "#fff", opacity: (1 - p) * 0.8 }} />];
    case "page": return [{ transform: `perspective(2600px) rotateY(${(1 - e) * -100}deg)`, transformOrigin: "0% 50%", boxShadow: "-30px 0 60px rgba(0,0,0,.35)" }, null];
    case "fold": return [{ transform: `perspective(2600px) rotateX(${(1 - e) * -90}deg)`, transformOrigin: "50% 0%", filter: `brightness(${0.6 + 0.4 * e})` }, null];
    case "wipedown": return [{ clipPath: `inset(0 0 ${100 - e * 100}% 0)` }, null];
    case "iris": return [{ clipPath: `circle(${e * 120}% at 50% 50%)` }, null];
    default: return [{}, null];
  }
};

/* ------------------------------------------------------------------ Bitta sahna */
const camStyle = (cam: string | null, t: number, dur: number, k: number): string => {
  const u = clamp(t / Math.max(0.5, dur));
  switch (cam) {
    case "in": return `scale(${1 + 0.16 * easeInOut(u)})`;
    case "out": return `scale(${1.2 - 0.2 * easeInOut(u)})`;
    case "shake": { const a = Math.exp(-t * 2.5) * 22; return `translate(${Math.sin(t * 47) * a}px,${Math.cos(t * 39) * a}px) scale(1.06)`; }
    case "pan": return `scale(1.12) translateX(${(u - 0.5) * (k % 2 ? 90 : -90)}px)`;
    default: return `scale(${1.02 + 0.04 * u}) translateY(${(k % 2 ? -1 : 1) * 10 * u}px)`;
  }
};

const Scene: React.FC<{ ep: any; k: number; th: Theme; lead: number; dur: number }> = ({ ep, k, th, lead, dur }) => {
  const lf = useCurrentFrame();
  const { fps } = useVideoConfig();
  const ln = ep.lines[k];
  const q = th.stop > 1 ? Math.floor(lf / th.stop) * th.stop : lf;
  const t = (q - lead) / fps;
  const Tabs = (lf - lead) / fps + (k === 0 ? 0 : ln.s - 0.12);
  const p = makePaint(th);
  const pIn = lead > 0 ? clamp(lf / lead) : 1;
  const [ts, extra] = transStyle(th.trans, pIn, lf);
  // gapiruvchi: ovoz narrator bo'lmasa, birinchi personaj
  let talk = 0;
  if (ln.v !== "n") for (const w of ln.words) if (Tabs >= w.s - 0.02 && Tabs <= w.e + 0.04) talk = 0.35 + 0.65 * Math.abs(Math.sin((Tabs - w.s) * 17));
  const jitter = th.stop > 1 ? `translate(${(rnd(Math.floor(lf / th.stop)) - 0.5) * 5}px,${(rnd(Math.floor(lf / th.stop) + 5) - 0.5) * 5}px) rotate(${(rnd(Math.floor(lf / th.stop) + 9) - 0.5) * 0.6}deg)` : "";
  const chroma = th.ov.includes("chroma") ? " drop-shadow(4px 0 0 rgba(255,0,0,.45)) drop-shadow(-4px 0 0 rgba(0,255,255,.45))" : "";
  const sceneF = `${th.filter ?? ""}${["boil", "pixel", "water", "crayon"].includes(th.svgf ?? "") ? ` url(#${th.svgf})` : ""}${chroma}`.trim();
  const layerF = `${th.svgf === "bevel" ? "url(#bevel) " : th.svgf === "fabric" ? "url(#fabric) " : ""}${th.layerFilter ?? ""}`.trim();
  const bigY = k === 0 ? 0.42 * H : 0.165 * H;
  const cast = ln.cast.map((c: string) => { const [nm, rest] = c.split("@"); const [x, pose, face, size] = rest.split(":"); return { nm, x: Number(x), pose, face, size: Number(size || 1) }; });
  return (
    <AbsoluteFill style={{ background: th.canvas ?? th.page ?? "#000", overflow: "hidden", ...ts }}>
      {th.ov.filter((o) => UNDER.includes(o)).map((o) => <Overlay key={o} kind={o} t={t} frame={lf} th={th} k={k} total={ep.total} ep={ep} />)}
      <AbsoluteFill style={{ transform: `${camStyle(ln.cam, Math.max(0, t), dur, k)} ${jitter}`, transformOrigin: "50% 62%", filter: sceneF || undefined }}>
        <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
          <Background name={ln.bg} p={p} th={th} t={Math.max(0, t) + k * 3} />
        </svg>
        {th.ov.filter((o) => MID.includes(o)).map((o) => <MidLayer key={o} kind={o} t={t} />)}
        <svg width={W} height={H} style={{ position: "absolute", inset: 0, filter: layerF || undefined, overflow: "visible" }}>
          {cast.map((c: any, i: number) => (
            <Avatar key={i} idx={i} name={c.nm} def={ep.chars[c.nm] ?? ["#888888", "#333333", 0]} x={c.x} pose={c.pose} face={c.face} size={c.size} t={Math.max(0, t) + i * 0.37} talk={i === 0 ? talk : 0} th={th} p={p} />
          ))}
        </svg>
        <div style={{ position: "absolute", inset: 0, filter: `${propFilter(th)} ${th.layerFilter && th.mode !== "neon" && th.mode !== "glow" ? th.layerFilter : ""}`.trim() || undefined }}>
          {ln.props.map((s: string, i: number) => <PropItem key={i} spec={s} i={i} t={Math.max(0, t)} th={th} />)}
        </div>
        {th.ov.includes("callout") && cast[0] && t > 0.3 && (
          <div style={{ position: "absolute", left: cast[0].x * W + 120, top: 780, fontFamily: th.font2, fontSize: 54, color: "#fff", background: "#e63946", padding: "6px 22px", borderRadius: 10, opacity: clamp((t - 0.3) / 0.3) }}>
            ← {cast[0].nm.toUpperCase()}
          </div>
        )}
      </AbsoluteFill>
      {ln.big && <BigText text={ln.big} t={Math.max(0, t)} th={th} y={bigY} />}
      {extra}
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ Ramkalar (polaroid/gazeta/kitob/arkada) */
const WIN: Record<string, { x: number; y: number; w: number }> = {
  polaroid: { x: 110, y: 210, w: 860 },
  news: { x: 90, y: 470, w: 900 },
  book: { x: 100, y: 250, w: 880 },
  arcade: { x: 40, y: 190, w: 1000 },
};

const FrameChrome: React.FC<{ th: Theme; ep: any; T: number; k: number; frame: number; under: boolean }> = ({ th, ep, T, k, frame, under }) => {
  const f = th.frame!;
  const win = WIN[f];
  const s = win.w / W, h = 1600 * s;
  if (under) {
    if (f === "polaroid") return <div style={{ position: "absolute", left: win.x - 34, top: win.y - 34, width: win.w + 68, height: h + 230, background: "#fbfaf5", boxShadow: "0 20px 40px rgba(0,0,0,.4)", transform: `rotate(${(rnd(k) - 0.5) * 5}deg)` }} />;
    if (f === "book") return <div style={{ position: "absolute", inset: 30, background: "#f6ecd2", borderRadius: 18, boxShadow: "inset 0 0 0 14px #7f1d1d, inset 0 0 0 22px #e0c27a, 0 0 0 8px #3b2a1a" }} />;
    return null;
  }
  switch (f) {
    case "polaroid": {
      const r = Math.min(1, ((T - ep.lines[k].s) + 0.5) / 0.6);
      return <div style={{ position: "absolute", left: win.x, top: win.y + h + 40, width: win.w, textAlign: "center", fontFamily: th.font, fontSize: 64, color: "#2b2118", transform: `rotate(${(rnd(k) - 0.5) * 5}deg)`, opacity: r }}>{ep.lines[k].big ?? (k === 0 ? "In This Town ✶" : `#${k + 1}`)}</div>;
    }
    case "news": return (
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 460, padding: "40px 70px 0", fontFamily: th.font, color: "#111" }}>
        <div style={{ textAlign: "center", fontSize: 92, letterSpacing: 4, borderBottom: "6px double #111", paddingBottom: 6 }}>THE TOWN TIMES</div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 26, padding: "8px 0", borderBottom: "3px solid #111", fontFamily: th.font2 }}><span>VOL. XXX</span><span>SPECIAL EDITION</span><span>25¢</span></div>
        <div style={{ textAlign: "center", fontSize: 54, lineHeight: 1.05, marginTop: 16 }}>IN THIS TOWN, {ep.rule.replace("|", " ")}</div>
      </div>
    );
    case "book": return (
      <div style={{ position: "absolute", left: 0, right: 0, top: 0 }}>
        {T > Math.max(3.3, ep.lines[0].e + 0.2) + 0.4 && <div style={{ position: "absolute", left: 0, right: 0, top: 70, textAlign: "center", fontFamily: th.font, fontSize: 60, color: "#7f1d1d", fontStyle: "italic" }}>~ Chapter {k + 1} ~</div>}
        <div style={{ position: "absolute", left: 0, right: 0, top: 1845, textAlign: "center", fontFamily: th.font, fontSize: 36, color: "#3b2a1a" }}>— {k + 1} —</div>
      </div>
    );
    case "arcade": {
      const score = String(k * 1250 + Math.floor((T % 40) * 37)).padStart(6, "0");
      return (
        <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 180, fontFamily: th.font, color: "#fff", fontSize: 44, display: "flex", justifyContent: "space-between", padding: "60px 60px 0" }}>
          <span>SCORE <span style={{ color: "#ffe600" }}>{score}</span></span>
          <span style={{ color: "#ff004d" }}>{"♥".repeat(3)}</span>
          <span>STAGE {k + 1}</span>
          {T - ep.lines[k].s < 0.7 && k > 0 && <div style={{ position: "absolute", left: 0, right: 0, top: 820, textAlign: "center", fontSize: 110, color: "#ffe600", textShadow: "8px 8px 0 #ff004d", opacity: Math.floor(frame / 4) % 2 ? 1 : 0.4 }}>STAGE {k + 1}</div>}
        </div>
      );
    }
  }
  return null;
};

/* ------------------------------------------------------------------ Butun epizod */
export const Episode: React.FC<{ ep: any }> = ({ ep }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const th = getThemes()[ep.style];
  const T = frame / fps;
  const n = ep.lines.length;
  const starts = ep.lines.map((l: any, k: number) => (k === 0 ? 0 : Math.round((l.s - 0.12) * fps)));
  const ends = starts.map((s: number, k: number) => (k < n - 1 ? starts[k + 1] : durationInFrames));
  const kNow = Math.max(0, starts.filter((s: number) => s <= frame).length - 1);
  const hookEnd = Math.max(3.3, ep.lines[0].e + 0.2);
  const glitchOn = th.ov.includes("glitch") && rnd(Math.floor(frame / 2) + 3) > 0.86;
  const framed = !!th.frame;
  const win = framed ? WIN[th.frame!] : null;
  const scenes = (
    <AbsoluteFill style={glitchOn ? { transform: `translateX(${(rnd(frame) - 0.5) * 40}px)`, filter: `hue-rotate(${rnd(frame * 2) * 90}deg)` } : undefined}>
      {ep.lines.map((_: any, k: number) => {
        const lead = k === 0 ? 0 : Math.min(TR, starts[k] - starts[k - 1] - 1);
        const from = starts[k] - lead;
        return (
          <Sequence key={k} from={from} durationInFrames={ends[k] - from} layout="none">
            <Scene ep={ep} k={k} th={th} lead={lead} dur={(ends[k] - starts[k]) / fps} />
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
  const winS = win ? win.w / W : 1;
  return (
    <AbsoluteFill style={{ background: th.page ?? th.canvas ?? "#111", overflow: "hidden" }}>
      <Defs frame={frame} />
      {framed ? (
        <>
          <FrameChrome th={th} ep={ep} T={T} k={kNow} frame={frame} under />
          <div style={{ position: "absolute", left: win!.x, top: win!.y, width: win!.w, height: 1600 * winS, overflow: "hidden", transform: th.frame === "polaroid" ? `rotate(${(rnd(kNow) - 0.5) * 5}deg)` : undefined, boxShadow: th.frame === "arcade" ? "0 0 0 8px #3cf0ff, 0 0 30px #3cf0ff" : th.frame === "news" ? "0 0 0 5px #111" : undefined }}>
            <div style={{ position: "absolute", left: 0, top: -160 * winS, width: W, height: H, transform: `scale(${winS})`, transformOrigin: "0 0" }}>{scenes}</div>
          </div>
          <FrameChrome th={th} ep={ep} T={T} k={kNow} frame={frame} under={false} />
        </>
      ) : (
        scenes
      )}
      {th.ov.filter((o) => !MID.includes(o) && !UNDER.includes(o)).map((o) => <Overlay key={o} kind={o} t={T} frame={frame} th={th} k={kNow} total={ep.total} ep={ep} />)}
      {th.frame !== "news" && <Hook rule={ep.rule} t={T} end={hookEnd} th={th} />}
      <Captions ep={ep} T={T} th={th} y={th.frame === "news" ? 1790 : th.frame === "polaroid" ? 1740 : 1600} />
      <Html5Audio src={staticFile(`${ep.id}.wav`)} />
    </AbsoluteFill>
  );
};
