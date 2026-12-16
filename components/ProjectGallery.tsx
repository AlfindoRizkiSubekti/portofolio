"use client";

import { useEffect, useMemo, useState } from "react";
import { useLang } from "@/lib/i18n";
import type { L10n, Project } from "@/lib/projects";

interface GalleryPhoto {
  id: string;
  projectSlug: string;
  projectName: string;
  caption: L10n;
  src: string;
}

const GALLERY_PHOTOS: GalleryPhoto[] = [
  {
    id: "sc-dashboard",
    projectSlug: "smartclass",
    projectName: "SmartClass",
    caption: { id: "Dashboard Keuangan & Operasional", en: "Financial & Operations Dashboard", ja: "財務・運営ダッシュボード" },
    src: "/projects/smartclass/admin-dashboard.png",
  },
  {
    id: "mk-pos",
    projectSlug: "moms-kitchen",
    projectName: "Mom’s Kitchen",
    caption: { id: "Kasir POS Kuliner Realtime", en: "Realtime Culinary POS Cashier", ja: "リアルタイム飲食レジPOS" },
    src: "/projects/moms-kitchen-cover.jpg",
  },
  {
    id: "pa-web",
    projectSlug: "pesan-antar-online",
    projectName: "Pesan Antar Online",
    caption: { id: "Pemesanan & Tracking Kurir", en: "Online Ordering & Courier Tracking", ja: "オンライン注文・配達追跡" },
    src: "/projects/pesan-antar-cover.svg",
  },
  {
    id: "sc-tagihan",
    projectSlug: "smartclass",
    projectName: "SmartClass",
    caption: { id: "Tagihan & Pembayaran Siswa", en: "Student Billing & Invoices", ja: "生徒請求・入金管理" },
    src: "/projects/smartclass/admin-tagihan.png",
  },
  {
    id: "sc-gaji",
    projectSlug: "smartclass",
    projectName: "SmartClass",
    caption: { id: "Rekap Gaji Pengajar", en: "Teacher Payroll Summary", ja: "講師給与集計" },
    src: "/projects/smartclass/admin-gaji.png",
  },
  {
    id: "sc-siswa",
    projectSlug: "smartclass",
    projectName: "SmartClass",
    caption: { id: "Direktori Siswa Multi-Cabang", en: "Multi-Branch Student Directory", ja: "複数拠点の生徒名簿" },
    src: "/projects/smartclass/admin-siswa.png",
  },
  {
    id: "sc-program",
    projectSlug: "smartclass",
    projectName: "SmartClass",
    caption: { id: "Master Program & Kelas", en: "Programs & Class Rates", ja: "コース・クラス設定" },
    src: "/projects/smartclass/admin-program.png",
  },
  {
    id: "sc-teacher",
    projectSlug: "smartclass",
    projectName: "SmartClass",
    caption: { id: "Mode Pengajar Mobile (Absensi)", en: "Mobile Teacher Attendance", ja: "講師向けモバイル出欠" },
    src: "/projects/smartclass/teacher-beranda.png",
  },
];

const COPY = {
  id: { all: "Semua", tryDemo: "Coba Demo", close: "Tutup", prev: "Sebelumnya", next: "Berikutnya", zoomHint: "Klik foto untuk memperbesar" },
  en: { all: "All", tryDemo: "Try Demo", close: "Close", prev: "Previous", next: "Next", zoomHint: "Click any photo to expand" },
  ja: { all: "すべて", tryDemo: "デモを試す", close: "閉じる", prev: "前へ", next: "次へ", zoomHint: "クリックして拡大表示" },
} as const;

