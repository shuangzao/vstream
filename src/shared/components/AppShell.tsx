"use client";
import styled from "@emotion/styled";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, type FormEvent, type ReactNode } from "react";
import {
  Bell,
  Clock,
  Compass,
  Flame,
  Home,
  LayoutDashboard,
  ListVideo,
  LogIn,
  Moon,
  Play,
  Plus,
  Search,
  Shield,
  Sun,
  User,
} from "lucide-react";
import { Avatar, Button, GhostLink, LinkButton, SearchInput, Tooltip } from "./ui";
import { useThemeMode } from "@/app/providers";
export interface ShellUser {
  displayName: string;
  avatarUrl: string | null;
  role: string;
}
export function AppShell({ user, children }: { user: ShellUser | null; children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { mode, toggle } = useThemeMode();
  const [q, setQ] = useState("");
  function submit(e: FormEvent) {
    e.preventDefault();
    router.push(`/search?q=${encodeURIComponent(q.trim())}`);
  }
  const nav = [
    { href: "/", label: "Beranda", icon: Home },
    { href: "/search?sort=trending", label: "Trending", icon: Flame },
    { href: "/search?sort=latest", label: "Terbaru", icon: Clock },
    { href: "/category", label: "Kategori", icon: Compass },
    { href: "/dashboard/playlists", label: "Playlist", icon: ListVideo },
    { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  ];
  return (
    <Shell>
      <Header>
        <Logo href="/">
          <LogoMark>
            <Play size={18} aria-hidden />
          </LogoMark>
          VStream
        </Logo>
        <SearchForm onSubmit={submit} role="search">
          <SearchInput
            value={q}
            onChange={setQ}
            placeholder="Cari video, kreator, kategori"
            ariaLabel="Cari"
          />
          <Button type="submit" variant="ghost" aria-label="Cari">
            <Search size={18} aria-hidden />
          </Button>
        </SearchForm>
        <HeaderActions>
          <Tooltip content={mode === "dark" ? "Tema terang" : "Tema gelap"}>
            <Button
              variant="ghost"
              onPress={toggle}
              aria-label="Ganti tema"
              style={{ padding: 9, borderRadius: "50%" }}
            >
              <ThemeIcon key={mode}>
                {mode === "dark" ? <Sun size={20} aria-hidden /> : <Moon size={20} aria-hidden />}
              </ThemeIcon>
            </Button>
          </Tooltip>
          {user ? (
            <>
              <IconLink href="/dashboard/notifications" aria-label="Notifikasi">
                <Bell size={20} aria-hidden />
              </IconLink>
              <LinkButton href="/upload">
                <Plus size={18} aria-hidden />
                Unggah
              </LinkButton>
              <Link href="/dashboard" aria-label="Profil">
                <Avatar name={user.displayName} src={user.avatarUrl} size={36} />
              </Link>
            </>
          ) : (
            <GhostLink href="/login">
              <LogIn size={18} aria-hidden />
              Masuk
            </GhostLink>
          )}
        </HeaderActions>
      </Header>
      <Body>
        <Sidebar aria-label="Navigasi utama">
          {nav.map((item) => (
            <SideLink key={item.href} href={item.href} active={pathname === item.href}>
              <item.icon size={20} aria-hidden />
              {item.label}
            </SideLink>
          ))}
          {user && (user.role === "admin" || user.role === "moderator") ? (
            <SideLink href="/admin" active={pathname.startsWith("/admin")}>
              <Shield size={20} aria-hidden />
              Admin
            </SideLink>
          ) : null}
        </Sidebar>
        <Main>{children}</Main>
      </Body>
      <MobileNav aria-label="Navigasi seluler">
        <MobileLink href="/" active={pathname === "/"}>
          <Home size={22} aria-hidden />
          Beranda
        </MobileLink>
        <MobileLink href="/search" active={pathname === "/search"}>
          <Search size={22} aria-hidden />
          Cari
        </MobileLink>
        <MobileLink href="/upload" active={pathname === "/upload"}>
          <Plus size={22} aria-hidden />
          Unggah
        </MobileLink>
        <MobileLink href="/dashboard/playlists" active={pathname === "/dashboard/playlists"}>
          <ListVideo size={22} aria-hidden />
          Playlist
        </MobileLink>
        <MobileLink
          href={user ? "/dashboard" : "/login"}
          active={pathname === "/dashboard" || pathname === "/login"}
        >
          <User size={22} aria-hidden />
          {user ? "Saya" : "Masuk"}
        </MobileLink>
      </MobileNav>
    </Shell>
  );
}
const Shell = styled.div`
  min-height: 100vh;
`;
const Header = styled.header`
  position: sticky;
  top: 0;
  z-index: 50;
  display: flex;
  align-items: center;
  gap: 20px;
  padding: 10px 20px;
  background: ${(p) => p.theme.colors.headerBg};
  backdrop-filter: blur(14px) saturate(1.4);
  -webkit-backdrop-filter: blur(14px) saturate(1.4);
  border-bottom: 1px solid ${(p) => p.theme.colors.border};
  transition:
    background ${(p) => p.theme.transition},
    border-color ${(p) => p.theme.transition};
`;
const Logo = styled(Link)`
  display: inline-flex;
  align-items: center;
  gap: 9px;
  font-size: 21px;
  font-weight: 700;
  letter-spacing: -0.4px;
  transition: opacity ${(p) => p.theme.transition};
  &:hover {
    opacity: 0.85;
  }
`;
const LogoMark = styled.span`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 34px;
  height: 26px;
  border-radius: 8px;
  background: linear-gradient(
    135deg,
    ${(p) => p.theme.colors.accent},
    ${(p) => p.theme.colors.accentHover}
  );
  color: #fff;
  box-shadow: ${(p) => p.theme.shadowSm};
`;
const SearchForm = styled.form`
  flex: 1;
  max-width: 640px;
  margin: 0 auto;
  display: flex;
  gap: 8px;
  @media (max-width: 700px) {
    display: none;
  }
`;
const HeaderActions = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  margin-left: auto;
`;
const IconLink = styled(Link)`
  display: inline-flex;
  padding: 9px;
  border-radius: 50%;
  transition:
    background ${(p) => p.theme.transition},
    transform ${(p) => p.theme.transition};
  &:hover {
    background: ${(p) => p.theme.colors.surfaceHover};
    transform: translateY(-1px);
  }
  &:active {
    transform: scale(0.94);
  }
`;
const ThemeIcon = styled.span`
  display: inline-flex;
  animation: vstream-theme-spin 420ms cubic-bezier(0.2, 0, 0, 1);
  @keyframes vstream-theme-spin {
    from {
      transform: rotate(-120deg) scale(0.6);
      opacity: 0;
    }
  }
`;
const Body = styled.div`
  display: flex;
  align-items: flex-start;
`;
const Sidebar = styled.nav`
  position: sticky;
  top: 57px;
  width: 220px;
  flex: none;
  padding: 18px 12px;
  display: flex;
  flex-direction: column;
  gap: 4px;
  @media (max-width: 900px) {
    display: none;
  }
`;
const SideLink = styled(Link)<{ active?: boolean }>`
  position: relative;
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 11px 14px;
  border-radius: 12px;
  font-size: 15px;
  background: ${(p) => (p.active ? p.theme.colors.accentSoft : "transparent")};
  color: ${(p) => (p.active ? p.theme.colors.accent : p.theme.colors.text)};
  font-weight: ${(p) => (p.active ? 600 : 400)};
  transition:
    background ${(p) => p.theme.transition},
    color ${(p) => p.theme.transition},
    transform ${(p) => p.theme.transition};
  &::before {
    content: "";
    position: absolute;
    left: 0;
    top: 22%;
    bottom: 22%;
    width: 3px;
    border-radius: 3px;
    background: ${(p) => p.theme.colors.accent};
    opacity: ${(p) => (p.active ? 1 : 0)};
    transform: scaleY(${(p) => (p.active ? 1 : 0.4)});
    transition:
      opacity ${(p) => p.theme.transition},
      transform ${(p) => p.theme.transition};
  }
  &:hover {
    background: ${(p) => (p.active ? p.theme.colors.accentSoft : p.theme.colors.surfaceHover)};
    transform: translateX(2px);
  }
  &:active {
    transform: scale(0.98);
  }
`;
const Main = styled.main`
  flex: 1;
  min-width: 0;
  padding: 24px;
  max-width: 1600px;
  margin: 0 auto;
  width: 100%;
  @media (max-width: 700px) {
    padding: 16px 14px 92px;
  }
`;
const MobileNav = styled.nav`
  display: none;
  @media (max-width: 900px) {
    display: flex;
    position: fixed;
    left: 0;
    right: 0;
    bottom: 0;
    z-index: 50;
    background: ${(p) => p.theme.colors.headerBg};
    backdrop-filter: blur(14px) saturate(1.4);
    -webkit-backdrop-filter: blur(14px) saturate(1.4);
    border-top: 1px solid ${(p) => p.theme.colors.border};
    padding: 8px 4px calc(8px + env(safe-area-inset-bottom));
  }
`;
const MobileLink = styled(Link)<{ active?: boolean }>`
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 3px;
  padding: 4px 0;
  border-radius: 12px;
  font-size: 11px;
  font-weight: ${(p) => (p.active ? 600 : 400)};
  color: ${(p) => (p.active ? p.theme.colors.accent : p.theme.colors.muted)};
  transition:
    color ${(p) => p.theme.transition},
    transform ${(p) => p.theme.transition};
  &:active {
    transform: scale(0.92);
  }
`;
