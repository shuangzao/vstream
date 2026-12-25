"use client";
import styled from "@emotion/styled";
import {
  Button as AriaButton,
  Link as AriaLink,
  ToggleButton as AriaToggleButton,
} from "react-aria-components";
import type { CSSProperties, ReactNode } from "react";
import { Loader2 } from "lucide-react";
import type { AppTheme } from "@/styles/theme";

export type ButtonVariant = "primary" | "ghost" | "danger";
export interface ButtonProps {
  variant?: ButtonVariant;
  type?: "button" | "submit" | "reset";
  disabled?: boolean;
  isPending?: boolean;
  onClick?: () => void;
  onPress?: () => void;
  children?: ReactNode;
  style?: CSSProperties;
  className?: string;
  id?: string;
  name?: string;
  title?: string;
  "aria-label"?: string;
  "aria-pressed"?: boolean | "true" | "false";
  "aria-describedby"?: string;
}

function buttonCss(theme: AppTheme, variant?: ButtonVariant) {
  const c = theme.colors;
  const bg = variant === "danger" ? c.danger : variant === "ghost" ? c.chipBg : c.accent;
  return `
    display: inline-flex; align-items: center; gap: 8px; justify-content: center;
    border: 1px solid ${variant === "ghost" ? c.glassBorder : "transparent"};
    ${variant === "ghost" ? `box-shadow: inset 0 1px 0 ${c.glassHighlight}; backdrop-filter: blur(10px) saturate(1.5); -webkit-backdrop-filter: blur(10px) saturate(1.5);` : ""}
    background: ${bg};
    color: ${variant === "ghost" ? c.text : c.accentText};
    padding: 10px 18px; border-radius: ${theme.radius.pill};
    cursor: pointer; font-weight: 500; font: inherit; white-space: nowrap;
    transition: background ${theme.transition}, border-color ${theme.transition},
      transform ${theme.transition}, box-shadow ${theme.transition}, opacity ${theme.transition};
    &[data-hovered] {
      background: ${variant === "ghost" ? c.surfaceHover : variant === "danger" ? c.danger : c.accentHover};
      ${variant === "ghost" ? `border-color: ${c.borderStrong};` : `box-shadow: ${theme.shadowSm};`}
      transform: translateY(-1px);
    }
    &[data-pressed] { transform: translateY(0) scale(0.97); box-shadow: none; }
    &[data-disabled] { opacity: 0.5; cursor: not-allowed; transform: none; }
    &[data-focus-visible] { outline: 2px solid ${c.accent}; outline-offset: 2px; }
    &[data-selected] {
      background: ${c.accent}; color: ${c.accentText}; border-color: transparent;
      box-shadow: ${theme.shadowSm};
    }
  `;
}
export const StyledAriaButton = styled(AriaButton)<{ variant?: ButtonVariant }>`
  ${(p) => buttonCss(p.theme, p.variant)}
`;
const StyledToggleButton = styled(AriaToggleButton)<{ variant?: ButtonVariant }>`
  ${(p) => buttonCss(p.theme, p.variant)}
`;

export function Button(props: ButtonProps) {
  const { variant, onClick, onPress, disabled, isPending, type, ...rest } = props;
  const pressed = rest["aria-pressed"];
  const common = {
    variant,
    type: type ?? ("button" as const),
    isDisabled: disabled,
    isPending,
    onPress: onPress ?? onClick,
    ...rest,
  };
  if (pressed !== undefined) {
    const toggleRest = { ...common };
    delete toggleRest["aria-pressed"];
    return (
      <StyledToggleButton {...toggleRest} isSelected={pressed === true || pressed === "true"} />
    );
  }
  return <StyledAriaButton {...common} />;
}

export const SpinIcon = styled(Loader2)`
  animation: vstream-spin 0.9s linear infinite;
  @keyframes vstream-spin {
    to {
      transform: rotate(360deg);
    }
  }
`;

export function SpinnerButton(props: ButtonProps & { loading?: boolean }) {
  const { loading, children, ...rest } = props;
  return (
    <Button {...rest} disabled={loading || rest.disabled} isPending={loading}>
      {loading ? <SpinIcon size={18} aria-hidden /> : null}
      {children}
    </Button>
  );
}

/* ----------------------------------- Link ---------------------------------- */

function linkButtonCss(theme: AppTheme) {
  return `
    display: inline-flex; align-items: center; gap: 8px; padding: 10px 18px;
    border-radius: 999px; font-weight: 500; cursor: pointer; white-space: nowrap;
    transition: background ${theme.transition}, transform ${theme.transition},
      box-shadow ${theme.transition}, border-color ${theme.transition};
    &[data-hovered] { transform: translateY(-1px); box-shadow: ${theme.shadowSm}; }
    &[data-pressed] { transform: scale(0.97); box-shadow: none; }
    &[data-focus-visible] { outline: 2px solid ${theme.colors.accent}; outline-offset: 2px; }
  `;
}
export const LinkButton = styled(AriaLink)`
  ${(p) => linkButtonCss(p.theme)}
  background: ${(p) => p.theme.colors.accent};
  color: ${(p) => p.theme.colors.accentText};
  &[data-hovered] {
    background: ${(p) => p.theme.colors.accentHover};
  }
`;
export const GhostLink = styled(AriaLink)`
  ${(p) => linkButtonCss(p.theme)}
  padding: 9px 16px;
  border: 1px solid ${(p) => p.theme.colors.glassBorder};
  background: ${(p) => p.theme.colors.chipBg};
  box-shadow: inset 0 1px 0 ${(p) => p.theme.colors.glassHighlight};
  backdrop-filter: blur(10px) saturate(1.5);
  -webkit-backdrop-filter: blur(10px) saturate(1.5);
  color: ${(p) => p.theme.colors.text};
  &[data-hovered] {
    background: ${(p) => p.theme.colors.surfaceHover};
    border-color: ${(p) => p.theme.colors.borderStrong};
  }
`;
