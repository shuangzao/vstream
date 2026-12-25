"use client";
import styled from "@emotion/styled";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowDownWideNarrow,
  Bell,
  BookmarkPlus,
  Check,
  ChevronDown,
  ChevronUp,
  Flag,
  MoreVertical,
  Share2,
  ThumbsDown,
  ThumbsUp,
} from "lucide-react";
import { createClient } from "@/infrastructure/supabase/client";
import { formatRelative } from "@/lib/format";
import {
  Avatar,
  Button,
  Dropdown,
  FieldError,
  Select,
  SkeletonLine,
  Textarea,
} from "@/shared/components/ui";
import { glassCss } from "@/styles/glass";
import { DescriptionBox } from "./DescriptionBox";

interface CommentItem {
  id: string;
  content: string;
  created_at: string;
  user_id: string;
  parent_id: string | null;
  profiles: { display_name: string; username: string; avatar_url: string | null } | null;
}
interface Creator {
  displayName: string;
  username: string;
  avatarUrl: string | null;
}

/**
 * Area bawah player pola YouTube: baris channel + Langganan, aksi pill
 * kaca, deskripsi expandable, lalu komentar (lazy load saat mendekati
 * viewport, urutan Terbaru/Teratas, balasan inline, menu titik tiga).
 * Like komentar tidak ditampilkan karena backend belum mendukungnya.
 */
