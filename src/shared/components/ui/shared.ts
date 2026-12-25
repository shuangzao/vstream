"use client";
/** Helper bersama komponen UI: gaya field dan event sintetis kompatibel RHF/form. */
import type { ChangeEvent } from "react";
import type { AppTheme } from "@/styles/theme";

export function fieldCss(theme: AppTheme, invalid?: boolean) {
  const c = theme.colors;
  return `
    width: 100%; padding: 11px 14px; border-radius: ${theme.radius.md};
    border: 1px solid ${invalid ? c.danger : c.border};
    background: ${c.glassBg}; color: ${c.text};
    box-shadow: inset 0 1px 0 ${c.glassHighlight}; font: inherit;
    transition: border-color ${theme.transition}, box-shadow ${theme.transition},
      background ${theme.transition};
    &::placeholder { color: ${c.muted}; opacity: 0.85; }
    &:hover { border-color: ${invalid ? c.danger : c.borderStrong}; }
    &[data-focused], &:focus {
      border-color: ${invalid ? c.danger : c.borderStrong}; outline: none;
      box-shadow: 0 0 0 3px ${invalid ? "rgba(179,38,30,0.22)" : c.focusRing};
    }
    &[data-disabled], &:disabled { opacity: 0.55; cursor: not-allowed; }
  `;
}

export function syntheticChange<
  T extends HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement,
>(name: string | undefined, value: string): ChangeEvent<T> {
  return {
    target: { name: name ?? "", value },
    currentTarget: { name: name ?? "", value },
  } as unknown as ChangeEvent<T>;
}
