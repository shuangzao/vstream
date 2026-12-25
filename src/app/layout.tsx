import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Providers } from "./providers";
import { AppShell } from "@/shared/components/AppShell";
import { getCurrentProfile, getUnreadNotificationCount } from "@/infrastructure/supabase/server";
export const metadata: Metadata = {
  title: { default: "VStream", template: "%s - VStream" },
  description: "VStream - platform berbagi dan streaming video",
};
/**
 * Script pre-hydration: tentukan tema dari pilihan tersimpan atau
 * prefers-color-scheme sebelum cat pertama, supaya tidak ada flash tema salah.
 */
const themeInitScript = `(function(){try{var t=localStorage.getItem("vstream-theme");if(t!=="light"&&t!=="dark"){t=window.matchMedia("(prefers-color-scheme: light)").matches?"light":"dark";}var d=document.documentElement;d.dataset.theme=t;var n=navigator;if((n.hardwareConcurrency&&n.hardwareConcurrency<=4)||(n.deviceMemory&&n.deviceMemory<=2)||(n.connection&&n.connection.saveData)){d.dataset.perf="low";}d.style.colorScheme=t;d.style.background=t==="light"?"#ffffff":"#0f0f0f";}catch(e){}})();`;
export default async function RootLayout({ children }: { children: ReactNode }) {
  const profile = await getCurrentProfile();
  const unreadNotifications = profile ? await getUnreadNotificationCount(profile.id) : 0;
  return (
    <html lang="id" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body>
        <Providers>
          <AppShell
            user={
              profile
                ? {
                    displayName: profile.display_name,
                    username: profile.username,
                    avatarUrl: profile.avatar_url,
                    role: profile.role,
                    unreadNotifications,
                  }
                : null
            }
          >
            {children}
          </AppShell>
        </Providers>
      </body>
    </html>
  );
}
