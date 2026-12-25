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
import { Avatar, Button, GhostLink, Input, LinkButton } from "./ui";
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
          <Input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Cari video, kreator, kategori"
            aria-label="Cari"
          />
          <Button type="submit" variant="ghost" aria-label="Cari">
            <Search size={18} aria-hidden />
          </Button>
        </SearchForm>
        <HeaderActions>
          <IconBtn onClick={toggle} aria-label="Ganti tema">
            {mode === "dark" ? <Sun size={20} aria-hidden /> : <Moon size={20} aria-hidden />}
          </IconBtn>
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
        <MobileLink href="/">
          <Home size={22} aria-hidden />
          Beranda
        </MobileLink>
        <MobileLink href="/search">
          <Search size={22} aria-hidden />
          Cari
        </MobileLink>
        <MobileLink href="/upload">
          <Plus size={22} aria-hidden />
          Unggah
        </MobileLink>
        <MobileLink href="/dashboard/playlists">
          <ListVideo size={22} aria-hidden />
          Playlist
        </MobileLink>
        <MobileLink href={user ? "/dashboard" : "/login"}>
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
  background: ${(p) => p.theme.colors.bg};
  border-bottom: 1px solid ${(p) => p.theme.colors.border};
`;
const Logo = styled(Link)`
  display: inline-flex;
  align-items: center;
  gap: 9px;
  font-size: 21px;
  font-weight: 700;
  letter-spacing: -0.4px;
`;
const LogoMark = styled.span`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 34px;
  height: 26px;
  border-radius: 8px;
  background: ${(p) => p.theme.colors.accent};
  color: #fff;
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
const IconBtn = styled.button`
  display: inline-flex;
  padding: 9px;
  border-radius: 50%;
  border: 0;
  cursor: pointer;
  background: transparent;
  color: ${(p) => p.theme.colors.text};
  &:hover {
    background: ${(p) => p.theme.colors.surface2};
  }
`;
const IconLink = styled(Link)`
  display: inline-flex;
  padding: 9px;
  border-radius: 50%;
  &:hover {
    background: ${(p) => p.theme.colors.surface2};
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
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 11px 14px;
  border-radius: 12px;
  font-size: 15px;
  background: ${(p) => (p.active ? p.theme.colors.surface2 : "transparent")};
  font-weight: ${(p) => (p.active ? 600 : 400)};
  &:hover {
    background: ${(p) => p.theme.colors.surface2};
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
    background: ${(p) => p.theme.colors.bg};
    border-top: 1px solid ${(p) => p.theme.colors.border};
    padding: 8px 4px calc(8px + env(safe-area-inset-bottom));
  }
`;
const MobileLink = styled(Link)`
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 3px;
  font-size: 11px;
`;
