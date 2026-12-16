"use client";

import { useEffect, useState } from "react";
import { useLang } from "@/lib/i18n";
import type { ProjectAppDemo } from "@/lib/projectDemos";

const UI_COPY = {
  id: {
    pagesLabel: "Halaman tersedia",
    zoom: "Perbesar",
    close: "Tutup",
    prev: "Sebelumnya",
    next: "Berikutnya",
    desktopHint: "Klik halaman di samping atau klik layar untuk memperbesar.",
    mobileHint: "Pilih menu di samping atau tekan tab bawah pada pratinjau ponsel.",
  },
  en: {
    pagesLabel: "Available pages",
    zoom: "Expand",
    close: "Close",
    prev: "Previous",
    next: "Next",
    desktopHint: "Pick a page on the left or click the screen to zoom in.",
    mobileHint: "Choose a screen on the left or tap the bottom tabs on the phone.",
  },
  ja: {
    pagesLabel: "ページ一覧",
    zoom: "拡大表示",
    close: "閉じる",
    prev: "前へ",
    next: "次へ",
    desktopHint: "左のページを選択するか、画面をクリックして拡大できます。",
    mobileHint: "左のメニューまたはスマホ下部のタブをクリックして切り替えられます。",
  },
} as const;

type Props = {
  demo: ProjectAppDemo;
  compact?: boolean;
};

/**
 * Penampil interaktif halaman website nyata (Desktop Browser & Mobile Phone frame)
 * dengan navigasi antar-halaman, switcher mode, thumbnail, dan lightbox zoom.
 */
