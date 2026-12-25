"use server";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient, getCurrentUser } from "@/infrastructure/supabase/server";
const schema = z.object({
  displayName: z.string().trim().min(2).max(60),
  username: z
    .string()
    .trim()
    .regex(/^[a-z0-9_]{3,30}$/),
  bio: z.string().max(500).default(""),
  avatarUrl: z.string().url().optional().or(z.literal("")),
});
export async function updateProfileAction(formData: FormData) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const parsed = schema.safeParse({
    displayName: formData.get("displayName"),
    username: formData.get("username"),
    bio: formData.get("bio") ?? "",
    avatarUrl: formData.get("avatarUrl") ?? "",
  });
  if (!parsed.success) redirect("/settings?error=invalid");
  const supabase = await createClient();
  if (supabase) {
    await supabase
      .from("profiles")
      .update({
        display_name: parsed.data.displayName,
        username: parsed.data.username,
        bio: parsed.data.bio,
        avatar_url: parsed.data.avatarUrl || null,
      })
      .eq("id", user.id);
  }
  redirect("/settings?saved=1");
}
