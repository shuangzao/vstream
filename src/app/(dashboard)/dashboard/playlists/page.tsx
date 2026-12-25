import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient, getCurrentProfile } from "@/infrastructure/supabase/server";
import { Card, EmptyState, LinkButton, Muted, PageTitle } from "@/shared/components/ui";
export default async function Page() {
  const profile = await getCurrentProfile();
  if (!profile) redirect("/login?next=/dashboard/playlists");
  const supabase = await createClient();
  const { data } = supabase
    ? await supabase
        .from("playlists")
        .select("id,name,description,visibility")
        .eq("user_id", profile.id)
    : { data: [] };
  const items = supabase
    ? ((await supabase.from("playlist_videos").select("playlist_id,video_id")).data ?? [])
    : [];
  const videosOf = (id: string) => items.filter((i) => i.playlist_id === id);
  return (
    <>
      <PageTitle>Playlist saya</PageTitle>
      {(data ?? []).length === 0 ? (
        <EmptyState
          title="Belum ada playlist"
          description="Simpan video dari halaman tonton untuk membuat playlist."
        >
          <LinkButton href="/">Jelajahi video</LinkButton>
        </EmptyState>
      ) : null}
      <div
        style={{
          display: "grid",
          gap: 16,
          gridTemplateColumns: "repeat(auto-fill,minmax(260px,1fr))",
        }}
      >
        {(data ?? []).map((p) => (
          <Card key={p.id}>
            <strong>{p.name}</strong>
            <Muted>{p.description || "Tanpa deskripsi"}</Muted>
            <Muted>
              {videosOf(p.id).length} video - {p.visibility}
            </Muted>
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              {videosOf(p.id).map((pv) => (
                <Link key={pv.video_id} href={`/watch/${pv.video_id}`}>
                  Tonton video
                </Link>
              ))}
            </div>
          </Card>
        ))}
      </div>
    </>
  );
}
