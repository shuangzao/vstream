"use client";
import styled from "@emotion/styled";
import {
  Link as AriaLink,
  Tab as AriaTab,
  TabList as AriaTabList,
  TabPanel as AriaTabPanel,
  Tabs as AriaTabs,
} from "react-aria-components";

/**
 * Baris chip filter (kategori/sortir): tautan React Aria dalam nav yang bisa
 * digeser horizontal di layar kecil, bukan tab panel.
 */
export const Tabs = styled.nav`
  display: flex;
  gap: 9px;
  flex-wrap: nowrap;
  overflow-x: auto;
  padding: 4px 2px 10px;
  scrollbar-width: none;
  -webkit-overflow-scrolling: touch;
  &::-webkit-scrollbar {
    display: none;
  }
`;

/** Chip filter interaktif: state aktif jelas, hover terangkat, tekan menyusut. */
export const TabLink = styled(AriaLink)<{ active?: boolean }>`
  flex: none;
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 8px 16px;
  border-radius: 999px;
  font-size: 14px;
  font-weight: ${(p) => (p.active ? 600 : 500)};
  cursor: pointer;
  border: 1px solid ${(p) => (p.active ? "transparent" : p.theme.colors.border)};
  background: ${(p) => (p.active ? p.theme.colors.text : p.theme.colors.surface2)};
  color: ${(p) => (p.active ? p.theme.colors.bg : p.theme.colors.text)};
  box-shadow: ${(p) => (p.active ? p.theme.shadowSm : "none")};
  transition:
    background ${(p) => p.theme.transition},
    color ${(p) => p.theme.transition},
    border-color ${(p) => p.theme.transition},
    transform ${(p) => p.theme.transition},
    box-shadow ${(p) => p.theme.transition};
  &[data-hovered] {
    background: ${(p) => (p.active ? p.theme.colors.text : p.theme.colors.surfaceHover)};
    border-color: ${(p) => (p.active ? "transparent" : p.theme.colors.borderStrong)};
    transform: translateY(-1px);
    box-shadow: ${(p) => p.theme.shadowSm};
  }
  &[data-pressed] {
    transform: translateY(0) scale(0.96);
    box-shadow: none;
  }
  &[data-focus-visible] {
    outline: 2px solid ${(p) => p.theme.colors.accent};
    outline-offset: 2px;
  }
`;
/** Alias semantik untuk chip filter. */
export const FilterChip = TabLink;

/** Tabs panel sungguhan berbasis React Aria untuk konten bertab. */
export const ContentTabs = styled(AriaTabs)``;
export const ContentTabList = styled(AriaTabList)`
  display: flex;
  gap: 9px;
  flex-wrap: wrap;
`;
export const ContentTab = styled(AriaTab)`
  padding: 8px 16px;
  border-radius: 999px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  outline: none;
  border: 1px solid ${(p) => p.theme.colors.border};
  background: ${(p) => p.theme.colors.surface2};
  color: ${(p) => p.theme.colors.text};
  transition:
    background ${(p) => p.theme.transition},
    color ${(p) => p.theme.transition},
    transform ${(p) => p.theme.transition};
  &[data-hovered] {
    background: ${(p) => p.theme.colors.surfaceHover};
    transform: translateY(-1px);
  }
  &[data-selected] {
    background: ${(p) => p.theme.colors.text};
    color: ${(p) => p.theme.colors.bg};
    border-color: transparent;
    font-weight: 600;
    box-shadow: ${(p) => p.theme.shadowSm};
  }
  &[data-focus-visible] {
    outline: 2px solid ${(p) => p.theme.colors.accent};
    outline-offset: 2px;
  }
`;
export const ContentTabPanel = styled(AriaTabPanel)`
  outline: none;
  padding-top: 16px;
  &[data-entering] {
    animation: vstream-fade-in 200ms ease;
  }
  @keyframes vstream-fade-in {
    from {
      opacity: 0;
      transform: translateY(4px);
    }
  }
`;

export const Pagination = styled.nav`
  display: flex;
  gap: 12px;
  justify-content: center;
  align-items: center;
  margin: 36px 0;
`;
