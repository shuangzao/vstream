import { colors } from "../tokens/colors";
import { radius, spacing } from "../tokens/spacing";
import { typography } from "../tokens/typography";
import { breakpoints } from "../tokens/breakpoints";
export interface AppTheme {
  mode: "light" | "dark";
  colors: (typeof colors)["light"] | (typeof colors)["dark"];
  spacing: typeof spacing;
  radius: typeof radius;
  typography: typeof typography;
  breakpoints: typeof breakpoints;
  shadow: string;
  transition: string;
}
export const lightTheme: AppTheme = {
  mode: "light",
  colors: colors.light,
  spacing,
  radius,
  typography,
  breakpoints,
  shadow: "0 8px 30px rgba(0,0,0,.12)",
  transition: "160ms ease",
};
export const darkTheme: AppTheme = {
  mode: "dark",
  colors: colors.dark,
  spacing,
  radius,
  typography,
  breakpoints,
  shadow: "0 8px 30px rgba(0,0,0,.45)",
  transition: "160ms ease",
};
declare module "@emotion/react" {
  // eslint-disable-next-line @typescript-eslint/no-empty-object-type
  export interface Theme extends AppTheme {}
}
