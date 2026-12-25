"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient, getCurrentUser } from "@/infrastructure/supabase/server";

async function requireUser(next: string) {
  const user = await getCurrentUser();
  if (!user) redirect(`/login?next=${next}`);
  return user;
}

/* ---------- Playlist ---------- */
const playlistSchema = z.object({
  name: z.string().trim().min(1).max(80),
  description: z.string().max(500).default(""),
  visibility: z.enum(["public", "unlisted", "private"]),
});
export async function createPlaylistAction(formData: FormData) {
  const user = await requireUser("/dashboard/playlists");
  const parsed = playlistSchema.safeParse({
    name: formData.get("name"),
    description: formData.get("description") ?? "",
    visibility: formData.get("visibility") ?? "private",
  });
  if (!parsed.success) redirect("/dashboard/playlists?error=invalid");
  const supabase = await createClient();
  if (supabase)
    await supabase.from("playlists").insert({ user_id: user.id, ...parsed.data });
  revalidatePath("/dashboard/playlists");
  redirect("/dashboard/playlists");
}
export async function updatePlaylistAction(formData: FormData) {
  const user = await requireUser("/dashboard/playlists");
  const id = String(formData.get("id") ?? "");
  const parsed = playlistSchema.safeParse({
    name: formData.get("name"),
    description: formData.get("description") ?? "",
    visibility: formData.get("visibility") ?? "private",
  });
  if (!parsed.success) redirect(`/dashboard/playlists/${id}?error=invalid`);
  const supabase = await createClient();
  if (supabase)
    await supabase.from("playlists").update(parsed.data).eq("id", id).eq("user_id", user.id);
  revalidatePath(`/dashboard/playlists/${id}`);
  redirect(`/dashboard/playlists/${id}`);
}
export async function deletePlaylistAction(formData: FormData) {
  const user = await requireUser("/dashboard/playlists");
  const id = String(formData.get("id") ?? "");
  const supabase = await createClient();
  if (supabase) await supabase.from("playlists").delete().eq("id", id).eq("user_id", user.id);
  revalidatePath("/dashboard/playlists");
  redirect("/dashboard/playlists");
}
export async function removePlaylistVideoAction(formData: FormData) {
  const user = await requireUser("/dashboard/playlists");
  const playlistId = String(formData.get("playlistId") ?? "");
  const videoId = String(formData.get("videoId") ?? "");
  const supabase = await createClient();
  if (supabase) {
    const { data: pl } = await supabase
      .from("playlists")
      .select("id")
      .eq("id", playlistId)
      .eq("user_id", user.id)
      .maybeSingle();
    if (pl)
      await supabase
        .from("playlist_videos")
        .delete()
        .eq("playlist_id", playlistId)
        .eq("video_id", videoId);
  }
  revalidatePath(`/dashboard/playlists/${playlistId}`);
  redirect(`/dashboard/playlists/${playlistId}`);
}
export async function movePlaylistVideoAction(formData: FormData) {
  const user = await requireUser("/dashboard/playlists");
  const playlistId = String(formData.get("playlistId") ?? "");
  const videoId = String(formData.get("videoId") ?? "");
  const direction = formData.get("direction") === "up" ? -1 : 1;
  const supabase = await createClient();
  if (supabase) {
    const { data: pl } = await supabase
      .from("playlists")
      .select("id")
      .eq("id", playlistId)
      .eq("user_id", user.id)
      .maybeSingle();
    if (pl) {
      const { data: items } = await supabase
        .from("playlist_videos")
        .select("video_id,position")
        .eq("playlist_id", playlistId)
        .order("position", { ascending: true });
      const list = items ?? [];
      const index = list.findIndex((i) => i.video_id === videoId);
      const swap = index + direction;
      if (index >= 0 && swap >= 0 && swap < list.length) {
        const reordered = [...list];
        [reordered[index], reordered[swap]] = [reordered[swap], reordered[index]];
        await Promise.all(
          reordered.map((item, pos) =>
            supabase
              .from("playlist_videos")
              .update({ position: pos })
              .eq("playlist_id", playlistId)
              .eq("video_id", item.video_id),
          ),
        );
      }
    }
  }
  revalidatePath(`/dashboard/playlists/${playlistId}`);
  redirect(`/dashboard/playlists/${playlistId}`);
}

/* ---------- Riwayat ---------- */
export async function deleteHistoryAction(formData: FormData) {
  const user = await requireUser("/dashboard/history");
  const videoId = String(formData.get("videoId") ?? "");
  const supabase = await createClient();
  if (supabase)
    await supabase.from("watch_history").delete().eq("user_id", user.id).eq("video_id", videoId);
  revalidatePath("/dashboard/history");
  redirect("/dashboard/history");
}
export async function clearHistoryAction() {
  const user = await requireUser("/dashboard/history");
  const supabase = await createClient();
  if (supabase) await supabase.from("watch_history").delete().eq("user_id", user.id);
  revalidatePath("/dashboard/history");
  redirect("/dashboard/history");
}

/* ---------- Notifikasi ---------- */
export async function markNotificationReadAction(formData: FormData) {
  const user = await requireUser("/dashboard/notifications");
  const id = String(formData.get("id") ?? "");
  const supabase = await createClient();
  if (supabase)
    await supabase
      .from("notifications")
      .update({ read_at: new Date().toISOString() })
      .eq("id", id)
      .eq("user_id", user.id);
  revalidatePath("/dashboard/notifications");
  redirect("/dashboard/notifications");
}
export async function markAllNotificationsReadAction() {
  const user = await requireUser("/dashboard/notifications");
  const supabase = await createClient();
  if (supabase)
    await supabase
      .from("notifications")
      .update({ read_at: new Date().toISOString() })
      .eq("user_id", user.id)
      .is("read_at", null);
  revalidatePath("/dashboard/notifications");
  redirect("/dashboard/notifications");
}
