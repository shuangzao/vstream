"use client";
import styled from "@emotion/styled";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  Bell,
  BookmarkPlus,
  Check,
  Flag,
  Share2,
  ThumbsDown,
  ThumbsUp,
  Trash2,
} from "lucide-react";
import { createClient } from "@/infrastructure/supabase/client";
import { Avatar, Button, FieldError, Select, Textarea } from "@/shared/components/ui";
import { glassCss } from "@/styles/glass";
interface CommentItem {
  id: string;
  content: string;
  created_at: string;
  user_id: string;
  parent_id: string | null;
  profiles: { display_name: string; avatar_url: string | null } | null;
}
export function WatchInteractions({ videoId, creatorId }: { videoId: string; creatorId: string }) {
  const router = useRouter();
  const [userId, setUserId] = useState<string | null>(null);
  const [reaction, setReaction] = useState<"like" | "dislike" | null>(null);
  const [counts, setCounts] = useState({ like: 0, dislike: 0 });
  const [comments, setComments] = useState<CommentItem[]>([]);
  const [draft, setDraft] = useState("");
  const [replyTo, setReplyTo] = useState<string | null>(null);
  const [playlists, setPlaylists] = useState<{ id: string; name: string }[]>([]);
  const [playlistId, setPlaylistId] = useState("");
  const [subscribed, setSubscribed] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  async function load() {
    const supabase = createClient();
    if (!supabase) return;
    const {
      data: { user },
    } = await supabase.auth.getUser();
    setUserId(user?.id ?? null);
    const [{ data: reacts }, { data: comms }] = await Promise.all([
      supabase.from("reactions").select("reaction_type,user_id").eq("video_id", videoId),
      supabase
        .from("comments")
        .select("id,content,created_at,user_id,parent_id,profiles(display_name,avatar_url)")
        .eq("video_id", videoId)
        .order("created_at", { ascending: false })
        .limit(100),
    ]);
    const list = reacts ?? [];
    setCounts({
      like: list.filter((r) => r.reaction_type === "like").length,
      dislike: list.filter((r) => r.reaction_type === "dislike").length,
    });
    setReaction(
      (list.find((r) => r.user_id === user?.id)?.reaction_type as "like" | "dislike") ?? null,
    );
    setComments((comms ?? []) as unknown as CommentItem[]);
    if (user) {
      const [{ data: pls }, { data: sub }] = await Promise.all([
        supabase.from("playlists").select("id,name").eq("user_id", user.id),
        supabase
          .from("subscriptions")
          .select("id")
          .eq("subscriber_id", user.id)
          .eq("creator_id", creatorId)
          .maybeSingle(),
      ]);
      setPlaylists(pls ?? []);
      setSubscribed(Boolean(sub));
      await supabase
        .from("watch_history")
        .upsert({ user_id: user.id, video_id: videoId }, { onConflict: "user_id,video_id" });
    }
  }
  useEffect(() => {
    // Memuat data awal dari Supabase (sistem eksternal) saat komponen tampil.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
    const supabase = createClient();
    if (!supabase) return;
    const channel = supabase
      .channel(`comments-${videoId}`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "comments", filter: `video_id=eq.${videoId}` },
        () => void load(),
      )
      .subscribe();
    return () => {
      void supabase.removeChannel(channel);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [videoId]);
  function requireLogin() {
    if (!userId) {
      router.push(`/login?next=/watch/${videoId}`);
      return true;
    }
    return false;
  }
  async function react(type: "like" | "dislike") {
    if (requireLogin()) return;
    const supabase = createClient();
    if (!supabase || !userId) return;
    if (reaction === type)
      await supabase.from("reactions").delete().eq("video_id", videoId).eq("user_id", userId);
    else
      await supabase
        .from("reactions")
        .upsert(
          { video_id: videoId, user_id: userId, reaction_type: type },
          { onConflict: "video_id,user_id" },
        );
    await load();
  }
  async function submitComment() {
    if (requireLogin()) return;
    const supabase = createClient();
    if (!supabase || !userId || !draft.trim()) return;
    const { error: err } = await supabase
      .from("comments")
      .insert({ video_id: videoId, user_id: userId, parent_id: replyTo, content: draft.trim() });
    if (err) {
      setError("Komentar gagal dikirim.");
      return;
    }
    setDraft("");
    setReplyTo(null);
    await load();
  }
  async function deleteComment(id: string) {
    const supabase = createClient();
    if (!supabase) return;
    await supabase.from("comments").delete().eq("id", id);
    await load();
  }
  async function saveToPlaylist() {
    if (requireLogin()) return;
    const supabase = createClient();
    if (!supabase || !userId) return;
    let target = playlistId;
    if (!target) {
      const { data } = await supabase
        .from("playlists")
        .insert({ user_id: userId, name: "Tonton nanti" })
        .select("id")
        .single();
      target = data?.id ?? "";
    }
    if (!target) return;
    const { error: err } = await supabase
      .from("playlist_videos")
      .insert({ playlist_id: target, video_id: videoId });
    setMessage(err ? "Video sudah ada di playlist itu." : "Tersimpan ke playlist.");
    await load();
  }
  async function toggleSubscribe() {
    if (requireLogin()) return;
    const supabase = createClient();
    if (!supabase || !userId) return;
    if (subscribed)
      await supabase
        .from("subscriptions")
        .delete()
        .eq("subscriber_id", userId)
        .eq("creator_id", creatorId);
    else
      await supabase.from("subscriptions").insert({ subscriber_id: userId, creator_id: creatorId });
    await load();
  }
  async function report() {
    if (requireLogin()) return;
    const supabase = createClient();
    if (!supabase || !userId) return;
    const { error: err } = await supabase
      .from("reports")
      .insert({
        reporter_id: userId,
        video_id: videoId,
        reason: "lainnya",
        description: "Dilaporkan dari halaman tonton",
      });
    setMessage(err ? "Laporan gagal dikirim." : "Laporan terkirim. Terima kasih.");
  }
  async function share() {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ url });
      } catch {
        /* dibatalkan pengguna */
      }
    } else {
      await navigator.clipboard.writeText(url);
      setMessage("Tautan disalin.");
    }
  }
  const roots = comments.filter((c) => !c.parent_id);
  const repliesOf = (id: string) => comments.filter((c) => c.parent_id === id).reverse();
  return (
    <div>
      <ActionRow>
        <Segmented role="group" aria-label="Suka atau tidak suka">
          <SegmentButton
            type="button"
            active={reaction === "like"}
            onClick={() => void react("like")}
            aria-pressed={reaction === "like"}
            aria-label="Suka"
          >
            <ThumbsUp size={18} aria-hidden />
            {counts.like}
          </SegmentButton>
          <SegmentDivider aria-hidden />
          <SegmentButton
            type="button"
            active={reaction === "dislike"}
            onClick={() => void react("dislike")}
            aria-pressed={reaction === "dislike"}
            aria-label="Tidak suka"
          >
            <ThumbsDown size={18} aria-hidden />
            {counts.dislike}
          </SegmentButton>
        </Segmented>
        <Button variant="ghost" onClick={() => void share()}>
          <Share2 size={18} aria-hidden />
          Bagikan
        </Button>
        <Select
          value={playlistId}
          onChange={(e) => setPlaylistId(e.target.value)}
          aria-label="Pilih playlist"
          style={{ width: "auto" }}
        >
          <option value="">Tonton nanti (baru)</option>
          {playlists.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </Select>
        <Button variant="ghost" onClick={() => void saveToPlaylist()}>
          <BookmarkPlus size={18} aria-hidden />
          Simpan
        </Button>
        {userId !== creatorId ? (
          <SubscribeButton
            type="button"
            subscribed={subscribed}
            onClick={() => void toggleSubscribe()}
            aria-pressed={subscribed}
          >
            {subscribed ? <Check size={18} aria-hidden /> : <Bell size={18} aria-hidden />}
            {subscribed ? "Berlangganan" : "Langganan"}
          </SubscribeButton>
        ) : null}
        <Button variant="ghost" onClick={() => void report()} aria-label="Laporkan video">
          <Flag size={18} aria-hidden />
        </Button>
      </ActionRow>
      {message ? <Info role="status">{message}</Info> : null}
      {error ? <FieldError role="alert">{error}</FieldError> : null}
      <h2>Komentar ({comments.length})</h2>
      <Textarea
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        placeholder={replyTo ? "Tulis balasan" : "Tulis komentar"}
        aria-label="Komentar"
      />
      <ActionRow>
        <Button onClick={() => void submitComment()} disabled={!draft.trim()}>
          {replyTo ? "Balas" : "Kirim komentar"}
        </Button>
        {replyTo ? (
          <Button variant="ghost" onClick={() => setReplyTo(null)}>
            Batal balas
          </Button>
        ) : null}
      </ActionRow>
      {roots.map((c) => (
        <CommentBox key={c.id}>
          <Avatar name={c.profiles?.display_name ?? "P"} src={c.profiles?.avatar_url} size={36} />
          <div style={{ flex: 1 }}>
            <strong>{c.profiles?.display_name ?? "Pengguna"}</strong>
            <p style={{ margin: "4px 0" }}>{c.content}</p>
            <SmallRow>
              <TextBtn onClick={() => setReplyTo(c.id)}>Balas</TextBtn>
              {userId === c.user_id ? (
                <TextBtn onClick={() => void deleteComment(c.id)}>
                  <Trash2 size={14} aria-hidden /> Hapus
                </TextBtn>
              ) : null}
            </SmallRow>
            {repliesOf(c.id).map((r) => (
              <CommentBox key={r.id}>
                <Avatar
                  name={r.profiles?.display_name ?? "P"}
                  src={r.profiles?.avatar_url}
                  size={30}
                />
                <div style={{ flex: 1 }}>
                  <strong>{r.profiles?.display_name ?? "Pengguna"}</strong>
                  <p style={{ margin: "4px 0" }}>{r.content}</p>
                  {userId === r.user_id ? (
                    <TextBtn onClick={() => void deleteComment(r.id)}>
                      <Trash2 size={14} aria-hidden /> Hapus
                    </TextBtn>
                  ) : null}
                </div>
              </CommentBox>
            ))}
          </div>
        </CommentBox>
      ))}
      {comments.length === 0 ? <Info>Belum ada komentar.</Info> : null}
    </div>
  );
}
const ActionRow = styled.div`
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
  align-items: center;
  margin: 16px 0;
`;
const CommentBox = styled.div`
  display: flex;
  gap: 12px;
  margin: 18px 0;
`;
const SmallRow = styled.div`
  display: flex;
  gap: 16px;
`;
const TextBtn = styled.button`
  background: none;
  border: 0;
  cursor: pointer;
  color: ${(p) => p.theme.colors.muted};
  display: inline-flex;
  gap: 4px;
  align-items: center;
  padding: 0;
`;
const Info = styled.p`
  color: ${(p) => p.theme.colors.muted};
`;

