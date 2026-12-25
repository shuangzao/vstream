import { Card, Muted, PageTitle } from "@/shared/components/ui";
export const metadata = { title: "Kebijakan Privasi" };
export default function Page() {
  return (
    <div style={{ maxWidth: 760, margin: "0 auto" }}>
      <PageTitle>Kebijakan Privasi</PageTitle>
      <Muted>Terakhir diperbarui: 25 Desember 2026</Muted>
      <Card>
        <h2>Data yang kami kumpulkan</h2>
        <p>
          VStream menyimpan data akun (nama tampilan, nama pengguna, avatar, bio), video dan
          thumbnail yang kamu unggah, komentar, reaksi suka/tidak suka, playlist, langganan,
          riwayat tontonan beserta posisi terakhir, dan notifikasi. Login Google/GitHub hanya
          memakai nama, email, dan foto profil dari penyedia tersebut.
        </p>
        <h2>Penggunaan data</h2>
        <p>
          Data dipakai untuk menjalankan layanan: menampilkan video dan channel, memutar video,
          komentar, playlist, riwayat, dan moderasi. Kami tidak menjual data pribadi.
        </p>
        <h2>Penyimpanan</h2>
        <p>
          Data tersimpan di Supabase (database dan autentikasi) dan berkas media di Cloudflare R2
          atau Supabase Storage. Kata sandi tidak pernah disimpan dalam bentuk terbaca.
        </p>
        <h2>Hak kamu</h2>
        <p>
          Kamu dapat mengubah profil di Pengaturan, menghapus video dan playlist milikmu, serta
          membersihkan riwayat tontonan. Untuk penghapusan akun, hubungi pengelola lewat halaman
          Tentang.
        </p>
        <h2>Cookie</h2>
        <p>Cookie hanya dipakai untuk sesi login dan preferensi tema.</p>
      </Card>
    </div>
  );
}
