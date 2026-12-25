# VStream

Platform berbagi dan streaming video full-stack: Next.js (App Router, React Server
Components), TypeScript strict, Emotion CSS, React Aria Components, dan Supabase
(PostgreSQL, Auth, Storage, Realtime). UI Bahasa Indonesia, ikon Lucide React
(logo brand Google/GitHub memakai SVG resmi), tanpa emoji.

## Fitur

- Beranda: kategori, trending, terbaru, kreator, grid responsif, empty state jujur.
- Tonton: pemutar HLS.js (adaptif, pemilih kualitas, kecepatan, layar penuh bawaan
  kontrol video) dengan fallback MP4/WebM, suka/tidak suka, komentar + balasan
  (realtime), bagikan, simpan ke playlist, langganan kreator, laporkan, video terkait,
  hitung penayangan, riwayat tontonan.
- Kategori dan pencarian full-text PostgreSQL (video + kreator), urut terbaru/trending,
  paginasi.
- Auth email/kata sandi + OAuth Google/GitHub Supabase SSR: daftar, verifikasi email,
  masuk, keluar, lupa kata sandi, refresh sesi via proxy, halaman terlindungi.
- Komponen interaktif berbasis React Aria Components (Button, TextField, Select,
  SearchField, Menu, Dialog/Modal, Tooltip, Tabs, Checkbox, Switch) dengan styling
  Emotion: label, fokus terlihat, dan navigasi keyboard bawaan. Komponen reusable
  terpisah per grup di `src/shared/components/ui/` (Button, Input, Select, Overlay,
  Controls, Tabs/chip filter, Feedback, LoadingBar, Surface) dengan barrel `index.ts`.
- Loading indicator bar global di atas halaman saat navigasi/fetch, skeleton shimmer
  per route (beranda, kategori, pencarian, tonton, dashboard, admin), chip filter dan
  input berikon dengan tombol hapus/tampil kata sandi, kartu video hover terangkat.
- Tema terang/gelap: token kontras bertingkat, toggle animasi matahari/bulan, pilihan
  tersimpan di localStorage, default mengikuti `prefers-color-scheme`, tanpa flash tema
  salah (script pre-hydration).
- Dashboard kreator: ringkasan penayangan/video/pelanggan, unggah video + thumbnail ke
  Supabase Storage, kelola video (edit, visibilitas, hapus), playlist, riwayat,
  notifikasi, pengaturan profil.
- Admin/moderator: ringkasan, kelola peran pengguna (hanya admin), moderasi video,
  kelola laporan, tambah kategori, log aksi admin.
- Keamanan: RLS semua tabel, guard eskalasi peran, validasi Zod, rate limit dasar di
  API dan login, service role tidak pernah ke browser.

## Arsitektur

Clean Architecture per fitur di `src/modules/<fitur>/{domain,application,infrastructure,presentation}`.
Domain tidak bergantung Next.js/React/Supabase. Repository interface di domain,
implementasi Supabase di infrastructure, use case + validasi di application, komponen
Emotion di presentation dan `src/shared/components`. Token desain di `src/styles/tokens`,
tema terang/gelap di `src/styles/theme`. Keputusan penting: data video lewat repository,
bukan query langsung dari komponen; tanpa env Supabase aplikasi tetap build dan
menampilkan empty state, bukan data palsu.

## Menjalankan lokal

```bash
npm install
cp .env.example .env.local
npm run dev
```

Tanpa `.env.local` aplikasi tetap jalan dengan empty state "Supabase belum dikonfigurasi".

## Setup Supabase

1. Buat proyek di supabase.com.
2. Buka SQL Editor, jalankan seluruh isi `supabase/schema.sql`
   (tabel, index, trigger profil, RLS, bucket storage `videos`/`thumbnails`/`avatars`
   beserta policy, seed kategori). File yang sama ada sebagai migrasi di
   `supabase/migrations/20261225000000_init.sql`.
3. Authentication > URL Configuration: Site URL dan Redirect URLs isi domain aplikasi
   dan `http://localhost:3000/auth/callback`.
4. Project Settings > API: salin URL dan anon key ke `.env.local`:

```bash
NEXT_PUBLIC_SUPABASE_URL=https://<ref>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<anon-key>
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

5. Aktifkan login sosial (opsional): Authentication > Providers, nyalakan Google dan
   GitHub lalu isi Client ID + Client Secret dari masing-masing provider. Callback URL
   yang didaftarkan di Google Cloud Console / GitHub OAuth App adalah
   `https://buzkpkutprzqaanipbua.supabase.co/auth/v1/callback`
   (umumnya `https://<ref>.supabase.co/auth/v1/callback`). Di aplikasi, tombol
   "Lanjut dengan Google/GitHub" memakai `signInWithOAuth` dengan redirect kembali ke
   `/auth/callback` origin aplikasi; profil pengguna OAuth dibuat otomatis oleh trigger
   `handle_new_user` dari metadata/email.
