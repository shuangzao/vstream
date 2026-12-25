import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowDown, ArrowUp, Play, Trash2 } from "lucide-react";
import { createClient, getCurrentProfile } from "@/infrastructure/supabase/server";
import {
  deletePlaylistAction,
  movePlaylistVideoAction,
  removePlaylistVideoAction,
  updatePlaylistAction,
} from "@/modules/library/application/library-actions";
import { ConfirmSubmit } from "@/shared/components/ConfirmSubmit";
import {
  Badge,
  Button,
  Card,
  EmptyState,
  Input,
  Label,
  LinkButton,
  Muted,
  PageTitle,
  Select,
  Textarea,
} from "@/shared/components/ui";
import { formatViews } from "@/lib/format";
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const profile = await getCurrentProfile();
  if (!profile) redirect(`/login?next=/dashboard/playlists/${id}`);
  const supabase = await createClient();
  if (!supabase) notFound();
  const { data: playlist } = await supabase
    .from("playlists")
    .select("*")
    .eq("id", id)
    .eq("user_id", profile.id)
    .maybeSingle();
  if (!playlist) notFound();
  const { data: items } = await supabase
    .from("playlist_videos")
    .select("video_id,position,videos(id,title,thumbnail_url,views_count,visibility)")
    .eq("playlist_id", id)
    .order("position", { ascending: true });
  const rows = (items ?? []) as unknown as {
    video_id: string;
    position: number;
    videos: {
      id: string;
      title: string;
      thumbnail_url: string | null;
      views_count: number;
      visibility: string;
    } | null;
  }[];
  return (
    <>
      <Muted>
        <Link href="/dashboard/playlists">Playlist saya</Link> / {playlist.name}
      </Muted>
      <PageTitle>{playlist.name}</PageTitle>
      <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
        <Badge>{playlist.visibility}</Badge>
        <Muted>{rows.length} video</Muted>
        {rows[0] ? (
          <LinkButton href={`/watch/${rows[0].video_id}`}>
            <Play size={18} aria-hidden />
            Putar semua
          </LinkButton>
        ) : null}
      </div>
      {rows.length === 0 ? (
        <EmptyState
          title="Playlist kosong"
          description="Simpan video dari halaman tonton untuk menambahkannya ke sini."
        >
          <LinkButton href="/">Jelajahi video</LinkButton>
        </EmptyState>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 12, marginTop: 20 }}>
          {rows.map((r, index) => (
            <Card key={r.video_id}>
              <div style={{ display: "flex", gap: 14, alignItems: "center", flexWrap: "wrap" }}>
                <strong aria-hidden>{index + 1}</strong>
                {r.videos?.thumbnail_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={r.videos.thumbnail_url}
                    alt=""
                    width={140}
                    height={79}
                    style={{ borderRadius: 10, objectFit: "cover", aspectRatio: "16/9" }}
                  />
                ) : null}
                <div style={{ flex: 1, minWidth: 180 }}>
                  <Link href={`/watch/${r.video_id}`}>
                    <strong>{r.videos?.title ?? "Video"}</strong>
                  </Link>
                  <Muted>
                    {formatViews(r.videos?.views_count ?? 0)} x ditonton • {r.videos?.visibility}
                  </Muted>
                </div>
                <form action={movePlaylistVideoAction}>
                  <input type="hidden" name="playlistId" value={id} />
                  <input type="hidden" name="videoId" value={r.video_id} />
                  <input type="hidden" name="direction" value="up" />
                  <Button type="submit" variant="ghost" aria-label="Naikkan urutan" disabled={index === 0}>
                    <ArrowUp size={18} aria-hidden />
                  </Button>
                </form>
                <form action={movePlaylistVideoAction}>
                  <input type="hidden" name="playlistId" value={id} />
                  <input type="hidden" name="videoId" value={r.video_id} />
                  <input type="hidden" name="direction" value="down" />
                  <Button
                    type="submit"
                    variant="ghost"
                    aria-label="Turunkan urutan"
                    disabled={index === rows.length - 1}
                  >
                    <ArrowDown size={18} aria-hidden />
                  </Button>
                </form>
                <form action={removePlaylistVideoAction}>
                  <input type="hidden" name="playlistId" value={id} />
                  <input type="hidden" name="videoId" value={r.video_id} />
                  <Button type="submit" variant="ghost" aria-label="Hapus dari playlist">
                    <Trash2 size={18} aria-hidden />
                  </Button>
                </form>
              </div>
            </Card>
          ))}
        </div>
      )}
      <Card>
        <strong>Ubah playlist</strong>
        <form action={updatePlaylistAction}>
          <input type="hidden" name="id" value={playlist.id} />
          <Label>Nama</Label>
          <Input name="name" defaultValue={playlist.name} required />
          <Label>Deskripsi</Label>
          <Textarea name="description" defaultValue={playlist.description} />
          <Label>Visibilitas</Label>
          <Select name="visibility" defaultValue={playlist.visibility}>
            <option value="private">Pribadi</option>
            <option value="unlisted">Tidak terdaftar</option>
            <option value="public">Publik</option>
          </Select>
          <Button type="submit" style={{ marginTop: 16 }}>
            Simpan perubahan
          </Button>
        </form>
        <div style={{ marginTop: 14 }}>
          <ConfirmSubmit
            title="Hapus playlist?"
            description={`Playlist "${playlist.name}" akan dihapus permanen. Video di dalamnya tidak ikut terhapus.`}
            action={deletePlaylistAction}
            hidden={{ id: playlist.id }}
          >
            Hapus playlist
          </ConfirmSubmit>
        </div>
      </Card>
    </>
  );
}
