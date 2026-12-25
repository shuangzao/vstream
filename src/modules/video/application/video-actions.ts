"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient, getCurrentUser } from "@/infrastructure/supabase/server";
const updateSchema = z.object({
  id: z.string().uuid(),
  title: z.string().trim().min(3).max(120),
  description: z.string().max(5000).default(""),
  visibility: z.enum(["public", "unlisted", "private"]),
  categoryId: z.string().uuid().optional().or(z.literal("")),
});
export async function updateVideoAction(formData: FormData) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const parsed = updateSchema.safeParse({
    id: formData.get("id"),
    title: formData.get("title"),
    description: formData.get("description") ?? "",
    visibility: formData.get("visibility"),
    categoryId: formData.get("categoryId") ?? "",
  });
  if (!parsed.success) redirect("/videos?error=invalid");
  const supabase = await createClient();
  if (!supabase) redirect("/videos?error=config");
  await supabase
    .from("videos")
    .update({
      title: parsed.data.title,
      description: parsed.data.description,
      visibility: parsed.data.visibility,
      category_id: parsed.data.categoryId || null,
    })
    .eq("id", parsed.data.id)
    .eq("user_id", user.id);
  revalidatePath("/videos");
  redirect("/videos");
}
export async function deleteVideoAction(formData: FormData) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const id = String(formData.get("id") ?? "");
  const supabase = await createClient();
  if (supabase) await supabase.from("videos").delete().eq("id", id).eq("user_id", user.id);
  revalidatePath("/videos");
  redirect("/videos");
}
