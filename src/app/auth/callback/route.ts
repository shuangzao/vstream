import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/infrastructure/supabase/server";

/** Hanya izinkan path internal agar tidak jadi open redirect. */
function safeNext(raw: string | null): string {
  if (!raw) return "/dashboard";
  if (!raw.startsWith("/") || raw.startsWith("//") || raw.includes("\\")) return "/dashboard";
  return raw;
}

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const code = params.get("code");
  const next = safeNext(params.get("next"));
  const providerError = params.get("error_description") ?? params.get("error");
  if (providerError) {
    const login = new URL("/login", request.url);
    login.searchParams.set("error", "Login sosial dibatalkan atau gagal. Coba lagi.");
    return NextResponse.redirect(login);
  }
  if (code) {
    const supabase = await createClient();
    if (supabase) {
      const { error } = await supabase.auth.exchangeCodeForSession(code);
      if (error) {
        const login = new URL("/login", request.url);
        login.searchParams.set("error", "Sesi login tidak valid. Silakan masuk lagi.");
        return NextResponse.redirect(login);
      }
    }
  }
  return NextResponse.redirect(new URL(next, request.url));
}
