"use client";
import styled from "@emotion/styled";
import Link from "next/link";
import {
  Dialog as AriaDialog,
  Heading as AriaHeading,
  Modal as AriaModal,
  ModalOverlay as AriaModalOverlay,
} from "react-aria-components";
import type { LucideIcon } from "lucide-react";
import { LogIn, LogOut, Moon, Play, Plus, Sun, UserPlus, X } from "lucide-react";
import { Avatar } from "./ui";
import { glassCss } from "@/styles/glass";

export interface DrawerNavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  active?: boolean;
  badge?: number;
}
export interface DrawerUser {
  displayName: string;
  username: string;
  avatarUrl: string | null;
  role: string;
}

/**
 * Drawer navigasi mobile: geser dari kanan, overlay gelap, tutup via X,
 * klik overlay, atau Escape (React Aria Modal). Fokus terkelola oleh React Aria.
 */
export function NavDrawer({
  isOpen,
  onOpenChange,
  user,
  exploreNav,
  myNav,
  adminNav,
  mode,
  onToggleTheme,
  onLogout,
}: {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  user: DrawerUser | null;
  exploreNav: DrawerNavItem[];
  myNav: DrawerNavItem[];
  adminNav: DrawerNavItem | null;
  mode: "dark" | "light";
  onToggleTheme: () => void;
  onLogout: () => void;
}) {
  const close = () => onOpenChange(false);
  return (
    <DrawerBackdrop isOpen={isOpen} onOpenChange={onOpenChange} isDismissable>
      <DrawerPanel>
        <DrawerDialog aria-label="Menu navigasi">
          <DrawerHeader>
            <DrawerLogo>
              <LogoMark>
                <Play size={16} aria-hidden />
              </LogoMark>
              <AriaHeading slot="title">Menu</AriaHeading>
            </DrawerLogo>
            <CloseButton type="button" onClick={close} aria-label="Tutup menu">
              <X size={22} aria-hidden />
            </CloseButton>
          </DrawerHeader>

          <DrawerScroll>
            {user ? (
              <ProfileCard>
                <Avatar name={user.displayName} src={user.avatarUrl} size={52} />
                <ProfileText>
                  <ProfileName>{user.displayName}</ProfileName>
                  <ProfileHandle>@{user.username}</ProfileHandle>
                </ProfileText>
              </ProfileCard>
            ) : (
              <GuestCard>
                <GuestTitle>Selamat datang di VStream</GuestTitle>
                <GuestText>Masuk untuk mengunggah video, membuat playlist, dan berkomentar.</GuestText>
                <GuestActions>
                  <GuestPrimary href="/login" onClick={close}>
                    <LogIn size={18} aria-hidden />
                    Masuk
                  </GuestPrimary>
                  <GuestSecondary href="/register" onClick={close}>
                    <UserPlus size={18} aria-hidden />
                    Daftar
                  </GuestSecondary>
                </GuestActions>
              </GuestCard>
            )}

            {user ? (
              <UploadLink href="/upload" onClick={close}>
                <Plus size={20} aria-hidden />
                Unggah video
              </UploadLink>
            ) : null}

            <SectionLabel>Jelajahi</SectionLabel>
            <NavList aria-label="Jelajahi">
              {exploreNav.map((item) => (
                <DrawerLink
                  key={item.href}
                  href={item.href}
                  active={item.active}
                  aria-current={item.active ? "page" : undefined}
                  onClick={close}
                >
                  <item.icon size={21} aria-hidden />
                  <span>{item.label}</span>
                  {item.badge ? <Badge>{item.badge > 99 ? "99+" : item.badge}</Badge> : null}
                </DrawerLink>
              ))}
            </NavList>

            {user ? (
              <>
                <SectionLabel>Kamu</SectionLabel>
                <NavList aria-label="Menu kamu">
                  {myNav.map((item) => (
                    <DrawerLink
                      key={item.href}
                      href={item.href}
                      active={item.active}
                      aria-current={item.active ? "page" : undefined}
                      onClick={close}
                    >
                      <item.icon size={21} aria-hidden />
                      <span>{item.label}</span>
                      {item.badge ? <Badge>{item.badge > 99 ? "99+" : item.badge}</Badge> : null}
                    </DrawerLink>
                  ))}
                  {adminNav ? (
                    <DrawerLink
                      href={adminNav.href}
                      active={adminNav.active}
                      aria-current={adminNav.active ? "page" : undefined}
                      onClick={close}
                    >
                      <adminNav.icon size={21} aria-hidden />
                      <span>{adminNav.label}</span>
                    </DrawerLink>
                  ) : null}
                </NavList>
              </>
            ) : null}
          </DrawerScroll>

          <DrawerFooter>
            <FooterButton
              type="button"
              onClick={onToggleTheme}
              aria-label={mode === "dark" ? "Ganti ke tema terang" : "Ganti ke tema gelap"}
            >
              {mode === "dark" ? <Sun size={21} aria-hidden /> : <Moon size={21} aria-hidden />}
              <span>{mode === "dark" ? "Tema terang" : "Tema gelap"}</span>
            </FooterButton>
            {user ? (
              <FooterButton
                type="button"
                danger
                onClick={() => {
                  close();
                  onLogout();
                }}
              >
                <LogOut size={21} aria-hidden />
                <span>Keluar</span>
              </FooterButton>
            ) : null}
          </DrawerFooter>
        </DrawerDialog>
      </DrawerPanel>
    </DrawerBackdrop>
  );
}

