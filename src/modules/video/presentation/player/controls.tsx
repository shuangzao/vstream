"use client";
import styled from "@emotion/styled";
import { Button } from "react-aria-components";
import type { ReactNode } from "react";

export function IconButton({
  children,
  active,
  ...props
}: {
  children: ReactNode;
  active?: boolean;
  "aria-label": string;
  onPress?: () => void;
}) {
  return (
    <StyledIconButton data-active={active || undefined} {...props}>
      {children}
    </StyledIconButton>
  );
}

const StyledIconButton = styled(Button)`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  border: none;
  border-radius: 10px;
  background: transparent;
  color: #fff;
  cursor: pointer;
  flex: none;
  transition:
    background 0.15s ease,
    transform 0.1s ease;
  &[data-hovered] {
    background: rgba(255, 255, 255, 0.16);
  }
  &[data-pressed] {
    transform: scale(0.92);
  }
  &[data-focus-visible] {
    outline: 2px solid #fff;
    outline-offset: 1px;
  }
  &[data-active] {
    color: ${(p) => p.theme.colors.accent};
    background: rgba(255, 255, 255, 0.14);
  }
  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
`;