6. Jadikan diri admin setelah daftar (SQL Editor):

```sql
update public.profiles set role = 'admin' where username = '<username-kamu>';
```

Catatan: tipe database di `src/infrastructure/supabase/database.types.ts` ditulis manual
mengikuti skema; setelah proyek cloud ada, hasilkan ulang dengan
`supabase gen types typescript --project-id <ref> > src/infrastructure/supabase/database.types.ts`.

## Storage Cloudflare R2 (opsional, pola media.invitnesia.com)

Upload video/thumbnail/avatar memakai Cloudflare R2 bila env server terisi;
tanpa env, aplikasi fallback otomatis ke Supabase Storage. Browser tidak
pernah memegang secret R2: server membuat presigned PUT URL 15 menit lewat
`POST /api/storage/presign` (wajib login Supabase, validasi tipe/ukuran,
folder `videos|thumbnails|avatars/{userId}/...`, nama acak). Playback URL =
`R2_PUBLIC_BASE_URL` + kunci objek. Hapus video juga menghapus objek R2
milik user.

Langkah menyiapkan:

1. Cloudflare Dashboard > R2 > buat bucket `vstream`.
2. Bucket > Settings > Custom Domains > sambungkan `media.invitnesia.com`
   (atau subdomain khusus, mis. `media-vstream.invitnesia.com` bila domain
   itu sudah dipakai proyek lain — sesuaikan `R2_PUBLIC_BASE_URL`).
3. R2 > Manage API Tokens > buat token Object Read & Write khusus bucket
   `vstream`; catat Access Key ID + Secret Access Key (hanya tampil sekali).
4. Bucket > Settings > CORS Policy: izinkan `PUT` dari domain aplikasi,
   contoh:

   ```json
   [
     {
       "AllowedOrigins": ["https://vstream-kappa.vercel.app", "http://localhost:3000"],
       "AllowedMethods": ["PUT", "GET", "HEAD"],
       "AllowedHeaders": ["content-type"],
       "MaxAgeSeconds": 3600
     }
   ]
   ```

5. Vercel > Project > Settings > Environment Variables (Production/Preview/
   Development, TANPA prefix NEXT_PUBLIC): `R2_ACCOUNT_ID`,
   `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET=vstream`,
   `R2_PUBLIC_BASE_URL=https://media.invitnesia.com`. Redeploy.
6. Uji upload video kecil; `playback_url` harus diawali domain publik R2.

## Pemrosesan video dan HLS

Supabase Storage tidak mentranskode video. Unggahan MP4/WebM saat ini langsung
`processing_status = 'ready'` dan diputar apa adanya. Untuk HLS adaptif, worker
eksternal (di luar request handler Next.js) bertugas: validasi berkas, buat rendisi
multi-resolusi, hasilkan playlist `.m3u8` + segmen, thumbnail, durasi, unggah ke
storage/CDN, lalu perbarui `playback_url`, `duration`, dan `processing_status`.
Pemutar sudah mendukung `.m3u8` lewat HLS.js termasuk pemilih kualitas.

## Deploy ke Vercel

1. Push repo ke GitHub.
2. Vercel > Add New Project > import repo ini (framework Next.js terdeteksi otomatis,
   `vercel.json` sudah disiapkan).
3. Environment Variables: isi `NEXT_PUBLIC_SUPABASE_URL`,
   `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `NEXT_PUBLIC_SITE_URL` (domain produksi).
4. Deploy. Build tanpa env Supabase juga hijau (empty state), jadi deploy pertama aman
   sebelum Supabase disambungkan.
5. Tambahkan domain Vercel ke Redirect URLs Supabase Auth.

## Verifikasi

```bash
npm run typecheck
npm run lint
npm test
npm run build
```

## Batasan jujur saat ini

- Skema belum dijalankan di proyek Supabase cloud; RLS/storage/realtime perlu diuji
  dengan dua akun berbeda setelah proyek dibuat.
- Transcoding HLS belum ada worker-nya; desain pipeline di atas, pemutar siap.
- Rate limit masih in-memory per instance; untuk skala besar pindah ke Upstash/Redis.
- Tes integrasi Supabase dan E2E menunggu proyek cloud; tes unit domain/validator ada.
