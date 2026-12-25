import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Providers } from "./providers";
import { AppShell } from "@/shared/components/AppShell";
import { getCurrentProfile } from "@/infrastructure/supabase/server";
export const metadata: Metadata = {
  title: { default: "VStream", template: "%s - VStream" },
  description: "VStream - platform berbagi dan streaming video",
};
export default async function RootLayout({ children }: { children: ReactNode }) {
  const profile = await getCurrentProfile();
  return (
    <html lang="id">
      <body>
        <Providers>
          <AppShell
            user={
              profile
                ? {
                    displayName: profile.display_name,
                    avatarUrl: profile.avatar_url,
                    role: profile.role,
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
