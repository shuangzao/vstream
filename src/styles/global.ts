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
  }
  body {
    background: ${theme.colors.bg};
    color: ${theme.colors.text};
    font-family: ${theme.typography.fontFamily};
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
  :focus-visible {
    outline: 2px solid ${theme.colors.accent};
    outline-offset: 2px;
  }
  @media (prefers-reduced-motion: reduce) {
    * {
      transition: none !important;
      animation: none !important;
    }
  }
`;
