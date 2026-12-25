import Link from "next/link";
import { redirect } from "next/navigation";
import { ListVideo, Plus } from "lucide-react";
import { createClient, getCurrentProfile } from "@/infrastructure/supabase/server";
import { createPlaylistAction } from "@/modules/library/application/library-actions";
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
export default async function Page() {
  const profile = await getCurrentProfile();
  if (!profile) redirect("/login?next=/dashboard/playlists");
  const supabase = await createClient();
  const { data } = supabase
    ? await supabase
        .from("playlists")
        .select("id,name,description,visibility")
        .eq("user_id", profile.id)
        .order("created_at", { ascending: false })
    : { data: [] };
  const items = supabase
    ? ((await supabase.from("playlist_videos").select("playlist_id,video_id")).data ?? [])
    : [];
  const countOf = (id: string) => items.filter((i) => i.playlist_id === id).length;
  return (
    <>
      <PageTitle>Playlist saya</PageTitle>
      <Card>
        <strong>Buat playlist baru</strong>
        <form action={createPlaylistAction}>
          <Label>Nama playlist</Label>
          <Input name="name" required placeholder="Mis. Musik favorit" />
          <Label>Deskripsi</Label>
          <Textarea name="description" />
          <Label>Visibilitas</Label>
          <Select name="visibility" defaultValue="private">
            <option value="private">Pribadi</option>
            <option value="unlisted">Tidak terdaftar</option>
            <option value="public">Publik</option>
          </Select>
          <Button type="submit" style={{ marginTop: 16 }}>
            <Plus size={18} aria-hidden />
            Buat playlist
          </Button>
        </form>
      </Card>
      {(data ?? []).length === 0 ? (
        <EmptyState
          title="Belum ada playlist"
          description="Buat playlist di atas, atau simpan video dari halaman tonton."
        >
          <LinkButton href="/">Jelajahi video</LinkButton>
        </EmptyState>
      ) : (
        <div
          style={{
            display: "grid",
            gap: 16,
            gridTemplateColumns: "repeat(auto-fill,minmax(260px,1fr))",
            marginTop: 20,
          }}
        >
          {(data ?? []).map((p) => (
            <Card key={p.id}>
              <ListVideo size={28} aria-hidden />
              <div>
                <Link href={`/dashboard/playlists/${p.id}`}>
                  <strong>{p.name}</strong>
                </Link>
              </div>
              <Muted>{p.description || "Tanpa deskripsi"}</Muted>
              <div style={{ display: "flex", gap: 8, alignItems: "center", marginTop: 8 }}>
                <Badge>{p.visibility}</Badge>
                <Muted>{countOf(p.id)} video</Muted>
              </div>
            </Card>
          ))}
        </div>
      )}
    </>
  );
}
