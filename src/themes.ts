// 30 vizual uslub. Har biri: shrift, rang rejimi, filtrlar, overlaylar, o'tish turi, ramka, subtitr uslubi.
import { loadFont as fLilita } from "@remotion/google-fonts/LilitaOne";
import { loadFont as fBangers } from "@remotion/google-fonts/Bangers";
import { loadFont as fMonoton } from "@remotion/google-fonts/Monoton";
import { loadFont as fOrbitron } from "@remotion/google-fonts/Orbitron";
import { loadFont as fPress } from "@remotion/google-fonts/PressStart2P";
import { loadFont as fCabin } from "@remotion/google-fonts/CabinSketch";
import { loadFont as fSpecial } from "@remotion/google-fonts/SpecialElite";
import { loadFont as fPlayfair } from "@remotion/google-fonts/PlayfairDisplay";
import { loadFont as fCaveat } from "@remotion/google-fonts/Caveat";
import { loadFont as fBungee } from "@remotion/google-fonts/Bungee";
import { loadFont as fVT } from "@remotion/google-fonts/VT323";
import { loadFont as fFredoka } from "@remotion/google-fonts/Fredoka";
import { loadFont as fNunito } from "@remotion/google-fonts/Nunito";
import { loadFont as fGloria } from "@remotion/google-fonts/GloriaHallelujah";
import { loadFont as fBowlby } from "@remotion/google-fonts/BowlbyOneSC";
import { loadFont as fBaloo } from "@remotion/google-fonts/Baloo2";
import { loadFont as fAnton } from "@remotion/google-fonts/Anton";
import { loadFont as fPatrick } from "@remotion/google-fonts/PatrickHand";
import { loadFont as fRubikMono } from "@remotion/google-fonts/RubikMonoOne";
import { loadFont as fRighteous } from "@remotion/google-fonts/Righteous";
import { loadFont as fCinzel } from "@remotion/google-fonts/Cinzel";
import { loadFont as fChewy } from "@remotion/google-fonts/Chewy";
import { loadFont as fDela } from "@remotion/google-fonts/DelaGothicOne";
import { loadFont as fMarker } from "@remotion/google-fonts/PermanentMarker";
import { loadFont as fSilk } from "@remotion/google-fonts/Silkscreen";
import { loadFont as fKalam } from "@remotion/google-fonts/Kalam";
import { loadFont as fZen } from "@remotion/google-fonts/ZenMaruGothic";
import { loadFont as fShrik } from "@remotion/google-fonts/Shrikhand";
import { loadFont as fBebas } from "@remotion/google-fonts/BebasNeue";
import { loadFont as fRye } from "@remotion/google-fonts/Rye";

const L = (fn: any, w = "400"): string => {
  try {
    return fn("normal", { weights: [w], subsets: ["latin"] }).fontFamily;
  } catch {
    return fn().fontFamily;
  }
};

export type Theme = {
  key: string;
  font: string; // sarlavha / hook
  font2: string; // subtitr
  mode: string; // fill | pastel | line | neon | mono | sil | glow | ink | pop | glass | water | crayon
  outline?: string;
  ow?: number;
  dash?: string;
  canvas?: string; // line/neon rejimlarda fon
  line?: string;
  filter?: string; // butun sahna CSS filtri
  layerFilter?: string; // personaj va props qatlami
  svgf?: string; // boil | pixel | water | crayon | bevel | fabric
  ov: string[];
  stop: number; // stop-motion qadam (kadr)
  trans: string;
  round: number;
  frame?: string; // polaroid | news | book | arcade
  hook: { box: string; fg: string; accent: string; bg?: string };
  cap: { fg: string; hl: string; stroke: string; sw: number; bg?: string; rot?: number };
  big: { fg: string; bg: string; stroke: string; shape: string };
  bounce?: boolean;
  sky?: string;
  page?: string;
};

let cache: Record<string, Theme> | null = null;

