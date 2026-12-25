import Link from "next/link";
import { redirect } from "next/navigation";
import { Play, Trash2 } from "lucide-react";
import { createClient, getCurrentProfile } from "@/infrastructure/supabase/server";
import { clearHistoryAction, deleteHistoryAction } from "@/modules/library/application/library-actions";
import { ConfirmSubmit } from "@/shared/components/ConfirmSubmit";
import { Button, Card, EmptyState, LinkButton, Muted, PageTitle } from "@/shared/components/ui";
import { formatDuration, formatRelative, formatViews } from "@/lib/format";
export default async function Page() {
  const profile = await getCurrentProfile();
  if (!profile) redirect("/login?next=/dashboard/history");
  const supabase = await createClient();
  const { data } = supabase
    ? await supabase
        .from("watch_history")
        .select(
          "video_id,watched_at,progress_seconds,videos(title,thumbnail_url,duration,views_count,profiles!videos_user_id_fkey(display_name))",
        )
        .eq("user_id", profile.id)
        .order("watched_at", { ascending: false })
        .limit(50)
    : { data: [] };
  const rows = (data ?? []) as unknown as {
    video_id: string;
    watched_at: string;
    progress_seconds: number;
    videos: {
      title: string;
      thumbnail_url: string | null;
      duration: number | null;
      views_count: number;
      profiles: { display_name: string } | null;
    } | null;
  }[];
  return (
    <>
      <PageTitle>Riwayat tontonan</PageTitle>
      {rows.length === 0 ? (
        <EmptyState title="Riwayat kosong" description="Video yang kamu tonton akan muncul di sini.">
          <LinkButton href="/">Mulai menonton</LinkButton>
        </EmptyState>
      ) : (
        <>
          <div style={{ margin: "12px 0" }}>
            <ConfirmSubmit
              title="Bersihkan semua riwayat?"
              description="Semua riwayat tontonan dan posisi lanjut menonton akan dihapus."
              confirmLabel="Bersihkan"
              action={clearHistoryAction}
            >
              Bersihkan semua riwayat
            </ConfirmSubmit>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {rows.map((r) => {
              const duration = r.videos?.duration ?? 0;
              const progress =
                duration > 0 ? Math.min(100, Math.round((r.progress_seconds / duration) * 100)) : 0;
              return (
                <Card key={r.video_id}>
                  <div style={{ display: "flex", gap: 14, alignItems: "center", flexWrap: "wrap" }}>
                    <Link href={`/watch/${r.video_id}`} aria-label={`Lanjutkan ${r.videos?.title ?? "video"}`}>
                      {r.videos?.thumbnail_url ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={r.videos.thumbnail_url}
                          alt=""
                          width={168}
                          height={95}
                          style={{ borderRadius: 12, objectFit: "cover", aspectRatio: "16/9", display: "block" }}
                        />
                      ) : (
                        <span
                          style={{
                            display: "inline-flex",
                            width: 168,
                            aspectRatio: "16/9",
                            alignItems: "center",
                            justifyContent: "center",
                            borderRadius: 12,
                            background: "var(--vs-thumb-bg)",
                          }}
                        >
                          <Play size={28} aria-hidden />
                        </span>
                      )}
                    </Link>
                    <div style={{ flex: 1, minWidth: 200 }}>
                      <Link href={`/watch/${r.video_id}`}>
                        <strong>{r.videos?.title ?? "Video"}</strong>
                      </Link>
                      <Muted>
                        {r.videos?.profiles?.display_name ?? "Kreator"} •{" "}
                        {formatViews(r.videos?.views_count ?? 0)} x ditonton • ditonton{" "}
                        {formatRelative(r.watched_at)}
                      </Muted>
                      {r.progress_seconds > 0 ? (
                        <>
                          <div
                            role="progressbar"
                            aria-valuenow={progress}
                            aria-valuemin={0}
                            aria-valuemax={100}
                            aria-label="Kemajuan menonton"
                            style={{
                              height: 5,
                              borderRadius: 999,
                              background: "var(--vs-border)",
                              marginTop: 10,
                              overflow: "hidden",
                            }}
                          >
                            <div
                              style={{
                                width: `${progress}%`,
                                height: "100%",
                                background: "var(--vs-accent)",
                              }}
                            />
                          </div>
                          <Muted>
                            Lanjutkan dari {formatDuration(r.progress_seconds)}
                            {duration ? ` / ${formatDuration(duration)}` : ""}
                          </Muted>
                        </>
                      ) : null}
                    </div>
                    <form action={deleteHistoryAction}>
                      <input type="hidden" name="videoId" value={r.video_id} />
                      <Button type="submit" variant="ghost" aria-label="Hapus dari riwayat">
                        <Trash2 size={18} aria-hidden />
                      </Button>
                    </form>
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
