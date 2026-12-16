-- Jalankan di Supabase Dashboard > SQL Editor

-- 1) Tabel proyek portofolio (dibaca halaman utama)
create table if not exists public.projects (
  id bigint generated always as identity primary key,
  slug text unique not null,
  title text not null,
  description jsonb not null,            -- {"id": "...", "en": "...", "ja": "..."}
  tags text[] not null default '{}',
  result jsonb not null,                 -- {"id": "...", "en": "...", "ja": "..."}
  hue int not null default 220,          -- warna mock jika belum ada screenshot (0-360)
  images text[] not null default '{}',   -- URL screenshot (mis. dari Supabase Storage)
  demo text check (demo in ('kasir', 'gofood', 'smartclass')),
  sort int not null default 0
);

-- 2) Tabel pesan dari form kontak
create table if not exists public.messages (
  id bigint generated always as identity primary key,
  name text not null,
  email text not null,
  message text not null,
  created_at timestamptz not null default now()
);

-- 3) Row Level Security
alter table public.projects enable row level security;
alter table public.messages enable row level security;

-- proyek: semua orang boleh membaca
drop policy if exists "projects_public_read" on public.projects;
create policy "projects_public_read" on public.projects
  for select using (true);

-- pesan: pengunjung hanya boleh mengirim (insert), tidak bisa membaca
drop policy if exists "messages_public_insert" on public.messages;
create policy "messages_public_insert" on public.messages
  for insert with check (
    char_length(name) between 1 and 120
    and char_length(email) between 3 and 200
    and char_length(message) between 1 and 5000
  );

-- 4) Data awal
insert into public.projects (slug, title, description, tags, result, hue, demo, sort) values
(
  'moms-kitchen', 'Mom’s Kitchen',
  '{"id":"Aplikasi kasir Android untuk usaha kuliner. Pesanan tercatat realtime dan laporan keuangan tersusun otomatis dari setiap transaksi.","en":"An Android POS app for food businesses. Orders are recorded in real time and financial reports build themselves from every transaction.","ja":"飲食事業向けのAndroidレジアプリ。注文はリアルタイムで記録され、取引ごとに財務レポートが自動作成されます。"}',
  '{Android,"Real-time POS","Financial reports"}',
  '{"id":"Pencatatan keuangan tanpa buku manual","en":"Bookkeeping without manual ledgers","ja":"手書き帳簿が不要な経理"}',
  220, 'kasir', 1
),
(
  'pesan-antar-online', 'Pesan Antar Online',
  '{"id":"Aplikasi pemesanan makanan versi website, mirip GoFood. Pelanggan order realtime, lengkap dengan sistem admin dan kurir sendiri.","en":"A web-based food ordering app similar to GoFood. Customers order in real time, with its own admin and courier system.","ja":"GoFoodに似たWeb版フード注文アプリ。顧客はリアルタイムで注文でき、独自の管理者・配達員システムも備えています。"}',
  '{Website,"Real-time orders",Admin,Courier}',
  '{"id":"Membantu UMKM meningkatkan omzet","en":"Helps small businesses grow revenue","ja":"中小事業者の売上向上を支援"}',
  30, 'gofood', 2
),
(
  'smartclass', 'SmartClass',
  '{"id":"Website bimbel untuk absensi guru dan murid, manajemen tim guru dan siswa, gaji guru, tagihan siswa, dan laporan keuangan.","en":"A tutoring-center website for teacher and student attendance, team and student management, teacher payroll, student billing, and financial reports.","ja":"学習塾向けWebサイト。講師と生徒の出欠、講師・生徒の管理、講師の給与、生徒の請求、財務レポートに対応。"}',
  '{Next.js,Supabase}',
  '{"id":"Seluruh administrasi bimbel dalam satu sistem","en":"All tutoring-center administration in one system","ja":"塾の事務をすべて1つのシステムで"}',
  160, 'smartclass', 3
)
on conflict (slug) do nothing;
