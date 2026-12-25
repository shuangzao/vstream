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
  Menu,
  Mic,
  Moon,
  Play,
  Plus,
  Search,
  Settings,
  Shield,
  Sun,
  User,
  Video,
  X,
} from "lucide-react";
import { logoutAction } from "@/modules/auth/application/auth-actions";
import { Avatar, Button, Dropdown, GhostLink, SearchInput, Tooltip } from "./ui";
import { NavDrawer } from "./NavDrawer";
import { glassCss } from "@/styles/glass";
import { useThemeMode } from "@/app/providers";
export interface ShellUser {
  displayName: string;
  username: string;
  avatarUrl: string | null;
  role: string;
  unreadNotifications?: number;
}
export function AppShell({ user, children }: { user: ShellUser | null; children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { mode, toggle } = useThemeMode();
  const [q, setQ] = useState("");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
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
    setSearchOpen(false);
    router.push(`/search?q=${encodeURIComponent(term)}`);
  }
  function voiceSearch() {
    const w = window as unknown as {
      webkitSpeechRecognition?: new () => {
        lang: string;
        onresult: ((e: { results: { [i: number]: { [j: number]: { transcript: string } } } }) => void) | null;
        start: () => void;
      };
      SpeechRecognition?: new () => {
        lang: string;
        onresult: ((e: { results: { [i: number]: { [j: number]: { transcript: string } } } }) => void) | null;
        start: () => void;
      };
    };
    const Recognition = w.SpeechRecognition ?? w.webkitSpeechRecognition;
    if (!Recognition) {
      router.push("/search");
      return;
    }
    const recognition = new Recognition();
    recognition.lang = "id-ID";
    recognition.onresult = (e) => {
      const transcript = e.results[0][0].transcript;
      setQ(transcript);
      router.push(`/search?q=${encodeURIComponent(transcript)}`);
    };
    recognition.start();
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
          <SearchSubmit type="submit" aria-label="Cari">
            <Search size={20} aria-hidden />
          </SearchSubmit>
        </SearchForm>
        <MicButton
          type="button"
          onClick={voiceSearch}
          aria-label="Pencarian suara"
          title="Pencarian suara"
        >
          <Mic size={20} aria-hidden />
        </MicButton>
        <HeaderActions>
          <DesktopActions>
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
                <IconLink
                  href="/dashboard/notifications"
                  aria-label={
                    user.unreadNotifications
                      ? `Notifikasi, ${user.unreadNotifications} belum dibaca`
                      : "Notifikasi"
                  }
                >
                  <Bell size={20} aria-hidden />
                  {user.unreadNotifications ? (
                    <BellBadge>
                      {user.unreadNotifications > 99 ? "99+" : user.unreadNotifications}
                    </BellBadge>
                  ) : null}
                </IconLink>
                <CreateLink href="/upload" aria-label="Buat video">
                  <Plus size={20} aria-hidden />
                  <UploadLabel>Buat</UploadLabel>
                </CreateLink>
                <Dropdown
                  label={<Avatar name={user.displayName} src={user.avatarUrl} size={36} />}
                  items={[
                    {
                      id: "dashboard",
                      label: "Dasbor",
                      onAction: () => router.push("/dashboard"),
                    },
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
          </DesktopActions>
          <MobileActions>
            <HeaderIconButton
              type="button"
              onClick={() => setSearchOpen((v) => !v)}
              aria-label={searchOpen ? "Tutup pencarian" : "Buka pencarian"}
              aria-expanded={searchOpen}
            >
              {searchOpen ? <X size={22} aria-hidden /> : <Search size={22} aria-hidden />}
            </HeaderIconButton>
            <HeaderIconButton
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Buka menu navigasi"
              aria-haspopup="dialog"
            >
              <Menu size={24} aria-hidden />
            </HeaderIconButton>
          </MobileActions>
        </HeaderActions>
        {searchOpen ? (
          <MobileSearchBar onSubmit={submit} role="search">
            <SearchInput
              value={q}
              onChange={setQ}
              placeholder="Cari video, kreator, kategori"
              ariaLabel="Cari"
            />
            <Button type="submit" aria-label="Cari">
              <Search size={18} aria-hidden />
            </Button>
          </MobileSearchBar>
        ) : null}
      </Header>
      <NavDrawer
        isOpen={drawerOpen}
        onOpenChange={setDrawerOpen}
        user={user}
        exploreNav={[
          ...exploreNav.map((item) => ({ ...item, active: item.match(pathname) })),
          {
            href: "/search?sort=latest",
            label: "Terbaru",
            icon: Clock,
            active: false,
          },
        ]}
        myNav={myNav.map((item) => ({
          ...item,
          active: item.match(pathname),
          badge:
            item.href === "/dashboard/notifications" ? (user?.unreadNotifications ?? 0) : undefined,
        }))}
        adminNav={
          user && (user.role === "admin" || user.role === "moderator")
            ? { href: "/admin", label: "Admin", icon: Shield, active: pathname.startsWith("/admin") }
            : null
        }
        mode={mode}
        onToggleTheme={toggle}
        onLogout={() => void logoutAction()}
      />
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
        <Main>
          {children}
          <Footer>
            <Link href="/about">Tentang</Link>
            <Link href="/privacy">Kebijakan Privasi</Link>
            <Link href="/terms">Syarat Layanan</Link>
            <span>VStream</span>
          </Footer>
        </Main>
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
        <MobileLink href="/upload" active={pathname === "/upload"} aria-label="Buat video">
          <CenterPlus>
            <Plus size={24} aria-hidden />
          </CenterPlus>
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
  flex-wrap: wrap;
  align-items: center;
  gap: 16px;
  padding: 10px ${(p) => p.theme.layout.gutterDesktop};
  max-width: 100%;
  min-width: 0;
  @media (max-width: 1100px) {
    padding: 10px ${(p) => p.theme.layout.gutterTablet};
  }
  @media (max-width: 820px) {
    gap: 8px;
    padding: 8px ${(p) => p.theme.layout.gutterMobile};
  }
  ${(p) => glassCss(p.theme)}
  border-left: none;
  border-right: none;
  border-top: none;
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
  color: ${(p) => p.theme.colors.accentText};
  box-shadow: ${(p) => p.theme.shadowSm};
`;
const SearchForm = styled.form`
  flex: 1 1 auto;
  min-width: 0;
  max-width: 640px;
  margin: 0 auto;
  display: flex;
  gap: 0;
  input {
    border-radius: 999px 0 0 999px !important;
    height: 44px;
  }
  > *:first-child {
    flex: 1 1 auto;
    min-width: 0;
  }
  > button {
    flex: none;
  }
  @media (max-width: 820px) {
    display: none;
  }
`;
const SearchSubmit = styled.button`
  flex: none;
  width: 64px;
  height: 44px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: 1px solid ${(p) => p.theme.colors.border};
  border-left: none;
  border-radius: 0 999px 999px 0;
  background: ${(p) => p.theme.colors.surface2};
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
const MicButton = styled.button`
  flex: none;
  width: 44px;
  height: 44px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  cursor: pointer;
  color: ${(p) => p.theme.colors.text};
  ${(p) => glassCss(p.theme)}
  transition:
    transform ${(p) => p.theme.transition},
    background ${(p) => p.theme.transition};
  &:hover {
    background: ${(p) => p.theme.colors.surfaceHover};
  }
  &:active {
    transform: scale(0.92);
  }
  &:focus-visible {
    outline: 2px solid ${(p) => p.theme.colors.focusRing};
    outline-offset: 2px;
  }
  @media (max-width: 820px) {
    display: none;
  }
`;
const CreateLink = styled(Link)`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-height: 40px;
  padding: 0 16px;
  border-radius: 999px;
  font-weight: 500;
  color: ${(p) => p.theme.colors.text};
  ${(p) => glassCss(p.theme)}
  transition:
    transform ${(p) => p.theme.transition},
    background ${(p) => p.theme.transition};
  &:hover {
    background: ${(p) => p.theme.colors.surfaceHover};
  }
  &:active {
    transform: scale(0.96);
  }
`;
const HeaderActions = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  margin-left: auto;
  flex: none;
  min-width: 0;
`;
const DesktopActions = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
  @media (max-width: 820px) {
    display: none;
  }
`;
const MobileActions = styled.div`
  display: none;
  @media (max-width: 820px) {
    display: flex;
    align-items: center;
    gap: 2px;
    flex: none;
  }
`;
const HeaderIconButton = styled.button`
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
  transition:
    background ${(p) => p.theme.transition},
    transform ${(p) => p.theme.transition};
  &:hover {
    background: ${(p) => p.theme.colors.surfaceHover};
  }
  &:active {
    transform: scale(0.92);
  }
  &:focus-visible {
    outline: 2px solid ${(p) => p.theme.colors.focusRing};
    outline-offset: 2px;
  }
`;
const MobileSearchBar = styled.form`
  display: none;
  @media (max-width: 820px) {
    display: flex;
    flex: 1 1 100%;
    min-width: 0;
    gap: 8px;
    padding-bottom: 4px;
    animation: vstream-search-in 200ms cubic-bezier(0.2, 0, 0, 1);
    > *:first-child {
      flex: 1 1 auto;
      min-width: 0;
    }
    > button {
      flex: none;
      min-width: 48px;
    }
  }
  @keyframes vstream-search-in {
    from {
      opacity: 0;
      transform: translateY(-6px);
    }
  }
  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
`;
const BellBadge = styled.span`
  position: absolute;
  top: 2px;
  right: 2px;
  min-width: 18px;
  height: 18px;
  padding: 0 5px;
  border-radius: 999px;
  background: ${(p) => p.theme.colors.accent};
  color: ${(p) => p.theme.colors.accentText};
  font-size: 11px;
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  justify-content: center;
`;
const UploadLabel = styled.span`
  @media (max-width: 820px) {
    display: none;
  }
`;
const IconLink = styled(Link)`
  position: relative;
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
  padding: ${(p) => p.theme.spacing.lg} 12px;
  display: flex;
  flex-direction: column;
  gap: 4px;
  @media (max-width: 1100px) {
    width: 76px;
    padding: ${(p) => p.theme.spacing.md} 8px;
    align-items: stretch;
  }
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
  @media (max-width: 1100px) {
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
  background: ${(p) => (p.active ? p.theme.colors.surfaceHover : "transparent")};
  color: ${(p) => p.theme.colors.text};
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
    background: ${(p) => p.theme.colors.text};
    opacity: ${(p) => (p.active ? 1 : 0)};
    transform: scaleY(${(p) => (p.active ? 1 : 0.4)});
    transition:
      opacity ${(p) => p.theme.transition},
      transform ${(p) => p.theme.transition};
  }
  &:hover {
    background: ${(p) => p.theme.colors.surfaceHover};
    transform: translateX(2px);
  }
  &:active {
    transform: scale(0.98);
  }
  @media (max-width: 1100px) {
    flex-direction: column;
    gap: 6px;
    padding: 12px 4px;
    font-size: 10px;
    text-align: center;
    &::before {
      display: none;
    }
  }
`;
const Main = styled.main`
  flex: 1;
  min-width: 0;
  width: 100%;
  max-width: none;
  margin: 0;
  padding: 0 0 ${(p) => p.theme.spacing.xxxl};
  /* Wrapper full-bleed gaya YouTube: konten selebar layar, inset hanya
     untuk teks/kontrol lewat margin anak langsung. Elemen .vs-bleed
     (player, grid video) menyentuh tepi. :where menjaga margin
     komponen sendiri (mis. form auth terpusat) tetap menang. */
  > :where(:not(.vs-bleed)) {
    margin-inline: ${(p) => p.theme.layout.gutterDesktop};
  }
  > :where(:first-child:not(.vs-bleed)) {
    margin-top: ${(p) => p.theme.spacing.md};
  }
  > nav {
    margin-inline: 0;
  }
  @media (max-width: 1100px) {
    > :where(:not(.vs-bleed)) {
      margin-inline: ${(p) => p.theme.layout.gutterTablet};
    }
  }
  @media (max-width: 900px) {
    padding-bottom: 118px;
  }
  @media (max-width: 700px) {
    > :where(:not(.vs-bleed)) {
      margin-inline: ${(p) => p.theme.layout.gutterMobile};
    }
  }
`;
const MobileNav = styled.nav`
  display: none;
  @media (max-width: 900px) {
    display: flex;
    position: fixed;
    left: 12px;
    right: 12px;
    bottom: calc(10px + env(safe-area-inset-bottom));
    z-index: 50;
    ${(p) => glassCss(p.theme, true)}
    border-radius: 999px;
    padding: 6px 8px;
  }
`;
const CenterPlus = styled.span`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 46px;
  height: 46px;
  border-radius: 50%;
  color: ${(p) => p.theme.colors.text};
  ${(p) => glassCss(p.theme, true)}
  transition: transform ${(p) => p.theme.transition};
  &:active {
    transform: scale(0.92);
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
  color: ${(p) => (p.active ? p.theme.colors.text : p.theme.colors.muted)};
  transition:
    color ${(p) => p.theme.transition},
    transform ${(p) => p.theme.spring};
  &:active {
    transform: scale(0.9);
  }
`;

const Footer = styled.footer`
  display: flex;
  gap: 18px;
  flex-wrap: wrap;
  margin: 48px ${(p) => p.theme.layout.gutterDesktop} 0;
  padding-top: 20px;
  border-top: 1px solid ${(p) => p.theme.colors.border};
  color: ${(p) => p.theme.colors.muted};
  font-size: 13px;
  a {
    min-height: 44px;
    display: inline-flex;
    align-items: center;
  }
  a:hover {
    color: ${(p) => p.theme.colors.text};
  }
  @media (max-width: 700px) {
    margin-inline: ${(p) => p.theme.layout.gutterMobile};
  }
`;
