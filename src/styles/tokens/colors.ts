/**
 * Satu sumber kebenaran tema: nilai palet di bawah hanya ditulis sekali
 * sebagai CSS variables pada `html[data-theme="light"|"dark"]` (lihat
 * global.ts). Komponen Emotion selalu memakai referensi `var(--vs-*)`
 * yang sama di server dan klien, jadi class tidak pernah campur
 * terang-gelap akibat hydration, dan toggle cukup mengganti data-theme.
 */
export const palettes = {
  light: {
    bg: "#ffffff",
    surface: "#ffffff",
    surface2: "#f2f2f2",
    surfaceHover: "#e5e5e5",
    headerBg: "rgba(255,255,255,0.6)",
    text: "#0f0f0f",
    muted: "#595959",
    border: "rgba(0,0,0,0.1)",
    borderStrong: "rgba(0,0,0,0.22)",
    accent: "#d81e12",
    accentHover: "#b8170d",
    accentSoft: "rgba(216,30,18,0.1)",
    accentText: "#ffffff",
    focusRing: "rgba(6,95,212,0.45)",
    skeleton: "#e8e8e8",
    skeletonShine: "#f6f6f6",
    success: "#116b30",
    danger: "#b3261e",
    warning: "#8f4d00",
    thumbBg: "#f0f0f0",
    overlay: "rgba(20,20,25,0.45)",
    glassBg: "rgba(255,255,255,0.52)",
    glassBgStrong: "rgba(255,255,255,0.7)",
    glassBorder: "rgba(255,255,255,0.72)",
    glassHighlight: "rgba(255,255,255,0.95)",
    glassEdge: "rgba(0,0,0,0.08)",
    glassSheen: "rgba(255,255,255,0.55)",
    glassBrightness: "1.04",
    chipBg: "rgba(0,0,0,0.06)",
    chipActiveBg: "#0f0f0f",
    chipActiveText: "#ffffff",
    shadow: "0 12px 36px rgba(20,20,25,0.14), 0 2px 8px rgba(20,20,25,0.08)",
    shadowSm: "0 4px 16px rgba(20,20,25,0.1), 0 1px 4px rgba(20,20,25,0.06)",
    shadowLg: "0 28px 64px rgba(20,20,25,0.2), 0 4px 16px rgba(20,20,25,0.1)",
    aurora:
      "radial-gradient(720px 460px at 10% -8%, rgba(255,120,110,0.2), transparent 62%), radial-gradient(780px 500px at 90% -12%, rgba(110,165,255,0.2), transparent 62%), radial-gradient(680px 560px at 55% 112%, rgba(195,140,255,0.16), transparent 62%), radial-gradient(520px 420px at 78% 68%, rgba(110,225,205,0.12), transparent 65%)",
  },
  dark: {
    bg: "#0f0f0f",
    surface: "#1a1a1a",
    surface2: "#272727",
    surfaceHover: "#3d3d3d",
    headerBg: "rgba(18,18,20,0.58)",
    text: "#f1f1f1",
    muted: "#b3b3b3",
    border: "rgba(255,255,255,0.12)",
    borderStrong: "rgba(255,255,255,0.26)",
    accent: "#e03428",
    accentHover: "#c6281c",
    accentSoft: "rgba(255,81,71,0.16)",
    accentText: "#ffffff",
    focusRing: "rgba(62,166,255,0.55)",
    skeleton: "#232323",
    skeletonShine: "#303030",
    success: "#63c47c",
    danger: "#f28b82",
    warning: "#fdd663",
    thumbBg: "#1f1f1f",
    overlay: "rgba(0,0,0,0.6)",
    glassBg: "rgba(30,30,34,0.5)",
    glassBgStrong: "rgba(26,26,30,0.7)",
    glassBorder: "rgba(255,255,255,0.2)",
    glassHighlight: "rgba(255,255,255,0.38)",
    glassEdge: "rgba(0,0,0,0.45)",
    glassSheen: "rgba(255,255,255,0.14)",
    glassBrightness: "1.12",
    chipBg: "rgba(255,255,255,0.1)",
    chipActiveBg: "#f1f1f1",
    chipActiveText: "#0f0f0f",
    shadow: "0 12px 36px rgba(0,0,0,0.55), 0 2px 8px rgba(0,0,0,0.4)",
    shadowSm: "0 4px 16px rgba(0,0,0,0.45), 0 1px 4px rgba(0,0,0,0.35)",
    shadowLg: "0 28px 64px rgba(0,0,0,0.7), 0 4px 16px rgba(0,0,0,0.5)",
    aurora:
      "radial-gradient(720px 460px at 10% -8%, rgba(224,52,40,0.17), transparent 62%), radial-gradient(780px 500px at 90% -12%, rgba(64,110,255,0.17), transparent 62%), radial-gradient(680px 560px at 55% 112%, rgba(150,80,255,0.13), transparent 62%), radial-gradient(520px 420px at 78% 68%, rgba(40,200,190,0.09), transparent 65%)",
  },
} as const;

export type PaletteKey = keyof (typeof palettes)["light"];

/** Nama CSS variable per token, mis. glassBg -> --vs-glass-bg. */
export const cssVarName = (key: PaletteKey) =>
  `--vs-${key.replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`)}`;

/** Referensi var() yang dipakai komponen; identik untuk kedua tema. */
export const colors = Object.fromEntries(
  (Object.keys(palettes.light) as PaletteKey[]).map((key) => [
    key,
    `var(${cssVarName(key)})`,
  ]),
) as Record<PaletteKey, string>;

/** Blok deklarasi CSS variables untuk satu palet. */
export const paletteCssVars = (mode: "light" | "dark") =>
  (Object.keys(palettes[mode]) as PaletteKey[])
    .map((key) => `${cssVarName(key)}: ${palettes[mode][key]};`)
    .join("\n");
