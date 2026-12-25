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
  History,
  Home,
  LayoutDashboard,
  ListVideo,
  LogIn,
  Moon,
  Play,
  Plus,
  Search,
  Settings,
  Shield,
  Sun,
  User,
  Video,
} from "lucide-react";
import { logoutAction } from "@/modules/auth/application/auth-actions";
import { Avatar, Button, Dropdown, GhostLink, LinkButton, SearchInput, Tooltip } from "./ui";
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
    const term = q.trim();
    if (term) {
      try {
        const prev = JSON.parse(localStorage.getItem("vstream-search-history") ?? "[]") as string[];
        const next = [term, ...prev.filter((t) => t !== term)].slice(0, 6);
        localStorage.setItem("vstream-search-history", JSON.stringify(next));
      } catch {
        /* abaikan */
      }
    }
    router.push(`/search?q=${encodeURIComponent(term)}`);
  }
  const exploreNav = [
    { href: "/", label: "Beranda", icon: Home, match: (p: string) => p === "/" },
    {
      href: "/category",
      label: "Kategori",
      icon: Compass,
      match: (p: string) => p.startsWith("/category"),
    },
    {
      href: "/search?sort=trending",
      label: "Trending",
      icon: Flame,
      match: (p: string) => p === "/search",
    },
  ];
  const myNav = [
    {
      href: "/dashboard",
      label: "Dasbor",
      icon: LayoutDashboard,
      match: (p: string) => p === "/dashboard",
    },
    { href: "/videos", label: "Video saya", icon: Video, match: (p: string) => p === "/videos" },
    {
      href: "/dashboard/playlists",
      label: "Playlist",
      icon: ListVideo,
      match: (p: string) => p === "/dashboard/playlists",
    },
    {
      href: "/dashboard/history",
      label: "Riwayat",
      icon: History,
      match: (p: string) => p === "/dashboard/history",
    },
    {
      href: "/dashboard/notifications",
      label: "Notifikasi",
      icon: Bell,
      match: (p: string) => p === "/dashboard/notifications",
    },
    {
      href: "/settings",
      label: "Pengaturan",
      icon: Settings,
      match: (p: string) => p === "/settings",
    },
  ];
  const recentNav = [{ href: "/search?sort=latest", label: "Terbaru", icon: Clock }];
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
          <MobileSearchLink href="/search" aria-label="Cari">
            <Search size={20} aria-hidden />
          </MobileSearchLink>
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
                <UploadLabel>Unggah</UploadLabel>
              </LinkButton>
              <Dropdown
                label={<Avatar name={user.displayName} src={user.avatarUrl} size={36} />}
                items={[
                  { id: "dashboard", label: "Dasbor", onAction: () => router.push("/dashboard") },
                  { id: "videos", label: "Video saya", onAction: () => router.push("/videos") },
                  {
                    id: "settings",
                    label: "Pengaturan",
                    onAction: () => router.push("/settings"),
                  },
                  { id: "logout", label: "Keluar", onAction: () => void logoutAction() },
                ]}
              />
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
          <SideHeading>Jelajahi</SideHeading>
          {exploreNav.map((item) => (
            <SideLink
              key={item.href}
              href={item.href}
              active={item.match(pathname)}
              aria-current={item.match(pathname) ? "page" : undefined}
            >
              <item.icon size={20} aria-hidden />
              {item.label}
            </SideLink>
          ))}
          {recentNav.map((item) => (
            <SideLink key={item.href} href={item.href}>
              <item.icon size={20} aria-hidden />
              {item.label}
            </SideLink>
          ))}
          <SideHeading>Kamu</SideHeading>
          {user ? (
            myNav.map((item) => (
              <SideLink
                key={item.href}
                href={item.href}
                active={item.match(pathname)}
                aria-current={item.match(pathname) ? "page" : undefined}
              >
                <item.icon size={20} aria-hidden />
                {item.label}
              </SideLink>
            ))
          ) : (
            <SideLink href="/login?next=/dashboard">
              <LogIn size={20} aria-hidden />
              Masuk untuk Dasbor
            </SideLink>
          )}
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
        <MobileLink href="/category" active={pathname.startsWith("/category")}>
          <Compass size={22} aria-hidden />
          Kategori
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
          href={user ? "/dashboard" : "/login?next=/dashboard"}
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
  max-width: 100%;
  overflow-x: clip;
`;
const Header = styled.header`
  position: sticky;
  top: 0;
  z-index: 50;
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 10px 20px;
  max-width: 100%;
  min-width: 0;
  @media (max-width: 700px) {
    gap: 8px;
    padding: 8px 12px;
  }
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
  flex: none;
  min-width: 0;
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
  flex: 1 1 auto;
  min-width: 0;
  max-width: 640px;
  margin: 0 auto;
  display: flex;
  gap: 8px;
  > *:first-child {
    flex: 1 1 auto;
    min-width: 0;
  }
  > button {
    flex: none;
  }
  @media (max-width: 700px) {
    display: none;
  }
`;
const HeaderActions = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  margin-left: auto;
  flex: none;
  min-width: 0;
  @media (max-width: 700px) {
    gap: 4px;
  }
`;
const MobileSearchLink = styled(Link)`
  display: none;
  @media (max-width: 700px) {
    display: inline-flex;
    padding: 9px;
    border-radius: 50%;
    flex: none;
  }
`;
const UploadLabel = styled.span`
  @media (max-width: 820px) {
    display: none;
  }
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
  max-width: 100%;
  min-width: 0;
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
const SideHeading = styled.div`
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: ${(p) => p.theme.colors.muted};
  padding: 14px 14px 6px;
  &:first-of-type {
    padding-top: 2px;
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
  padding: 6px 0;
  min-height: 52px;
  justify-content: center;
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
