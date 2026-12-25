"use client";
import { useState } from "react";
import { LogOut, Moon, Sun } from "lucide-react";
import { useThemeMode } from "@/app/providers";
import { createClient } from "@/infrastructure/supabase/client";
import { Button, Card, FieldError, Input, Label, Muted } from "@/shared/components/ui";

/** Pengaturan tema, akun, dan keamanan/sesi (Supabase Auth nyata). */
export function SettingsExtras({ email }: { email: string }) {
  const { mode, toggle } = useThemeMode();
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function changePassword() {
    if (password.length < 8) {
      setError("Kata sandi minimal 8 karakter.");
      return;
    }
    const supabase = createClient();
    if (!supabase) return;
    setBusy(true);
    const { error: err } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (err) setError("Gagal mengubah kata sandi.");
    else {
      setError(null);
      setPassword("");
      setMessage("Kata sandi berhasil diubah.");
    }
  }
  async function signOutOthers() {
    const supabase = createClient();
    if (!supabase) return;
    setBusy(true);
    const { error: err } = await supabase.auth.signOut({ scope: "others" });
    setBusy(false);
    if (err) setError("Gagal mengeluarkan sesi lain.");
    else setMessage("Sesi di perangkat lain sudah dikeluarkan.");
  }
  return (
    <>
      <Card>
        <strong>Tampilan</strong>
        <Muted>Tema saat ini: {mode === "dark" ? "Gelap" : "Terang"}</Muted>
        <Button type="button" variant="ghost" onClick={toggle} style={{ marginTop: 10 }}>
          {mode === "dark" ? <Sun size={18} aria-hidden /> : <Moon size={18} aria-hidden />}
          Ganti ke tema {mode === "dark" ? "terang" : "gelap"}
        </Button>
      </Card>
      <Card>
        <strong>Akun</strong>
        <Muted>Email: {email || "-"}</Muted>
        <Muted>
          Notifikasi tampil di halaman Notifikasi dan lencana lonceng; belum ada pengaturan
          notifikasi per jenis.
        </Muted>
      </Card>
      <Card>
        <strong>Keamanan</strong>
        <Label htmlFor="newPassword">Kata sandi baru</Label>
        <Input
          id="newPassword"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoComplete="new-password"
          minLength={8}
        />
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 14 }}>
          <Button type="button" disabled={busy} onClick={() => void changePassword()}>
            Ubah kata sandi
          </Button>
          <Button type="button" variant="ghost" disabled={busy} onClick={() => void signOutOthers()}>
            <LogOut size={18} aria-hidden />
            Keluarkan sesi perangkat lain
          </Button>
        </div>
        {message ? <Muted>{message}</Muted> : null}
        {error ? <FieldError role="alert">{error}</FieldError> : null}
      </Card>
    </>
  );
}
