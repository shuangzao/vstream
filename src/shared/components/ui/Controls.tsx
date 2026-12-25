"use client";
import styled from "@emotion/styled";
import { Checkbox as AriaCheckbox, Switch as AriaSwitch } from "react-aria-components";
import type { ReactNode } from "react";
import { Check } from "lucide-react";

const StyledCheckbox = styled(AriaCheckbox)`
  display: inline-flex;
  align-items: center;
  gap: 10px;
  cursor: pointer;
  .box {
    width: 20px;
    height: 20px;
    border-radius: 6px;
    border: 1.5px solid ${(p) => p.theme.colors.borderStrong};
    background: ${(p) => p.theme.colors.surface};
    display: inline-flex;
    align-items: center;
    justify-content: center;
    color: ${(p) => p.theme.colors.accentText};
    transition:
      background ${(p) => p.theme.transition},
      border-color ${(p) => p.theme.transition},
      transform ${(p) => p.theme.transition};
  }
  &[data-hovered] .box {
    border-color: ${(p) => p.theme.colors.accent};
  }
  &[data-pressed] .box {
    transform: scale(0.9);
  }
  &[data-selected] .box {
    background: ${(p) => p.theme.colors.accent};
    border-color: transparent;
  }
  &[data-focus-visible] .box {
    outline: 2px solid ${(p) => p.theme.colors.accent};
    outline-offset: 2px;
  }
  &[data-disabled] {
    opacity: 0.55;
    cursor: not-allowed;
  }
`;
export function Checkbox({
  children,
  isSelected,
  defaultSelected,
  onChange,
  isDisabled,
  name,
}: {
  children: ReactNode;
  isSelected?: boolean;
  defaultSelected?: boolean;
  onChange?: (selected: boolean) => void;
  isDisabled?: boolean;
  name?: string;
}) {
  return (
    <StyledCheckbox
      isSelected={isSelected}
      defaultSelected={defaultSelected}
      onChange={onChange}
      isDisabled={isDisabled}
      name={name}
    >
      {({ isSelected: selected }) => (
        <>
          <span className="box">{selected ? <Check size={14} aria-hidden /> : null}</span>
          {children}
        </>
      )}
    </StyledCheckbox>
  );
}

const StyledSwitch = styled(AriaSwitch)`
  display: inline-flex;
  align-items: center;
  gap: 10px;
  cursor: pointer;
  .track {
    width: 46px;
    height: 26px;
    border-radius: 999px;
    background: ${(p) => p.theme.colors.surfaceHover};
    border: 1px solid ${(p) => p.theme.colors.border};
    display: inline-flex;
    align-items: center;
    padding: 2px;
    transition:
      background ${(p) => p.theme.transition},
      border-color ${(p) => p.theme.transition};
  }
  .thumb {
    width: 20px;
    height: 20px;
    border-radius: 50%;
    background: ${(p) => p.theme.colors.text};
    box-shadow: ${(p) => p.theme.shadowSm};
    transition:
      transform ${(p) => p.theme.transition},
      background ${(p) => p.theme.transition};
  }
  &[data-hovered] .track {
    border-color: ${(p) => p.theme.colors.borderStrong};
  }
  &[data-selected] .track {
    background: ${(p) => p.theme.colors.accent};
    border-color: transparent;
  }
  &[data-selected] .thumb {
    transform: translateX(20px);
    background: #fff;
  }
  &[data-focus-visible] .track {
    outline: 2px solid ${(p) => p.theme.colors.accent};
    outline-offset: 2px;
  }
  &[data-disabled] {
    opacity: 0.55;
    cursor: not-allowed;
  }
`;
export function Switch({
  children,
  isSelected,
  defaultSelected,
  onChange,
  isDisabled,
  ariaLabel,
}: {
  children?: ReactNode;
  isSelected?: boolean;
  defaultSelected?: boolean;
  onChange?: (selected: boolean) => void;
  isDisabled?: boolean;
  ariaLabel?: string;
}) {
  return (
    <StyledSwitch
      isSelected={isSelected}
      defaultSelected={defaultSelected}
      onChange={onChange}
      isDisabled={isDisabled}
      aria-label={ariaLabel}
    >
      <span className="track">
        <span className="thumb" />
      </span>
      {children}
    </StyledSwitch>
  );
}
