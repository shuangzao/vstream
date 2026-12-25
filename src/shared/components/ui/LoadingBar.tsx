"use client";
/**
 * Loading indicator bar global ala YouTube: garis tipis di paling atas halaman.
 * Muncul saat klik tautan internal / submit form / tombol back-forward, dan
 * saat TanStack Query sedang fetch. Selesai saat route (pathname+search) berubah
 * atau fetch berhenti. Posisi fixed, tidak menggeser layout.
 */
import styled from "@emotion/styled";
import { useIsFetching } from "@tanstack/react-query";
import { usePathname, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";

function LoadingBarInner() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const fetching = useIsFetching();
  const [manual, setManual] = useState(false);
  const [progress, setProgress] = useState(0);
  const [fading, setFading] = useState(false);
  const routeKey = `${pathname}?${searchParams.toString()}`;
  const [prevRoute, setPrevRoute] = useState(routeKey);

  // Navigasi selesai: route berubah -> bar manual berhenti (pola adjust-state-saat-render).
  if (prevRoute !== routeKey) {
    setPrevRoute(routeKey);
    if (manual) setManual(false);
  }

  const active = manual || fetching > 0;

  // Trickle menuju 90% selama aktif.
  useEffect(() => {
    if (!active) return;
    const raf = requestAnimationFrame(() => {
      setFading(false);
      setProgress((p) => (p > 0 && p < 90 ? p : 12));
    });
    const tick = window.setInterval(() => {
      setProgress((p) => (p >= 90 ? p : p + (90 - p) * 0.14 + 0.6));
    }, 160);
    return () => {
      cancelAnimationFrame(raf);
      window.clearInterval(tick);
    };
  }, [active]);

  // Selesai: penuh 100%, memudar, lalu sembunyi.
  useEffect(() => {
    if (active || progress === 0) return;
    const raf = requestAnimationFrame(() => {
      setProgress(100);
      setFading(true);
    });
    const hide = window.setTimeout(() => {
      setProgress(0);
      setFading(false);
    }, 420);
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(hide);
    };
  }, [active, progress]);

  // Klik tautan internal, submit form, dan back/forward memulai bar.
  const startRef = useRef(() => setManual(true));
  useEffect(() => {
    const start = () => startRef.current();
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)
        return;
      const anchor = (e.target as HTMLElement).closest?.("a[href]") as HTMLAnchorElement | null;
      if (!anchor) return;
      const url = new URL(anchor.href, window.location.href);
      if (url.origin !== window.location.origin) return;
      if (anchor.target === "_blank" || anchor.hasAttribute("download")) return;
      if (url.pathname === window.location.pathname && url.search === window.location.search)
        return;
      start();
    };
    const onSubmit = () => start();
    const onPopState = () => start();
    document.addEventListener("click", onClick, true);
    document.addEventListener("submit", onSubmit, true);
    window.addEventListener("popstate", onPopState);
    return () => {
      document.removeEventListener("click", onClick, true);
      document.removeEventListener("submit", onSubmit, true);
      window.removeEventListener("popstate", onPopState);
    };
  }, []);

  if (!active && progress === 0) return null;
  return (
    <BarTrack role="progressbar" aria-label="Memuat halaman" aria-valuenow={Math.round(progress)}>
      <BarFill style={{ transform: `scaleX(${progress / 100})`, opacity: fading ? 0 : 1 }} />
    </BarTrack>
  );
}

export function LoadingBar() {
  return (
    <Suspense fallback={null}>
      <LoadingBarInner />
    </Suspense>
  );
}

const BarTrack = styled.div`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  height: 3px;
  z-index: 200;
  background: transparent;
  pointer-events: none;
`;
const BarFill = styled.div`
  height: 100%;
  width: 100%;
  transform-origin: left center;
  will-change: transform;
  background: linear-gradient(
    90deg,
    ${(p) => p.theme.colors.accentHover},
    ${(p) => p.theme.colors.accent}
  );
  box-shadow:
    0 0 8px ${(p) => p.theme.colors.accentSoft},
    0 1px 4px ${(p) => p.theme.colors.focusRing};
  border-radius: 0 3px 3px 0;
  transition:
    transform 220ms ease-out,
    opacity 300ms ease;
  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
`;
