"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";

type Status = "hadir" | "izin" | "sakit" | "alpa";
type ProgramTipe = "reguler" | "private" | "home_private";
type Kondisi = "kosong" | "invalid" | "belum_mulai" | "tepat" | "terlambat_buka" | "susulan";

interface Cabang {
  id: string;
  nama: string;
  utama: boolean;
}
interface KelasRow {
  program_id: string;
  program_nama: string;
  program_tipe: ProgramTipe;
  class_id: string;
  class_nama: string;
  jadwal: string | null;
}
interface Murid {
  id: string;
  nama: string;
  tingkat: string | null;
}
interface GuestRes {
  id: string;
  nama: string;
  tingkat: string | null;
  branch_nama: string;
  kelas: string | null;
}
interface Guest {
  id: string;
  nama: string;
  tingkat: string | null;
  asal: string;
}
interface Berjalan {
  id: string;
  class_id: string;
  tanggal: string;
  jam_mulai: string;
  jam_selesai: string;
  present_count: number;
  input_terlambat: boolean | null;
  classes: { nama: string; programs: { nama: string } | null } | null;
}
interface Berhasil {
  id: string;
  kelas: string;
  program: string | null;
  mulai: string;
  selesai: string;
  durasiMenit: number;
  hadir: number;
}
interface AttRow {
  student_id: string;
  nama: string;
  status: Status;
  catatan: string;
  is_guest: boolean;
  asal: string;
  isNew?: boolean;
}
interface CompressedWebp {
  blob: Blob;
  previewUrl: string;
  size: number;
  origSize: number;
  width: number;
  height: number;
}

/* ===========================
   DATA DUMMY SMARTCLASS
   =========================== */
const DUMMY_BRANCHES: Cabang[] = [
  { id: "br-blora", nama: "Smart Class Blora", utama: true },
  { id: "br-ngawen", nama: "Smart Class Ngawen", utama: false },
];

const DUMMY_CLASSES: Record<string, KelasRow[]> = {
  "br-blora": [
    { program_id: "pr-reg-b", program_nama: "Reguler", program_tipe: "reguler", class_id: "cls-eng-b", class_nama: "English Class", jadwal: "Senin & Kamis · 15:30" },
    { program_id: "pr-reg-b", program_nama: "Reguler", program_tipe: "reguler", class_id: "cls-mat-b", class_nama: "Matematika Reguler", jadwal: "Selasa & Jumat · 16:00" },
    { program_id: "pr-prv-b", program_nama: "Private", program_tipe: "private", class_id: "cls-prv-b", class_nama: "English Class Private", jadwal: "Fleksibel" },
    { program_id: "pr-hp-b", program_nama: "Home Private", program_tipe: "home_private", class_id: "cls-hp-b", class_nama: "Calistung Home Private", jadwal: "Fleksibel" },
  ],
  "br-ngawen": [
    { program_id: "pr-reg-n", program_nama: "Reguler", program_tipe: "reguler", class_id: "cls-pre-n", class_nama: "Preschool", jadwal: "Setiap hari · 15:00" },
    { program_id: "pr-reg-n", program_nama: "Reguler", program_tipe: "reguler", class_id: "cls-k6-n", class_nama: "Kelas 6 SD", jadwal: "Rabu & Sabtu · 15:30" },
    { program_id: "pr-prv-n", program_nama: "Private", program_tipe: "private", class_id: "cls-k4-n", class_nama: "Mapel Kelas 4", jadwal: "Fleksibel" },
  ],
};

const DUMMY_ROSTERS: Record<string, Murid[]> = {
  "cls-eng-b": [
    { id: "st-1", nama: "Achmad Santoso Kusuma", tingkat: "5 SD · Beasiswa" },
    { id: "st-2", nama: "Anisa Lestari Mahendra", tingkat: "6 SD · Reguler" },
    { id: "st-3", nama: "Anisa Pratama Gunawan", tingkat: "7 SMP · Beasiswa" },
    { id: "st-4", nama: "Bagas Adi Pratama", tingkat: "5 SD · Reguler" },
    { id: "st-5", nama: "Citra Ayu Permata", tingkat: "6 SD · Reguler" },
  ],
  "cls-mat-b": [
    { id: "st-6", nama: "Dimas Aji Wijaya", tingkat: "6 SD" },
    { id: "st-7", nama: "Fajar Nugroho", tingkat: "7 SMP" },
    { id: "st-8", nama: "Kirana Putri", tingkat: "5 SD" },
    { id: "st-9", nama: "Raka Ramadhan", tingkat: "6 SD" },
  ],
  "cls-prv-b": [
    { id: "st-10", nama: "Nayla Azzahra", tingkat: "8 SMP · Private" },
    { id: "st-11", nama: "Zidan Alfarizi", tingkat: "7 SMP · Private" },
  ],
  "cls-hp-b": [
    { id: "st-12", nama: "Aqila Putri", tingkat: "TK · Home Private" },
    { id: "st-13", nama: "Athaya Khansa", tingkat: "TK · Home Private" },
  ],
  "cls-pre-n": [
    { id: "st-14", nama: "Afiq Maulana", tingkat: "TK · Preschool" },
    { id: "st-15", nama: "Agra Pratama", tingkat: "TK · Preschool" },
    { id: "st-16", nama: "Aisya Rahma", tingkat: "SD · Calistung" },
    { id: "st-17", nama: "Aksal Putra", tingkat: "SD · Calistung" },
  ],
  "cls-k6-n": [
    { id: "st-18", nama: "Alfarizi Hakim", tingkat: "6 SD" },
    { id: "st-19", nama: "Alfatih Rizky", tingkat: "6 SD" },
    { id: "st-20", nama: "Alya Safa", tingkat: "6 SD" },
  ],
  "cls-k4-n": [
    { id: "st-21", nama: "Alya Zahra", tingkat: "4 SD" },
    { id: "st-22", nama: "Arjuna Dwi", tingkat: "4 SD" },
  ],
};

/* ===========================
   UTILITAS & KONSTANTA
   =========================== */
const cx = (...parts: Array<string | false | null | undefined>) => parts.filter(Boolean).join(" ");

const TOLERANSI_MENIT = 15;
const DURASI_CEPAT = [30, 60, 75];
const DURASI_DEFAULT = 60;

const STATUSES: Status[] = ["hadir", "izin", "sakit", "alpa"];
const STATUS_LABEL: Record<Status, string> = { hadir: "Hadir", izin: "Izin", sakit: "Sakit", alpa: "Alpa" };
const STATUS_ICON: Record<Status, string> = { hadir: "check_circle", izin: "mail", sakit: "sick", alpa: "cancel" };
const STATUS_TONE: Record<Status, { on: string; text: string }> = {
  hadir: { on: "border-emerald-300 bg-emerald-50 text-emerald-700", text: "text-emerald-700" },
  izin: { on: "border-yellow-400 bg-yellow-50 text-amber-800", text: "text-amber-800" },
  sakit: { on: "border-blue-300 bg-blue-50 text-blue-700", text: "text-blue-700" },
  alpa: { on: "border-rose-300 bg-rose-50 text-rose-700", text: "text-rose-700" },
};
const STATUS_SOLID: Record<Status, string> = {
  hadir: "bg-emerald-600 text-white shadow-sm",
  izin: "bg-yellow-400 text-slate-950 shadow-sm",
  sakit: "bg-blue-600 text-white shadow-sm",
  alpa: "bg-rose-600 text-white shadow-sm",
};
const STATUS_ROW: Record<Status, string> = {
  hadir: "bg-emerald-50/70 border-emerald-200/80",
  izin: "bg-yellow-50/80 border-yellow-300/80",
  sakit: "bg-blue-50/70 border-blue-200/80",
  alpa: "bg-rose-50/70 border-rose-200/80",
};
const TIPE_BADGE: Record<ProgramTipe, string> = {
  reguler: "Reguler",
  private: "Private",
  home_private: "Home Private",
};

function nowWIB(d = new Date()): { tanggal: string; jam: string } {
  const wibStr = d.toLocaleString("sv-SE", { timeZone: "Asia/Jakarta" });
  return { tanggal: wibStr.slice(0, 10), jam: wibStr.slice(11, 16) };
}

function useNow(ms: number) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), ms);
    return () => clearInterval(id);
  }, [ms]);
  return now;
}

function addMenit(jam: string, mnt: number): string {
  const [h, m] = jam.split(":").map(Number);
  if (Number.isNaN(h) || Number.isNaN(m)) return "";
  const total = (h * 60 + m + mnt) % (24 * 60);
  return `${String(Math.floor(total / 60)).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`;
}

function sesiTs(tanggal: string, jam: string): Date {
  const hhmm = jam.slice(0, 5);
  return new Date(`${tanggal}T${hhmm}:00+07:00`);
}

function kondisiSesi(tanggal: string, mulai: string, selesai: string, now: Date): Kondisi {
  if (!tanggal || !mulai || !selesai) return "kosong";
  const s = sesiTs(tanggal, mulai).getTime();
  const e = sesiTs(tanggal, selesai).getTime();
  if (!(e > s)) return "invalid";
  const t = now.getTime();
  if (t < s - TOLERANSI_MENIT * 60_000) return "belum_mulai";
  if (t > e) return "susulan";
  if (t > s + TOLERANSI_MENIT * 60_000) return "terlambat_buka";
  return "tepat";
}

const fmtTgl = (t: string) =>
  new Date(`${t}T00:00:00`).toLocaleDateString("id-ID", { weekday: "long", day: "2-digit", month: "short", year: "numeric" });

const asalTxt = (r: { branch_nama: string; kelas: string | null }) => [r.branch_nama, r.kelas].filter(Boolean).join(", ");

const menitAntara = (a: string, b: string): number | null => {
  if (!a || !b) return null;
  const [ah, am] = a.split(":").map(Number);
  const [bh, bm] = b.split(":").map(Number);
  const d = bh * 60 + bm - (ah * 60 + am);
  return d > 0 ? d : null;
};

const fmtDurasi = (m: number) =>
  m >= 60 ? `${Math.floor(m / 60)} jam${m % 60 ? ` ${m % 60} mnt` : ""}` : `${m} mnt`;

const fmtBytes = (n: number) => (n >= 1024 ? `${(n / 1024).toFixed(1)} KB` : `${n} B`);

async function compressToWebpMax(file: File): Promise<CompressedWebp> {
  const origUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((res, rej) => {
      const el = new Image();
      el.onload = () => res(el);
      el.onerror = () => rej(new Error("File bukan gambar yang valid."));
      el.src = origUrl;
    });
    const maxDim = 640;
    const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
    const width = Math.max(1, Math.round(img.width * scale));
    const height = Math.max(1, Math.round(img.height * scale));
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas tidak tersedia.");
    ctx.drawImage(img, 0, 0, width, height);

    let quality = 0.65;
    let blob: Blob | null = null;
    for (let i = 0; i < 4; i++) {
      blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/webp", quality));
      if (blob && blob.size <= 10 * 1024) break;
      quality = Math.max(0.2, quality - 0.15);
    }
    if (!blob) throw new Error("Gagal mengompres gambar.");
    const previewUrl = URL.createObjectURL(blob);
    return { blob, previewUrl, size: blob.size, origSize: file.size, width, height };
  } finally {
    URL.revokeObjectURL(origUrl);
  }
}

