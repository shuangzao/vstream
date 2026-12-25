import { css } from "@emotion/react";
import type { AppTheme } from "./theme";
export const globalStyles = (theme: AppTheme) => css`
  * {
    box-sizing: border-box;
  }
  html,
  body {
    margin: 0;
    padding: 0;
    max-width: 100%;
    overflow-x: clip;
  }
  html {
    color-scheme: ${theme.mode};
    scroll-behavior: smooth;
  }
  body {
    background-color: ${theme.colors.bg};
    background-image: ${theme.colors.aurora};
    background-attachment: fixed;
    color: ${theme.colors.text};
    font-family: ${theme.typography.fontFamily};
    transition:
      background ${theme.transition},
      color ${theme.transition};
    -webkit-font-smoothing: antialiased;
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
    background: ${theme.colors.accentSoft};
  }
  ::-webkit-scrollbar {
    width: 10px;
    height: 10px;
  }
  ::-webkit-scrollbar-thumb {
    background: ${theme.colors.borderStrong};
    border-radius: 999px;
    border: 2px solid ${theme.colors.bg};
  }
  ::-webkit-scrollbar-track {
    background: transparent;
  }
  :focus-visible {
    outline: 2px solid ${theme.colors.accent};
    outline-offset: 2px;
  }
  @media (prefers-reduced-transparency: reduce) {
    body {
      background-image: none;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    html {
      scroll-behavior: auto;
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
