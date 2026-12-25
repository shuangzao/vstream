import { redirect } from "next/navigation";
import { getCurrentProfile, getCurrentUser } from "@/infrastructure/supabase/server";
import { updateProfileAction } from "@/modules/user/application/profile-actions";
import { Avatar, Button, Card, Input, Label, Muted, Textarea } from "@/shared/components/ui";
import { PageHeader } from "@/shared/components/PageHeader";
import { AvatarUpload } from "@/modules/user/presentation/AvatarUpload";
import { SettingsExtras } from "@/modules/user/presentation/SettingsExtras";
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  const profile = await getCurrentProfile();
  if (!profile) redirect("/login?next=/settings");
  const sp = await searchParams;
  const user = await getCurrentUser();
  return (
    <div style={{ maxWidth: 640, margin: "0 auto" }}>
      <PageHeader
        title="Pengaturan profil"
        crumbs={[{ label: "Dasbor", href: "/dashboard" }, { label: "Pengaturan" }]}
      />
      {sp.saved ? <Muted>Profil tersimpan.</Muted> : null}
      {sp.error ? <Muted>Data tidak valid. Periksa lagi.</Muted> : null}
      <Card>
        <Avatar name={profile.display_name} src={profile.avatar_url} size={72} />
        <AvatarUpload userId={profile.id} />
        <form action={updateProfileAction}>
          <Label>Nama tampilan</Label>
          <Input name="displayName" defaultValue={profile.display_name} required />
          <Label>Nama pengguna</Label>
          <Input name="username" defaultValue={profile.username} required />
          <Label>Bio</Label>
          <Textarea name="bio" defaultValue={profile.bio ?? ""} />
          <Label>URL avatar</Label>
          <Input
            name="avatarUrl"
            defaultValue={profile.avatar_url ?? ""}
            placeholder="https://..."
          />
          <Button type="submit" style={{ marginTop: 18 }}>
            Simpan profil
          </Button>
        </form>
      </Card>
      <div style={{ display: "flex", flexDirection: "column", gap: 16, marginTop: 16 }}>
        <SettingsExtras email={user?.email ?? ""} />
      </div>
    </div>
  );
}
