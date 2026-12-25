"use client";
import createCache from "@emotion/cache";
import { CacheProvider, Global, ThemeProvider } from "@emotion/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useRouter, useServerInsertedHTML } from "next/navigation";
import { I18nProvider, RouterProvider } from "react-aria-components";
import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import { darkTheme, lightTheme } from "@/styles/theme";
import { globalStyles } from "@/styles/global";
import { LoadingBar } from "@/shared/components/ui/LoadingBar";

export type ThemeMode = "light" | "dark";
export const THEME_STORAGE_KEY = "vstream-theme";
const ThemeModeContext = createContext<{ mode: ThemeMode; toggle: () => void }>({
  mode: "dark",
  toggle: () => {},
});
export const useThemeMode = () => useContext(ThemeModeContext);

/** Tema awal dari atribut data-theme yang dipasang script inline sebelum hydration. */
function initialMode(): ThemeMode {
  if (typeof document !== "undefined") {
    const attr = document.documentElement.dataset.theme;
    if (attr === "light" || attr === "dark") return attr;
  }
  return "dark";
}

export function Providers({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [mode, setMode] = useState<ThemeMode>(initialMode);
  const [queryClient] = useState(() => new QueryClient());
  const cache = useMemo(() => {
    const c = createCache({ key: "vstream" });
    c.compat = true;
    return c;
  }, []);
  useServerInsertedHTML(() => {
    const styles = Object.values(cache.inserted).join("");
    if (!styles) return null;
    return (
      <style
        data-emotion={`vstream ${Object.keys(cache.inserted).join(" ")}`}
        dangerouslySetInnerHTML={{ __html: styles }}
      />
    );
  });
  const toggle = useCallback(() => {
    setMode((prev) => {
      const next: ThemeMode = prev === "dark" ? "light" : "dark";
      document.documentElement.dataset.theme = next;
      document.documentElement.style.colorScheme = next;
      document.documentElement.style.background = next === "light" ? "#ffffff" : "#0f0f0f";
      try {
        localStorage.setItem(THEME_STORAGE_KEY, next);
      } catch {
        /* penyimpanan tidak tersedia, tema tetap berganti sesi ini */
      }
      return next;
    });
  }, []);
  const theme = mode === "dark" ? darkTheme : lightTheme;
  return (
    <CacheProvider value={cache}>
      <ThemeModeContext.Provider value={{ mode, toggle }}>
        <ThemeProvider theme={theme}>
          <Global styles={globalStyles(theme)} />
          <I18nProvider locale="id-ID">
            <RouterProvider navigate={(href) => router.push(href)}>
              <QueryClientProvider client={queryClient}>
                <LoadingBar />
                {children}
              </QueryClientProvider>
            </RouterProvider>
          </I18nProvider>
        </ThemeProvider>
      </ThemeModeContext.Provider>
    </CacheProvider>
  );
}
