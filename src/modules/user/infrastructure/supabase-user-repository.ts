import { createClient } from "@/infrastructure/supabase/server";
export async function searchCreators(query: string) {
  const supabase = await createClient();
  if (!supabase || !query.trim()) return [];
  const { data } = await supabase
    .from("profiles")
    .select("id,username,display_name,avatar_url,bio,role")
    .or(`username.ilike.%${query}%,display_name.ilike.%${query}%`)
    .limit(12);
  return data ?? [];
}
export async function listPopularCreators(limit = 8) {
  const supabase = await createClient();
  if (!supabase) return [];
  const { data } = await supabase
    .from("profiles")
    .select("id,username,display_name,avatar_url,bio,role")
    .limit(limit);
  return data ?? [];
}
