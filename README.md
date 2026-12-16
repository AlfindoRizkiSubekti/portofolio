# Kodepetak Studio – Portofolio

Website portofolio Kodepetak Studio dengan **Next.js 15 (App Router) + React 19 + Tailwind CSS 3 + Supabase**.

Isi halaman sama dengan versi HTML: hero, layanan, keunggulan, proyek (dengan modal tampilan + demo interaktif), tim, proses kerja, dan kontak. Mendukung 3 bahasa (Indonesia, English, 日本語).

## Menjalankan

```bash
npm install
cp .env.example .env.local   # lalu isi URL & anon key Supabase
npm run dev
```

Buka http://localhost:3000.

## Menyiapkan Supabase

1. Buat project di https://supabase.com.
2. Buka **SQL Editor**, jalankan isi `supabase/schema.sql` (membuat tabel `projects` dan `messages`, mengaktifkan RLS, dan mengisi 3 proyek awal).
3. Salin **Project URL** dan **anon public key** dari *Project Settings > API* ke `.env.local`.

Tanpa Supabase pun halaman tetap jalan: daftar proyek memakai data cadangan di `lib/projects.ts`, tetapi form kontak akan menampilkan pesan gagal kirim.

## Cara kerja integrasi

- **Daftar proyek**: Server Component (`app/page.tsx`) membaca tabel `projects` lewat `lib/supabase/server.ts`, di-cache dan diperbarui tiap 60 detik.
- **Form kontak**: `components/ContactForm.tsx` menyimpan pesan ke tabel `messages` lewat `lib/supabase/client.ts`. RLS hanya mengizinkan *insert*, jadi pengunjung tidak bisa membaca pesan orang lain. Lihat pesan di Supabase Dashboard > Table Editor.

## Menambah proyek

Tambah baris di tabel `projects` (Table Editor atau SQL). Kolom `description` dan `result` berisi JSON tiga bahasa, misalnya `{"id":"...","en":"...","ja":"..."}`. Kolom `images` diisi URL screenshot (mis. dari Supabase Storage); jika kosong, ditampilkan mock berwarna sesuai `hue`. Kolom `demo` boleh `kasir`, `gofood`, `smartclass`, atau kosong.

## Struktur

```
app/            layout, halaman utama, globals.css
components/     Portfolio (semua section), Nav, HeroTitle, Reveal, ProjectModal, demos, ContactForm
lib/            dict.ts (teks 3 bahasa), i18n.tsx, projects.ts, supabase/{client,server}.ts
supabase/       schema.sql
```
# portofolio