const DrawerBackdrop = styled(AriaModalOverlay)`
  position: fixed;
  inset: 0;
  z-index: 80;
  background: ${(p) => p.theme.colors.overlay};
  backdrop-filter: blur(3px);
  -webkit-backdrop-filter: blur(3px);
  display: flex;
  justify-content: flex-end;
  &[data-entering] {
    animation: vstream-drawer-fade-in 200ms ease;
  }
  &[data-exiting] {
    animation: vstream-drawer-fade-out 180ms ease-in;
  }
  @keyframes vstream-drawer-fade-in {
    from {
      opacity: 0;
    }
  }
  @keyframes vstream-drawer-fade-out {
    to {
      opacity: 0;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    &[data-entering],
    &[data-exiting] {
      animation: none;
    }
  }
`;
const DrawerPanel = styled(AriaModal)`
  width: min(330px, 88vw);
  height: 100dvh;
  outline: none;
  &[data-entering] {
    animation: vstream-drawer-in 260ms cubic-bezier(0.2, 0, 0, 1);
  }
  &[data-exiting] {
    animation: vstream-drawer-out 200ms ease-in;
  }
  @keyframes vstream-drawer-in {
    from {
      transform: translateX(100%);
    }
  }
  @keyframes vstream-drawer-out {
    to {
      transform: translateX(100%);
    }
  }
  @media (prefers-reduced-motion: reduce) {
    &[data-entering],
    &[data-exiting] {
      animation: none;
    }
  }
`;
const DrawerDialog = styled(AriaDialog)`
  display: flex;
  flex-direction: column;
  height: 100%;
  ${(p) => glassCss(p.theme, true)}
  color: ${(p) => p.theme.colors.text};
  border-right: none;
  border-top: none;
  border-bottom: none;
  border-left: 1px solid ${(p) => p.theme.colors.glassBorder};
  border-radius: 28px 0 0 28px;
  box-shadow: ${(p) => p.theme.shadowLg};
  outline: none;
  padding-bottom: env(safe-area-inset-bottom);
`;
const DrawerHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 12px 16px;
  border-bottom: 1px solid ${(p) => p.theme.colors.border};
  flex: none;
`;
const DrawerLogo = styled.div`
  display: inline-flex;
  align-items: center;
  gap: 9px;
  h2 {
    margin: 0;
    font-size: 18px;
    font-weight: 700;
  }
`;
const LogoMark = styled.span`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 25px;
  border-radius: 8px;
  background: linear-gradient(
    135deg,
    ${(p) => p.theme.colors.accent},
    ${(p) => p.theme.colors.accentHover}
  );
  color: ${(p) => p.theme.colors.accentText};