export function WatchInteractions({
  videoId,
  creatorId,
  creator,
  descriptionMeta,
  description,
  tags,
}: {
  videoId: string;
  creatorId: string;
  creator: Creator;
  descriptionMeta: string;
  description: string;
  tags: string[];
}) {
  const router = useRouter();
  const [userId, setUserId] = useState<string | null>(null);
  const [myProfile, setMyProfile] = useState<{ display_name: string; avatar_url: string | null } | null>(null);
  const [reaction, setReaction] = useState<"like" | "dislike" | null>(null);
  const [counts, setCounts] = useState({ like: 0, dislike: 0 });
  const [comments, setComments] = useState<CommentItem[]>([]);
  const [commentsLoaded, setCommentsLoaded] = useState(false);
  const [sort, setSort] = useState<"terbaru" | "teratas">("terbaru");
  const [draft, setDraft] = useState("");
  const [draftOpen, setDraftOpen] = useState(false);
  const [replyTo, setReplyTo] = useState<string | null>(null);
  const [replyDraft, setReplyDraft] = useState("");
  const [openReplies, setOpenReplies] = useState<Record<string, boolean>>({});
  const [playlists, setPlaylists] = useState<{ id: string; name: string }[]>([]);
  const [playlistId, setPlaylistId] = useState("");
  const [subscribed, setSubscribed] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const commentsRef = useRef<HTMLElement>(null);

  async function loadComments() {
    const supabase = createClient();
    if (!supabase) {
      setCommentsLoaded(true);
      return;
    }
    const { data: comms } = await supabase
      .from("comments")
      .select("id,content,created_at,user_id,parent_id,profiles(display_name,username,avatar_url)")
      .eq("video_id", videoId)
      .order("created_at", { ascending: false })
      .limit(200);
    setComments((comms ?? []) as unknown as CommentItem[]);
    setCommentsLoaded(true);
  }

  async function load() {
    const supabase = createClient();
    if (!supabase) return;
    const {
      data: { user },
    } = await supabase.auth.getUser();
    setUserId(user?.id ?? null);
    const { data: reacts } = await supabase
      .from("reactions")
      .select("reaction_type,user_id")
      .eq("video_id", videoId);
    const list = reacts ?? [];
    setCounts({
      like: list.filter((r) => r.reaction_type === "like").length,
      dislike: list.filter((r) => r.reaction_type === "dislike").length,
    });
    setReaction(
      (list.find((r) => r.user_id === user?.id)?.reaction_type as "like" | "dislike") ?? null,
    );
    if (user) {
      const [{ data: pls }, { data: sub }, { data: prof }] = await Promise.all([
        supabase.from("playlists").select("id,name").eq("user_id", user.id),
        supabase
          .from("subscriptions")
          .select("id")
          .eq("subscriber_id", user.id)
          .eq("creator_id", creatorId)
          .maybeSingle(),
        supabase.from("profiles").select("display_name,avatar_url").eq("id", user.id).maybeSingle(),
      ]);
      setPlaylists(pls ?? []);
      setSubscribed(Boolean(sub));
      setMyProfile(prof ?? null);
      await supabase
        .from("watch_history")
        .upsert({ user_id: user.id, video_id: videoId }, { onConflict: "user_id,video_id" });
    }
  }

  useEffect(() => {
    // Memuat data awal dari Supabase (sistem eksternal) saat komponen tampil.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [videoId]);

  // Komentar lazy: baru dimuat saat seksi mendekati viewport (hemat HP lemah).
  useEffect(() => {
    const el = commentsRef.current;
    if (!el) return;
    let channel: ReturnType<NonNullable<ReturnType<typeof createClient>>["channel"]> | null = null;
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        observer.disconnect();
        void loadComments();
        const supabase = createClient();
        if (supabase) {
          channel = supabase
            .channel(`comments-${videoId}`)
            .on(
              "postgres_changes",
              { event: "*", schema: "public", table: "comments", filter: `video_id=eq.${videoId}` },
              () => void loadComments(),
            )
            .subscribe();
        }
      },
      { rootMargin: "600px" },
    );
    observer.observe(el);
    return () => {
      observer.disconnect();
      const supabase = createClient();
      if (supabase && channel) void supabase.removeChannel(channel);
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
  async function submitComment(parentId: string | null, content: string) {
    if (requireLogin()) return false;
    const supabase = createClient();
    if (!supabase || !userId || !content.trim()) return false;
    const { error: err } = await supabase
      .from("comments")
      .insert({ video_id: videoId, user_id: userId, parent_id: parentId, content: content.trim() });
    if (err) {
      setError("Komentar gagal dikirim.");
      return false;
    }
    setError(null);
    await loadComments();
    return true;
  }
  async function deleteComment(id: string) {
    const supabase = createClient();
    if (!supabase) return;
    await supabase.from("comments").delete().eq("id", id);
    await loadComments();
  }
  async function reportComment(id: string) {
    if (requireLogin()) return;
    const supabase = createClient();
    if (!supabase || !userId) return;
    const { error: err } = await supabase.from("reports").insert({
      reporter_id: userId,
      comment_id: id,
      reason: "lainnya",
      description: "Komentar dilaporkan dari halaman tonton",
    });
    setMessage(err ? "Laporan gagal dikirim." : "Komentar dilaporkan. Terima kasih.");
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
    const { error: err } = await supabase.from("reports").insert({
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

  const repliesOf = (id: string) => comments.filter((c) => c.parent_id === id).reverse();
  const roots = useMemo(() => {
    const list = comments.filter((c) => !c.parent_id);
    if (sort === "teratas") {
      const replyCount = (id: string) => comments.filter((c) => c.parent_id === id).length;
      return [...list].sort((a, b) => replyCount(b.id) - replyCount(a.id));
    }
    return list;
  }, [comments, sort]);

  function commentMenu(c: CommentItem) {
    const items = [
      {
        id: "reply",
        label: "Balas",
        onAction: () => {
          setReplyTo(c.parent_id ?? c.id);
          setReplyDraft("");
        },
      },
    ];
    if (userId === c.user_id)
      items.push({ id: "delete", label: "Hapus", onAction: () => void deleteComment(c.id) });
    else
      items.push({
        id: "report",
        label: "Laporkan",
        onAction: () => void reportComment(c.id),
      });
    return (
      <Dropdown
        hideChevron
        ariaLabel="Menu komentar"
        label={<MoreVertical size={18} aria-hidden />}
        items={items}
      />
    );
  }

  function renderComment(c: CommentItem, isReply = false) {
    const replies = isReply ? [] : repliesOf(c.id);
    const repliesOpen = Boolean(openReplies[c.id]);
    return (
      <CommentBox key={c.id}>
        <Avatar
          name={c.profiles?.display_name ?? "P"}
          src={c.profiles?.avatar_url}
          size={isReply ? 32 : 40}
        />
        <CommentBody>
          <CommentHead>
            <strong>@{c.profiles?.username ?? "pengguna"}</strong>
            <time dateTime={c.created_at}>{formatRelative(c.created_at)}</time>
            <MenuSlot>{commentMenu(c)}</MenuSlot>
          </CommentHead>
          <CommentText>{c.content}</CommentText>
          <SmallRow>
            <TextBtn
              type="button"
              onClick={() => {
                setReplyTo(c.parent_id ?? c.id);
                setReplyDraft("");
              }}
            >
              Balas
            </TextBtn>
          </SmallRow>
          {replyTo === c.id ? (
            <ReplyForm>
              <Avatar name={myProfile?.display_name ?? "Saya"} src={myProfile?.avatar_url} size={32} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <Textarea
                  value={replyDraft}
                  onChange={(e) => setReplyDraft(e.target.value)}
                  placeholder="Tulis balasan"
                  aria-label="Balasan komentar"
                  autoFocus
                />
                <FormActions>
                  <Button
                    variant="ghost"
                    onClick={() => {
                      setReplyTo(null);
                      setReplyDraft("");
                    }}
                  >
                    Batal
                  </Button>
                  <Button
                    disabled={!replyDraft.trim()}
                    onClick={async () => {
                      if (await submitComment(c.id, replyDraft)) {
                        setReplyTo(null);
                        setReplyDraft("");
                        setOpenReplies((s) => ({ ...s, [c.id]: true }));
                      }
                    }}
                  >
                    Balas
                  </Button>
                </FormActions>
              </div>
            </ReplyForm>
          ) : null}
          {replies.length ? (
            <>
              <RepliesToggle
                type="button"
                aria-expanded={repliesOpen}
                onClick={() => setOpenReplies((s) => ({ ...s, [c.id]: !repliesOpen }))}
              >
                {repliesOpen ? <ChevronUp size={16} aria-hidden /> : <ChevronDown size={16} aria-hidden />}
                {replies.length} balasan
              </RepliesToggle>
              {repliesOpen ? replies.map((r) => renderComment(r, true)) : null}
            </>
          ) : null}
        </CommentBody>
      </CommentBox>
    );
  }

  return (
    <div>
      <ChannelRow>
        <ChannelInfo>
          <Avatar name={creator.displayName} src={creator.avatarUrl} size={44} />
          <div style={{ minWidth: 0 }}>
            <ChannelName>{creator.displayName}</ChannelName>
            <ChannelHandle>@{creator.username}</ChannelHandle>
          </div>
        </ChannelInfo>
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
      </ChannelRow>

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
        <PillButton type="button" onClick={() => void share()}>
          <Share2 size={18} aria-hidden />
          Bagikan
        </PillButton>
        <SaveGroup>
          <Select
            value={playlistId}
            onChange={(e) => setPlaylistId(e.target.value)}
            aria-label="Pilih playlist"
            style={{ width: "auto", minHeight: 44 }}
          >
            <option value="">Tonton nanti (baru)</option>
            {playlists.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </Select>
          <PillButton type="button" onClick={() => void saveToPlaylist()}>
            <BookmarkPlus size={18} aria-hidden />
            Simpan
          </PillButton>
        </SaveGroup>
        <PillButton type="button" onClick={() => void report()} aria-label="Laporkan video">
          <Flag size={18} aria-hidden />
        </PillButton>
      </ActionRow>
      {message ? <Info role="status">{message}</Info> : null}
      {error ? <FieldError role="alert">{error}</FieldError> : null}

      <DescriptionBox meta={descriptionMeta} description={description} tags={tags} />

      <CommentsSection ref={commentsRef} aria-label="Komentar">
        <CommentsHead>
          <h2>{commentsLoaded ? `${comments.length} Komentar` : "Komentar"}</h2>
          <SortLabel>
            <ArrowDownWideNarrow size={18} aria-hidden />
            <Select
              value={sort}
              onChange={(e) => setSort(e.target.value as "terbaru" | "teratas")}
              aria-label="Urutkan komentar"
              style={{ width: "auto", minHeight: 44 }}
            >
              <option value="terbaru">Terbaru</option>
              <option value="teratas">Teratas</option>
            </Select>
          </SortLabel>
        </CommentsHead>

        <CommentForm>
          <Avatar name={myProfile?.display_name ?? "Saya"} src={myProfile?.avatar_url} size={40} />
          <div style={{ flex: 1, minWidth: 0 }}>
            <Textarea
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onFocus={() => {
                if (!userId) requireLogin();
                else setDraftOpen(true);
              }}
              placeholder="Tambahkan komentar"
              aria-label="Komentar"
            />
            {draftOpen ? (
              <FormActions>
                <Button
                  variant="ghost"
                  onClick={() => {
                    setDraft("");
                    setDraftOpen(false);
                  }}
                >
                  Batal
                </Button>
                <Button
                  disabled={!draft.trim()}
                  onClick={async () => {
                    if (await submitComment(null, draft)) {
                      setDraft("");
                      setDraftOpen(false);
                    }
                  }}
                >
                  Komentar
                </Button>
              </FormActions>
            ) : null}
          </div>
        </CommentForm>

        {!commentsLoaded ? (
          <div role="status" aria-label="Memuat komentar">
            {[0, 1, 2].map((i) => (
              <SkeletonRow key={i}>
                <SkeletonLine style={{ width: 40, minHeight: 40, borderRadius: "50%", flex: "none" }} />
                <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 8 }}>
                  <SkeletonLine style={{ width: "32%" }} />
                  <SkeletonLine style={{ width: "88%" }} />
                </div>
              </SkeletonRow>
            ))}
          </div>
        ) : roots.length ? (
          roots.map((c) => renderComment(c))
        ) : (
          <Info>Belum ada komentar. Jadilah yang pertama berkomentar.</Info>
        )}
      </CommentsSection>
    </div>
  );
}

const ChannelRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
  margin-top: 12px;
`;
const ChannelInfo = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
`;
const ChannelName = styled.div`
  font-weight: 600;
  font-size: 16px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
`;
const ChannelHandle = styled.div`
  color: ${(p) => p.theme.colors.muted};
  font-size: 13px;
`;
const ActionRow = styled.div`
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
  align-items: center;
  margin: 14px 0 4px;
  overflow-x: auto;
  scrollbar-width: none;
  &::-webkit-scrollbar {
    display: none;
  }
`;
const SaveGroup = styled.div`
  display: inline-flex;
  gap: 8px;
  align-items: center;
  flex: none;
`;
const PillButton = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 7px;
  min-height: 44px;
  padding: 0 16px;
  border-radius: 999px;
  font: inherit;
  font-weight: 500;
  cursor: pointer;
  flex: none;
  color: ${(p) => p.theme.colors.text};
  ${(p) => glassCss(p.theme, false, false)}
  transition:
    background ${(p) => p.theme.transition},
    transform ${(p) => p.theme.spring};
  &:hover {
    background: ${(p) => p.theme.colors.surfaceHover};
    transform: translateY(-1px);
  }
  &:active {
    transform: scale(0.95);
  }
  &:focus-visible {
    outline: 2px solid ${(p) => p.theme.colors.accent};
    outline-offset: 2px;
  }
`;
const Segmented = styled.div`
  display: inline-flex;
  align-items: stretch;
  border-radius: 999px;
  overflow: hidden;
  flex: none;
  ${(p) => glassCss(p.theme, false, false)}
`;
const SegmentButton = styled.button<{ active?: boolean }>`
  display: inline-flex;
  align-items: center;
  gap: 7px;
  min-height: 44px;
  padding: 0 16px;
  border: none;
  background: ${(p) => (p.active ? p.theme.colors.surfaceHover : "transparent")};
  color: ${(p) => p.theme.colors.text};
  font: inherit;
  font-weight: 500;
  cursor: pointer;
  transition:
    background ${(p) => p.theme.transition},
    transform ${(p) => p.theme.transition};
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
  min-height: 44px;
  padding: 0 18px;
  border-radius: 999px;
  border: 1px solid transparent;
  font: inherit;
  font-weight: 600;
  cursor: pointer;
  flex: none;
  background: ${(p) => (p.subscribed ? p.theme.colors.chipBg : p.theme.colors.chipActiveBg)};
  color: ${(p) => (p.subscribed ? p.theme.colors.text : p.theme.colors.chipActiveText)};
  box-shadow: inset 0 1px 0 ${(p) => p.theme.colors.glassHighlight};
  transition:
    transform ${(p) => p.theme.spring},
    background ${(p) => p.theme.transition};
  &:hover {
    transform: translateY(-1px);
  }
  &:active {
    transform: scale(0.95);
  }
  &:focus-visible {
    outline: 2px solid ${(p) => p.theme.colors.focusRing};
    outline-offset: 2px;
  }
`;
const CommentsSection = styled.section`
  margin-top: 28px;
`;
const CommentsHead = styled.div`
  display: flex;
  align-items: center;
  gap: 16px;
  flex-wrap: wrap;
  h2 {
    font-size: 17px;
    margin: 0;
  }
`;
const SortLabel = styled.label`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: ${(p) => p.theme.colors.muted};
`;
const CommentForm = styled.div`
  display: flex;
  gap: 12px;
  margin: 18px 0 8px;
`;
const ReplyForm = styled.div`
  display: flex;
  gap: 10px;
  margin-top: 10px;
`;
const FormActions = styled.div`
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  margin-top: 8px;
  button {
    min-height: 44px;
  }
`;
const CommentBox = styled.div`
  display: flex;
  gap: 12px;
  margin: 20px 0;
`;
const CommentBody = styled.div`
  flex: 1;
  min-width: 0;
`;
const CommentHead = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  strong {
    font-size: 13px;
  }
  time {
    color: ${(p) => p.theme.colors.muted};
  }
`;
const MenuSlot = styled.span`
  margin-left: auto;
  flex: none;
`;
const CommentText = styled.p`
  margin: 4px 0;
  font-size: 14px;
  line-height: 1.55;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
`;
const SmallRow = styled.div`
  display: flex;
  gap: 8px;
`;
const TextBtn = styled.button`
  background: none;
  border: 0;
  cursor: pointer;
  color: ${(p) => p.theme.colors.muted};
  font: inherit;
  font-size: 13px;
  font-weight: 500;
  display: inline-flex;
  align-items: center;
  min-height: 44px;
  padding: 0 10px;
  margin-left: -10px;
  border-radius: 999px;
  &:hover {
    background: ${(p) => p.theme.colors.surfaceHover};
    color: ${(p) => p.theme.colors.text};
  }
  &:focus-visible {
    outline: 2px solid ${(p) => p.theme.colors.accent};
  }
`;
const RepliesToggle = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-height: 44px;
  padding: 0 12px;
  margin-left: -12px;
  border: none;
  border-radius: 999px;
  background: transparent;
  color: ${(p) => p.theme.colors.focusRing};
  font: inherit;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  &:hover {
    background: ${(p) => p.theme.colors.surfaceHover};
  }
  &:focus-visible {
    outline: 2px solid ${(p) => p.theme.colors.accent};
  }
`;
const SkeletonRow = styled.div`
  display: flex;
  gap: 12px;
  margin: 20px 0;
`;
const Info = styled.p`
  color: ${(p) => p.theme.colors.muted};
`;
