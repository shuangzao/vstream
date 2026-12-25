import { css } from "@emotion/react";
import type { AppTheme } from "./theme";
import { paletteCssVars } from "./tokens/colors";

/**
 * Tema ditentukan HANYA oleh html[data-theme] yang dipasang script
 * pre-hydration. Kedua palet ditulis sebagai CSS variables di sini;
 * komponen memakai var(--vs-*) sehingga tidak ada campuran tema
 * server/klien dan toggle berganti seketika di semua permukaan.
 */
export const globalStyles = (theme: AppTheme) => css`
  :root,
  :root[data-theme="light"] {
    color-scheme: light;
    ${paletteCssVars("light")}
  }
  :root[data-theme="dark"] {
    color-scheme: dark;
    ${paletteCssVars("dark")}
  }
  @media (prefers-color-scheme: dark) {
    :root:not([data-theme]) {
      color-scheme: dark;
      ${paletteCssVars("dark")}
    }
  }
  * {
    box-sizing: border-box;
  }
  html,
  body {
    margin: 0;
    padding: 0;
    max-width: 100%;
    overflow-x: clip;
    -webkit-tap-highlight-color: transparent;
  }
  a,
  button,
  [role="button"],
  input,
  select,
  textarea,
  label {
    -webkit-tap-highlight-color: transparent;
  }
  html {
    scroll-behavior: smooth;
    background: var(--vs-bg);
  }
  body {
    position: relative;
    background-color: var(--vs-bg);
    color: var(--vs-text);
    font-family: ${theme.typography.fontFamily};
    transition:
      background-color 350ms cubic-bezier(0.2, 0, 0, 1),
      color 350ms cubic-bezier(0.2, 0, 0, 1);
    -webkit-font-smoothing: antialiased;
  }
  /* Aurora mesh di belakang semua permukaan kaca, bergerak sangat pelan. */
  body::before {
    content: "";
    position: fixed;
    inset: -18%;
    z-index: -1;
    pointer-events: none;
    background-image: var(--vs-aurora);
    animation: vstream-aurora-drift 42s ease-in-out infinite alternate;
  }
  @keyframes vstream-aurora-drift {
    from {
      transform: translate3d(-1.5%, -1%, 0) scale(1);
    }
    to {
      transform: translate3d(1.5%, 1.5%, 0) scale(1.06);
    }
  }
  a {
    color: inherit;
    text-decoration: none;
  }
  button,
  input,
  textarea,
  select {
    font: inherit;
  }
  ::selection {
    background: var(--vs-accent-soft);
  }
  ::-webkit-scrollbar {
    width: 10px;
    height: 10px;
  }
  ::-webkit-scrollbar-thumb {
    background: var(--vs-border-strong);
    border-radius: 999px;
    border: 2px solid var(--vs-bg);
  }
  ::-webkit-scrollbar-track {
    background: transparent;
  }
  :focus-visible {
    outline: 2px solid var(--vs-accent);
    outline-offset: 2px;
  }
  @media (max-width: 820px), (pointer: coarse) {
    body::before {
      animation: none;
      inset: 0;
    }
  }
  :root[data-perf="low"] body::before {
    animation: none;
    inset: 0;
  }
  @media (prefers-reduced-transparency: reduce) {
    body::before {
      display: none;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    html {
      scroll-behavior: auto;
    }
    body::before {
      animation: none;
    }
    *,
    *::before,
    *::after {
      transition: none !important;
      animation-duration: 0.01ms !important;
      animation-iteration-count: 1 !important;
    }
  }
`;
