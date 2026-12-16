import { createServerSupabase } from "./supabase/server";
import type { Lang } from "./dict";

export type L10n = Record<Lang, string>;

export type Project = {
  slug: string;
  title: string;
  description: L10n;
  tags: string[];
  result: L10n;
  hue: number;
  images: string[];
  demo: "kasir" | "gofood" | "smartclass" | null;
};

/** Data cadangan: dipakai jika Supabase belum diisi atau belum dikonfigurasi. */
export const fallbackProjects: Project[] = [
  {
    slug: "moms-kitchen",
    title: "Mom’s Kitchen",
    description: {
      id: "Aplikasi kasir Android untuk usaha kuliner. Pesanan tercatat realtime dan laporan keuangan tersusun otomatis dari setiap transaksi.",
      en: "An Android POS app for food businesses. Orders are recorded in real time and financial reports build themselves from every transaction.",
      ja: "飲食事業向けのAndroidレジアプリ。注文はリアルタイムで記録され、取引ごとに財務レポートが自動作成されます。",
    },
    tags: ["Android", "Real-time POS", "Financial reports"],
    result: {
      id: "Pencatatan keuangan tanpa buku manual",
      en: "Bookkeeping without manual ledgers",
      ja: "手書き帳簿が不要な経理",
    },
    hue: 220,
    images: ["/projects/moms-kitchen-cover.jpg"],
    demo: "kasir",
  },
  {
    slug: "pesan-antar-online",
    title: "Pesan Antar Online",
    description: {
      id: "Aplikasi pemesanan makanan versi website, mirip GoFood. Pelanggan order realtime, lengkap dengan sistem admin dan kurir sendiri.",
      en: "A web-based food ordering app similar to GoFood. Customers order in real time, with its own admin and courier system.",
      ja: "GoFoodに似たWeb版フード注文アプリ。顧客はリアルタイムで注文でき、独自の管理者・配達員システムも備えています。",
    },
    tags: ["Website", "Real-time orders", "Admin", "Courier"],
    result: {
      id: "Membantu UMKM meningkatkan omzet",
      en: "Helps small businesses grow revenue",
      ja: "中小事業者の売上向上を支援",
    },
    hue: 30,
    images: ["/projects/pesan-antar-cover.svg"],
    demo: "gofood",
  },
  {
    slug: "smartclass",
    title: "SmartClass",
    description: {
      id: "Website bimbel untuk absensi guru dan murid, manajemen tim guru dan siswa, gaji guru, tagihan siswa, dan laporan keuangan.",
      en: "A tutoring-center website for teacher and student attendance, team and student management, teacher payroll, student billing, and financial reports.",
      ja: "学習塾向けWebサイト。講師と生徒の出欠、講師・生徒の管理、講師の給与、生徒の請求、財務レポートに対応。",
    },
    tags: ["Next.js", "Supabase"],
    result: {
      id: "Seluruh administrasi bimbel dalam satu sistem",
      en: "All tutoring-center administration in one system",
      ja: "塾の事務をすべて1つのシステムで",
    },
    hue: 160,
    images: [
      "/projects/smartclass/admin-dashboard.png",
      "/projects/smartclass/admin-tagihan.png",
      "/projects/smartclass/admin-gaji.png",
      "/projects/smartclass/teacher-beranda.png",
    ],
    demo: "smartclass",
  },
];

/** Ambil daftar proyek dari tabel `projects` di Supabase, atau pakai data cadangan. */
export async function getProjects(): Promise<Project[]> {
  try {
    const supabase = createServerSupabase();
    const { data, error } = await supabase.from("projects").select("*").order("sort", { ascending: true });
    if (error || !data || data.length === 0) return fallbackProjects;
    return data as Project[];
  } catch {
    return fallbackProjects;
  }
}
