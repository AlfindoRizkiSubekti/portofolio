"use client";

import { useEffect, useState } from "react";
import { useLang } from "@/lib/i18n";
import type { Lang } from "@/lib/dict";

const SECTIONS = ["hero", "layanan", "keunggulan", "proyek", "katalog", "tim", "proses", "kontak"] as const;
const NAV_LINKS = ["layanan", "keunggulan", "proyek", "tim", "proses"] as const;
const LANGS: { code: Lang; label: string }[] = [
  { code: "id", label: "Indonesia" },
  { code: "en", label: "English" },
  { code: "ja", label: "日本語" },
];

export default function Nav() {
  const { t, lang, setLang } = useLang();
  const [langOpen, setLangOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [active, setActive] = useState<string>("hero");
  const [progress, setProgress] = useState(0);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const m = document.documentElement.scrollHeight - innerHeight;
      setProgress(m > 0 ? (scrollY / m) * 100 : 0);
      setScrolled(scrollY > 18);
    };
    onScroll();
    addEventListener("scroll", onScroll, { passive: true });

    const io = new IntersectionObserver(
      (es) => es.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { threshold: 0.3 }
    );
    SECTIONS.forEach((id) => {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    });

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setLangOpen(false);
        setMenuOpen(false);
      }
    };
    addEventListener("keydown", onKey);
    return () => {
      removeEventListener("scroll", onScroll);
      removeEventListener("keydown", onKey);
      io.disconnect();
    };
  }, []);

  const navLabel: Record<(typeof NAV_LINKS)[number], string> = {
    layanan: t.nav.services,
    keunggulan: t.nav.strengths,
    proyek: t.nav.projects,
    tim: t.nav.team,
    proses: t.nav.process,
  };

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-200 ${
        scrolled
          ? "border-b border-[#0F172A]/[0.08] bg-white/85 backdrop-blur-xl"
          : "bg-transparent"
      }`}
    >
      {/* Bar progres scroll gradasi biru clean */}
      <div
        className="h-[2.5px] bg-gradient-to-r from-[#2563EB] to-[#38BDF8] transition-[width] duration-75"
        style={{ width: `${progress}%` }}
      />

      <div className="wrap-nav flex h-16 items-center justify-between gap-4 sm:h-[68px]">
        {/* Logo studio */}
        <a
          href="#hero"
          className="inline-flex items-center gap-2.5 font-display text-base font-extrabold tracking-tight text-[#0F172A] no-underline"
        >
          <span className="relative grid h-8 w-8 place-items-center rounded-xl bg-gradient-to-br from-[#2563EB] to-[#0EA5E9] text-white shadow-[0_6px_14px_-4px_rgba(37,99,235,0.45)]">
            <span className="h-2.5 w-2.5 rounded-[3px] bg-white" />
          </span>
          Kodepetak
        </a>

        {/* Navigasi desktop */}
        <nav aria-label="Primary navigation" className="hidden items-center gap-7 md:flex">
          {NAV_LINKS.map((id) => {
            const isActive = active === id || (id === "proyek" && active === "katalog");
            return (
              <a
                key={id}
                href={`#${id}`}
                className={`relative text-sm font-medium no-underline transition ${
                  isActive ? "text-[#0F172A]" : "text-[#64748B] hover:text-[#0F172A]"
                }`}
              >
                {navLabel[id]}
                {isActive && (
                  <span className="absolute -bottom-1.5 left-0 right-0 h-[2px] rounded-full bg-gradient-to-r from-[#2563EB] to-[#0EA5E9]" />
                )}
              </a>
            );
          })}
        </nav>

        {/* Aksi kanan: bahasa + CTA + menu mobile */}
        <div className="flex items-center gap-2.5">
          <div className="relative">
            <button
              type="button"
              aria-haspopup="true"
              aria-expanded={langOpen}
              aria-label={t.nav.language}
              onClick={() => setLangOpen(!langOpen)}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#0F172A]/12 bg-white px-3 py-1.5 text-xs font-semibold text-[#0F172A] transition hover:border-[#2563EB]/40"
            >
              <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <circle cx="12" cy="12" r="9" />
                <path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" />
              </svg>
              {lang.toUpperCase()}
            </button>
            {langOpen && (
              <div
                role="menu"
                className="absolute right-0 mt-2 grid min-w-[10.5rem] gap-0.5 rounded-2xl border border-[#0F172A]/10 bg-white p-1.5 shadow-[0_20px_44px_-16px_rgba(15,23,42,0.18)]"
              >
                {LANGS.map((l) => (
                  <button
                    key={l.code}
                    type="button"
                    role="menuitemradio"
                    aria-checked={lang === l.code}
                    onClick={() => {
                      setLang(l.code);
                      setLangOpen(false);
                    }}
                    className={`flex items-center justify-between rounded-xl px-3 py-2 text-left text-xs font-semibold transition ${
                      lang === l.code
                        ? "bg-[#EFF6FF] text-[#2563EB]"
                        : "text-[#0F172A] hover:bg-[#F8FBFF]"
                    }`}
                  >
                    {l.label}
                    {lang === l.code && <span className="text-[#2563EB]">●</span>}
                  </button>
                ))}
              </div>
            )}
          </div>

          <a href="#kontak" className="btn btn-fill btn-sm hidden sm:inline-flex">
            {t.nav.contact}
          </a>

          <button
            type="button"
            aria-label="Toggle menu"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen(!menuOpen)}
            className="grid h-9 w-9 place-items-center rounded-full border border-[#0F172A]/15 bg-white text-[#0F172A] md:hidden"
          >
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              {menuOpen ? (
                <path d="M6 6l12 12M18 6L6 18" />
              ) : (
                <path d="M4 7h16M4 12h16M4 17h16" />
              )}
            </svg>
          </button>
        </div>
      </div>

      {/* Menu dropdown mobile */}
      {menuOpen && (
        <div className="border-b border-[#0F172A]/10 bg-white px-5 pb-5 pt-2 shadow-lg md:hidden">
          <div className="grid gap-1">
            {NAV_LINKS.map((id) => (
              <a
                key={id}
                href={`#${id}`}
                onClick={() => setMenuOpen(false)}
                className={`rounded-xl px-3 py-2.5 text-sm font-semibold no-underline ${
                  active === id
                    ? "bg-gradient-to-r from-[#2563EB] to-[#0EA5E9] text-white"
                    : "text-[#0F172A] hover:bg-[#F8FBFF]"
                }`}
              >
                {navLabel[id]}
              </a>
            ))}
            <a
              href="#kontak"
              onClick={() => setMenuOpen(false)}
              className="btn btn-cta mt-2 w-full"
            >
              {t.hero.cta}
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
