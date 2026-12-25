import { redirect } from "next/navigation";
import { createClient, getCurrentProfile } from "@/infrastructure/supabase/server";
import { EmptyState, LinkButton, Muted, PageTitle } from "@/shared/components/ui";
import { formatDate } from "@/lib/format";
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
  return (
    <>
      <PageTitle>Notifikasi</PageTitle>
      {(data ?? []).length === 0 ? (
        <EmptyState
          title="Tidak ada notifikasi"
          description="Aktivitas terbaru akan muncul di sini."
        >
          <LinkButton href="/">Ke Beranda</LinkButton>
        </EmptyState>
      ) : (
        (data ?? []).map((n) => (
          <p key={n.id}>
            <strong>{n.type}</strong>{" "}
            <Muted>
              {formatDate(n.created_at)}
              {n.read_at ? " - dibaca" : " - baru"}
            </Muted>
          </p>
        ))
      )}
    </>
  );
}
