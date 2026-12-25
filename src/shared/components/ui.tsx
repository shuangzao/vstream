"use client";
import styled from "@emotion/styled";
import Link from "next/link";
import type {
  ButtonHTMLAttributes,
  InputHTMLAttributes,
  ReactNode,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
} from "react";
import { Inbox, Loader2 } from "lucide-react";

export const Button = styled.button<{ variant?: "primary" | "ghost" | "danger" }>`
  display: inline-flex;
  align-items: center;
  gap: 8px;
  justify-content: center;
  border: 1px solid ${(p) => (p.variant === "ghost" ? p.theme.colors.border : "transparent")};
  background: ${(p) => (p.variant === "danger" ? p.theme.colors.danger : p.variant === "ghost" ? "transparent" : p.theme.colors.accent)};
  color: ${(p) => (p.variant === "ghost" ? p.theme.colors.text : p.theme.colors.accentText)};
  padding: 10px 18px;
  border-radius: ${(p) => p.theme.radius.pill};
  cursor: pointer;
  font-weight: 500;
  transition: opacity ${(p) => p.theme.transition};
  &:hover {
    opacity: 0.88;
  }
  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;
export const LinkButton = styled(Link)`
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 10px 18px;
  border-radius: 999px;
  background: ${(p) => p.theme.colors.accent};
  color: ${(p) => p.theme.colors.accentText};
  font-weight: 500;
`;
export const GhostLink = styled(Link)`
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 9px 16px;
  border-radius: 999px;
  border: 1px solid ${(p) => p.theme.colors.border};
  color: ${(p) => p.theme.colors.text};
`;
const fieldCss = (p: {
  theme: { colors: { surface: string; border: string; text: string }; radius: { md: string } };
}) => `
  width: 100%; padding: 11px 14px; border-radius: ${p.theme.radius.md};
  border: 1px solid ${p.theme.colors.border}; background: ${p.theme.colors.surface}; color: ${p.theme.colors.text};
`;
export const Input = styled.input`
  ${(p) => fieldCss(p)}
`;
export const Textarea = styled.textarea`
  ${(p) => fieldCss(p)} min-height: 110px;
  resize: vertical;
`;
export const Select = styled.select`
  ${(p) => fieldCss(p)}
`;
export const Label = styled.label`
  display: block;
  font-size: 14px;
  font-weight: 500;
  margin: 14px 0 6px;
`;
export const FieldError = styled.p`
  color: ${(p) => p.theme.colors.danger};
  font-size: 13px;
  margin: 6px 0 0;
`;
export const Card = styled.div`
  background: ${(p) => p.theme.colors.surface};
  border: 1px solid ${(p) => p.theme.colors.border};
  border-radius: ${(p) => p.theme.radius.lg};
  padding: ${(p) => p.theme.spacing.lg};
`;
export const Badge = styled.span`
  display: inline-flex;
  padding: 3px 10px;
  border-radius: 999px;
  font-size: 12px;
  background: ${(p) => p.theme.colors.surface2};
  color: ${(p) => p.theme.colors.muted};
`;
export const Skeleton = styled.div`
  border-radius: ${(p) => p.theme.radius.md};
  background: ${(p) => p.theme.colors.surface2};
  min-height: 160px;
  animation: pulse 1.4s ease-in-out infinite;
  @keyframes pulse {
    50% {
      opacity: 0.55;
    }
  }
`;
export const PageTitle = styled.h1`
  font-size: 28px;
  margin: 8px 0 20px;
`;
export const SectionTitle = styled.h2`
  font-size: 20px;
  margin: 32px 0 16px;
`;
export const Muted = styled.p`
  color: ${(p) => p.theme.colors.muted};
  line-height: 1.6;
`;
export function Avatar({
  name,
  src,
  size = 40,
}: {
  name: string;
  src?: string | null;
  size?: number;
}) {
  if (src)
    return (
      <AvatarImg
        src={src}
        alt={name}
        width={size}
        height={size}
        style={{ width: size, height: size }}
      />
    );
  return (
    <AvatarFallback style={{ width: size, height: size, fontSize: size * 0.42 }}>
      {name.slice(0, 1).toUpperCase()}
    </AvatarFallback>
  );
}
const AvatarImg = styled.img`
  border-radius: 50%;
  object-fit: cover;
  flex: none;
`;
const AvatarFallback = styled.span`
  border-radius: 50%;
  flex: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: ${(p) => p.theme.colors.accent};
  color: #fff;
  font-weight: 700;
`;
export function EmptyState({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children?: ReactNode;
}) {
  return (
    <EmptyBox>
      <Inbox size={44} aria-hidden />
      <strong>{title}</strong>
      {description ? <Muted>{description}</Muted> : null}
      {children}
    </EmptyBox>
  );
}
const EmptyBox = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  text-align: center;
  padding: 56px 20px;
  color: ${(p) => p.theme.colors.muted};
  border: 1px dashed ${(p) => p.theme.colors.border};
  border-radius: ${(p) => p.theme.radius.lg};
`;
export function SpinnerButton(
  props: ButtonHTMLAttributes<HTMLButtonElement> & { loading?: boolean },
) {
  const { loading, children, ...rest } = props;
  return (
    <Button {...rest} disabled={loading || rest.disabled}>
      {loading ? <Loader2 size={18} aria-hidden /> : null}
      {children}
    </Button>
  );
}
export type { InputHTMLAttributes, SelectHTMLAttributes, TextareaHTMLAttributes };
export const Tabs = styled.div`
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
`;
export const TabLink = styled(Link)<{ active?: boolean }>`
  padding: 8px 16px;
  border-radius: 999px;
  font-size: 14px;
  font-weight: 500;
  background: ${(p) => (p.active ? p.theme.colors.text : p.theme.colors.surface2)};
  color: ${(p) => (p.active ? p.theme.colors.bg : p.theme.colors.text)};
`;
export const Pagination = styled.nav`
  display: flex;
  gap: 12px;
  justify-content: center;
  margin: 32px 0;
`;
export const Tooltip = styled.span`
  position: relative;
`;
export const Dropdown = styled.div`
  position: relative;
`;
export const ModalBackdrop = styled.div`
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.55);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 60;
  padding: 16px;
`;
export const ModalBox = styled.div`
  background: ${(p) => p.theme.colors.surface};
  color: ${(p) => p.theme.colors.text};
  border-radius: ${(p) => p.theme.radius.lg};
  padding: 24px;
  width: min(480px, 100%);
  box-shadow: ${(p) => p.theme.shadow};
`;
