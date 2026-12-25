import { createClient } from "@/infrastructure/supabase/server";
import { setUserRoleAction } from "@/modules/moderation/application/admin-actions";
import {
  Avatar,
  Badge,
  Button,
  Card,
  EmptyState,
  Muted,
  Select,
} from "@/shared/components/ui";
import { PageHeader } from "@/shared/components/PageHeader";
export default async function Page() {
  const supabase = await createClient();
  const { data } = supabase
    ? await supabase
        .from("profiles")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(100)
    : { data: [] };
  return (
    <>
      <PageHeader
        title="Pengguna"
        crumbs={[{ label: "Admin", href: "/admin" }, { label: "Pengguna" }]}
      />
      {(data ?? []).length === 0 ? <EmptyState title="Belum ada pengguna" /> : null}
      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        {(data ?? []).map((u) => (
          <Card key={u.id}>
            <div style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
              <Avatar name={u.display_name} src={u.avatar_url} />
              <div style={{ flex: 1 }}>
                <strong>{u.display_name}</strong>
                <Muted>@{u.username}</Muted>
              </div>
              <Badge>{u.role}</Badge>
              <form action={setUserRoleAction} style={{ display: "flex", gap: 8 }}>
                <input type="hidden" name="userId" value={u.id} />
                <Select
                  name="role"
                  defaultValue={u.role}
                  style={{ width: "auto" }}
                  aria-label="Peran"
                >
                  <option value="user">user</option>
                  <option value="creator">creator</option>
                  <option value="moderator">moderator</option>
                  <option value="admin">admin</option>
                </Select>
                <Button type="submit" variant="ghost">
                  Ubah peran
                </Button>
              </form>
            </div>
          </Card>
        ))}
      </div>
    </>
  );
}
