# CONCERTLY — Platform Reservasi Tiket Konser

Website reservasi tiket konser full-stack dengan halaman publik untuk pengunjung dan panel admin untuk promotor. Desain mengikuti referensi **CONCERTLY** dari Google Stitch (versi desktop dan mobile).

## Stack

- **Next.js 16** (App Router) + React 19 + TypeScript
- **Tailwind CSS v4** dengan token desain (warna, tipografi, radius) dari Stitch
- **SQLite lokal** via `@libsql/client` + **Drizzle ORM**
- Autentikasi admin demo: password scrypt + cookie sesi HMAC httpOnly
- Validasi server-side dengan **Zod**

## Menjalankan aplikasi

```bash
cd concertly
npm install
cp .env.example .env.local   # Windows: copy .env.example .env.local
npm run dev
```

Buka http://localhost:3000.

Saat pertama kali dijalankan, aplikasi otomatis:

1. Membuat `data/concertly.db` beserta seluruh tabel.
2. Mengisi 6 konser demo, kategori tiket, 5 reservasi contoh, dan akun admin.
3. Menyalakan pengecekan stok transaksional (tidak akan pernah negatif).

Untuk mengulang seed dari nol, hentikan server lalu hapus `data/concertly.db`.

### Akun admin demo

| Field | Nilai |
| --- | --- |
| URL | `/admin/login` |
| Email | `admin@concertly.id` |
| Password | `concertly123` |

Nilai di atas dapat diubah lewat `SEED_ADMIN_EMAIL`, `SEED_ADMIN_PASSWORD`, dan `SEED_ADMIN_NAME` di `.env.local` **sebelum** database pertama kali dibuat.

### Variabel lingkungan

| Variabel | Wajib | Keterangan |
| --- | --- | --- |
| `ADMIN_SESSION_SECRET` | Ya (produksi) | Rahasia penandatangan cookie sesi admin. Tanpa nilai ini aplikasi memakai fallback khusus demo. |
| `DATABASE_URL` | Tidak | Default `file:./data/concertly.db`. |
| `SEED_ADMIN_*` | Tidak | Kredensial admin demo saat seed pertama. |

## Perintah

```bash
npm run dev    # server pengembangan (Turbopack)
npm run build  # build produksi + typecheck
npm run start  # jalankan hasil build
npm run lint   # ESLint
```

## Alur pengunjung

1. `/` — beranda dengan headliner dan konser populer.
2. `/konser` — daftar konser dengan pencarian, filter kota/genre, dan urutan.
3. `/konser/[slug]` — detail konser, jadwal, venue, dan kategori tiket.
4. `/pesan/[slug]` — pilih kategori dan jumlah tiket (maks. 4 per transaksi), total dihitung otomatis.
5. `/pesan/[slug]/data` — formulir data pemesan + metode pembayaran simulasi.
6. `/konfirmasi/[kode]` — kode booking unik `CNC-######`, e-tiket, simulasi pembayaran.
7. `/riwayat` — riwayat seluruh reservasi dan statusnya.

Stok dikurangi secara transaksional saat booking dibuat. Bila stok berubah atau habis, server menolak pesanan dan pengunjung diminta menyesuaikan jumlah tiket.

## Panel admin

- `/admin/login` — masuk/keluar sesi admin.
- `/admin` — ringkasan pendapatan, tiket terjual, konser aktif, reservasi menunggu, okupansi, dan reservasi terbaru.
- `/admin/konser` — tambah, ubah, hapus konser; kelola kategori, harga, kuota, dan tiket terjual; filter status.
- `/admin/reservasi` — cari/filter reservasi, ubah status (Menunggu Bayar, Lunas, Selesai, Dibatalkan), unduh CSV.

## Catatan keamanan & batasan demo

- Pembayaran **disimulasikan**; tidak ada data kartu atau transaksi nyata.
- Hanya data pemesan fiktif yang dipakai pada data seed.
- Kredensial admin disimpan sebagai hash scrypt; sesi ditandatangani HMAC dan disimpan di cookie httpOnly.
- `.env.local` dan file database tidak ikut di-commit.
- Kuota tidak dapat bernilai negatif dan tiket terjual tidak boleh melebihi kuota (divalidasi di server).
- Penghapusan konser yang sudah memiliki reservasi ditolak; gunakan status nonaktif.

## Struktur singkat

```
src/
  app/
    (site)/            # halaman publik dengan header/footer
    (checkout)/        # alur pemesanan dengan header ringkas
    admin/             # login + panel admin (dilindungi sesi)
    actions/           # server actions (booking, auth, CRUD, status)
  components/          # komponen UI yang dapat dipakai ulang
  lib/                 # db, schema, queries, auth, format, seed
data/concertly.db      # dibuat otomatis, tidak di-commit
public/images/         # aset gambar konser
```