export default function AppPageDemo({ demo, compact = false }: Props) {
  const { lang } = useLang();
  const ui = UI_COPY[lang];

  const [modeIdx, setModeIdx] = useState(0);
  const [pageIdx, setPageIdx] = useState(0);
  const [zoomOpen, setZoomOpen] = useState(false);

  // Reset saat demo proyek berganti
  useEffect(() => {
    setModeIdx(0);
    setPageIdx(0);
    setZoomOpen(false);
  }, [demo.slug]);

  const mode = demo.modes[modeIdx] ?? demo.modes[0];
  const pages = mode.pages;
  const safePageIdx = Math.min(pageIdx, Math.max(0, pages.length - 1));
  const current = pages[safePageIdx];

  const goPrev = () => setPageIdx((safePageIdx - 1 + pages.length) % pages.length);
  const goNext = () => setPageIdx((safePageIdx + 1) % pages.length);

  useEffect(() => {
    if (!zoomOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setZoomOpen(false);
      if (e.key === "ArrowLeft") setPageIdx((i) => (i - 1 + pages.length) % pages.length);
      if (e.key === "ArrowRight") setPageIdx((i) => (i + 1) % pages.length);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [zoomOpen, pages.length]);

  return (
    <div className="w-full min-w-0">
      {/* Bar Kontrol Atas: Switcher Mode + Counter + Navigasi */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2.5 sm:gap-3">
        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
          {demo.modes.map((m, i) => {
            const active = i === modeIdx;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => {
                  setModeIdx(i);
                  setPageIdx(0);
                }}
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-semibold transition sm:gap-2 sm:px-4 sm:py-2 sm:text-xs ${
                  active
                    ? "bg-gradient-to-r from-[#2563EB] to-[#0EA5E9] text-white shadow-[0_8px_20px_-8px_rgba(37,99,235,0.65)]"
                    : "border border-[#0F172A]/12 bg-white text-[#0F172A] hover:border-[#2563EB]/40"
                }`}
              >
                {m.device === "desktop" ? (
                  <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <rect x="2" y="4" width="20" height="13" rx="2" />
                    <path d="M8 20h8M12 17v3" />
                  </svg>
                ) : (
                  <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <rect x="6" y="2.5" width="12" height="19" rx="2.5" />
                    <path d="M10.5 18h3" />
                  </svg>
                )}
                {m.label[lang]}
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] ${
                    active ? "bg-white/20 text-white" : "bg-[#EFF6FF] text-[#2563EB]"
                  }`}
                >
                  {m.pages.length}
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          <span className="rounded-full bg-[#F8FBFF] px-3 py-1.5 font-display text-xs font-bold text-[#0F172A]">
            {String(safePageIdx + 1).padStart(2, "0")} / {String(pages.length).padStart(2, "0")}
          </span>
          <button
            type="button"
            onClick={() => setZoomOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#0F172A]/12 bg-white px-3 py-1.5 text-xs font-semibold text-[#0F172A] transition hover:border-[#2563EB]/40 hover:text-[#2563EB]"
          >
            <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" />
            </svg>
            {ui.zoom}
          </button>
          <button
            type="button"
            aria-label={ui.prev}
            onClick={goPrev}
            className="grid h-8 w-8 place-items-center rounded-full border border-[#0F172A]/12 bg-white text-[#0F172A] transition hover:border-[#2563EB]/40 hover:text-[#2563EB]"
          >
            ‹
          </button>
          <button
            type="button"
            aria-label={ui.next}
            onClick={goNext}
            className="grid h-8 w-8 place-items-center rounded-full border border-[#0F172A]/12 bg-white text-[#0F172A] transition hover:border-[#2563EB]/40 hover:text-[#2563EB]"
          >
            ›
          </button>
        </div>
      </div>

      {/* TAMPILAN DESKTOP */}
      {mode.device === "desktop" ? (
        <div className="grid min-w-0 gap-4 lg:grid-cols-[235px_minmax(0,1fr)]">
          {/* Sidebar daftar halaman */}
          <div className="flex min-w-0 flex-col rounded-2xl border border-[#0F172A]/[0.08] bg-[#F8FBFF] p-2.5">
            <div className="mb-2 px-1.5 pt-0.5 text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
              {ui.pagesLabel}
            </div>
            <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3 lg:flex lg:max-h-[355px] lg:flex-col lg:overflow-y-auto xl:max-h-[430px]">
              {pages.map((pg, idx) => {
                const isSelected = idx === safePageIdx;
                return (
                  <button
                    key={pg.id}
                    type="button"
                    onClick={() => setPageIdx(idx)}
                    className={`flex min-w-0 items-center gap-2 rounded-xl border px-2.5 py-2 text-left text-[11px] font-semibold transition sm:text-xs lg:w-full lg:px-3 ${
                      isSelected
                        ? "border-[#2563EB]/35 bg-white text-[#2563EB] shadow-sm"
                        : "border-transparent text-[#0F172A]/75 hover:bg-white/70 hover:text-[#0F172A]"
                    }`}
                  >
                    <span
                      className={`grid h-5 w-5 shrink-0 place-items-center rounded-md text-[10px] font-bold ${
                        isSelected
                          ? "bg-gradient-to-br from-[#2563EB] to-[#0EA5E9] text-white"
                          : "bg-[#0F172A]/[0.06] text-[#64748B]"
                      }`}
                    >
                      {idx + 1}
                    </span>
                    <span className="truncate">{pg.label[lang]}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Browser Frame */}
          <div className="min-w-0 overflow-hidden rounded-2xl border border-[#0F172A]/15 bg-white shadow-[0_22px_50px_-28px_rgba(15,23,42,0.2)]">
            <div className="flex items-center justify-between gap-2 border-b border-[#0F172A]/[0.08] bg-[#F8FBFF] px-3 py-2 sm:gap-3 sm:px-4 sm:py-2.5">
              <div className="flex shrink-0 items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-[#0F172A]/75" />
                <span className="h-2.5 w-2.5 rounded-full bg-[#2563EB]" />
                <span className="h-2.5 w-2.5 rounded-full bg-[#CBD5E1]" />
              </div>
              <div className="min-w-0 flex-1 truncate rounded-full border border-[#0F172A]/[0.08] bg-white px-2.5 py-1 text-center text-[11px] font-medium text-[#64748B] sm:px-3">
                https://{demo.domain}
                <span className="text-[#2563EB]">{current.path}</span>
              </div>
              <span className="hidden text-[11px] font-semibold text-[#2563EB] sm:inline">
                {demo.name}
              </span>
            </div>

            <button
              type="button"
              onClick={() => setZoomOpen(true)}
              aria-label={`${ui.zoom}: ${current.label[lang]}`}
              className="group relative block w-full cursor-zoom-in bg-[#F8FBFF] text-left"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={current.image}
                alt={`${demo.name} — ${current.label[lang]}`}
                className={`w-full object-contain object-top transition duration-300 ${
                  compact ? "max-h-[350px]" : "max-h-[320px] xl:max-h-[395px]"
                }`}
              />
              <span className="pointer-events-none absolute bottom-3 right-3 rounded-full bg-[#0F172A]/75 px-3 py-1 text-[11px] font-semibold text-white opacity-0 backdrop-blur-sm transition group-hover:opacity-100">
                {ui.zoom} ↗
              </span>
            </button>
          </div>
        </div>
      ) : (
        /* TAMPILAN MOBILE SIMPEL & CLEAN */
        <div className="rounded-2xl border border-[#0F172A]/[0.08] bg-gradient-to-b from-[#F8FBFF] to-white px-3 py-4 sm:px-5">
          {/* Pilihan halaman ringkas di atas HP */}
          <div className="mb-4 flex flex-wrap justify-center gap-1.5">
            {pages.map((pg, idx) => {
              const isSelected = idx === safePageIdx;
              return (
                <button
                  key={pg.id}
                  type="button"
                  onClick={() => setPageIdx(idx)}
                  className={`rounded-full px-3 py-1.5 text-[11px] font-semibold transition sm:px-3.5 sm:text-xs ${
                    isSelected
                      ? "bg-[#0F172A] text-white shadow-sm"
                      : "border border-[#0F172A]/12 bg-white text-[#64748B] hover:border-[#2563EB]/30 hover:text-[#0F172A]"
                  }`}
                >
                  {pg.label[lang]}
                </button>
              );
            })}
          </div>

          {/* Casing HP Rounded, Layar Dalam Kotak Rapi Tanpa Gap */}
          <div className="mx-auto w-full max-w-[235px] rounded-[28px] border border-[#0F172A]/15 bg-white px-2.5 pb-2.5 pt-2 shadow-[0_20px_50px_-24px_rgba(15,23,42,0.18)] sm:max-w-[245px]">
            <div className="flex justify-center pb-2.5 pt-0.5">
              <span className="h-1 w-10 rounded-full bg-[#CBD5E1]" />
            </div>
            <div className="relative overflow-hidden rounded-none border border-[#0F172A]/15 bg-white">
              <button
                type="button"
                onClick={() => setZoomOpen(true)}
                aria-label={`${ui.zoom}: ${current.label[lang]}`}
                className="block w-full cursor-zoom-in bg-white"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={current.image}
                  alt={`${demo.name} — ${current.label[lang]}`}
                  className="block h-auto w-full"
                />
              </button>
              {/* Area klik langsung pada bottom navigation bar di dalam pratinjau HP */}
              <div className="absolute inset-x-0 bottom-0 grid h-11 grid-cols-5">
                {pages.map((pg, idx) => (
                  <button
                    key={pg.id}
                    type="button"
                    aria-label={pg.label[lang]}
                    title={pg.label[lang]}
                    onClick={() => setPageIdx(idx)}
                    className="h-full w-full cursor-pointer bg-transparent"
                  />
                ))}
              </div>
            </div>
            <div className="mt-2.5 flex justify-center">
              <span className="h-1 w-14 rounded-full bg-[#CBD5E1]" />
            </div>
          </div>

          <p className="mx-auto mt-4 max-w-md text-center text-xs text-[#64748B] sm:text-sm">
            {current.desc[lang]}
          </p>
        </div>
      )}

      {/* Keterangan Halaman Aktif & Strip Thumbnail (khusus Desktop) */}
      {mode.device === "desktop" && (
        <div className="mt-3 rounded-2xl border border-[#0F172A]/[0.08] bg-[#F8FBFF] px-3.5 py-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <span className="font-display text-sm font-extrabold text-[#0F172A]">
                {current.label[lang]}
              </span>
              <span className="rounded-full bg-[#EFF6FF] px-2.5 py-0.5 text-[11px] font-semibold text-[#2563EB]">
                {current.path}
              </span>
            </div>
            <span className="text-[11px] text-[#64748B]">{ui.desktopHint}</span>
          </div>
          <p className="mt-1 text-xs text-[#64748B]">{current.desc[lang]}</p>

          <div className="mt-2.5 flex gap-2 overflow-x-auto py-1">
            {pages.map((pg, idx) => {
              const isSelected = idx === safePageIdx;
              return (
                <button
                  key={pg.id}
                  type="button"
                  onClick={() => setPageIdx(idx)}
                  aria-label={pg.label[lang]}
                  className={`relative h-10 w-16 shrink-0 overflow-hidden rounded-lg transition ${
                    isSelected
                      ? "border-2 border-[#2563EB]"
                      : "border border-[#0F172A]/15 opacity-65 hover:opacity-100"
                  }`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={pg.image} alt={pg.label[lang]} className="h-full w-full object-cover object-top" />
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Modal Lightbox Perbesar Gambar */}
      {zoomOpen && (
        <div
          className="fixed inset-0 z-[120] flex flex-col items-center justify-center bg-[#0F172A]/85 p-4 backdrop-blur-md"
          onClick={(e) => e.target === e.currentTarget && setZoomOpen(false)}
        >
          <div className="mb-3 flex w-full max-w-5xl flex-wrap items-center justify-between gap-2.5 text-white">
            <div className="flex items-center gap-2.5">
              <span className="font-display text-sm font-bold sm:text-base">{current.label[lang]}</span>
              <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-xs text-[#BFDBFE]">
                {current.path}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={goPrev}
                className="rounded-full bg-white/10 px-3 py-1.5 text-xs font-semibold text-white hover:bg-white/20"
              >
                ‹ {ui.prev}
              </button>
              <button
                type="button"
                onClick={goNext}
                className="rounded-full bg-white/10 px-3 py-1.5 text-xs font-semibold text-white hover:bg-white/20"
              >
                {ui.next} ›
              </button>
              <button
                type="button"
                onClick={() => setZoomOpen(false)}
                className="rounded-full bg-white px-3.5 py-1.5 text-xs font-bold text-[#0F172A]"
              >
                {ui.close}
              </button>
            </div>
          </div>
          <div className="max-h-[84vh] w-full max-w-5xl overflow-auto rounded-2xl bg-white p-2 shadow-2xl">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={current.image}
              alt={`${demo.name} — ${current.label[lang]}`}
              className="mx-auto max-h-[80vh] w-auto rounded-xl object-contain"
            />
          </div>
        </div>
      )}
    </div>
  );
}
