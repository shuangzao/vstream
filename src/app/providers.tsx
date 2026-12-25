"use client";
import createCache from "@emotion/cache";
import { CacheProvider, Global, ThemeProvider } from "@emotion/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useServerInsertedHTML } from "next/navigation";
import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import { darkTheme, lightTheme } from "@/styles/theme";
import { globalStyles } from "@/styles/global";
const ThemeModeContext = createContext<{ mode: "light" | "dark"; toggle: () => void }>({
  mode: "dark",
  toggle: () => {},
});
export const useThemeMode = () => useContext(ThemeModeContext);
export function Providers({ children }: { children: ReactNode }) {
  const [mode, setMode] = useState<"light" | "dark">("dark");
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
  const theme = mode === "dark" ? darkTheme : lightTheme;
  return (
    <CacheProvider value={cache}>
      <ThemeModeContext.Provider
        value={{ mode, toggle: () => setMode(mode === "dark" ? "light" : "dark") }}
      >
        <ThemeProvider theme={theme}>
          <Global styles={globalStyles(theme)} />
          <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
        </ThemeProvider>
      </ThemeModeContext.Provider>
    </CacheProvider>
  );
}