export default function ProjectGallery({
  projects,
  onOpenProject,
}: {
  projects: Project[];
  onOpenProject: (project: Project) => void;
}) {
  const { lang } = useLang();
  const copy = COPY[lang];
  const [filter, setFilter] = useState<string>("all");
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  const visiblePhotos = useMemo(
    () => (filter === "all" ? GALLERY_PHOTOS : GALLERY_PHOTOS.filter((p) => p.projectSlug === filter)),
    [filter]
  );

  const activePhoto = lightboxIdx != null ? visiblePhotos[lightboxIdx] : null;
  const activeProject = activePhoto ? projects.find((pr) => pr.slug === activePhoto.projectSlug) ?? null : null;

  useEffect(() => {
    if (lightboxIdx == null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxIdx(null);
      if (e.key === "ArrowLeft") setLightboxIdx((i) => (i == null ? null : (i - 1 + visiblePhotos.length) % visiblePhotos.length));
      if (e.key === "ArrowRight") setLightboxIdx((i) => (i == null ? null : (i + 1) % visiblePhotos.length));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightboxIdx, visiblePhotos.length]);

  return (
    <div>
      {/* Filter Proyek & Akses Cepat Coba Demo */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              setFilter("all");
              setLightboxIdx(null);
            }}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
              filter === "all"
                ? "bg-[#0F172A] text-white shadow-sm"
                : "border border-[#0F172A]/12 bg-white text-[#0F172A] hover:border-[#2563EB]/40"
            }`}
          >
            {copy.all} ({GALLERY_PHOTOS.length})
          </button>
          {projects.map((pr) => {
            const count = GALLERY_PHOTOS.filter((g) => g.projectSlug === pr.slug).length;
            const isOn = filter === pr.slug;
            return (
              <button
                key={pr.slug}
                type="button"
                onClick={() => {
                  setFilter(pr.slug);
                  setLightboxIdx(null);
                }}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                  isOn
                    ? "bg-gradient-to-r from-[#2563EB] to-[#0EA5E9] text-white shadow-sm"
                    : "border border-[#0F172A]/12 bg-white text-[#0F172A] hover:border-[#2563EB]/40"
                }`}
              >
                {pr.title} ({count})
              </button>
            );
          })}
        </div>

        {/* Tombol langsung Coba Demo per proyek */}
        <div className="flex flex-wrap items-center gap-1.5">
          {projects.map((pr) => (
            <button
              key={pr.slug}
              type="button"
              onClick={() => onOpenProject(pr)}
              className="rounded-full border border-[#2563EB]/25 bg-[#EFF6FF] px-3 py-1.5 text-[11px] font-semibold text-[#2563EB] transition hover:bg-[#2563EB] hover:text-white"
            >
              {copy.tryDemo}: {pr.title}
            </button>
          ))}
        </div>
      </div>

      {/* Grid Galeri Foto Proyek */}
      <div className="grid grid-cols-2 gap-3.5 md:grid-cols-3 xl:grid-cols-4">
        {visiblePhotos.map((photo, idx) => (
          <button
            key={photo.id}
            type="button"
            onClick={() => setLightboxIdx(idx)}
            className="group relative overflow-hidden rounded-2xl border border-[#0F172A]/10 bg-white text-left shadow-[0_12px_30px_-20px_rgba(15,23,42,0.18)] transition duration-200 hover:-translate-y-0.5 hover:border-[#2563EB]/40 hover:shadow-[0_20px_44px_-22px_rgba(37,99,235,0.28)]"
          >
            <div className="aspect-[16/10] w-full overflow-hidden bg-[#F8FBFF]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={photo.src}
                alt={`${photo.projectName} — ${photo.caption[lang]}`}
                className="h-full w-full object-cover object-top transition duration-300 group-hover:scale-[1.03]"
              />
            </div>
            <div className="flex items-center justify-between gap-2 border-t border-[#0F172A]/[0.06] bg-white px-3 py-2.5">
              <div className="min-w-0">
                <span className="block text-[10px] font-bold uppercase tracking-wider text-[#2563EB]">
                  {photo.projectName}
                </span>
                <span className="block truncate text-xs font-semibold text-[#0F172A]">
                  {photo.caption[lang]}
                </span>
              </div>
              <span className="shrink-0 text-xs font-bold text-[#64748B] transition group-hover:text-[#2563EB]">
                ↗
              </span>
            </div>
          </button>
        ))}
      </div>

      {/* Lightbox Foto Proyek */}
      {activePhoto && lightboxIdx != null && (
        <div
          className="fixed inset-0 z-[120] flex flex-col items-center justify-center bg-[#0F172A]/85 p-4 backdrop-blur-md"
          onClick={(e) => e.target === e.currentTarget && setLightboxIdx(null)}
        >
          <div className="mb-3 flex w-full max-w-5xl flex-wrap items-center justify-between gap-2.5 text-white">
            <div className="flex items-center gap-2.5">
              <span className="rounded-full bg-[#2563EB] px-2.5 py-0.5 text-[11px] font-bold text-white">
                {activePhoto.projectName}
              </span>
              <span className="font-display text-sm font-bold sm:text-base">
                {activePhoto.caption[lang]}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {activeProject && (
                <button
                  type="button"
                  onClick={() => {
                    setLightboxIdx(null);
                    onOpenProject(activeProject);
                  }}
                  className="rounded-full bg-gradient-to-r from-[#2563EB] to-[#0EA5E9] px-3.5 py-1.5 text-xs font-bold text-white"
                >
                  {copy.tryDemo} →
                </button>
              )}
              <button
                type="button"
                onClick={() => setLightboxIdx((lightboxIdx - 1 + visiblePhotos.length) % visiblePhotos.length)}
                className="rounded-full bg-white/10 px-3 py-1.5 text-xs font-semibold text-white hover:bg-white/20"
              >
                ‹ {copy.prev}
              </button>
              <button
                type="button"
                onClick={() => setLightboxIdx((lightboxIdx + 1) % visiblePhotos.length)}
                className="rounded-full bg-white/10 px-3 py-1.5 text-xs font-semibold text-white hover:bg-white/20"
              >
                {copy.next} ›
              </button>
              <button
                type="button"
                onClick={() => setLightboxIdx(null)}
                className="rounded-full bg-white px-3.5 py-1.5 text-xs font-bold text-[#0F172A]"
              >
                {copy.close}
              </button>
            </div>
          </div>

          <div className="max-h-[84vh] w-full max-w-5xl overflow-auto rounded-2xl bg-white p-2 shadow-2xl">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={activePhoto.src}
              alt={`${activePhoto.projectName} — ${activePhoto.caption[lang]}`}
              className="mx-auto max-h-[80vh] w-auto rounded-xl object-contain"
            />
          </div>
        </div>
      )}
    </div>
  );
}
