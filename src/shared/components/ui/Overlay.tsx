"use client";
import styled from "@emotion/styled";
import {
  Dialog as AriaDialog,
  Heading as AriaHeading,
  Menu as AriaMenu,
  MenuItem as AriaMenuItem,
  MenuTrigger as AriaMenuTrigger,
  Modal as AriaModal,
  ModalOverlay as AriaModalOverlay,
  Tooltip as AriaTooltip,
  TooltipTrigger as AriaTooltipTrigger,
} from "react-aria-components";
import type { ReactNode } from "react";
import { ChevronDown, X } from "lucide-react";
import { Button, StyledAriaButton, type ButtonVariant } from "./Button";
import { StyledPopover } from "./Select";
import { glassCss } from "@/styles/glass";

/* ---------------------------------- Menu ----------------------------------- */

export interface MenuActionItem {
  id: string;
  label: string;
  onAction: () => void;
  isDisabled?: boolean;
}
const StyledMenu = styled(AriaMenu)`
  outline: none;
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 200px;
`;
const StyledMenuItem = styled(AriaMenuItem)`
  padding: 9px 12px;
  border-radius: 9px;
  cursor: pointer;
  outline: none;
  transition: background ${(p) => p.theme.transition};
  &[data-focused] {
    background: ${(p) => p.theme.colors.surfaceHover};
  }
  &[data-disabled] {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;
export function Dropdown({
  label,
  items,
  variant = "ghost",
  hideChevron = false,
  ariaLabel,
}: {
  label: ReactNode;
  items: MenuActionItem[];
  variant?: ButtonVariant;
  hideChevron?: boolean;
  ariaLabel?: string;
}) {
  return (
    <AriaMenuTrigger>
      <StyledAriaButton
        variant={variant}
        aria-label={ariaLabel}
        style={hideChevron ? { padding: 8, borderRadius: "50%", border: "none", background: "transparent", boxShadow: "none" } : undefined}
      >
        {label}
        {hideChevron ? null : <ChevronDown size={16} aria-hidden />}
      </StyledAriaButton>
      <StyledPopover>
        <StyledMenu onAction={(key) => items.find((i) => i.id === key)?.onAction()}>
          {items.map((item) => (
            <StyledMenuItem
              key={item.id}
              id={item.id}
              textValue={item.label}
              isDisabled={item.isDisabled}
            >
              {item.label}
            </StyledMenuItem>
          ))}
        </StyledMenu>
      </StyledPopover>
    </AriaMenuTrigger>
  );
}

/* --------------------------------- Tooltip --------------------------------- */

const StyledTooltip = styled(AriaTooltip)`
  background: ${(p) => p.theme.colors.text};
  color: ${(p) => p.theme.colors.bg};
  border-radius: 8px;
  padding: 6px 10px;
  font-size: 13px;
  font-weight: 500;
  box-shadow: ${(p) => p.theme.shadow};
  z-index: 90;
  &[data-entering] {
    animation: vstream-pop-in 140ms ease;
  }
  @keyframes vstream-pop-in {
    from {
      opacity: 0;
      transform: translateY(3px);
    }
  }
`;
export function Tooltip({ content, children }: { content: string; children: ReactNode }) {
  return (
    <AriaTooltipTrigger delay={350}>
      {children}
      <StyledTooltip>{content}</StyledTooltip>
    </AriaTooltipTrigger>
  );
}

/* ---------------------------------- Modal ---------------------------------- */

export const ModalBackdrop = styled(AriaModalOverlay)`
  position: fixed;
  inset: 0;
  background: ${(p) => p.theme.colors.overlay};
  backdrop-filter: blur(3px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 60;
  padding: 16px;
  &[data-entering] {
    animation: vstream-fade-in 180ms ease;
  }
  &[data-exiting] {
    animation: vstream-fade-out 140ms ease-in;
  }
  @keyframes vstream-fade-in {
    from {
      opacity: 0;
    }
  }
  @keyframes vstream-fade-out {
    to {
      opacity: 0;
    }
  }
`;
const StyledModal = styled(AriaModal)`
  width: min(480px, 100%);
  outline: none;
  &[data-entering] {
    animation: vstream-modal-in 220ms cubic-bezier(0.2, 0, 0, 1);
  }
  @keyframes vstream-modal-in {
    from {
      opacity: 0;
      transform: translateY(14px) scale(0.98);
    }
  }
`;
export const ModalBox = styled(AriaDialog)`
  ${(p) => glassCss(p.theme, true)}
  color: ${(p) => p.theme.colors.text};
  border-radius: 28px;
  padding: ${(p) => p.theme.spacing.lg};
  @media (max-width: 700px) {
    padding: ${(p) => p.theme.spacing.md};
  }
  box-shadow: ${(p) => p.theme.shadowLg};
  outline: none;
`;
export function Modal({
  isOpen,
  onOpenChange,
  title,
  children,
}: {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  children: ReactNode;
}) {
  return (
    <ModalBackdrop isOpen={isOpen} onOpenChange={onOpenChange} isDismissable>
      <StyledModal>
        <ModalBox>
          {({ close }) => (
            <>
              <ModalHeader>
                <AriaHeading slot="title">{title}</AriaHeading>
                <Button variant="ghost" onPress={close} aria-label="Tutup dialog">
                  <X size={18} aria-hidden />
                </Button>
              </ModalHeader>
              {children}
            </>
          )}
        </ModalBox>
      </StyledModal>
    </ModalBackdrop>
  );
}
const ModalHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  h2 {
    margin: 0;
    font-size: 20px;
  }
`;
