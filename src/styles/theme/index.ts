import { colors } from "../tokens/colors";
import { layout, radius, spacing } from "../tokens/spacing";
import { typography } from "../tokens/typography";
import { breakpoints } from "../tokens/breakpoints";
export interface AppTheme {
  mode: "light" | "dark";
  /** Referensi var(--vs-*); nilai nyata ditentukan html[data-theme]. */
  colors: typeof colors;
  spacing: typeof spacing;
  layout: typeof layout;
  radius: typeof radius;
  typography: typeof typography;
  breakpoints: typeof breakpoints;
  shadow: string;
  shadowSm: string;
  shadowLg: string;
  transition: string;
  spring: string;
}
const base = {
  colors,
  spacing,
  layout,
  radius,
  typography,
  breakpoints,
  shadow: colors.shadow,
  shadowSm: colors.shadowSm,
  shadowLg: colors.shadowLg,
  transition: "220ms cubic-bezier(0.2, 0, 0, 1)",
  spring: "420ms cubic-bezier(0.34, 1.4, 0.4, 1)",
};
export const lightTheme: AppTheme = { mode: "light", ...base };
export const darkTheme: AppTheme = { mode: "dark", ...base };
declare module "@emotion/react" {
  // eslint-disable-next-line @typescript-eslint/no-empty-object-type
  export interface Theme extends AppTheme {}
}
