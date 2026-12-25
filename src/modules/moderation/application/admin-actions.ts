"use server";
import { redirect } from "next/navigation";
import { createClient, getCurrentProfile } from "@/infrastructure/supabase/server";
async function requireModerator() {
  const profile = await getCurrentProfile();
  if (!profile || (profile.role !== "admin" && profile.role !== "moderator")) redirect("/");
  return profile;
}
export async function setUserRoleAction(formData: FormData) {
  const actor = await requireModerator();
  if (actor.role !== "admin") redirect("/admin/users");
  const supabase = await createClient();
  const userId = String(formData.get("userId") ?? "");
  const role = String(formData.get("role") ?? "user");
  if (supabase && ["user", "creator", "moderator", "admin"].includes(role) && userId !== actor.id) {
    await supabase
      .from("profiles")
      .update({ role: role as "user" | "creator" | "moderator" | "admin" })
      .eq("id", userId);
    await supabase
      .from("admin_logs")
      .insert({
        actor_id: actor.id,
        action: "set_role",
        target_type: "profile",
        target_id: userId,
        detail: { role },
      });
  }
  redirect("/admin/users");
}
export async function adminDeleteVideoAction(formData: FormData) {
  const actor = await requireModerator();
  const supabase = await createClient();
  const id = String(formData.get("id") ?? "");
  if (supabase) {
    await supabase.from("videos").delete().eq("id", id);
    await supabase
      .from("admin_logs")
      .insert({ actor_id: actor.id, action: "delete_video", target_type: "video", target_id: id });
  }
  redirect("/admin/videos");
}
export async function resolveReportAction(formData: FormData) {
  const actor = await requireModerator();
  const supabase = await createClient();
  const id = String(formData.get("id") ?? "");
  const status = String(formData.get("status") ?? "resolved");
  if (supabase && ["reviewing", "resolved", "dismissed"].includes(status)) {
    await supabase
      .from("reports")
      .update({ status: status as "reviewing" | "resolved" | "dismissed" })
      .eq("id", id);
    await supabase
      .from("admin_logs")
      .insert({
        actor_id: actor.id,
        action: "report_status",
        target_type: "report",
        target_id: id,
        detail: { status },
      });
  }
  redirect("/admin/reports");
}
export async function createCategoryAction(formData: FormData) {
  const actor = await requireModerator();
  if (actor.role !== "admin") redirect("/admin");
  const supabase = await createClient();
  const name = String(formData.get("name") ?? "").trim();
  const slug = String(formData.get("slug") ?? "")
    .trim()
    .toLowerCase();
  if (supabase && name && /^[a-z0-9-]+$/.test(slug)) {
    await supabase
      .from("categories")
      .insert({ name, slug, description: String(formData.get("description") ?? "") });
  }
  redirect("/admin");
}

export async function updateCategoryAction(formData: FormData) {
  const actor = await requireModerator();
  if (actor.role !== "admin") redirect("/admin");
  const supabase = await createClient();
  const id = String(formData.get("id") ?? "");
  const name = String(formData.get("name") ?? "").trim();
  if (supabase && id && name) {
    await supabase
      .from("categories")
      .update({ name, description: String(formData.get("description") ?? "") })
      .eq("id", id);
  }
  redirect("/admin");
}
export async function deleteCategoryAction(formData: FormData) {
  const actor = await requireModerator();
  if (actor.role !== "admin") redirect("/admin");
  const supabase = await createClient();
  const id = String(formData.get("id") ?? "");
  if (supabase && id) await supabase.from("categories").delete().eq("id", id);
  redirect("/admin");
}
