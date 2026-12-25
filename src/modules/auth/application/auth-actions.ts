"use server";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/infrastructure/supabase/server";
import { siteUrl } from "@/config/env";
import { checkRateLimit } from "@/infrastructure/services/rate-limit";
const loginSchema = z.object({ email: z.string().email(), password: z.string().min(1) });
const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  displayName: z.string().trim().min(2).max(60),
  username: z
    .string()
    .trim()
    .regex(/^[a-z0-9_]{3,30}$/, "Nama pengguna 3-30 karakter huruf kecil, angka, garis bawah"),
});
export type AuthState = { error?: string; message?: string };
export async function loginAction(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) return { error: "Email atau kata sandi tidak valid." };
  if (!checkRateLimit(`login:${parsed.data.email}`, 10))
    return { error: "Terlalu banyak percobaan. Coba lagi nanti." };
  const supabase = await createClient();
  if (!supabase) return { error: "Supabase belum dikonfigurasi. Isi .env.local dulu." };
  const { error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error) return { error: "Gagal masuk. Periksa email dan kata sandi." };
  const next = String(formData.get("next") || "/dashboard");
  redirect(next.startsWith("/") && !next.startsWith("//") ? next : "/dashboard");
}
export async function registerAction(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const parsed = registerSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
    displayName: formData.get("displayName"),
    username: formData.get("username"),
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Data tidak valid." };
  const supabase = await createClient();
  if (!supabase) return { error: "Supabase belum dikonfigurasi. Isi .env.local dulu." };
  const { error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      emailRedirectTo: `${siteUrl}/auth/callback`,
      data: { display_name: parsed.data.displayName, username: parsed.data.username },
    },
  });
  if (error) return { error: error.message };
  return { message: "Akun dibuat. Periksa email untuk verifikasi, lalu masuk." };
}
export async function forgotAction(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const email = String(formData.get("email") ?? "");
  if (!z.string().email().safeParse(email).success) return { error: "Email tidak valid." };
  const supabase = await createClient();
  if (!supabase) return { error: "Supabase belum dikonfigurasi." };
  await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${siteUrl}/auth/callback?next=/reset-password`,
  });
  return { message: "Jika email terdaftar, tautan atur ulang kata sandi sudah dikirim." };
}
export async function logoutAction() {
  const supabase = await createClient();
  if (supabase) await supabase.auth.signOut();
  redirect("/");
}

export async function resetPasswordAction(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const password = String(formData.get("password") ?? "");
  const confirm = String(formData.get("confirm") ?? "");
  if (password.length < 8) return { error: "Kata sandi minimal 8 karakter." };
  if (password !== confirm) return { error: "Konfirmasi kata sandi tidak sama." };
  const supabase = await createClient();
  if (!supabase) return { error: "Supabase belum dikonfigurasi." };
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Tautan atur ulang tidak valid atau kedaluwarsa. Minta tautan baru." };
  const { error } = await supabase.auth.updateUser({ password });
  if (error) return { error: "Gagal mengubah kata sandi. Coba lagi." };
  redirect("/dashboard");
}