`;
const CloseButton = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 44px;
  height: 44px;
  border: none;
  border-radius: 50%;
  background: transparent;
  color: ${(p) => p.theme.colors.text};
  cursor: pointer;
  transition: background ${(p) => p.theme.transition};
  &:hover {
    background: ${(p) => p.theme.colors.surfaceHover};
  }
  &:focus-visible {
    outline: 2px solid ${(p) => p.theme.colors.focusRing};
    outline-offset: 2px;
  }
`;
const DrawerScroll = styled.div`
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  overscroll-behavior: contain;
  padding: 16px 14px 20px;
`;
const ProfileCard = styled.div`
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 14px;
  border-radius: 16px;
  background: ${(p) => p.theme.colors.accentSoft};
  border: 1px solid ${(p) => p.theme.colors.border};
  margin-bottom: 14px;
`;
const ProfileText = styled.div`
  min-width: 0;
`;
const ProfileName = styled.div`
  font-size: 17px;
  font-weight: 700;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
`;
const ProfileHandle = styled.div`
  font-size: 14px;
  color: ${(p) => p.theme.colors.muted};
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
`;
const GuestCard = styled.div`
  padding: 16px;
  border-radius: 16px;
  background: ${(p) => p.theme.colors.accentSoft};
  border: 1px solid ${(p) => p.theme.colors.border};
  margin-bottom: 14px;
`;
const GuestTitle = styled.div`
  font-size: 16px;
  font-weight: 700;
  margin-bottom: 4px;
`;
const GuestText = styled.p`
  margin: 0 0 14px;
  font-size: 14px;
  line-height: 1.45;
  color: ${(p) => p.theme.colors.muted};
`;
const GuestActions = styled.div`
  display: flex;
  gap: 10px;
`;
const GuestPrimary = styled(Link)`
  flex: 1;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-height: 46px;
  border-radius: 999px;
  background: ${(p) => p.theme.colors.accent};
  color: ${(p) => p.theme.colors.accentText};
  font-weight: 600;
  font-size: 15px;
`;
const GuestSecondary = styled(Link)`
  flex: 1;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-height: 46px;
  border-radius: 999px;
  border: 1px solid ${(p) => p.theme.colors.borderStrong};
  color: ${(p) => p.theme.colors.text};
  font-weight: 600;
  font-size: 15px;
`;
const UploadLink = styled(Link)`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-height: 50px;
  border-radius: 999px;
  background: ${(p) => p.theme.colors.accent};
  color: ${(p) => p.theme.colors.accentText};
  font-weight: 700;
  font-size: 16px;
  margin-bottom: 6px;
  box-shadow: ${(p) => p.theme.shadowSm};
  &:active {
    transform: scale(0.98);
  }
`;
const SectionLabel = styled.div`
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: ${(p) => p.theme.colors.muted};
  padding: 18px 12px 6px;
`;
const NavList = styled.nav`
  display: flex;
  flex-direction: column;
  gap: 2px;
`;
const DrawerLink = styled(Link)<{ active?: boolean }>`
  display: flex;
  align-items: center;
  gap: 16px;
  min-height: 50px;
  padding: 10px 12px;
  border-radius: 14px;
  font-size: 16px;
  background: ${(p) => (p.active ? p.theme.colors.surfaceHover : "transparent")};
  color: ${(p) => p.theme.colors.text};
  font-weight: ${(p) => (p.active ? 700 : 500)};
  transition: background ${(p) => p.theme.transition};
  span {
    flex: 1;
    min-width: 0;
  }
  &:hover {
    background: ${(p) => p.theme.colors.surfaceHover};
  }
  &:active {
    transform: scale(0.99);
  }
  &:focus-visible {
    outline: 2px solid ${(p) => p.theme.colors.focusRing};
    outline-offset: 2px;
  }
`;
const Badge = styled.span`
  flex: none;
  min-width: 24px;
  height: 24px;
  padding: 0 7px;
  border-radius: 999px;
  background: ${(p) => p.theme.colors.accent};
  color: ${(p) => p.theme.colors.accentText};
  font-size: 12px;
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  justify-content: center;
`;
const DrawerFooter = styled.div`
  flex: none;
  border-top: 1px solid ${(p) => p.theme.colors.border};
  padding: 10px 14px;
  display: flex;
  flex-direction: column;
  gap: 2px;
`;
const FooterButton = styled.button<{ danger?: boolean }>`
  display: flex;
  align-items: center;
  gap: 16px;
  min-height: 50px;
  padding: 10px 12px;
  border: none;
  border-radius: 14px;
  background: transparent;
  color: ${(p) => (p.danger ? p.theme.colors.accent : p.theme.colors.text)};
  font-size: 16px;
  font-weight: 500;
  font-family: inherit;
  cursor: pointer;
  text-align: left;
  transition: background ${(p) => p.theme.transition};
  &:hover {
    background: ${(p) => p.theme.colors.surfaceHover};
  }
  &:focus-visible {
    outline: 2px solid ${(p) => p.theme.colors.focusRing};
    outline-offset: 2px;
  }
`;
