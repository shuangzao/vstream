import type { AppTheme } from "./theme";

/**
 * Liquid glass ala iOS: latar sangat translusen di atas backdrop blur
 * 24px + saturate 1.8 + brightness, sheen diagonal halus, specular edge
 * bergradien (terang di atas-kiri, redup di bawah) lewat inset shadow
 * berlapis, dan bayangan luar lembut bertingkat.
 * Warna berasal dari var(--vs-*) sehingga kaca selalu mengikuti
 * html[data-theme]: gelap translusen di dark, putih translusen di light.
 * Fallback: tanpa backdrop-filter atau reduced-transparency, permukaan
 * menjadi solid var(--vs-surface) agar tetap terbaca.
 */
export function glassCss(theme: AppTheme, strong = false, blur = true) {
  const c = theme.colors;
  return `
    background-color: ${strong ? c.glassBgStrong : c.glassBg};
    background-image: linear-gradient(
      135deg,
      ${c.glassSheen} 0%,
      transparent 42%,
      transparent 68%,
      ${c.glassEdge} 130%
    );
    border: 1px solid ${c.glassBorder};
    box-shadow:
      inset 0 1px 1px ${c.glassHighlight},
      inset 1px 0 1px ${c.glassHighlight},
      inset 0 -1px 1px ${c.glassEdge},
      inset -1px 0 1px ${c.glassEdge},
      inset 0 0 18px ${c.glassSheen},
      ${theme.shadowSm};
    ${blur ? `backdrop-filter: blur(24px) saturate(1.8) brightness(${c.glassBrightness}); -webkit-backdrop-filter: blur(24px) saturate(1.8) brightness(${c.glassBrightness});
    /* Perangkat lemah: blur lebih kecil, kaca tetap terlihat. */
    @media (max-width: 820px), (pointer: coarse) {
      backdrop-filter: blur(12px) saturate(1.5) brightness(${c.glassBrightness});
      -webkit-backdrop-filter: blur(12px) saturate(1.5) brightness(${c.glassBrightness});
    }
    :root[data-perf="low"] & {
      backdrop-filter: blur(8px) saturate(1.4);
      -webkit-backdrop-filter: blur(8px) saturate(1.4);
    }` : ""}
    @supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
      background-color: ${c.surface};
      background-image: none;
    }
    @media (prefers-reduced-transparency: reduce) {
      background-color: ${c.surface};
      background-image: none;
      backdrop-filter: none;
      -webkit-backdrop-filter: none;
    }
  `;
}
