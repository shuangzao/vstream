import { colors } from "../tokens/colors";
import { layout, radius, spacing } from "../tokens/spacing";
import { typography } from "../tokens/typography";
import { breakpoints } from "../tokens/breakpoints";
export interface AppTheme {
  mode: "light" | "dark";
  colors: (typeof colors)["light"] | (typeof colors)["dark"];
  spacing: typeof spacing;
  layout: typeof layout;
  radius: typeof radius;
  typography: typeof typography;
  breakpoints: typeof breakpoints;
  shadow: string;
  shadowSm: string;
  shadowLg: string;
  transition: string;
}
export const lightTheme: AppTheme = {
  mode: "light",
  colors: colors.light,
  spacing,
  layout,
  radius,
  typography,
  breakpoints,
  shadow: "0 10px 32px rgba(20,20,25,0.12)",
  shadowSm: "0 2px 10px rgba(20,20,25,0.08)",
  shadowLg: "0 24px 60px rgba(20,20,25,0.18)",
  transition: "180ms cubic-bezier(0.2, 0, 0, 1)",
};
export const darkTheme: AppTheme = {
  mode: "dark",
  colors: colors.dark,
  spacing,
  layout,
  radius,
  typography,
  breakpoints,
  shadow: "0 10px 32px rgba(0,0,0,0.5)",
  shadowSm: "0 2px 10px rgba(0,0,0,0.4)",
  shadowLg: "0 24px 60px rgba(0,0,0,0.65)",
  transition: "180ms cubic-bezier(0.2, 0, 0, 1)",
};
declare module "@emotion/react" {
  // eslint-disable-next-line @typescript-eslint/no-empty-object-type
  export interface Theme extends AppTheme {}
}