export const getThemes = (): Record<string, Theme> => {
  if (cache) return cache;
  const T: Theme[] = [
    { key: "paper", font: L(fLilita), font2: L(fLilita), mode: "fill", filter: "saturate(1.05)", layerFilter: "drop-shadow(9px 12px 0 rgba(40,20,0,.28))",
      ov: ["paper"], stop: 3, trans: "slide", round: 3, page: "#f3e9d6",
      hook: { box: "paper", fg: "#3b2a1a", accent: "#e76f51", bg: "#fffaf0" }, cap: { fg: "#fffaf0", hl: "#ffd166", stroke: "#3b2a1a", sw: 14 },
      big: { fg: "#3b2a1a", bg: "#ffd166", stroke: "#3b2a1a", shape: "paper" } },
    { key: "comic", font: L(fBangers), font2: L(fBangers), mode: "fill", outline: "#111", ow: 8, filter: "saturate(1.35) contrast(1.08)",
      ov: ["halftone", "comicframe"], stop: 1, trans: "burst", round: 6,
      hook: { box: "comic", fg: "#111", accent: "#e63946", bg: "#ffe600" }, cap: { fg: "#fff", hl: "#ffe600", stroke: "#111", sw: 16 },
      big: { fg: "#e63946", bg: "#ffe600", stroke: "#111", shape: "burst" } },
    { key: "neon", font: L(fMonoton), font2: L(fOrbitron, "900"), mode: "neon", canvas: "#0a0118", layerFilter: "drop-shadow(0 0 10px #ff2bd6) drop-shadow(0 0 22px #7b2cff)",
      ov: ["neongrid", "glowhaze"], stop: 1, trans: "flash", round: 18, page: "#0a0118",
      hook: { box: "neon", fg: "#ff5ce1", accent: "#3cf0ff" }, cap: { fg: "#ffffff", hl: "#3cf0ff", stroke: "#ff2bd6", sw: 4 },
      big: { fg: "#fff", bg: "none", stroke: "#3cf0ff", shape: "neon" } },
    { key: "pixel", font: L(fPress), font2: L(fPress), mode: "fill", outline: "#000", ow: 6, svgf: "pixel", ov: ["scanlight"], stop: 2, trans: "pixel", round: 0,
      hook: { box: "pixel", fg: "#fff", accent: "#ffe600", bg: "#1d2b53" }, cap: { fg: "#fff", hl: "#00e436", stroke: "#000", sw: 12 },
      big: { fg: "#ffe600", bg: "#ff004d", stroke: "#000", shape: "pixel" } },
    { key: "chalk", font: L(fCabin, "700"), font2: L(fCabin, "700"), mode: "line", canvas: "#23413a", line: "#f4f1e8", ow: 6, svgf: "boil",
      ov: ["chalkdust", "boardframe"], stop: 2, trans: "wipe", round: 6, page: "#23413a",
      hook: { box: "chalk", fg: "#f4f1e8", accent: "#ffd6e0" }, cap: { fg: "#f4f1e8", hl: "#ffe08a", stroke: "#23413a", sw: 4 },
      big: { fg: "#ffe08a", bg: "none", stroke: "#f4f1e8", shape: "chalk" } },
    { key: "blueprint", font: L(fSpecial), font2: L(fSpecial), mode: "line", canvas: "#0d4c92", line: "#e8f4ff", ow: 4, ov: ["bpgrid", "dims"], stop: 1, trans: "wipe", round: 0, page: "#0d4c92",
      hook: { box: "blueprint", fg: "#e8f4ff", accent: "#ffd166" }, cap: { fg: "#e8f4ff", hl: "#ffd166", stroke: "#0d4c92", sw: 6 },
      big: { fg: "#ffd166", bg: "none", stroke: "#e8f4ff", shape: "stamp" } },
    { key: "newspaper", font: L(fPlayfair, "900"), font2: L(fPlayfair, "900"), mode: "mono", outline: "#111", ow: 5, filter: "grayscale(1) contrast(1.15)",
      ov: ["halftonedark"], stop: 1, trans: "spin", round: 0, frame: "news", page: "#efe9dc",
      hook: { box: "news", fg: "#111", accent: "#111" }, cap: { fg: "#111", hl: "#b5121b", stroke: "#efe9dc", sw: 10 },
      big: { fg: "#111", bg: "#efe9dc", stroke: "#111", shape: "headline" } },
    { key: "watercolor", font: L(fCaveat, "700"), font2: L(fCaveat, "700"), mode: "water", svgf: "water", ov: ["paper", "bleed"], stop: 1, trans: "fade", round: 30, page: "#fbf6ee",
      hook: { box: "water", fg: "#2b4162", accent: "#e56b9f" }, cap: { fg: "#2b4162", hl: "#e56b9f", stroke: "#fbf6ee", sw: 12 },
      big: { fg: "#e56b9f", bg: "none", stroke: "#fbf6ee", shape: "splash" } },
    { key: "sticker", font: L(fBungee), font2: L(fBungee), mode: "fill", round: 22, stop: 2, trans: "slap",
      layerFilter: "drop-shadow(7px 0 0 #fff) drop-shadow(-7px 0 0 #fff) drop-shadow(0 7px 0 #fff) drop-shadow(0 -7px 0 #fff) drop-shadow(6px 10px 6px rgba(0,0,0,.35))",
      ov: ["scrapbook", "tape"], page: "#f7d9c4",
      hook: { box: "sticker", fg: "#111", accent: "#ff006e", bg: "#fff" }, cap: { fg: "#111", hl: "#ff006e", stroke: "#fff", sw: 16 },
      big: { fg: "#fff", bg: "#ff006e", stroke: "#fff", shape: "sticker" } },
    { key: "crt", font: L(fVT), font2: L(fVT), mode: "fill", outline: "#000", ow: 4, filter: "saturate(1.45) contrast(1.12)",
      ov: ["scanlines", "chroma", "rollbar", "crtvig", "crtosd"], stop: 1, trans: "tvoff", round: 4, page: "#000",
      hook: { box: "crt", fg: "#9dff9d", accent: "#ffffff" }, cap: { fg: "#fff", hl: "#9dff9d", stroke: "#000", sw: 10 },
      big: { fg: "#9dff9d", bg: "rgba(0,0,0,.7)", stroke: "#000", shape: "osd" } },
    { key: "pastel", font: L(fFredoka, "700"), font2: L(fFredoka, "700"), mode: "pastel", ov: ["bokeh"], stop: 1, trans: "bubble", round: 36, page: "#fdf0f5",
      layerFilter: "drop-shadow(0 14px 18px rgba(120,80,160,.22))",
      hook: { box: "pill", fg: "#6d597a", accent: "#f08ab3", bg: "#ffffff" }, cap: { fg: "#fff", hl: "#ffe5a3", stroke: "#b388c9", sw: 12 },
      big: { fg: "#fff", bg: "#f08ab3", stroke: "#fff", shape: "pill" } },
    { key: "isometric", font: L(fNunito, "900"), font2: L(fNunito, "900"), mode: "fill", layerFilter: "drop-shadow(16px 16px 0 rgba(30,30,60,.35))",
      ov: ["isogrid"], stop: 1, trans: "rise", round: 10,
      hook: { box: "block", fg: "#fff", accent: "#ffd166", bg: "#3d405b" }, cap: { fg: "#fff", hl: "#ffd166", stroke: "#3d405b", sw: 14 },
      big: { fg: "#fff", bg: "#3d405b", stroke: "#fff", shape: "block" } },
    { key: "crayon", font: L(fGloria), font2: L(fGloria), mode: "crayon", svgf: "crayon", ov: ["paperwhite", "grain"], stop: 3, trans: "scribble", round: 14, page: "#fffdf7",
      hook: { box: "crayon", fg: "#1d3557", accent: "#e63946" }, cap: { fg: "#1d3557", hl: "#e63946", stroke: "#fffdf7", sw: 12 },
      big: { fg: "#e63946", bg: "none", stroke: "#fffdf7", shape: "scribble" } },
    { key: "popart", font: L(fBowlby), font2: L(fBowlby), mode: "pop", outline: "#111", ow: 9, filter: "saturate(1.5)", ov: ["bendots"], stop: 1, trans: "quad", round: 4,
      hook: { box: "pop", fg: "#111", accent: "#ff1f8e", bg: "#ffe600" }, cap: { fg: "#fff", hl: "#ffe600", stroke: "#111", sw: 16 },
      big: { fg: "#111", bg: "#00b3ff", stroke: "#111", shape: "pop" } },
    { key: "clay", font: L(fBaloo, "800"), font2: L(fBaloo, "800"), mode: "fill", svgf: "bevel", round: 48, stop: 3, trans: "squash", ov: ["softvig"],
      layerFilter: "drop-shadow(0 18px 14px rgba(60,30,10,.35))",
      hook: { box: "clay", fg: "#fff", accent: "#ffd166", bg: "#e76f51" }, cap: { fg: "#fff", hl: "#ffd166", stroke: "#7a3e1d", sw: 14 },
      big: { fg: "#fff", bg: "#2a9d8f", stroke: "#fff", shape: "clay" } },
    { key: "silhouette", font: L(fAnton), font2: L(fAnton), mode: "sil", sky: "url(#sunset)", ov: ["bigsun", "birds"], stop: 1, trans: "fade", round: 6, page: "#ff9a6b",
      hook: { box: "sil", fg: "#2b0f3a", accent: "#fff3d6" }, cap: { fg: "#fff3d6", hl: "#ffd166", stroke: "#2b0f3a", sw: 10 },
      big: { fg: "#2b0f3a", bg: "none", stroke: "#fff3d6", shape: "plain" } },
    { key: "notebook", font: L(fPatrick), font2: L(fPatrick), mode: "line", canvas: "#fdfdf6", line: "#1b3a8a", ow: 6, svgf: "boil", ov: ["lined", "doodles"], stop: 3, trans: "flipup", round: 10, page: "#fdfdf6",
      hook: { box: "note", fg: "#1b3a8a", accent: "#e63946" }, cap: { fg: "#1b3a8a", hl: "#e63946", stroke: "#fdfdf6", sw: 10 },
      big: { fg: "#e63946", bg: "none", stroke: "#fdfdf6", shape: "circled" } },
    { key: "memphis", font: L(fRubikMono), font2: L(fRubikMono), mode: "fill", outline: "#111", ow: 6, ov: ["memphis"], stop: 1, trans: "tiles", round: 8, page: "#fff4e6",
      hook: { box: "memphis", fg: "#111", accent: "#ff3d7f", bg: "#3fd0c9" }, cap: { fg: "#fff", hl: "#ffd23f", stroke: "#111", sw: 14 },
      big: { fg: "#111", bg: "#ffd23f", stroke: "#111", shape: "memphis" } },
    { key: "vapor", font: L(fRighteous), font2: L(fRighteous), mode: "fill", filter: "hue-rotate(-18deg) saturate(1.35)", ov: ["vaporsun", "vaporgrid", "vhs"], stop: 1, trans: "swirl", round: 12,
      layerFilter: "drop-shadow(6px 0 0 rgba(255,60,200,.55)) drop-shadow(-6px 0 0 rgba(60,230,255,.55))",
      hook: { box: "vapor", fg: "#fff", accent: "#ff71ce", bg: "rgba(1,205,254,.25)" }, cap: { fg: "#fff", hl: "#ff71ce", stroke: "#3a0ca3", sw: 10 },
      big: { fg: "#fff", bg: "none", stroke: "#ff71ce", shape: "chrome" } },
    { key: "glitch", font: L(fOrbitron, "900"), font2: L(fOrbitron, "900"), mode: "fill", outline: "#000", ow: 4, filter: "contrast(1.2) saturate(1.25)", ov: ["glitch", "noise"], stop: 1, trans: "glitch", round: 4,
      hook: { box: "glitch", fg: "#fff", accent: "#00ff9f", bg: "#000" }, cap: { fg: "#fff", hl: "#00ff9f", stroke: "#000", sw: 12 },
      big: { fg: "#fff", bg: "#000", stroke: "#ff003c", shape: "glitch" } },
    { key: "glass", font: L(fCinzel, "900"), font2: L(fCinzel, "900"), mode: "glass", outline: "#1d1d1d", ow: 11, ov: ["leaded", "rays"], stop: 1, trans: "diamond", round: 0, page: "#1d1d1d",
      hook: { box: "glass", fg: "#ffe8a3", accent: "#ffffff", bg: "#2b1a4a" }, cap: { fg: "#ffe8a3", hl: "#ffffff", stroke: "#1d1d1d", sw: 12 },
      big: { fg: "#ffe8a3", bg: "#7b1e3a", stroke: "#1d1d1d", shape: "glasspanel" } },
    { key: "felt", font: L(fChewy), font2: L(fChewy), mode: "fill", outline: "rgba(255,255,255,.75)", ow: 4, dash: "14 10", svgf: "fabric", stop: 3, trans: "slideup", round: 26, ov: ["softvig"],
      layerFilter: "drop-shadow(4px 8px 4px rgba(0,0,0,.3))",
      hook: { box: "felt", fg: "#fff", accent: "#ffd166", bg: "#6a4c93" }, cap: { fg: "#fff", hl: "#ffd166", stroke: "#3c2a57", sw: 12 },
      big: { fg: "#fff", bg: "#e76f51", stroke: "#fff", shape: "felt" } },
    { key: "manga", font: L(fDela), font2: L(fDela), mode: "ink", outline: "#111", ow: 7, filter: "grayscale(1) contrast(1.3)", ov: ["speedlines", "screentone"], stop: 1, trans: "slash", round: 4, page: "#fff",
      hook: { box: "manga", fg: "#111", accent: "#111", bg: "#fff" }, cap: { fg: "#111", hl: "#111", stroke: "#fff", sw: 14 },
      big: { fg: "#fff", bg: "#111", stroke: "#111", shape: "manga" } },
    { key: "polaroid", font: L(fMarker), font2: L(fMarker), mode: "fill", filter: "sepia(.32) saturate(.95) contrast(1.05) brightness(1.04)", ov: ["leak", "grain"], stop: 1, trans: "drop", round: 8, frame: "polaroid", page: "#c9b79c",
      hook: { box: "marker", fg: "#2b2118", accent: "#b5121b" }, cap: { fg: "#fff", hl: "#ffd166", stroke: "#2b2118", sw: 12 },
      big: { fg: "#2b2118", bg: "none", stroke: "none", shape: "handwrite" } },
    { key: "arcade", font: L(fSilk, "700"), font2: L(fSilk, "700"), mode: "fill", outline: "#000", ow: 5, filter: "saturate(1.3)", ov: ["scanlight"], stop: 1, trans: "levelup", round: 0, frame: "arcade", page: "#000",
      hook: { box: "arcade", fg: "#fff", accent: "#ffe600", bg: "#000" }, cap: { fg: "#fff", hl: "#ffe600", stroke: "#000", sw: 12 },
      big: { fg: "#ffe600", bg: "#000", stroke: "#ff004d", shape: "arcade" } },
    { key: "storybook", font: L(fKalam, "700"), font2: L(fKalam, "700"), mode: "water", outline: "#3b2a1a", ow: 4, ov: ["parchment", "softvig"], stop: 1, trans: "page", round: 20, frame: "book", page: "#e9d8b4",
      hook: { box: "book", fg: "#3b2a1a", accent: "#7f1d1d" }, cap: { fg: "#3b2a1a", hl: "#7f1d1d", stroke: "#f6ecd2", sw: 12 },
      big: { fg: "#7f1d1d", bg: "none", stroke: "#f6ecd2", shape: "plain" } },
    { key: "origami", font: L(fZen, "900"), font2: L(fZen, "900"), mode: "fill", ov: ["facets"], stop: 1, trans: "fold", round: 0, layerFilter: "drop-shadow(10px 14px 0 rgba(0,0,0,.18))",
      hook: { box: "origami", fg: "#fff", accent: "#ffd166", bg: "#e63946" }, cap: { fg: "#fff", hl: "#ffd166", stroke: "#264653", sw: 12 },
      big: { fg: "#fff", bg: "#264653", stroke: "#fff", shape: "fold" } },
    { key: "glow", font: L(fShrik), font2: L(fShrik), mode: "glow", canvas: "#06142e", layerFilter: "drop-shadow(0 0 14px rgba(120,255,220,.65))", ov: ["fireflies", "fog"], stop: 1, trans: "fade", round: 20, page: "#06142e",
      hook: { box: "glowbox", fg: "#bfffee", accent: "#ffe66d" }, cap: { fg: "#e9fffa", hl: "#ffe66d", stroke: "#06142e", sw: 10 },
      big: { fg: "#ffe66d", bg: "none", stroke: "#06142e", shape: "neon" } },
    { key: "infographic", font: L(fBebas), font2: L(fBebas), mode: "fill", ov: ["gridlight", "progress", "callout"], stop: 1, trans: "wipedown", round: 12, page: "#f4f6fb",
      hook: { box: "info", fg: "#1d3557", accent: "#e63946", bg: "#fff" }, cap: { fg: "#1d3557", hl: "#e63946", stroke: "#fff", sw: 12, bg: "#fff" },
      big: { fg: "#fff", bg: "#1d3557", stroke: "#fff", shape: "stat" } },
    { key: "rubberhose", font: L(fRye), font2: L(fRye), mode: "fill", outline: "#111", ow: 8, filter: "sepia(.6) contrast(1.15) brightness(1.02)", ov: ["grain", "flicker", "scratches", "irisvig"], stop: 2, trans: "iris", round: 40, bounce: true, page: "#e8dcc0",
      hook: { box: "hose", fg: "#111", accent: "#7f1d1d", bg: "#f3e5c0" }, cap: { fg: "#f3e5c0", hl: "#fff", stroke: "#111", sw: 14 },
      big: { fg: "#111", bg: "#f3e5c0", stroke: "#111", shape: "banner" } },
  ];
  cache = Object.fromEntries(T.map((t) => [t.key, t]));
  return cache;
};