function createSampleDemoPhoto(): CompressedWebp {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="480" height="300" viewBox="0 0 480 300">
    <defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#EFF6FF"/><stop offset="1" stop-color="#DBEAFE"/></linearGradient></defs>
    <rect width="480" height="300" fill="url(#bg)"/>
    <rect x="36" y="28" width="408" height="170" rx="14" fill="#FFFFFF" stroke="#BFDBFE" stroke-width="2"/>
    <rect x="58" y="52" width="160" height="14" rx="7" fill="#2563EB"/>
    <rect x="58" y="78" width="260" height="10" rx="5" fill="#CBD5E1"/>
    <rect x="58" y="98" width="210" height="10" rx="5" fill="#E2E8F0"/>
    <rect x="58" y="128" width="110" height="44" rx="10" fill="#FEF3C7"/>
    <text x="113" y="155" font-family="sans-serif" font-size="13" font-weight="bold" fill="#92400E" text-anchor="middle">English Class</text>
    <circle cx="150" cy="245" r="24" fill="#2563EB"/><path d="M114 298c0-20 16-30 36-30s36 10 36 30" fill="#1E3A8A"/>
    <circle cx="240" cy="240" r="24" fill="#FBBF24"/><path d="M204 298c0-20 16-30 36-30s36 10 36 30" fill="#0F172A"/>
    <circle cx="330" cy="245" r="24" fill="#10B981"/><path d="M294 298c0-20 16-30 36-30s36 10 36 30" fill="#2563EB"/>
  </svg>`;
  const blob = new Blob([svg], { type: "image/svg+xml" });
  const previewUrl = URL.createObjectURL(blob);
  return { blob, previewUrl, size: 6420, origSize: 184320, width: 480, height: 300 };
}

/* ===========================
   IKON INLINE SVG
   =========================== */
function Icon({ name, size = 18, className }: { name: string; size?: number; fill?: boolean; className?: string }) {
  const s = size;
  const p = { width: s, height: s, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, "aria-hidden": true, className: cx("inline-block shrink-0", className) };

  switch (name) {
    case "apartment":
      return <svg {...p}><rect x="4" y="3" width="16" height="18" rx="2" /><path d="M9 7h1M14 7h1M9 11h1M14 11h1M9 15h1M14 15h1M10 21v-3h4v3" /></svg>;
    case "category":
      return <svg {...p}><rect x="3" y="3" width="8" height="8" rx="1.5" /><rect x="13" y="3" width="8" height="8" rx="1.5" /><rect x="3" y="13" width="8" height="8" rx="1.5" /><circle cx="17" cy="17" r="4" /></svg>;
    case "menu_book":
      return <svg {...p}><path d="M2 5a2 2 0 0 1 2-2h6v16H4a2 2 0 0 0-2 2V5z" /><path d="M22 5a2 2 0 0 0-2-2h-6v16h6a2 2 0 0 1 2 2V5z" /></svg>;
    case "event":
    case "calendar_month":
      return <svg {...p}><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M16 3v4M8 3v4M3 10h18" /></svg>;
    case "groups":
      return <svg {...p}><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" /></svg>;
    case "person_add":
      return <svg {...p}><path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="8.5" cy="7" r="4" /><path d="M20 8v6M23 11h-6" /></svg>;
    case "person":
      return <svg {...p}><circle cx="12" cy="8" r="4" /><path d="M4 21v-1a6 6 0 0 1 12 0v1" /></svg>;
    case "photo_camera":
    case "add_a_photo":
      return <svg {...p}><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" /><circle cx="12" cy="13" r="4" /></svg>;
    case "photo_library":
      return <svg {...p}><rect x="3" y="3" width="18" height="18" rx="2" /><circle cx="8.5" cy="8.5" r="1.5" /><path d="m21 15-5-5L5 21" /></svg>;
    case "check":
    case "done_all":
      return <svg {...p}><path d="M20 6 9 17l-5-5" /></svg>;
    case "check_circle":
    case "how_to_reg":
      return <svg {...p}><circle cx="12" cy="12" r="9" /><path d="m9 12 2 2 4-4" /></svg>;
    case "mail":
      return <svg {...p}><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></svg>;
    case "sick":
      return <svg {...p}><circle cx="12" cy="12" r="9" /><path d="M9 10h.01M15 10h.01M9 16c1.5-1 4.5-1 6 0" /></svg>;
    case "cancel":
    case "error":
      return <svg {...p}><circle cx="12" cy="12" r="9" /><path d="m15 9-6 6M9 9l6 6" /></svg>;
    case "close":
      return <svg {...p}><path d="M18 6 6 18M6 6l12 12" /></svg>;
    case "expand_more":
      return <svg {...p}><path d="m6 9 6 6 6-6" /></svg>;
    case "expand_less":
      return <svg {...p}><path d="m18 15-6-6-6 6" /></svg>;
    case "chevron_left":
      return <svg {...p}><path d="m15 18-6-6 6-6" /></svg>;
    case "chevron_right":
      return <svg {...p}><path d="m9 18 6-6-6-6" /></svg>;
    case "edit":
    case "edit_note":
      return <svg {...p}><path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" /></svg>;
    case "restart_alt":
    case "sync":
      return <svg {...p}><path d="M3 12a9 9 0 1 0 3-6.7L3 8" /><path d="M3 3v5h5" /></svg>;
    case "schedule":
    case "hourglass_top":
    case "timer":
      return <svg {...p}><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>;
    case "play_circle":
      return <svg {...p}><circle cx="12" cy="12" r="9" /><polygon points="10 8 16 12 10 16 10 8" fill="currentColor" stroke="none" /></svg>;
    case "stop_circle":
      return <svg {...p}><circle cx="12" cy="12" r="9" /><rect x="9" y="9" width="6" height="6" fill="currentColor" stroke="none" /></svg>;
    case "search":
      return <svg {...p}><circle cx="11" cy="11" r="7" /><path d="m21 21-4.3-4.3" /></svg>;
    case "checklist":
    case "person_check":
      return <svg {...p}><path d="M9 6h11M9 12h11M9 18h11M3.5 6l1 1 2-2M3.5 12l1 1 2-2M3.5 18l1 1 2-2" /></svg>;
    case "add_circle":
      return <svg {...p}><circle cx="12" cy="12" r="9" /><path d="M12 8v8M8 12h8" /></svg>;
    case "swap_horiz":
      return <svg {...p}><path d="M17 7H7l3-3M7 17h10l-3 3" /></svg>;
    case "save":
      return <svg {...p}><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" /><polyline points="17 21 17 13 7 13 7 21" /><polyline points="7 3 7 8 15 8" /></svg>;
    case "help":
    case "info":
      return <svg {...p}><circle cx="12" cy="12" r="9" /><path d="M12 16v-4M12 8h.01" /></svg>;
    case "event_busy":
      return <svg {...p}><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M3 10h18M10 14l4 4M14 14l-4 4" /></svg>;
    case "sticky_note_2":
      return <svg {...p}><path d="M4 4h16v12l-4 4H4z" /><path d="M16 20v-4h4" /></svg>;
    case "location_on":
      return <svg {...p}><path d="M12 21s-6-5.3-6-10a6 6 0 1 1 12 0c0 4.7-6 10-6 10z" /><circle cx="12" cy="11" r="2" /></svg>;
    case "bolt":
      return <svg {...p}><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" /></svg>;
    default:
      return <svg {...p}><circle cx="12" cy="12" r="8" /></svg>;
  }
}

/* ===========================
   STYLE HELPER
   =========================== */
const sel = "w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-10 pr-3 text-sm font-medium outline-none transition-all duration-200 focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 disabled:opacity-60";
const btnSm = "rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-all duration-200 hover:bg-slate-50 active:scale-95 disabled:cursor-not-allowed disabled:opacity-60";
const btnLg = "rounded-lg border border-slate-300 bg-white py-2.5 text-sm font-semibold text-slate-700 transition-all duration-200 hover:bg-slate-50 active:scale-[0.98] disabled:opacity-60";
const btnPrimaryLg = "rounded-lg bg-gradient-to-r from-yellow-400 to-amber-400 py-2.5 text-sm font-bold text-slate-950 border border-amber-500/30 shadow-sm transition-all duration-200 hover:brightness-[0.98] active:scale-[0.985] disabled:opacity-60";
const toggleCls = (on: boolean) =>
  on
    ? "rounded-md bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white shadow-sm transition-all duration-200 active:scale-95 disabled:opacity-60"
    : btnSm;

function LiveClock() {
  const t = useNow(1000);
  const jam = t.toLocaleTimeString("en-GB", { timeZone: "Asia/Jakarta", hour12: false });
  return (
    <span className="inline-flex items-center gap-1.5 rounded-md border border-blue-200 bg-blue-50 px-2.5 py-1 text-xs font-semibold tabular-nums text-blue-700">
      <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-blue-600" />
      {jam} WIB
    </span>
  );
}

const MODAL_TONE = {
  blue: "bg-blue-50 text-blue-600 border border-blue-100",
  yellow: "bg-yellow-50 text-amber-700 border border-yellow-200",
  rose: "bg-rose-50 text-rose-600 border border-rose-200",
};

function Modal({
  title,
  onClose,
  locked,
  children,
  footer,
  cols = 2,
  variant = "dialog",
  icon,
  tone = "blue",
}: {
  title: string;
  onClose: () => void;
  locked?: boolean;
  children: ReactNode;
  footer: ReactNode;
  cols?: 2 | 3;
  variant?: "dialog" | "sheet";
  icon?: string;
  tone?: keyof typeof MODAL_TONE;
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !locked) onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [locked, onClose]);

  if (variant === "sheet") {
    return (
      <div
        className="guru-backdrop fixed inset-0 z-[130] flex items-end justify-center bg-slate-900/45 backdrop-blur-[2px] sm:items-center sm:p-5"
        onClick={() => !locked && onClose()}
      >
        <div
          role="dialog"
          aria-modal="true"
          aria-label={title}
          onClick={(e) => e.stopPropagation()}
          className="guru-sheet flex max-h-[92dvh] w-full max-w-[480px] flex-col overflow-hidden rounded-t-2xl bg-white shadow-2xl sm:rounded-xl"
        >
          <div className="mx-auto mt-2.5 h-1 w-10 rounded-full bg-slate-200 sm:hidden" />
          <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-5 py-3.5">
            <div className="flex min-w-0 items-center gap-2.5">
              {icon && (
                <span className={cx("grid h-8 w-8 shrink-0 place-items-center rounded-lg", MODAL_TONE[tone])}>
                  <Icon name={icon} size={18} />
                </span>
              )}
              <h2 className="min-w-0 truncate text-base font-bold text-slate-900">{title}</h2>
            </div>
            <button
              type="button"
              onClick={() => !locked && onClose()}
              aria-label="Tutup"
              className="grid h-8 w-8 shrink-0 place-items-center rounded-md text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
            >
              <Icon name="close" size={18} />
            </button>
          </div>
          <div className="overflow-y-auto p-5">{children}</div>
          <div className={cx("grid gap-2 border-t border-slate-100 bg-white px-5 py-3.5", cols === 3 ? "grid-cols-3" : "grid-cols-2")}>
            {footer}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className="guru-backdrop fixed inset-0 z-[130] flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-[2px]"
      onClick={() => !locked && onClose()}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={(e) => e.stopPropagation()}
        className="guru-sheet flex max-h-[90dvh] w-full max-w-[370px] flex-col overflow-hidden rounded-xl bg-white shadow-[0_24px_56px_-12px_rgba(15,23,42,0.28)] ring-1 ring-slate-900/5"
      >
        <div className="flex items-start justify-between gap-3 px-5 pt-5">
          <div className="flex min-w-0 items-center gap-3">
            {icon && (
              <span className={cx("grid h-10 w-10 shrink-0 place-items-center rounded-lg", MODAL_TONE[tone])}>
                <Icon name={icon} size={20} />
              </span>
            )}
            <h2 className="min-w-0 text-[16px] font-bold leading-snug text-slate-900">{title}</h2>
          </div>
          <button
            type="button"
            onClick={() => !locked && onClose()}
            aria-label="Tutup"
            className="-mr-1 -mt-1 grid h-8 w-8 shrink-0 place-items-center rounded-md text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
          >
            <Icon name="close" size={18} />
          </button>
        </div>
        <div className="overflow-y-auto px-5 pb-5 pt-3.5">{children}</div>
        <div className={cx("grid gap-2.5 px-5 pb-5 pt-1", cols === 3 ? "grid-cols-3" : "grid-cols-2")}>{footer}</div>
      </div>
    </div>
  );
}

function Card({
  icon,
  title,
  right,
  dashed,
  step,
  delay,
  hint,
  children,
}: {
  icon: string;
  title: string;
  right?: ReactNode;
  dashed?: boolean;
  step?: number;
  delay?: number;
  hint?: string;
  children: ReactNode;
}) {
  const [showHint, setShowHint] = useState(false);
  return (
    <section
      style={delay != null ? ({ "--d": `${delay}ms` } as CSSProperties) : undefined}
      className={cx(
        "relative rounded-xl border bg-white p-4 shadow-[0_1px_3px_rgba(15,23,42,0.06)] focus-within:z-[25]",
        dashed ? "border-dashed border-blue-300 bg-blue-50/20" : "border-slate-200/90",
        delay != null && "guru-rise"
      )}
    >
      <div className="mb-3 flex items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 text-[14px] font-bold text-slate-900 sm:text-[15px]">
          {step != null && (
            <span className="grid h-6 w-6 shrink-0 place-items-center rounded-md bg-blue-600 text-xs font-bold text-white">
              {step}
            </span>
          )}
          <Icon name={icon} size={18} className="text-blue-600" />
          <span>{title}</span>
          {hint && (
            <button
              type="button"
              onClick={() => setShowHint((o) => !o)}
              aria-expanded={showHint}
              aria-label="Bantuan"
              className="grid h-5 w-5 shrink-0 place-items-center rounded bg-blue-50 text-blue-600 transition hover:bg-blue-100"
            >
              <Icon name="help" size={14} />
            </button>
          )}
        </h2>
        {right}
      </div>
      {hint && showHint && (
        <p className="guru-dropdown mb-3 rounded-lg border border-blue-200 bg-blue-50/70 p-2.5 text-xs font-medium text-blue-900">
          {hint}
        </p>
      )}
      {children}
    </section>
  );
}

interface PickItem {
  id: string;
  nama: string;
  sub?: string | null;
}
interface PickGroup {
  label?: string;
  items: PickItem[];
}

function PickSelect({
  icon,
  label,
  placeholder,
  value,
  onChange,
  groups,
  disabled,
  markIcon = "check",
}: {
  icon: string;
  label: string;
  placeholder: string;
  value: string;
  onChange: (id: string) => void;
  groups: PickGroup[];
  disabled?: boolean;
  markIcon?: string;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const filled = groups.filter((g) => g.items.length > 0);
  const current = filled.flatMap((g) => g.items).find((i) => i.id === value);

  useEffect(() => {
    if (disabled) setOpen(false);
  }, [disabled]);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent | TouchEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("touchstart", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("touchstart", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <Icon name={icon} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-blue-600" />
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={label}
        disabled={disabled}
        onClick={() => setOpen((o) => !o)}
        className={cx(sel, "text-left", open && "border-blue-600 ring-2 ring-blue-600/15")}
      >
        <span className={cx("block truncate pr-6", !current && "font-normal text-slate-400")}>
          {current?.nama ?? placeholder}
        </span>
      </button>
      <Icon
        name="expand_more"
        className={cx(
          "pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 transition-transform duration-300 ease-out",
          open && "rotate-180 text-blue-600"
        )}
      />
      {open && (
        <div
          role="listbox"
          className="guru-dropdown absolute left-0 right-0 z-40 mt-1.5 max-h-60 overflow-y-auto rounded-lg border border-slate-200 bg-white py-1 shadow-[0_12px_30px_-4px_rgba(15,23,42,0.18)]"
        >
          {filled.length === 0 && <p className="px-3 py-2.5 text-xs text-slate-500">Tidak ada pilihan.</p>}
          {filled.map((g, gi) => (
            <div key={g.label ?? gi} role="group" aria-label={g.label}>
              {gi > 0 && <div className="my-1 border-t border-slate-100" />}
              {g.label && (
                <div className="px-3 pb-1 pt-2 text-[11px] font-bold uppercase tracking-wide text-slate-400">{g.label}</div>
              )}
              {g.items.map((it) => {
                const on = it.id === value;
                return (
                  <button
                    key={it.id}
                    type="button"
                    role="option"
                    aria-selected={on}
                    onClick={() => {
                      setOpen(false);
                      if (!on) onChange(it.id);
                    }}
                    className={cx(
                      "flex w-full items-center gap-2 px-3 py-2.5 text-left text-sm transition-colors",
                      on ? "bg-blue-50 font-bold text-blue-800" : "hover:bg-slate-50"
                    )}
                  >
                    <span className="grid h-5 w-5 shrink-0 place-items-center text-blue-600">
                      {on && <Icon name={markIcon} size={16} />}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate">{it.nama}</span>
                      {it.sub && <span className="block truncate text-xs font-normal text-slate-500">{it.sub}</span>}
                    </span>
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

const HOURS = Array.from({ length: 24 }, (_, i) => String(i).padStart(2, "0"));
const MINUTES = Array.from({ length: 60 }, (_, i) => String(i).padStart(2, "0"));
const QUICK_MIN = ["00", "15", "30", "45"];
const HARI_PEND = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];

function TimePicker({
  label,
  icon,
  value,
  onChange,
  align = "left",
}: {
  label: string;
  icon: string;
  value: string;
  onChange: (v: string) => void;
  align?: "left" | "right";
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const [curH, curM] = value && value.includes(":") ? value.split(":") : ["08", "00"];

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent | TouchEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("touchstart", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("touchstart", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <span className="mb-1 block text-xs font-semibold text-slate-600">{label}</span>
      <div className="relative">
        <Icon name={icon} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-blue-600" />
        <button
          type="button"
          aria-haspopup="dialog"
          aria-expanded={open}
          onClick={() => setOpen((o) => !o)}
          className={cx(sel, "flex items-center justify-between text-left tabular-nums", open && "border-blue-600 ring-2 ring-blue-600/15")}
        >
          <span className={cx("font-semibold", value ? "text-slate-900" : "text-slate-400")}>{value || "--:--"}</span>
          <Icon name="schedule" size={16} className={cx("transition-colors", open ? "text-blue-600" : "text-slate-400")} />
        </button>
      </div>

      {open && (
        <div
          role="dialog"
          aria-label={label}
          className={cx(
            "guru-dropdown absolute top-full z-40 mt-1.5 w-[224px] overflow-hidden rounded-lg border border-slate-200 bg-white shadow-[0_14px_34px_-6px_rgba(15,23,42,0.22)]",
            align === "right" ? "right-0" : "left-0"
          )}
        >
          <div className="flex items-center justify-between border-b border-slate-100 bg-blue-50/70 px-3 py-2">
            <span className="text-[11px] font-bold text-slate-600">{label}</span>
            <span className="rounded bg-blue-600 px-2 py-0.5 font-mono text-xs font-bold text-white tabular-nums">
              {curH}:{curM} WIB
            </span>
          </div>

          <div className="grid grid-cols-2 divide-x divide-slate-100">
            <div className="flex flex-col">
              <div className="border-b border-slate-100 bg-slate-50 py-1 text-center text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Jam
              </div>
              <div className="max-h-40 overflow-y-auto p-1">
                {HOURS.map((h) => (
                  <button
                    key={h}
                    type="button"
                    onClick={() => onChange(`${h}:${curM}`)}
                    className={cx(
                      "w-full rounded-md py-1 text-center font-mono text-xs tabular-nums transition-colors",
                      h === curH ? "bg-blue-600 font-bold text-white" : "font-medium text-slate-700 hover:bg-blue-50"
                    )}
                  >
                    {h}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex flex-col">
              <div className="border-b border-slate-100 bg-slate-50 py-1 text-center text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Menit
              </div>
              <div className="max-h-40 overflow-y-auto p-1">
                {MINUTES.map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => onChange(`${curH}:${m}`)}
                    className={cx(
                      "w-full rounded-md py-1 text-center font-mono text-xs tabular-nums transition-colors",
                      m === curM ? "bg-blue-600 font-bold text-white" : "font-medium text-slate-700 hover:bg-blue-50"
                    )}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between gap-1.5 border-t border-slate-100 bg-slate-50/80 px-2 py-2">
            <div className="flex gap-1">
              {QUICK_MIN.map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => onChange(`${curH}:${m}`)}
                  className={cx(
                    "rounded px-1.5 py-1 font-mono text-[11px] font-bold transition-colors",
                    curM === m ? "bg-blue-600 text-white" : "border border-slate-200 bg-white text-slate-600 hover:bg-blue-50"
                  )}
                >
                  :{m}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded-md bg-yellow-400 px-2.5 py-1 text-[11px] font-bold text-slate-950 transition hover:bg-amber-400"
            >
              OK
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function DatePicker({
  label,
  value,
  today,
  onChange,
}: {
  label: string;
  value: string;
  today: string;
  onChange: (v: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const base = value || today;
  const [viewY, setViewY] = useState(() => Number(base.slice(0, 4)) || new Date().getFullYear());
  const [viewM, setViewM] = useState(() => (Number(base.slice(5, 7)) || new Date().getMonth() + 1) - 1);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent | TouchEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("touchstart", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("touchstart", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const monthLabel = new Date(viewY, viewM, 1).toLocaleDateString("id-ID", { month: "long", year: "numeric" });
  const firstDow = (new Date(viewY, viewM, 1).getDay() + 6) % 7;
  const daysInMonth = new Date(viewY, viewM + 1, 0).getDate();
  const cells: (string | null)[] = [
    ...Array(firstDow).fill(null),
    ...Array.from(
      { length: daysInMonth },
      (_, i) => `${viewY}-${String(viewM + 1).padStart(2, "0")}-${String(i + 1).padStart(2, "0")}`
    ),
  ];

  function shiftM(delta: number) {
    const d = new Date(viewY, viewM + delta, 1);
    setViewY(d.getFullYear());
    setViewM(d.getMonth());
  }

  return (
    <div ref={ref} className="relative">
      <span className="mb-1 block text-xs font-semibold text-slate-600">{label}</span>
      <div className="relative">
        <Icon name="calendar_month" className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-blue-600" />
        <button
          type="button"
          aria-haspopup="dialog"
          aria-expanded={open}
          onClick={() => setOpen((o) => !o)}
          className={cx(sel, "flex items-center justify-between text-left", open && "border-blue-600 ring-2 ring-blue-600/15")}
        >
          <span className={cx("truncate", value ? "font-medium text-slate-900" : "text-slate-400")}>
            {value ? fmtTgl(value) : "Pilih tanggal"}
          </span>
          <Icon name="expand_more" size={16} className={cx("shrink-0 text-slate-400 transition-transform duration-200", open && "rotate-180 text-blue-600")} />
        </button>
      </div>

      {open && (
        <div
          role="dialog"
          aria-label={label}
          className="guru-dropdown absolute left-0 right-0 top-full z-40 mt-1.5 overflow-hidden rounded-lg border border-slate-200 bg-white p-3 shadow-[0_14px_34px_-6px_rgba(15,23,42,0.22)]"
        >
          <div className="mb-2.5 flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => shiftM(-1)}
              aria-label="Bulan sebelumnya"
              className="grid h-8 w-8 place-items-center rounded-md border border-blue-200 bg-blue-50 text-blue-700 hover:bg-blue-100"
            >
              <Icon name="chevron_left" size={18} />
            </button>
            <span className="text-xs font-bold text-slate-900">{monthLabel}</span>
            <button
              type="button"
              onClick={() => shiftM(1)}
              aria-label="Bulan berikutnya"
              className="grid h-8 w-8 place-items-center rounded-md border border-blue-200 bg-blue-50 text-blue-700 hover:bg-blue-100"
            >
              <Icon name="chevron_right" size={18} />
            </button>
          </div>
          <div className="mb-1 grid grid-cols-7 gap-1 text-center text-[10px] font-bold text-slate-400">
            {HARI_PEND.map((h) => (
              <div key={h}>{h}</div>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-1">
            {cells.map((ymdStr, i) => {
              if (!ymdStr) return <div key={`e-${i}`} />;
              const selected = ymdStr === value;
              const isToday = ymdStr === today;
              return (
                <button
                  key={ymdStr}
                  type="button"
                  onClick={() => {
                    onChange(ymdStr);
                    setOpen(false);
                  }}
                  className={cx(
                    "grid h-7 place-items-center rounded-md text-xs tabular-nums transition-colors",
                    selected
                      ? "bg-blue-600 font-bold text-white"
                      : isToday
                        ? "bg-yellow-100 font-bold text-slate-950 ring-1 ring-yellow-400"
                        : "font-medium text-slate-700 hover:bg-blue-50"
                  )}
                >
                  {Number(ymdStr.slice(8))}
                </button>
              );
            })}
          </div>
          <div className="mt-2 flex items-center justify-between border-t border-slate-100 pt-2">
            <button
              type="button"
              onClick={() => {
                onChange(today);
                setOpen(false);
              }}
              className="rounded-md border border-blue-200 bg-blue-50 px-2.5 py-1 text-[11px] font-bold text-blue-700"
            >
              Hari ini
            </button>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded-md bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-600"
            >
              Tutup
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function StatusPicker({ value, onChange }: { value: Status; onChange: (s: Status) => void }) {
  return (
    <div className="grid grid-cols-4 gap-1.5">
      {STATUSES.map((x) => (
        <button
          key={x}
          type="button"
          onClick={() => onChange(x)}
          aria-pressed={value === x}
          className={cx(
            "flex flex-col items-center gap-0.5 rounded-md border py-2 text-xs font-semibold transition-all duration-200 active:scale-95",
            value === x ? STATUS_TONE[x].on : "border-slate-200 bg-white text-slate-500 hover:bg-slate-50"
          )}
        >
          <Icon name={STATUS_ICON[x]} size={16} />
          {STATUS_LABEL[x]}
        </button>
      ))}
    </div>
  );
}

function StatusChip({ value, onChange }: { value: Status; onChange: (s: Status) => void }) {
  const [open, setOpen] = useState(false);
  const [up, setUp] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent | TouchEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("touchstart", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("touchstart", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  function toggle() {
    if (!open && ref.current) {
      const r = ref.current.getBoundingClientRect();
      setUp(window.innerHeight - r.bottom < 300);
    }
    setOpen((o) => !o);
  }

  return (
    <div ref={ref} className="relative shrink-0">
      <button
        type="button"
        onClick={toggle}
        aria-haspopup="listbox"
        aria-expanded={open}
        className={cx(
          "inline-flex min-w-[96px] items-center justify-between gap-1 rounded-md px-2.5 py-1.5 text-xs font-bold transition-all active:scale-95",
          STATUS_SOLID[value]
        )}
      >
        <span className="inline-flex items-center gap-1">
          <Icon name={STATUS_ICON[value]} size={14} />
          {STATUS_LABEL[value]}
        </span>
        <Icon name="expand_more" size={14} className={cx("transition-transform duration-200", open && "rotate-180")} />
      </button>

      {open && (
        <div
          role="listbox"
          className={cx(
            "guru-dropdown absolute right-0 z-40 w-40 rounded-lg border border-slate-200 bg-white p-1 shadow-[0_12px_30px_-4px_rgba(15,23,42,0.18)]",
            up ? "bottom-full mb-1.5" : "top-full mt-1.5"
          )}
        >
          {STATUSES.map((x) => {
            const on = x === value;
            return (
              <button
                key={x}
                type="button"
                role="option"
                aria-selected={on}
                onClick={() => {
                  setOpen(false);
                  if (!on) onChange(x);
                }}
                className={cx(
                  "flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-left text-xs transition-colors",
                  on ? cx("font-bold", STATUS_TONE[x].on) : cx("font-medium hover:bg-slate-50", STATUS_TONE[x].text)
                )}
              >
                <Icon name={STATUS_ICON[x]} size={15} />
                <span className="flex-1">{STATUS_LABEL[x]}</span>
                {on && <Icon name="check" size={14} />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

function Avatar() {
  return (
    <span className="grid h-8 w-8 shrink-0 place-items-center rounded-md bg-blue-50 text-blue-600">
      <Icon name="person" size={18} />
    </span>
  );
}

function Reveal({ show, children }: { show: boolean; children: ReactNode }) {
  const [settled, setSettled] = useState(false);
  useEffect(() => {
    if (!show) {
      setSettled(false);
      return;
    }
    const t = setTimeout(() => setSettled(true), 420);
    return () => clearTimeout(t);
  }, [show]);

  return (
    <div
      aria-hidden={!show}
      className={cx(
        "grid transition-[grid-template-rows,opacity,transform] duration-[420ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
        show ? cx("grid-rows-[1fr] opacity-100", !settled && "translate-y-0") : "pointer-events-none -translate-y-2 grid-rows-[0fr] opacity-0"
      )}
    >
      <div className={cx("min-h-0", settled ? "overflow-visible" : "overflow-hidden")}>
        <div className="pt-2.5">{children}</div>
      </div>
    </div>
  );
}

function LiveClassCard({
  r,
  finishing,
  onEdit,
  onFinish,
}: {
  r: Berjalan;
  finishing: boolean;
  onEdit: () => void;
  onFinish: () => void;
}) {
  const now = useNow(1000);
  const endMs = sesiTs(r.tanggal, r.jam_selesai).getTime();
  const remSec = Math.max(0, Math.floor((endMs - now.getTime()) / 1000));
  const mm = Math.floor(remSec / 60);
  const ss = remSec % 60;

  return (
    <div className="guru-rise rounded-xl border border-blue-200 bg-gradient-to-br from-blue-600 to-blue-700 p-4 text-white shadow-md">
      <div className="mb-2 flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-bold">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-yellow-300" />
          Sedang berjalan
        </span>
        <span className="font-mono text-xs font-bold tabular-nums text-blue-100">
          Sisa {String(mm).padStart(2, "0")}:{String(ss).padStart(2, "0")}
        </span>
      </div>
      <h3 className="text-base font-extrabold">{r.classes?.nama ?? "Kelas"}</h3>
      <p className="text-xs text-blue-100">
        {r.classes?.programs?.nama ?? "Program"} · {r.jam_mulai.slice(0, 5)}–{r.jam_selesai.slice(0, 5)} · {r.present_count} hadir
      </p>
      <div className="mt-3 grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={onEdit}
          className="inline-flex items-center justify-center gap-1 rounded-lg bg-white/15 py-2 text-xs font-bold text-white transition hover:bg-white/25"
        >
          <Icon name="edit_note" size={16} />
          Ubah absensi
        </button>
        <button
          type="button"
          disabled={finishing}
          onClick={onFinish}
          className="inline-flex items-center justify-center gap-1 rounded-lg bg-yellow-400 py-2 text-xs font-bold text-slate-950 transition hover:bg-amber-300 disabled:opacity-60"
        >
          <Icon name="stop_circle" size={16} />
          Selesaikan
        </button>
      </div>
    </div>
  );
}

function SelesaiCard({ b, onClose }: { b: Berhasil; onClose: () => void }) {
  return (
    <div className="guru-rise rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-emerald-900">
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-start gap-2">
          <Icon name="check_circle" size={18} className="mt-0.5 text-emerald-600" />
          <div>
            <p className="text-xs font-bold">
              {b.kelas} selesai ({b.mulai}–{b.selesai})
            </p>
            <p className="text-[11px] text-emerald-700">
              {b.hadir} siswa hadir · {b.durasiMenit} menit · Menunggu verifikasi admin
            </p>
          </div>
        </div>
        <button type="button" onClick={onClose} aria-label="Tutup" className="text-emerald-600 hover:text-emerald-800">
          <Icon name="close" size={16} />
        </button>
      </div>
    </div>
  );
}

/* ===========================
   KOMPONEN UTAMA DEMO
   =========================== */
export default function SmartClassDemo() {
  const now = useNow(30_000);
  const wib = nowWIB(now);

  // State awal terisi agar pengunjung bisa langsung mencoba fitur atau tekan Reset untuk mulai dari awal
  const [branchId, setBranchId] = useState("br-blora");
  const [programId, setProgramId] = useState("pr-reg-b");
  const [kelasId, setKelasId] = useState("cls-eng-b");
  const [tanggal, setTanggal] = useState(() => nowWIB().tanggal);
  const [mulai, setMulai] = useState(() => nowWIB().jam);
  const [durasi, setDurasi] = useState<number | null>(DURASI_DEFAULT);
  const [selesai, setSelesai] = useState(() => addMenit(nowWIB().jam, DURASI_DEFAULT));
  const [waktuManual, setWaktuManual] = useState(false);
  const [ubahWaktu, setUbahWaktu] = useState(false);
  const [status, setStatus] = useState<Record<string, Status>>({ "st-2": "izin" });
  const [selectedIds, setSelectedIds] = useState<string[]>(["st-1", "st-2", "st-3"]);
  const [pickOpen, setPickOpen] = useState(false);
  const [pickQ, setPickQ] = useState("");

  const [guests, setGuests] = useState<Guest[]>([]);
  const [gq, setGq] = useState("");

  const [foto, setFoto] = useState<CompressedWebp | null>(null);
  const [fotoBusy, setFotoBusy] = useState(false);
  const [fotoErr, setFotoErr] = useState<string | null>(null);
  const [tanpaFoto, setTanpaFoto] = useState(false);
  const [fotoAlasan, setFotoAlasan] = useState("");
  const kameraRef = useRef<HTMLInputElement | null>(null);
  const galeriRef = useRef<HTMLInputElement | null>(null);

  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [done, setDone] = useState<{ kelas: string; hadir: number; total: number; kondisi: Kondisi; selesai: string } | null>(null);

  const [running, setRunning] = useState<Berjalan[]>([]);
  const [attBySession, setAttBySession] = useState<Record<string, AttRow[]>>({});
  const [berhasil, setBerhasil] = useState<Berhasil[]>([]);
  const [confirmFin, setConfirmFin] = useState<Berjalan | null>(null);
  const [bentrok, setBentrok] = useState<Berjalan | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const [editFor, setEditFor] = useState<Berjalan | null>(null);
  const [att, setAtt] = useState<AttRow[]>([]);
  const [orig, setOrig] = useState<Record<string, { status: Status; catatan: string }>>({});
  const [egq, setEgq] = useState("");
  const [cancelFor, setCancelFor] = useState<Berjalan | null>(null);
  const [alasan, setAlasan] = useState("");

  const cabangUtama = useMemo(() => DUMMY_BRANCHES.filter((b) => b.utama), []);
  const cabangLain = useMemo(() => DUMMY_BRANCHES.filter((b) => !b.utama), []);
  const rows = useMemo(() => (branchId ? DUMMY_CLASSES[branchId] ?? [] : []), [branchId]);
  const siswa = useMemo(() => (kelasId ? DUMMY_ROSTERS[kelasId] ?? [] : []), [kelasId]);

  const programGroups = useMemo<PickGroup[]>(() => {
    const m = new Map<string, PickItem>();
    rows.forEach((r) => {
      if (!m.has(r.program_id)) {
        m.set(r.program_id, {
          id: r.program_id,
          nama: r.program_nama,
          sub: r.program_tipe !== "reguler" ? `${TIPE_BADGE[r.program_tipe]} · Pilih siswa dulu` : null,
        });
      }
    });
    return [{ items: Array.from(m.values()) }];
  }, [rows]);

  const kelasGroups = useMemo<PickGroup[]>(
    () => [
      {
        items: rows
          .filter((r) => r.program_id === programId)
          .map((r) => ({ id: r.class_id, nama: r.class_nama, sub: r.jadwal })),
      },
    ],
    [rows, programId]
  );

  const kelasRow = rows.find((r) => r.class_id === kelasId);
  const programTipe: ProgramTipe = kelasRow?.program_tipe ?? "reguler";
  const kelas = kelasRow
    ? { id: kelasRow.class_id, nama: kelasRow.class_nama, jadwal: kelasRow.jadwal, programNama: kelasRow.program_nama }
    : undefined;

  // Semua siswa di cabang/kelas lain untuk pencarian siswa tambahan (tamu)
  const allOtherStudents = useMemo<GuestRes[]>(() => {
    const out: GuestRes[] = [];
    Object.entries(DUMMY_CLASSES).forEach(([bId, clsList]) => {
      const brName = DUMMY_BRANCHES.find((b) => b.id === bId)?.nama ?? "";
      clsList.forEach((c) => {
        if (c.class_id === kelasId) return;
        (DUMMY_ROSTERS[c.class_id] ?? []).forEach((st) => {
          out.push({ id: st.id, nama: st.nama, tingkat: st.tingkat, branch_nama: brName, kelas: c.class_nama });
        });
      });
    });
    return out;
  }, [kelasId]);

  const gRes = useMemo(() => {
    const q = gq.trim().toLowerCase();
    if (!kelasId || q.length < 2) return [];
    return allOtherStudents.filter((r) => r.nama.toLowerCase().includes(q) && !guests.some((g) => g.id === r.id));
  }, [gq, kelasId, allOtherStudents, guests]);

  useEffect(() => {
    if (!kelasId || waktuManual) return;
    setTanggal(wib.tanggal);
    setMulai(wib.jam);
  }, [kelasId, waktuManual, wib.tanggal, wib.jam]);

  useEffect(() => {
    if (!kelasId || durasi == null || !mulai) return;
    setSelesai(addMenit(mulai, durasi));
  }, [kelasId, durasi, mulai]);

  function onSelectKelas(nextKelasId: string) {
    setKelasId(nextKelasId);
    setStatus({});
    setDone(null);
    setGuests([]);
    setGq("");
    const roster = DUMMY_ROSTERS[nextKelasId] ?? [];
    setSelectedIds(roster.slice(0, 3).map((s) => s.id));
    setPickOpen(false);
    setPickQ("");
    const w = nowWIB();
    setWaktuManual(false);
    setUbahWaktu(false);
    setTanggal(w.tanggal);
    setMulai(w.jam);
    setDurasi(DURASI_DEFAULT);
    setSelesai(addMenit(w.jam, DURASI_DEFAULT));
  }

  const selectedSet = useMemo(() => new Set(selectedIds), [selectedIds]);
  const activeSiswa = useMemo(() => siswa.filter((s) => selectedSet.has(s.id)), [siswa, selectedSet]);
  const filteredRoster = useMemo(() => {
    const t = pickQ.trim().toLowerCase();
    return t ? siswa.filter((s) => s.nama.toLowerCase().includes(t) || (s.tingkat ?? "").toLowerCase().includes(t)) : siswa;
  }, [siswa, pickQ]);

  function togglePickStudent(id: string) {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }

  function clearFoto() {
    setFoto((prev) => {
      if (prev) URL.revokeObjectURL(prev.previewUrl);
      return null;
    });
    setFotoErr(null);
    if (kameraRef.current) kameraRef.current.value = "";
    if (galeriRef.current) galeriRef.current.value = "";
  }

  async function onPickFoto(file: File | null | undefined) {
    if (!file) return;
    setFotoErr(null);
    setFotoBusy(true);
    try {
      const res = await compressToWebpMax(file);
      setFoto((prev) => {
        if (prev) URL.revokeObjectURL(prev.previewUrl);
        return res;
      });
      setTanpaFoto(false);
    } catch (e) {
      setFotoErr(e instanceof Error ? e.message : "Gagal memproses foto.");
    } finally {
      setFotoBusy(false);
    }
  }

  function useDemoFoto() {
    setFotoErr(null);
    setFoto((prev) => {
      if (prev) URL.revokeObjectURL(prev.previewUrl);
      return createSampleDemoPhoto();
    });
    setTanpaFoto(false);
  }

  const total = activeSiswa.length + guests.length;
  const alasanTrim = fotoAlasan.trim();
  const buktiSiap = Boolean((!tanpaFoto && foto && !fotoBusy) || (tanpaFoto && alasanTrim.length >= 5));
  const adaProgres = Boolean(programId || kelasId || guests.length > 0 || selectedIds.length > 0 || Object.keys(status).length > 0 || foto || tanpaFoto || alasanTrim.length > 0);

  function resetSesi() {
    setBranchId("");
    setProgramId("");
    setKelasId("");
    setStatus({});
    setGuests([]);
    setGq("");
    setSelectedIds([]);
    setPickOpen(false);
    setPickQ("");
    clearFoto();
    setTanpaFoto(false);
    setFotoAlasan("");
    setTanggal("");
    setMulai("");
    setSelesai("");
    setDurasi(null);
    setWaktuManual(false);
    setUbahWaktu(false);
    setErr(null);
    setNotice(null);
    setDone(null);
    setConfirmReset(false);
  }

  const hadir =
    activeSiswa.filter((s) => (status[s.id] ?? "hadir") === "hadir").length +
    guests.filter((g) => (status[g.id] ?? "hadir") === "hadir").length;

  const kondisi = kondisiSesi(tanggal, mulai, selesai, now);
  const telatMenit = tanggal && mulai ? Math.max(0, Math.round((now.getTime() - sesiTs(tanggal, mulai).getTime()) / 60000)) : 0;

  const cariBentrok = useCallback((): Berjalan | null => {
    if (!tanggal || !mulai || !selesai) return null;
    const s = sesiTs(tanggal, mulai).getTime();
    const e = sesiTs(tanggal, selesai).getTime();
    if (!(e > s)) return null;
    return (
      running.find((r) => {
        const rs = sesiTs(r.tanggal, r.jam_mulai).getTime();
        const re = sesiTs(r.tanggal, r.jam_selesai).getTime();
        return s < re && e > rs;
      }) ?? null
    );
  }, [tanggal, mulai, selesai, running]);

  const bentrokAda = cariBentrok();
  const mulaiSekarang = !waktuManual;
  const menitLagi = tanggal && mulai ? Math.ceil((sesiTs(tanggal, mulai).getTime() - now.getTime()) / 60000) : 0;
  const segera = (kondisi === "tepat" || kondisi === "belum_mulai") && menitLagi > 0;

  const canSave = Boolean(
    kelas && total > 0 && buktiSiap && (kondisi === "tepat" || kondisi === "belum_mulai" || kondisi === "terlambat_buka" || kondisi === "susulan")
  );

  const banner: Record<"segera" | "tepat" | "terlambat_buka" | "susulan" | "belum_mulai", { icon: string; cls: string; title: string; text: string }> = {
    segera: {
      icon: "hourglass_top",
      cls: "bg-slate-100 text-slate-700",
      title: "Kelas segera dimulai",
      text: `Mulai pukul ${mulai} (${menitLagi >= 60 ? `${Math.floor(menitLagi / 60)} jam ${menitLagi % 60} menit` : `${menitLagi} menit`} lagi). Kelas otomatis berjalan saat jam tiba.`,
    },
    tepat: {
      icon: "play_circle",
      cls: "bg-emerald-50 text-emerald-800 border border-emerald-200",
      title: "Kelas sedang berjalan",
      text: `Absensi tersimpan. Kelas berjalan sampai ${selesai}, lalu menunggu verifikasi admin.`,
    },
    terlambat_buka: {
      icon: "schedule",
      cls: "bg-amber-50 text-amber-800 border border-amber-200",
      title: "Absen dibuka terlambat",
      text: `Telat ${telatMenit} menit. Absensi tetap tersimpan dan ditandai terlambat.`,
    },
    susulan: {
      icon: "schedule",
      cls: "bg-amber-50 text-amber-800 border border-amber-200",
      title: "Input susulan",
      text: "Jam kelas sudah lewat. Absensi tersimpan sebagai susulan dan ditandai untuk admin.",
    },
    belum_mulai: {
      icon: "hourglass_top",
      cls: "bg-rose-50 text-rose-800 border border-rose-200",
      title: "Belum waktunya",
      text: `Absen baru bisa dibuka maksimal ${TOLERANSI_MENIT} menit sebelum jam mulai.`,
    },
  };

  const bannerKey: keyof typeof banner | null = segera
    ? "segera"
    : kondisi === "tepat" || kondisi === "terlambat_buka" || kondisi === "susulan" || kondisi === "belum_mulai"
      ? kondisi
      : null;

  function save() {
    if (!kelas) return;
    const k = kondisiSesi(tanggal, mulai, selesai, new Date());
    if (k === "invalid" || k === "kosong") return setErr("Lengkapi jam mulai dan jam selesai dengan benar.");
    if (!tanpaFoto && !foto) return setErr("Wajib unggah foto bukti absensi, atau centang opsi kendala dan isi alasannya.");
    if (tanpaFoto && alasanTrim.length < 5) return setErr("Isi alasan tidak bisa upload foto (minimal 5 karakter).");

    const b = cariBentrok();
    if (b) {
      setErr(null);
      setBentrok(b);
      return;
    }

    setSaving(true);
    setErr(null);
    setDone(null);
    setNotice(null);

    const sessionId = `demo-sesi-${Date.now()}`;
    const newSession: Berjalan = {
      id: sessionId,
      class_id: kelas.id,
      tanggal,
      jam_mulai: `${mulai}:00`,
      jam_selesai: `${selesai}:00`,
      present_count: hadir,
      input_terlambat: k === "susulan" || k === "terlambat_buka",
      classes: { nama: kelas.nama, programs: { nama: kelas.programNama } },
    };

    const rowsSaved: AttRow[] = [
      ...activeSiswa.map((s) => ({
        student_id: s.id,
        nama: s.nama,
        status: status[s.id] ?? "hadir",
        catatan: "",
        is_guest: false,
        asal: "",
      })),
      ...guests.map((g) => ({
        student_id: g.id,
        nama: g.nama,
        status: status[g.id] ?? "hadir",
        catatan: "",
        is_guest: true,
        asal: g.asal,
      })),
    ];

    setAttBySession((prev) => ({ ...prev, [sessionId]: rowsSaved }));
    setRunning((prev) => [newSession, ...prev]);
    setSaving(false);
    setDone({ kelas: kelas.nama, hadir, total, kondisi: k, selesai });
    setKelasId("");
    setStatus({});
    setSelectedIds([]);
    setPickOpen(false);
    setPickQ("");
    clearFoto();
    setTanpaFoto(false);
    setFotoAlasan("");
    setTanggal("");
    setMulai("");
    setSelesai("");
    setDurasi(null);
    setWaktuManual(false);
    setUbahWaktu(false);
  }

  function doFinish(r: Berjalan) {
    const startMs = sesiTs(r.tanggal, r.jam_mulai).getTime();
    const endMs = sesiTs(r.tanggal, r.jam_selesai).getTime();
    const akhirMs = Math.min(Date.now(), endMs);
    setBerhasil((p) => [
      ...p,
      {
        id: r.id,
        kelas: r.classes?.nama ?? "Kelas",
        program: r.classes?.programs?.nama ?? null,
        mulai: r.jam_mulai.slice(0, 5),
        selesai: nowWIB(new Date(akhirMs)).jam,
        durasiMenit: Math.max(1, Math.round((akhirMs - startMs) / 60000)),
        hadir: r.present_count,
      },
    ]);
    setRunning((prev) => prev.filter((x) => x.id !== r.id));
  }

  const dirtyOf = (a: AttRow) => {
    const o = orig[a.student_id];
    return !o || o.status !== a.status || o.catatan.trim() !== a.catatan.trim();
  };
  const pending = att.filter((a) => a.isNew || dirtyOf(a)).length;
  const hadirEdit = att.filter((a) => a.status === "hadir").length;
  const egHasil = useMemo(() => {
    const q = egq.trim().toLowerCase();
    if (!editFor || q.length < 2) return [];
    return allOtherStudents.filter((r) => r.nama.toLowerCase().includes(q) && !att.some((a) => a.student_id === r.id));
  }, [egq, editFor, allOtherStudents, att]);

  function bukaEdit(r: Berjalan) {
    setNotice(null);
    setEgq("");
    const rowsEdit = (attBySession[r.id] ?? []).map((x) => ({ ...x }));
    const o: Record<string, { status: Status; catatan: string }> = {};
    rowsEdit.forEach((a) => {
      o[a.student_id] = { status: a.status, catatan: a.catatan };
    });
    setAtt(rowsEdit);
    setOrig(o);
    setEditFor(r);
  }

  function simpanEdit() {
    if (!editFor) return;
    const cleaned = att.map((a) => ({ ...a, isNew: false }));
    setAttBySession((prev) => ({ ...prev, [editFor.id]: cleaned }));
    setRunning((prev) => prev.map((x) => (x.id === editFor.id ? { ...x, present_count: hadirEdit } : x)));
    setEditFor(null);
    setDone(null);
    setNotice('Absensi diperbarui dan ditandai "Diedit" untuk admin.');
  }

  function batalkanSesi() {
    if (!cancelFor) return;
    setRunning((prev) => prev.filter((x) => x.id !== cancelFor.id));
    setCancelFor(null);
    setEditFor(null);
    setAlasan("");
    setDone(null);
    setNotice('Kelas dibatalkan. Sesi tetap tercatat berstatus "Dibatalkan" dan tidak dihitung gaji.');
  }

  const labelSimpan = saving
    ? "Menyimpan…"
    : kondisi === "susulan"
      ? "Simpan absensi susulan"
      : kondisi === "terlambat_buka"
        ? "Simpan (kelas berjalan)"
        : segera
          ? "Simpan absensi (segera dimulai)"
          : kondisi === "tepat"
            ? "Mulai mengajar & simpan absensi"
            : "Simpan absensi";

  return (
    <div className="mx-auto w-full max-w-[460px] overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 shadow-sm">
      <style>{`
        @keyframes guruRise { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: none; } }
        @keyframes guruDrop { from { opacity: 0; transform: translateY(-6px); } to { opacity: 1; transform: none; } }
        @keyframes guruFade { from { opacity: 0; } to { opacity: 1; } }
        .guru-rise { animation: guruRise 0.28s cubic-bezier(0.22,1,0.36,1) both; animation-delay: var(--d, 0ms); }
        .guru-dropdown { animation: guruDrop 0.2s cubic-bezier(0.22,1,0.36,1) both; }
        .guru-backdrop { animation: guruFade 0.18s ease both; }
        .guru-sheet { animation: guruRise 0.24s cubic-bezier(0.22,1,0.36,1) both; }
      `}</style>

      {/* Header Mode Pengajar */}
      <div className="flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3">
        <div className="flex items-center gap-2.5">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-blue-600 text-xs font-extrabold text-white">SC</span>
          <div>
            <h3 className="text-sm font-extrabold text-slate-900">Absen</h3>
            <p className="text-[11px] text-slate-500">Pilih kelas, cek jam, simpan</p>
          </div>
        </div>
        <span className="rounded-full bg-blue-50 px-2.5 py-1 text-[10px] font-bold text-blue-700">Mode Pengajar</span>
      </div>

      {/* Body Scrollable */}
      <div className="relative max-h-[520px] overflow-y-auto px-3.5 py-3.5">
        <div className="flex flex-col gap-3">
          {done && (
            <div role="status" className="guru-rise flex items-start gap-2 rounded-xl border border-blue-200 bg-blue-50 p-3 text-xs font-medium text-blue-900">
              <Icon name="check_circle" size={16} className="mt-px text-blue-600" />
              <span className="min-w-0 flex-1">
                {done.kondisi === "susulan"
                  ? `Absensi susulan ${done.kelas} tersimpan, ${done.hadir}/${done.total} hadir. Menunggu verifikasi admin.`
                  : `Absensi ${done.kelas} tersimpan, ${done.hadir}/${done.total} hadir. Kelas berjalan sampai jam ${done.selesai}.`}
              </span>
              <button type="button" onClick={() => setDone(null)} aria-label="Tutup pesan" className="shrink-0 text-blue-600">
                <Icon name="close" size={15} />
              </button>
            </div>
          )}
          {notice && (
            <div role="status" className="guru-rise flex items-start gap-2 rounded-xl border border-blue-200 bg-blue-50 p-3 text-xs font-medium text-blue-900">
              <Icon name="check_circle" size={16} className="mt-px text-blue-600" />
              <span className="min-w-0 flex-1">{notice}</span>
              <button type="button" onClick={() => setNotice(null)} aria-label="Tutup pesan" className="shrink-0 text-blue-600">
                <Icon name="close" size={15} />
              </button>
            </div>
          )}
          {err && (
            <p role="alert" className="guru-rise flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-semibold text-rose-800">
              <Icon name="error" size={16} className="mt-px text-rose-600" />
              <span>{err}</span>
            </p>
          )}

          {berhasil.map((b) => (
            <SelesaiCard key={b.id} b={b} onClose={() => setBerhasil((p) => p.filter((x) => x.id !== b.id))} />
          ))}

          {running.map((r) => (
            <LiveClassCard key={r.id} r={r} finishing={false} onEdit={() => bukaEdit(r)} onFinish={() => setConfirmFin(r)} />
          ))}

          <Card
            icon="apartment"
            title="Cabang, program & kelas"
            step={1}
            delay={0}
            right={
              adaProgres ? (
                <button type="button" onClick={() => setConfirmReset(true)} className={cx(btnSm, "inline-flex items-center gap-1")}>
                  <Icon name="restart_alt" size={14} />
                  Reset
                </button>
              ) : undefined
            }
          >
            <div className="flex flex-col">
              <PickSelect
                icon="apartment"
                label="Cabang"
                placeholder="Pilih cabang"
                markIcon="location_on"
                value={branchId}
                groups={[
                  { label: "Cabang utama", items: cabangUtama },
                  { label: "Cabang lain", items: cabangLain },
                ]}
                onChange={(v) => {
                  setBranchId(v);
                  setProgramId("");
                  setKelasId("");
                  setStatus({});
                  setSelectedIds([]);
                  setDone(null);
                }}
              />
              <Reveal show={Boolean(branchId)}>
                <PickSelect
                  icon="category"
                  label="Program"
                  value={programId}
                  disabled={!branchId}
                  placeholder="Pilih program"
                  groups={programGroups}
                  onChange={(v) => {
                    setProgramId(v);
                    setKelasId("");
                    setStatus({});
                    setSelectedIds([]);
                    setDone(null);
                  }}
                />
              </Reveal>
              <Reveal show={Boolean(programId)}>
                <PickSelect
                  icon="menu_book"
                  label="Kelas"
                  value={kelasId}
                  disabled={!branchId || !programId}
                  placeholder="Pilih kelas"
                  groups={kelasGroups}
                  onChange={onSelectKelas}
                />
              </Reveal>
            </div>
          </Card>

          {kelas && (
            <>
              <Card
                icon="event"
                title="Waktu sesi"
                step={2}
                delay={40}
                right={<LiveClock />}
                hint="Jam mulai ikut jam sekarang. Ketuk Ubah untuk atur manual. Jam selesai terisi otomatis dari lama kelas."
              >
                <div className="flex flex-col gap-3">
                  <div className="rounded-xl border border-blue-100 bg-blue-50/45 p-3">
                    <div className="mb-2.5 flex items-center justify-between gap-2">
                      <span className="flex min-w-0 items-center gap-2 text-xs font-semibold text-slate-800">
                        <span className="grid h-6 w-6 shrink-0 place-items-center rounded-md bg-blue-600 text-white">
                          <Icon name="calendar_month" size={14} />
                        </span>
                        <span className="truncate">
                          {tanggal ? (tanggal === wib.tanggal ? `Hari ini · ${fmtTgl(tanggal)}` : fmtTgl(tanggal)) : "Tanggal belum diisi"}
                        </span>
                      </span>
                      <button
                        type="button"
                        onClick={() => setUbahWaktu((o) => !o)}
                        className="inline-flex shrink-0 items-center gap-1 rounded-md border border-blue-200 bg-white px-2.5 py-1 text-xs font-bold text-blue-700 hover:bg-blue-50"
                      >
                        <Icon name={ubahWaktu ? "expand_less" : "edit"} size={13} />
                        {ubahWaktu ? "Tutup" : "Ubah"}
                      </button>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div className="rounded-lg border border-slate-200/80 bg-white p-2.5">
                        <p className="text-[11px] font-semibold text-slate-400">Mulai</p>
                        <p className="mt-0.5 text-2xl font-extrabold text-blue-600 tabular-nums">{mulai || "--:--"}</p>
                      </div>
                      <div className="rounded-lg border border-slate-200/80 bg-white p-2.5">
                        <p className="text-[11px] font-semibold text-slate-400">Selesai</p>
                        <p className="mt-0.5 text-2xl font-extrabold text-slate-900 tabular-nums">{selesai || "--:--"}</p>
                      </div>
                    </div>

                    <div className="mt-2 flex items-center justify-center gap-1.5 rounded-lg bg-yellow-400 py-1.5 text-xs font-bold text-slate-950">
                      <Icon name="timer" size={15} />
                      {menitAntara(mulai, selesai) != null ? fmtDurasi(menitAntara(mulai, selesai)!) : "Durasi belum diatur"}
                    </div>
                  </div>

                  <div>
                    <p className="mb-1.5 flex items-center gap-1 text-xs font-semibold text-slate-500">
                      <Icon name="hourglass_top" size={13} />
                      Lama kelas
                    </p>
                    <div className="grid grid-cols-3 gap-2">
                      {DURASI_CEPAT.map((m) => {
                        const on = durasi === m;
                        return (
                          <button
                            key={m}
                            type="button"
                            disabled={!mulai}
                            onClick={() => {
                              if (on) {
                                setDurasi(null);
                                setSelesai("");
                              } else setDurasi(m);
                            }}
                            className={cx(
                              "flex flex-col items-center rounded-lg border py-1.5 leading-tight transition active:scale-95",
                              on ? "border-blue-600 bg-blue-600 text-white shadow-sm" : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-blue-50/50"
                            )}
                          >
                            <span className="text-sm font-bold tabular-nums">{m}</span>
                            <span className="text-[10px] font-medium">menit</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {ubahWaktu && (
                    <div className="guru-dropdown flex flex-col gap-2.5 rounded-lg border border-dashed border-blue-200 bg-blue-50/30 p-3">
                      <DatePicker
                        label="Tanggal"
                        value={tanggal}
                        today={wib.tanggal}
                        onChange={(v) => {
                          setWaktuManual(true);
                          setTanggal(v);
                        }}
                      />
                      <div className="grid grid-cols-2 gap-2">
                        <TimePicker
                          label="Jam mulai"
                          icon="play_circle"
                          value={mulai}
                          align="left"
                          onChange={(v) => {
                            setWaktuManual(true);
                            setMulai(v);
                          }}
                        />
                        <TimePicker
                          label="Jam selesai"
                          icon="stop_circle"
                          value={selesai}
                          align="right"
                          onChange={(v) => {
                            setWaktuManual(true);
                            setDurasi(null);
                            setSelesai(v);
                          }}
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          const w = nowWIB();
                          setWaktuManual(false);
                          setTanggal(w.tanggal);
                          setMulai(w.jam);
                        }}
                        className={cx(toggleCls(mulaiSekarang), "inline-flex w-fit items-center gap-1")}
                      >
                        <Icon name={mulaiSekarang ? "sync" : "bolt"} size={13} />
                        {mulaiSekarang ? "Mulai sekarang (ikut jam)" : "Mulai sekarang"}
                      </button>
                    </div>
                  )}

                  {kondisi === "invalid" && (
                    <p className="flex items-center gap-1.5 rounded-lg bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700">
                      <Icon name="error" size={15} />
                      Jam selesai harus setelah jam mulai.
                    </p>
                  )}
                  {bentrokAda && (
                    <div className="flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 p-2.5 text-xs text-rose-800">
                      <Icon name="event_busy" size={16} className="mt-px text-rose-600" />
                      <span>
                        <b className="block font-bold">Jam bertumpuk</b>
                        Masih ada kelas {bentrokAda.classes?.nama ?? ""} ({bentrokAda.jam_mulai.slice(0, 5)}–{bentrokAda.jam_selesai.slice(0, 5)}) berjalan.
                      </span>
                    </div>
                  )}
                  {!bentrokAda && bannerKey && (
                    <div className={cx("flex items-start gap-2 rounded-lg p-2.5 text-xs font-medium", banner[bannerKey].cls)}>
                      <Icon name={banner[bannerKey].icon} size={16} className="mt-px" />
                      <span>
                        <b className="block font-bold">{banner[bannerKey].title}</b>
                        {banner[bannerKey].text}
                      </span>
                    </div>
                  )}
                </div>
              </Card>

              <Card
                icon="groups"
                step={3}
                delay={80}
                title={`Pilih & absen siswa (${activeSiswa.length}/${siswa.length})`}
                hint="Pilih siswa yang diajar di sesi ini terlebih dahulu, lalu atur status kehadirannya."
                right={
                  activeSiswa.length > 0 ? (
                    <button type="button" onClick={() => setStatus({})} className={cx(btnSm, "inline-flex items-center gap-1")}>
                      <Icon name="done_all" size={14} />
                      Semua hadir
                    </button>
                  ) : undefined
                }
              >
                <div className="flex flex-col gap-2.5">
                  <div className="flex items-start gap-2 rounded-lg border border-blue-200 bg-blue-50/70 px-3 py-2 text-xs text-blue-900">
                    <Icon name="person_check" size={16} className="mt-px text-blue-600" />
                    <span>
                      Program <b>{TIPE_BADGE[programTipe]}</b>: pilih dulu siswa yang ingin diabsen pada sesi ini.
                    </span>
                  </div>

                  <div>
                    <button
                      type="button"
                      aria-expanded={pickOpen}
                      onClick={() => setPickOpen((o) => !o)}
                      className={cx(sel, "relative flex items-center justify-between text-left", pickOpen && "border-blue-600 ring-2 ring-blue-600/15")}
                    >
                      <Icon name="checklist" className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-blue-600" />
                      <span className={cx("truncate pr-2 text-xs sm:text-sm", activeSiswa.length === 0 && "font-normal text-slate-400")}>
                        {activeSiswa.length === 0
                          ? `Pilih siswa (${siswa.length} terdaftar)`
                          : `${activeSiswa.length} dari ${siswa.length} siswa dipilih · Ketuk ubah`}
                      </span>
                      <Icon name="expand_more" size={18} className={cx("shrink-0 text-slate-400 transition-transform", pickOpen && "rotate-180 text-blue-600")} />
                    </button>

                    {pickOpen && (
                      <div className="guru-dropdown mt-2 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
                        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 bg-slate-50/80 px-3 py-2">
                          <span className="text-xs font-bold text-slate-700">Daftar siswa ({selectedIds.length} dipilih)</span>
                          <div className="flex items-center gap-1.5">
                            {activeSiswa.length < siswa.length && (
                              <button
                                type="button"
                                onClick={() => setSelectedIds(siswa.map((s) => s.id))}
                                className="rounded-md border border-blue-200 bg-blue-50 px-2 py-1 text-[11px] font-bold text-blue-700"
                              >
                                Pilih semua
                              </button>
                            )}
                            {selectedIds.length > 0 && (
                              <button
                                type="button"
                                onClick={() => setSelectedIds([])}
                                className="rounded-md border border-slate-200 bg-white px-2 py-1 text-[11px] font-semibold text-slate-600"
                              >
                                Kosongkan
                              </button>
                            )}
                          </div>
                        </div>

                        {siswa.length > 4 && (
                          <div className="border-b border-slate-100 p-2">
                            <div className="relative">
                              <Icon name="search" size={16} className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
                              <input
                                value={pickQ}
                                onChange={(e) => setPickQ(e.target.value)}
                                placeholder="Cari nama siswa…"
                                className="w-full rounded-lg border border-slate-200 bg-white py-1.5 pl-8 pr-7 text-xs outline-none focus:border-blue-600"
                              />
                            </div>
                          </div>
                        )}

                        <div className="max-h-48 divide-y divide-slate-100 overflow-y-auto">
                          {filteredRoster.map((s) => {
                            const on = selectedSet.has(s.id);
                            return (
                              <button
                                key={s.id}
                                type="button"
                                onClick={() => togglePickStudent(s.id)}
                                className={cx("flex w-full items-center gap-2.5 px-3 py-2 text-left transition-colors", on ? "bg-blue-50/70" : "hover:bg-slate-50")}
                              >
                                <span
                                  className={cx(
                                    "grid h-4 w-4 shrink-0 place-items-center rounded border",
                                    on ? "border-blue-600 bg-blue-600 text-white" : "border-slate-300 bg-white"
                                  )}
                                >
                                  {on && <Icon name="check" size={12} />}
                                </span>
                                <span className="min-w-0 flex-1">
                                  <span className={cx("block truncate text-xs sm:text-sm", on ? "font-bold text-blue-900" : "font-medium text-slate-900")}>
                                    {s.nama}
                                  </span>
                                  {s.tingkat && <span className="block truncate text-[11px] text-slate-500">{s.tingkat}</span>}
                                </span>
                              </button>
                            );
                          })}
                        </div>

                        <div className="border-t border-slate-100 bg-slate-50/80 p-2">
                          <button
                            type="button"
                            onClick={() => setPickOpen(false)}
                            className="w-full rounded-lg bg-blue-600 py-1.5 text-xs font-bold text-white"
                          >
                            {activeSiswa.length > 0 ? `Lanjut absen (${activeSiswa.length} siswa)` : "Tutup daftar"}
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  {activeSiswa.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50/70 px-3 py-4 text-center">
                      <p className="text-xs font-medium text-slate-500">Belum ada siswa dipilih.</p>
                      <button
                        type="button"
                        onClick={() => setPickOpen(true)}
                        className="mt-2 inline-flex items-center gap-1 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-bold text-white"
                      >
                        <Icon name="checklist" size={14} />
                        Pilih siswa sekarang
                      </button>
                    </div>
                  ) : (
                    <div className="flex flex-col gap-2">
                      {activeSiswa.map((s, i) => {
                        const cur = status[s.id] ?? "hadir";
                        return (
                          <div key={s.id} className={cx("flex items-center gap-2 rounded-lg border px-2.5 py-2 transition-colors", STATUS_ROW[cur])}>
                            <span className="grid h-6 w-6 shrink-0 place-items-center rounded bg-yellow-400 text-xs font-bold tabular-nums text-slate-950">
                              {i + 1}
                            </span>
                            <span className="min-w-0 flex-1">
                              <span className="block truncate text-xs font-semibold text-slate-900 sm:text-sm">{s.nama}</span>
                              {s.tingkat && <span className="block truncate text-[11px] text-slate-500">{s.tingkat}</span>}
                            </span>
                            <StatusChip value={cur} onChange={(x) => setStatus((p) => ({ ...p, [s.id]: x }))} />
                            <button
                              type="button"
                              onClick={() => togglePickStudent(s.id)}
                              aria-label={`Keluarkan ${s.nama}`}
                              className="grid h-7 w-7 shrink-0 place-items-center rounded-md text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                            >
                              <Icon name="close" size={15} />
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </Card>

              <Card
                icon="person_add"
                title="Siswa tambahan (opsional)"
                step={4}
                delay={120}
                dashed
                hint="Cari siswa dari cabang/kelas lain (mis. Dimas, Kirana, Agra) yang ikut hadir hari ini."
              >
                <div className="relative">
                  <Icon name="search" className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-blue-600" />
                  <input className={cx(sel, "!pr-9")} placeholder="Ketik nama (mis. Dimas, Agra)…" value={gq} onChange={(e) => setGq(e.target.value)} />
                  {gq && (
                    <button
                      type="button"
                      onClick={() => setGq("")}
                      aria-label="Hapus pencarian"
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                    >
                      <Icon name="close" size={16} />
                    </button>
                  )}
                </div>
                {gRes.length > 0 && (
                  <div className="mt-2 overflow-hidden rounded-lg border border-slate-200 bg-white">
                    {gRes.map((r) => (
                      <button
                        key={r.id}
                        type="button"
                        onClick={() => {
                          setGuests((p) => [...p, { id: r.id, nama: r.nama, tingkat: r.tingkat, asal: asalTxt(r) }]);
                          setGq("");
                        }}
                        className="flex w-full items-center gap-2 border-b border-slate-100 px-3 py-2 text-left last:border-0 hover:bg-blue-50/50"
                      >
                        <Avatar />
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-xs font-semibold text-slate-900">{r.nama}</span>
                          <span className="block truncate text-[11px] text-slate-500">{asalTxt(r)}</span>
                        </span>
                        <Icon name="add_circle" size={18} className="text-blue-600" />
                      </button>
                    ))}
                  </div>
                )}
                {guests.length > 0 && (
                  <div className="mt-2 overflow-hidden rounded-lg border border-slate-200 bg-white">
                    {guests.map((g, i) => {
                      const cur = status[g.id] ?? "hadir";
                      return (
                        <div key={g.id} className="flex items-center gap-2 border-b border-slate-100 px-2.5 py-2 last:border-0">
                          <span className="w-5 shrink-0 text-center text-xs font-bold tabular-nums text-slate-400">{activeSiswa.length + i + 1}</span>
                          <Avatar />
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-xs font-semibold text-slate-900">{g.nama}</span>
                            <span className="block truncate text-[11px] text-slate-500">Tambahan, {g.asal}</span>
                          </span>
                          <StatusChip value={cur} onChange={(x) => setStatus((p) => ({ ...p, [g.id]: x }))} />
                          <button
                            type="button"
                            onClick={() => setGuests((p) => p.filter((x) => x.id !== g.id))}
                            className="grid h-7 w-7 shrink-0 place-items-center rounded-md text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                          >
                            <Icon name="close" size={15} />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </Card>

              <Card
                icon="photo_camera"
                title="Foto bukti absensi (wajib)"
                step={5}
                delay={160}
                hint="Unggah foto suasana kelas / pakai foto contoh demo untuk mencoba simpan absensi."
              >
                <input ref={kameraRef} type="file" accept="image/*" capture="environment" className="hidden" onChange={(e) => onPickFoto(e.target.files?.[0])} />
                <input ref={galeriRef} type="file" accept="image/*" className="hidden" onChange={(e) => onPickFoto(e.target.files?.[0])} />

                {!tanpaFoto && (
                  <div className="flex flex-col gap-2">
                    {fotoBusy && (
                      <div className="rounded-xl border border-blue-200 bg-blue-50/70 px-4 py-5 text-center text-xs font-semibold text-blue-700">
                        Mengompres foto ke WebP (≤ 10 KB)…
                      </div>
                    )}
                    {!fotoBusy && !foto && (
                      <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50/70 p-3.5 text-center">
                        <p className="text-xs font-semibold text-slate-700">Belum ada foto bukti absensi</p>
                        <p className="mt-0.5 text-[11px] text-slate-500">Otomatis dikompres ke WebP ≤ 10 KB</p>
                        <div className="mt-2.5 grid grid-cols-2 gap-2">
                          <button
                            type="button"
                            onClick={() => kameraRef.current?.click()}
                            className="inline-flex items-center justify-center gap-1 rounded-lg bg-blue-600 px-2.5 py-2 text-xs font-bold text-white"
                          >
                            <Icon name="photo_camera" size={15} />
                            Ambil foto
                          </button>
                          <button
                            type="button"
                            onClick={() => galeriRef.current?.click()}
                            className="inline-flex items-center justify-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs font-bold text-slate-700"
                          >
                            <Icon name="photo_library" size={15} />
                            Pilih galeri
                          </button>
                        </div>
                        <button
                          type="button"
                          onClick={useDemoFoto}
                          className="mt-2 w-full rounded-lg border border-blue-200 bg-blue-50 py-1.5 text-[11px] font-bold text-blue-700 hover:bg-blue-100"
                        >
                          ✨ Pakai foto contoh (Demo instan)
                        </button>
                      </div>
                    )}

                    {!fotoBusy && foto && (
                      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
                        <div className="flex max-h-40 items-center justify-center bg-slate-100">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={foto.previewUrl} alt="Pratinjau foto absensi" className="max-h-40 w-full object-contain" />
                        </div>
                        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 bg-slate-50/80 px-2.5 py-2">
                          <span className="inline-flex items-center gap-1 rounded border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                            <Icon name="check_circle" size={12} />
                            WebP · {fmtBytes(foto.size)}
                          </span>
                          <div className="flex items-center gap-1.5">
                            <button type="button" onClick={() => galeriRef.current?.click()} className={btnSm}>
                              Ganti
                            </button>
                            <button type="button" onClick={clearFoto} className={cx(btnSm, "border-rose-200 text-rose-600")}>
                              Hapus
                            </button>
                          </div>
                        </div>
                      </div>
                    )}

                    {fotoErr && <p className="rounded-lg bg-rose-50 p-2 text-xs font-semibold text-rose-700">{fotoErr}</p>}
                  </div>
                )}

                <div className={cx(!tanpaFoto && "mt-2.5 border-t border-slate-100 pt-2.5")}>
                  <label className="flex cursor-pointer items-start gap-2 rounded-lg border border-slate-200 bg-slate-50/70 px-2.5 py-2 text-xs">
                    <input
                      type="checkbox"
                      checked={tanpaFoto}
                      onChange={(e) => {
                        setTanpaFoto(e.target.checked);
                        if (e.target.checked) setFotoErr(null);
                      }}
                      className="mt-0.5 h-3.5 w-3.5 rounded border-slate-300 text-blue-600"
                    />
                    <span>
                      <span className="block font-bold text-slate-800">Tidak bisa upload foto (ada kendala)</span>
                      <span className="block text-[11px] text-slate-500">Aktifkan hanya jika upload gagal, lalu isi alasan.</span>
                    </span>
                  </label>

                  {tanpaFoto && (
                    <div className="guru-dropdown mt-2 rounded-xl border border-amber-200 bg-amber-50/70 p-2.5">
                      <div className="mb-1.5 flex items-center justify-between text-[11px] font-bold text-amber-900">
                        <span>Alasan kendala (wajib)</span>
                        <span>{alasanTrim.length}/300</span>
                      </div>
                      <div className="mb-2 flex flex-wrap gap-1">
                        {["Kamera HP bermasalah", "Sinyal internet tidak stabil"].map((preset) => (
                          <button
                            key={preset}
                            type="button"
                            onClick={() => setFotoAlasan(preset)}
                            className="rounded border border-amber-300 bg-white px-2 py-0.5 text-[10px] font-semibold text-amber-900"
                          >
                            {preset}
                          </button>
                        ))}
                      </div>
                      <textarea
                        rows={2}
                        maxLength={300}
                        value={fotoAlasan}
                        onChange={(e) => setFotoAlasan(e.target.value)}
                        placeholder="Tuliskan alasan minimal 5 karakter…"
                        className="w-full rounded-lg border border-amber-300 bg-white px-2.5 py-1.5 text-xs outline-none focus:border-blue-600"
                      />
                    </div>
                  )}
                </div>
              </Card>
            </>
          )}
        </div>
      </div>

      {/* Ringkasan & Tombol Simpan Sticky di Bawah Frame Demo */}
      {kelas && total > 0 && !editFor && (
        <div className="border-t border-slate-200 bg-white p-3">
          <div className="mb-1.5 flex items-center justify-between text-xs font-medium text-slate-500">
            <span className="inline-flex items-center gap-1">
              <Icon name="how_to_reg" size={15} className="text-blue-600" />
              Siswa hadir
            </span>
            <b className="text-sm font-bold text-slate-900 tabular-nums">
              {hadir} / {total}
            </b>
          </div>
          {!buktiSiap && (
            <p className="mb-2 rounded-lg bg-amber-50 px-2.5 py-1.5 text-[11px] font-semibold text-amber-800">
              {tanpaFoto ? "Isi alasan kendala foto (min. 5 karakter) di langkah 5." : "Unggah atau klik 'Pakai foto contoh' di langkah 5 untuk menyimpan."}
            </p>
          )}
          <button disabled={!canSave || saving} onClick={save} className={cx(btnPrimaryLg, "flex w-full items-center justify-center gap-1.5 py-2.5")}>
            <Icon name={kondisi === "tepat" ? "play_circle" : "save"} size={17} />
            {labelSimpan}
          </button>
        </div>
      )}

      {/* Modal Ubah Absensi */}
      {editFor && (
        <Modal
          variant="sheet"
          icon="edit_note"
          tone="blue"
          title="Ubah absensi"
          cols={3}
          onClose={() => setEditFor(null)}
          footer={
            <>
              <button type="button" onClick={() => setEditFor(null)} className={cx(btnLg, "text-xs")}>
                Batal
              </button>
              <button
                type="button"
                onClick={() => {
                  setAlasan("");
                  setCancelFor(editFor);
                }}
                className="rounded-lg border border-rose-200 bg-rose-50 py-2 text-xs font-bold text-rose-700"
              >
                Batalkan kelas
              </button>
              <button type="button" onClick={simpanEdit} disabled={pending === 0} className={cx(btnPrimaryLg, "text-xs")}>
                {pending > 0 ? `Simpan (${pending})` : "Simpan"}
              </button>
            </>
          }
        >
          <p className="mb-3 text-xs text-slate-500">
            {editFor.classes?.nama}, {fmtTgl(editFor.tanggal)} · Perubahan ditandai &quot;Diedit&quot; untuk admin.
          </p>
          <div className="rounded-lg border border-slate-200">
            {att.map((a) => (
              <div key={a.student_id} className="border-b border-slate-200 p-2.5 last:border-0">
                <div className="mb-1.5 flex items-center justify-between text-xs font-semibold">
                  <span>{a.nama}</span>
                  {(a.isNew || dirtyOf(a)) && <span className="text-[11px] text-blue-600">Diubah</span>}
                </div>
                <StatusPicker value={a.status} onChange={(x) => setAtt((p) => p.map((r) => (r.student_id === a.student_id ? { ...r, status: x } : r)))} />
                <div className="mt-2 flex items-center gap-1.5">
                  <input
                    value={a.catatan}
                    onChange={(e) => setAtt((p) => p.map((r) => (r.student_id === a.student_id ? { ...r, catatan: e.target.value } : r)))}
                    placeholder="Catatan (mis. terlambat 15 mnt)"
                    className="flex-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs outline-none focus:border-blue-600"
                  />
                  <button
                    type="button"
                    onClick={() => setAtt((p) => p.map((r) => (r.student_id === a.student_id ? { ...r, catatan: "Terlambat" } : r)))}
                    className={btnSm}
                  >
                    Terlambat
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-3 rounded-lg border border-dashed border-slate-200 p-2.5">
            <input className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs outline-none focus:border-blue-600" placeholder="Tambah siswa tamu (ketik min. 2 huruf)…" value={egq} onChange={(e) => setEgq(e.target.value)} />
            {egHasil.length > 0 && (
              <div className="mt-1.5 rounded-lg border border-slate-200">
                {egHasil.map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => {
                      setAtt((p) => [...p, { student_id: r.id, nama: r.nama, status: "hadir", catatan: "", is_guest: true, asal: asalTxt(r), isNew: true }]);
                      setEgq("");
                    }}
                    className="flex w-full items-center justify-between border-b border-slate-100 px-2.5 py-1.5 text-left text-xs last:border-0 hover:bg-slate-50"
                  >
                    <span>{r.nama}</span>
                    <span className="text-blue-600">+ Tambah</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </Modal>
      )}

      {/* Modal Batalkan Kelas */}
      {cancelFor && (
        <Modal
          icon="event_busy"
          tone="rose"
          title="Batalkan kelas ini?"
          onClose={() => setCancelFor(null)}
          footer={
            <>
              <button type="button" onClick={() => setCancelFor(null)} className={btnLg}>
                Kembali
              </button>
              <button type="button" onClick={batalkanSesi} className="rounded-lg bg-rose-600 py-2.5 text-sm font-bold text-white">
                Ya, batalkan
              </button>
            </>
          }
        >
          <p className="text-xs text-slate-500">Sesi ditutup dengan status Dibatalkan dan tidak dihitung gaji.</p>
          <textarea
            value={alasan}
            onChange={(e) => setAlasan(e.target.value)}
            rows={2}
            placeholder="Alasan (opsional)"
            className="mt-2.5 w-full rounded-lg border border-slate-300 p-2 text-xs outline-none focus:border-rose-500"
          />
        </Modal>
      )}

      {/* Modal Reset */}
      {confirmReset && (
        <Modal
          icon="restart_alt"
          tone="yellow"
          title="Mulai dari awal?"
          onClose={() => setConfirmReset(false)}
          footer={
            <>
              <button type="button" onClick={() => setConfirmReset(false)} className={btnLg}>
                Batal
              </button>
              <button type="button" onClick={resetSesi} className={btnPrimaryLg}>
                Ya, reset
              </button>
            </>
          }
        >
          <p className="text-xs text-slate-500">Semua isian absen yang belum disimpan akan dihapus.</p>
        </Modal>
      )}

      {/* Modal Selesaikan */}
      {confirmFin && (
        <Modal
          icon="stop_circle"
          tone="yellow"
          title="Selesaikan kelas sekarang?"
          onClose={() => setConfirmFin(null)}
          footer={
            <>
              <button type="button" onClick={() => setConfirmFin(null)} className={btnLg}>
                Batal
              </button>
              <button
                type="button"
                onClick={() => {
                  doFinish(confirmFin);
                  setConfirmFin(null);
                }}
                className={btnPrimaryLg}
              >
                Ya, selesaikan
              </button>
            </>
          }
        >
          <p className="text-xs text-slate-500">
            Kelas <b>{confirmFin.classes?.nama}</b> akan ditutup dan masuk ke antrean verifikasi admin.
          </p>
        </Modal>
      )}

      {/* Modal Bentrok */}
      {bentrok && (
        <Modal
          icon="schedule"
          tone="blue"
          title="Selesaikan kelas sebelumnya?"
          onClose={() => setBentrok(null)}
          footer={
            <>
              <button type="button" onClick={() => setBentrok(null)} className={btnLg}>
                Nanti
              </button>
              <button
                type="button"
                onClick={() => {
                  doFinish(bentrok);
                  setBentrok(null);
                  setNotice(`Kelas ${bentrok.classes?.nama ?? ""} sudah diselesaikan. Silakan simpan absensi lagi.`);
                }}
                className={btnPrimaryLg}
              >
                Selesaikan
              </button>
            </>
          }
        >
          <p className="text-xs text-slate-500">
            Kelas <b>{bentrok.classes?.nama}</b> masih berjalan dan jamnya bertumpuk. Selesaikan dulu sebelum menyimpan sesi baru.
          </p>
        </Modal>
      )}
    </div>
  );
}
