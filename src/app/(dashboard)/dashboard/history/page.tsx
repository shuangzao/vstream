import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient, getCurrentProfile } from "@/infrastructure/supabase/server";
import { EmptyState, LinkButton, Muted, PageTitle } from "@/shared/components/ui";
import { formatDate } from "@/lib/format";
export default async function Page() {
  const profile = await getCurrentProfile();
  if (!profile) redirect("/login?next=/dashboard/history");
  const supabase = await createClient();
  const { data } = supabase
    ? await supabase
        .from("watch_history")
        .select("video_id,watched_at,progress_seconds,videos(title)")
        .eq("user_id", profile.id)
        .order("watched_at", { ascending: false })
        .limit(50)
    : { data: [] };
  const rows = (data ?? []) as unknown as {
    video_id: string;
    watched_at: string;
    videos: { title: string } | null;
  }[];
  return (
    <>
      <PageTitle>Riwayat tontonan</PageTitle>
      {rows.length === 0 ? (
        <EmptyState
          title="Riwayat kosong"
          description="Video yang kamu tonton akan muncul di sini."
        >
          <LinkButton href="/">Mulai menonton</LinkButton>
        </EmptyState>
      ) : (
        rows.map((r) => (
          <p key={r.video_id}>
            <Link href={`/watch/${r.video_id}`}>{r.videos?.title ?? "Video"}</Link>{" "}
            <Muted>{formatDate(r.watched_at)}</Muted>
          </p>
        ))
      )}
    </>
  );
}
