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
  gap: 8px;
  flex-wrap: nowrap;
  overflow-x: auto;
  padding: 4px ${(p) => p.theme.layout.gutterDesktop} 12px;
  @media (max-width: 1100px) {
    padding-inline: ${(p) => p.theme.layout.gutterTablet};
  }
  @media (max-width: 700px) {
    padding-inline: ${(p) => p.theme.layout.gutterMobile};
  }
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
  background: ${(p) => (p.active ? p.theme.colors.chipActiveBg : p.theme.colors.chipBg)};
  color: ${(p) => (p.active ? p.theme.colors.chipActiveText : p.theme.colors.text)};
  box-shadow:
    inset 0 1px 1px ${(p) => p.theme.colors.glassHighlight},
    inset 0 -1px 1px ${(p) => p.theme.colors.glassEdge},
    ${(p) => (p.active ? p.theme.shadowSm : "0 2px 8px rgba(0,0,0,0.06)")};
  transition:
    background ${(p) => p.theme.transition},
    color ${(p) => p.theme.transition},
    border-color ${(p) => p.theme.transition},
    transform ${(p) => p.theme.spring},
    box-shadow ${(p) => p.theme.transition};
  &[data-hovered] {
    background: ${(p) => (p.active ? p.theme.colors.chipActiveBg : p.theme.colors.surfaceHover)};
    border-color: ${(p) => (p.active ? "transparent" : p.theme.colors.borderStrong)};
    transform: translateY(-1px);
    box-shadow: ${(p) => p.theme.shadowSm};
  }
  &[data-pressed] {
    transform: translateY(0) scale(0.94);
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
  gap: 8px;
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
  background: ${(p) => p.theme.colors.chipBg};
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
    background: ${(p) => p.theme.colors.chipActiveBg};
    color: ${(p) => p.theme.colors.chipActiveText};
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
  margin: 32px 0;
`;
