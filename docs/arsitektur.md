# Keputusan arsitektur VStream

- Clean Architecture per modul fitur; domain murni TypeScript.
- Supabase satu-satunya backend; Next.js untuk SSR, Server Actions, Route Handlers.
- Emotion satu-satunya sistem styling; token terpusat; tema terang/gelap.
- Ikon hanya Lucide React; nol emoji di UI dan dokumentasi produk.
- Tanpa env Supabase: build hijau, empty state jujur, tidak ada data palsu.
- Video: storage untuk berkas, worker eksternal untuk transkode HLS (belum dibangun).
- Otorisasi selalu di server + RLS; peran tidak bisa dinaikkan sendiri (trigger database).
