import { redirect } from "next/navigation";
import { Bell, CheckCheck, MessageCircle, ThumbsUp, UserPlus, Video } from "lucide-react";
import { createClient, getCurrentProfile } from "@/infrastructure/supabase/server";
import {
  markAllNotificationsReadAction,
  markNotificationReadAction,
} from "@/modules/library/application/library-actions";
import { Badge, Button, Card, EmptyState, LinkButton, Muted, PageTitle } from "@/shared/components/ui";
import { formatRelative } from "@/lib/format";
function iconFor(type: string) {
  if (type.includes("comment")) return MessageCircle;
  if (type.includes("like") || type.includes("reaction")) return ThumbsUp;
  if (type.includes("subscri")) return UserPlus;
  if (type.includes("video")) return Video;
  return Bell;
}
function labelFor(type: string, payload: unknown) {
  const p = (payload ?? {}) as Record<string, unknown>;
  const text = typeof p.message === "string" ? p.message : typeof p.title === "string" ? p.title : null;
  if (text) return text;
  if (type.includes("comment")) return "Komentar baru";
  if (type.includes("like")) return "Video kamu disukai";
  if (type.includes("subscri")) return "Pelanggan baru";
  if (type.includes("video")) return "Video baru dari channel langgananmu";
  return type;
}
export default async function Page() {
  const profile = await getCurrentProfile();
  if (!profile) redirect("/login?next=/dashboard/notifications");
  const supabase = await createClient();
  const { data } = supabase
    ? await supabase
        .from("notifications")
        .select("*")
        .eq("user_id", profile.id)
        .order("created_at", { ascending: false })
        .limit(50)
    : { data: [] };
  const rows = data ?? [];
  const unread = rows.filter((n) => !n.read_at).length;
  return (
    <>
      <PageTitle>Notifikasi</PageTitle>
      {rows.length === 0 ? (
        <EmptyState title="Tidak ada notifikasi" description="Aktivitas terbaru akan muncul di sini.">
          <LinkButton href="/">Ke Beranda</LinkButton>
        </EmptyState>
      ) : (
        <>
          <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap", margin: "12px 0" }}>
            <Muted>{unread} belum dibaca</Muted>
            {unread ? (
              <form action={markAllNotificationsReadAction}>
                <Button type="submit" variant="ghost">
                  <CheckCheck size={18} aria-hidden />
                  Tandai semua dibaca
                </Button>
              </form>
            ) : null}
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {rows.map((n) => {
              const Icon = iconFor(n.type);
              return (
                <Card key={n.id}>
                  <div style={{ display: "flex", gap: 14, alignItems: "center", flexWrap: "wrap" }}>
                    <Icon size={24} aria-hidden />
                    <div style={{ flex: 1, minWidth: 200 }}>
                      <strong>{labelFor(n.type, n.payload)}</strong>
                      <Muted>{formatRelative(n.created_at)}</Muted>
                    </div>
                    {n.read_at ? (
                      <Badge>Dibaca</Badge>
                    ) : (
                      <>
                        <Badge>Baru</Badge>
                        <form action={markNotificationReadAction}>
                          <input type="hidden" name="id" value={n.id} />
                          <Button type="submit" variant="ghost">
                            Tandai dibaca
                          </Button>
                        </form>
                      </>
                    )}
                  </div>
                </Card>
              );
            })}
          </div>
        </>
      )}
    </>
  );
}
