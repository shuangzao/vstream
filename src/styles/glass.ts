import type { AppTheme } from "./theme";

/**
 * Permukaan liquid glass: latar translusen + blur/saturate, border highlight,
 * inner glow specular di tepi atas, bayangan lembut.
 * Fallback: tanpa backdrop-filter latar jadi lebih pekat; reduced-transparency
 * mematikan blur dan memakai permukaan solid agar tetap terbaca.
 */
export function glassCss(theme: AppTheme, strong = false, blur = true) {
  const c = theme.colors;
  return `
    background: ${strong ? c.glassBgStrong : c.glassBg};
    border: 1px solid ${c.glassBorder};
    box-shadow:
      inset 0 1px 0 ${c.glassHighlight},
      inset 0 -1px 0 rgba(0,0,0,0.06),
      ${theme.shadowSm};
    ${blur ? "backdrop-filter: blur(18px) saturate(1.7); -webkit-backdrop-filter: blur(18px) saturate(1.7);" : ""}
    @supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
      background: ${c.surface};
    }
    @media (prefers-reduced-transparency: reduce) {
      background: ${c.surface};
      backdrop-filter: none;
      -webkit-backdrop-filter: none;
    }
  `;
}
