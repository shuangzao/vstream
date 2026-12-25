"use client";
import styled from "@emotion/styled";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Bell, Check } from "lucide-react";
import { createClient } from "@/infrastructure/supabase/client";

/** Tombol Langganan channel (data subscriptions nyata). */
export function SubscribeButton({ creatorId, nextPath }: { creatorId: string; nextPath: string }) {
  const router = useRouter();
  const [userId, setUserId] = useState<string | null>(null);
  const [subscribed, setSubscribed] = useState(false);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    const supabase = createClient();
    if (!supabase) return;
    void (async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      setUserId(user?.id ?? null);
      if (user) {
        const { data } = await supabase
          .from("subscriptions")
          .select("id")
          .eq("subscriber_id", user.id)
          .eq("creator_id", creatorId)
          .maybeSingle();
        setSubscribed(Boolean(data));
      }
    })();
  }, [creatorId]);
  if (userId === creatorId) return null;
  async function toggle() {
    if (!userId) {
      router.push(`/login?next=${encodeURIComponent(nextPath)}`);
      return;
    }
    const supabase = createClient();
    if (!supabase || busy) return;
    setBusy(true);
    if (subscribed)
      await supabase
        .from("subscriptions")
        .delete()
        .eq("subscriber_id", userId)
        .eq("creator_id", creatorId);
    else await supabase.from("subscriptions").insert({ subscriber_id: userId, creator_id: creatorId });
    setSubscribed((v) => !v);
    setBusy(false);
    router.refresh();
  }
  return (
    <Pill type="button" subscribed={subscribed} aria-pressed={subscribed} onClick={() => void toggle()}>
      {subscribed ? <Check size={18} aria-hidden /> : <Bell size={18} aria-hidden />}
      {subscribed ? "Berlangganan" : "Langganan"}
    </Pill>
  );
}
const Pill = styled.button<{ subscribed?: boolean }>`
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
