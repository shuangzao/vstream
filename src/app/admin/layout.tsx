import Link from "next/link";
import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { getCurrentProfile } from "@/infrastructure/supabase/server";
import { Tabs, TabLink } from "@/shared/components/ui";
export default async function AdminLayout({ children }: { children: ReactNode }) {
  const profile = await getCurrentProfile();
  if (!profile) redirect("/login?next=/admin");
  if (profile.role !== "admin" && profile.role !== "moderator") redirect("/");
  return (
    <>
      <Tabs>
        <TabLink href="/admin">Ringkasan</TabLink>
        <TabLink href="/admin/users">Pengguna</TabLink>
        <TabLink href="/admin/videos">Video</TabLink>
        <TabLink href="/admin/reports">Laporan</TabLink>
      </Tabs>
      <div style={{ marginTop: 24 }}>{children}</div>
      <p>
        <Link href="/">Kembali ke beranda</Link>
      </p>
    </>
  );
}