const Segmented = styled.div`
  display: inline-flex;
  align-items: stretch;
  border-radius: 999px;
  overflow: hidden;
  ${(p) => glassCss(p.theme)}
`;
const SegmentButton = styled.button<{ active?: boolean }>`
  display: inline-flex;
  align-items: center;
  gap: 7px;
  min-height: 40px;
  padding: 0 16px;
  border: none;
  background: ${(p) => (p.active ? p.theme.colors.surfaceHover : "transparent")};
  color: ${(p) => p.theme.colors.text};
  font: inherit;
  font-weight: 500;
  cursor: pointer;
  transition: background ${(p) => p.theme.transition}, transform ${(p) => p.theme.transition};
  &:hover {
    background: ${(p) => p.theme.colors.surfaceHover};
  }
  &:active {
    transform: scale(0.96);
  }
  &:focus-visible {
    outline: 2px solid ${(p) => p.theme.colors.focusRing};
    outline-offset: -2px;
  }
`;
const SegmentDivider = styled.span`
  width: 1px;
  margin: 8px 0;
  background: ${(p) => p.theme.colors.borderStrong};
`;
const SubscribeButton = styled.button<{ subscribed?: boolean }>`
  display: inline-flex;
  align-items: center;
  gap: 8px;
  min-height: 40px;
  padding: 0 18px;
  border-radius: 999px;
  border: 1px solid transparent;
  font: inherit;
  font-weight: 600;
  cursor: pointer;
  background: ${(p) =>
    p.subscribed ? p.theme.colors.chipBg : p.theme.colors.chipActiveBg};
  color: ${(p) => (p.subscribed ? p.theme.colors.text : p.theme.colors.chipActiveText)};
  box-shadow: inset 0 1px 0 ${(p) => p.theme.colors.glassHighlight};
  transition: transform ${(p) => p.theme.transition}, background ${(p) => p.theme.transition};
  &:hover {
    transform: translateY(-1px);
  }
  &:active {
    transform: scale(0.96);
  }
  &:focus-visible {
    outline: 2px solid ${(p) => p.theme.colors.focusRing};
    outline-offset: 2px;
  }
`;
