"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useLang } from "@/lib/i18n";
import type { Project } from "@/lib/projects";
import { APP_DEMO_LIST, getProjectAppDemo } from "@/lib/projectDemos";
import Nav from "./Nav";
import Reveal from "./Reveal";
import HeroTitle from "./HeroTitle";
import Typewriter from "./Typewriter";
import ContactForm from "./ContactForm";
import ProjectModal from "./ProjectModal";
import AppPageDemo from "./AppPageDemo";
import ProjectGallery from "./ProjectGallery";
import {
  ServiceFlatIcon,
  TeamAvatarVector,
  ContactPeopleIllustration,
} from "./FlatVectors";

const SLIDE_IDS = [
  "hero",
  "layanan",
  "keunggulan",
  "proyek",
  "katalog",
  "tim",
  "proses",
  "kontak",
] as const;

const DEMO_SHOWCASE_COPY = {
  id: {
    badge: "Demo App Interaktif",
    title: "Jelajahi halaman website nyata",
    soon: "Segera menyusul",
  },
  en: {
    badge: "Interactive App Demo",
    title: "Explore real website pages",
    soon: "Coming soon",
  },
  ja: {
    badge: "インタラクティブデモ",
    title: "実際のWebページを体験",
    soon: "近日公開",
  },
} as const;

function easeOutCubic(t: number) {
  return 1 - Math.pow(1 - t, 3);
}

export default function Portfolio({ projects }: { projects: Project[] }) {
  const { t, lang } = useLang();
  const [open, setOpen] = useState<Project | null>(null);
  const [selectedSlug, setSelectedSlug] = useState<string>(APP_DEMO_LIST[0]?.slug ?? "smartclass");
  const [activeSlide, setActiveSlide] = useState(0);

  const activeSlideRef = useRef(0);
  const animatingRef = useRef(false);
  const rafRef = useRef(0);
  const lockTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const activeDemo = getProjectAppDemo(selectedSlug) ?? APP_DEMO_LIST[0];
  const showcaseCopy = DEMO_SHOWCASE_COPY[lang];

  const scrollToSlide = useCallback((targetIdx: number) => {
    const clamped = Math.max(0, Math.min(SLIDE_IDS.length - 1, targetIdx));
    const el = document.getElementById(SLIDE_IDS[clamped]);
    if (!el) return;

    activeSlideRef.current = clamped;
    setActiveSlide(clamped);

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      window.scrollTo({ top: el.offsetTop, behavior: "auto" });
      return;
    }

    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    if (lockTimerRef.current) clearTimeout(lockTimerRef.current);

    animatingRef.current = true;
    const startY = window.scrollY;
    const targetY = el.offsetTop;
    const diff = targetY - startY;
    const duration = 320;
    const startTime = performance.now();

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / duration);
      window.scrollTo(0, startY + diff * easeOutCubic(progress));
      if (progress < 1) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        rafRef.current = 0;
      }
    };

    rafRef.current = requestAnimationFrame(tick);
    lockTimerRef.current = setTimeout(() => {
      animatingRef.current = false;
    }, 380);
  }, []);

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        if (animatingRef.current) return;
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const idx = SLIDE_IDS.indexOf(entry.target.id as (typeof SLIDE_IDS)[number]);
            if (idx !== -1) {
              activeSlideRef.current = idx;
              setActiveSlide(idx);
            }
          }
        });
      },
      { threshold: 0.45 }
    );

    SLIDE_IDS.forEach((id) => {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    });

    const canInnerScroll = (target: EventTarget | null, deltaY: number): boolean => {
      let node = target instanceof HTMLElement ? target : null;
      while (node && node !== document.body) {
        const style = window.getComputedStyle(node);
        const scrollable =
          (style.overflowY === "auto" || style.overflowY === "scroll") &&
          node.scrollHeight > node.clientHeight + 2;
        if (scrollable) {
          if (deltaY > 0 && node.scrollTop + node.clientHeight < node.scrollHeight - 2) return true;
          if (deltaY < 0 && node.scrollTop > 2) return true;
        }
        node = node.parentElement;
      }
      return false;
    };

    const onWheel = (e: WheelEvent) => {
      if (window.innerWidth < 1024) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      if (document.body.style.overflow === "hidden") return;
      if (Math.abs(e.deltaY) < 12) return;
      if (canInnerScroll(e.target, e.deltaY)) return;

      const curIdx = activeSlideRef.current;
      const curEl = document.getElementById(SLIDE_IDS[curIdx]);
      if (curEl && curEl.offsetHeight > window.innerHeight + 12) {
        const rect = curEl.getBoundingClientRect();
        if (e.deltaY > 0 && rect.bottom > window.innerHeight + 8) return;
        if (e.deltaY < 0 && rect.top < -8) return;
      }

      e.preventDefault();
      if (animatingRef.current) return;

      const nextIdx = curIdx + (e.deltaY > 0 ? 1 : -1);
      if (nextIdx >= 0 && nextIdx < SLIDE_IDS.length) {
        scrollToSlide(nextIdx);
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (window.innerWidth < 1024) return;
      if (document.body.style.overflow === "hidden") return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;

      if (e.key === "ArrowDown" || e.key === "PageDown") {
        e.preventDefault();
        if (!animatingRef.current) scrollToSlide(activeSlideRef.current + 1);
      } else if (e.key === "ArrowUp" || e.key === "PageUp") {
        e.preventDefault();
        if (!animatingRef.current) scrollToSlide(activeSlideRef.current - 1);
      }
    };

    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("keydown", onKeyDown);

    return () => {
      io.disconnect();
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("keydown", onKeyDown);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      if (lockTimerRef.current) clearTimeout(lockTimerRef.current);
    };
  }, [scrollToSlide]);

  const slideLabels = [
    t.nav.home,
    t.nav.services,
    t.nav.strengths,
    "Demo App",
    t.nav.projects,
    t.nav.team,
    t.nav.process,
    t.nav.contact,
  ];

  return (
    <main className="min-h-screen overflow-x-clip bg-white text-[#0F172A]">
      <Nav />

      {/* Floating Right-Edge PPT Slide Navigator (Desktop) */}
      <aside
        aria-label="Slide navigator"
        className="fixed right-3 top-1/2 z-40 hidden -translate-y-1/2 flex-col items-center gap-2 rounded-full border border-[#0F172A]/10 bg-white/85 px-2 py-3 shadow-[0_14px_34px_-16px_rgba(15,23,42,0.2)] backdrop-blur-md lg:flex"
      >
        <button
          type="button"
          aria-label="Previous slide"
          disabled={activeSlide === 0}
          onClick={() => scrollToSlide(activeSlide - 1)}
          className="grid h-6 w-6 place-items-center rounded-full text-xs font-bold text-[#0F172A] transition hover:bg-[#EFF6FF] hover:text-[#2563EB] disabled:opacity-25"
        >
          ↑
        </button>

        <div className="flex flex-col items-center gap-1.5 py-1">
          {SLIDE_IDS.map((id, idx) => {
            const isCurrent = activeSlide === idx;
            return (
              <button
                key={id}
                type="button"
                aria-label={slideLabels[idx]}
                title={slideLabels[idx]}
                onClick={() => scrollToSlide(idx)}
                className={`rounded-full transition-all duration-300 ${
                  isCurrent
                    ? "h-6 w-2 bg-gradient-to-b from-[#2563EB] to-[#0EA5E9]"
                    : "h-2 w-2 bg-[#CBD5E1] hover:bg-[#64748B]"
                }`}
              />
            );
          })}
        </div>

        <button
          type="button"
          aria-label="Next slide"
          disabled={activeSlide === SLIDE_IDS.length - 1}
          onClick={() => scrollToSlide(activeSlide + 1)}
          className="grid h-6 w-6 place-items-center rounded-full text-xs font-bold text-[#0F172A] transition hover:bg-[#EFF6FF] hover:text-[#2563EB] disabled:opacity-25"
        >
          ↓
        </button>

        <span className="mt-0.5 font-display text-[10px] font-bold tracking-tight text-[#64748B]">
          {String(activeSlide + 1).padStart(2, "0")}/{String(SLIDE_IDS.length).padStart(2, "0")}
        </span>
      </aside>

      {/* SLIDE 1 — HERO: 1 layar penuh tanpa terpotong dengan background meeting office */}
      <section id="hero" className="slide-page relative overflow-hidden bg-white pt-20 lg:pt-[76px]">
        {/* Background office meeting programmer & klien */}
        <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden" aria-hidden="true">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/illustrations/hero-office-meeting.jpg"
            alt=""
            className="h-full w-full object-cover object-[52%_center] opacity-95 lg:object-[70%_center]"
          />
          {/* Mobile veil for crisp high-contrast text readability */}
          <div
            className="absolute inset-0 backdrop-blur-[2px] lg:hidden"
            style={{
              background:
                "linear-gradient(180deg, rgba(255,255,255,0.92) 0%, rgba(255,255,255,0.88) 52%, rgba(255,255,255,0.95) 100%)",
            }}
          />
          {/* Desktop directional fade: crisp white on the left for text, clear bright office meeting on the right */}
          <div
            className="absolute inset-0 hidden lg:block"
            style={{
              background:
                "linear-gradient(90deg, rgba(255,255,255,0.98) 0%, rgba(255,255,255,0.95) 38%, rgba(255,255,255,0.68) 54%, rgba(255,255,255,0.14) 74%, rgba(255,255,255,0) 100%)",
            }}
          />
          {/* Subtle top/bottom vignette so navbar and slide edge blend cleanly */}
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(180deg, rgba(255,255,255,0.78) 0%, rgba(255,255,255,0) 20%, rgba(255,255,255,0) 82%, rgba(255,255,255,0.5) 100%)",
            }}
          />
        </div>

        <div className="wrap relative z-10">
          <div className="max-w-[800px]">
            <Reveal dir="l">
              <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#2563EB]/20 bg-white/95 px-3.5 py-1.5 text-sm font-semibold tracking-wide text-[#0F172A] shadow-sm backdrop-blur-sm">
                <span className="h-2 w-2 rounded-full bg-gradient-to-r from-[#2563EB] to-[#0EA5E9]" />
                Kodepetak Studio
              </div>
            </Reveal>

            <HeroTitle />

            <Reveal dir="l" delay={0.08}>
              <p className="mb-7 max-w-[600px] text-base font-medium leading-relaxed text-[#0F172A] sm:text-lg lg:text-[#334155]">{t.hero.lead}</p>
            </Reveal>

            <Reveal dir="u" delay={0.14}>
              <div className="flex flex-col gap-3 sm:flex-row">
                <a href="#kontak" className="btn btn-cta !px-7 !py-3 text-base font-semibold tracking-wide">
                  {t.hero.cta}
                  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M5 12h14M13 6l6 6-6 6" />
                  </svg>
                </a>
                <a href="#proyek" className="btn bg-white/95 !px-7 !py-3 text-base font-semibold tracking-wide backdrop-blur-sm">
                  {t.hero.seeProjects}
                </a>
              </div>
              <p className="mt-3 text-sm font-medium text-[#1E293B] lg:text-[#475569]">
                <Typewriter text={t.hero.micro} speed={24} delay={300} />
              </p>
            </Reveal>

            <Reveal dir="u" delay={0.2}>
              <div className="mt-8 grid max-w-[560px] grid-cols-3 gap-5 border-t border-[#0F172A]/15 pt-6 sm:gap-8">
                {t.hero.stats.map((s) => (
                  <div key={s.l}>
                    <b className="block font-display text-2xl font-bold uppercase tracking-[0.015em] text-[#0F172A] sm:text-3xl">
                      {s.v}
                    </b>
                    <span className="mt-1 block text-xs font-medium leading-snug text-[#1E293B] sm:text-sm lg:text-[#475569]">{s.l}</span>
                  </div>
                ))}
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* SLIDE 2 — LAYANAN (Visual-First) */}
      <section id="layanan" className="slide-page bg-soft-band border-t border-[#0F172A]/[0.06]">
        <div className="wrap">
          <Reveal dir="l">
            <div className="eyebrow">
              <span className="h-1.5 w-1.5 rounded-full bg-gradient-to-r from-[#2563EB] to-[#0EA5E9]" />
              01 / {t.nav.services}
            </div>
            <h2 className="h2">
              <Typewriter text={t.services.title} speed={34} />
            </h2>
            <p className="lead">{t.services.lead}</p>
          </Reveal>

          <div className="grid items-stretch gap-5 lg:grid-cols-[0.82fr_1.48fr]">
            <Reveal dir="l" delay={0.05} className="h-full">
              <div className="relative h-full min-h-[240px] overflow-hidden rounded-3xl border border-[#0F172A]/10 bg-white shadow-[0_24px_54px_-28px_rgba(37,99,235,0.22)]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/projects/moms-kitchen-cover.jpg"
                  alt="Aplikasi Web & Kasir POS untuk UMKM"
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-x-3 bottom-3 rounded-2xl border border-white/60 bg-white/85 px-4 py-2.5 backdrop-blur-md">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#2563EB]">
                    UMKM Digital Studio
                  </span>
                  <p className="text-xs font-semibold text-[#0F172A]">
                    Web, POS &amp; Mobile Apps
                  </p>
                </div>
              </div>
            </Reveal>

            <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
              {t.services.items.map((s, i) => (
                <Reveal key={s.t} dir={i % 2 === 0 ? "l" : "r"} delay={i * 0.05} className="h-full">
                  <div className="card group flex flex-col !p-4">
                    <div className="mb-2.5 flex items-center justify-between">
                      <ServiceFlatIcon index={i} />
                      <span className="font-display text-xs font-bold text-[#94A3B8]">
                        0{i + 1}
                      </span>
                    </div>
                    <h3 className="mb-1 text-base font-bold text-[#0F172A]">{s.t}</h3>
                    <p className="mb-3 flex-1 text-xs leading-relaxed text-[#64748B]">{s.d}</p>
                    <div className="border-t border-[#0F172A]/[0.07] pt-2.5 text-[10px] font-semibold uppercase tracking-wider text-[#2563EB]">
                      {s.p}
                    </div>
                  </div>
                </Reveal>
              ))}

              <Reveal dir="r" delay={0.28} className="h-full">
                <div className="flex h-full flex-col rounded-2xl bg-gradient-to-br from-[#0F172A] via-[#1E3A8A] to-[#2563EB] p-4 text-white shadow-[0_20px_44px_-20px_rgba(37,99,235,0.45)] transition duration-200 hover:-translate-y-0.5">
                  <div className="mb-2.5 flex items-center justify-between">
                    <ServiceFlatIcon index={5} inverted />
                    <span className="font-display text-xs font-bold text-white/50">06</span>
                  </div>
                  <h3 className="mb-1 text-base font-bold text-white">{t.services.unlimited.t}</h3>
                  <p className="mb-3 flex-1 text-xs leading-relaxed text-white/80">{t.services.unlimited.d}</p>
                  <a
                    href="#kontak"
                    className="inline-flex items-center gap-2 border-t border-white/15 pt-2.5 text-xs font-semibold text-[#BFDBFE] no-underline hover:text-white hover:underline"
                  >
                    {t.services.unlimited.p}
                  </a>
                </div>
              </Reveal>
            </div>
          </div>
        </div>
      </section>

      {/* SLIDE 3 — KEUNGGULAN (Visual-First) */}
      <section
        id="keunggulan"
        className="slide-page border-t border-[#0F172A]/[0.06] bg-gradient-to-b from-[#F4F8FF] via-[#F8FBFF] to-white"
      >
        <div className="wrap">
          <Reveal dir="l">
            <div className="eyebrow">
              <span className="h-1.5 w-1.5 rounded-full bg-gradient-to-r from-[#2563EB] to-[#0EA5E9]" />
              02 / {t.nav.strengths}
            </div>
            <h2 className="h2">{t.why.title}</h2>
            <p className="lead">{t.why.lead}</p>
          </Reveal>

          <Reveal dir="u" delay={0.08}>
            <div className="mb-4 grid items-center gap-6 rounded-3xl border border-[#2563EB]/15 bg-gradient-to-br from-white via-[#F8FBFF] to-[#EFF6FF] p-5 shadow-[0_20px_50px_-28px_rgba(37,99,235,0.2)] sm:p-6 lg:grid-cols-[1.08fr_0.92fr]">
              <div>
                <h3 className="mb-2 text-[clamp(1.35rem,2.4vw,1.95rem)] font-extrabold text-[#0F172A]">
                  <Typewriter text={t.why.bigTitle} speed={28} />
                </h3>
                <p className="mb-4 text-sm text-[#64748B]">{t.why.bigDesc}</p>
                <ul className="m-0 grid list-none gap-2 p-0">
                  {t.why.bullets.map((b) => (
                    <li key={b} className="flex items-start gap-2.5 text-sm font-medium text-[#0F172A]">
                      <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-gradient-to-br from-[#2563EB] to-[#0EA5E9] text-[11px] font-bold text-white">
                        ✓
                      </span>
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="overflow-hidden rounded-2xl border border-[#0F172A]/[0.08] bg-white shadow-sm">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/illustrations/umkm-dev-workspace.svg"
                  alt="Software development workspace dan kode sumber"
                  className="block max-h-[250px] w-full object-contain"
                />
              </div>
            </div>
          </Reveal>

          <div className="grid gap-4 md:grid-cols-3">
            {t.why.cards.map((c, i) => (
              <Reveal key={c.t} dir={i === 0 ? "l" : i === 1 ? "u" : "r"} delay={0.1 + i * 0.08} className="h-full">
                <div className="card">
                  <div className="text-grad mb-3 font-display text-2xl font-extrabold">
                    0{i + 1}
                  </div>
                  <h3 className="mb-1.5 text-lg font-bold text-[#0F172A]">{c.t}</h3>
                  <p className="text-xs leading-relaxed text-[#64748B] sm:text-sm">{c.d}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* SLIDE 4 — DEMO APP INTERAKTIF */}
      <section id="proyek" className="slide-page border-t border-[#0F172A]/[0.06] bg-white">
        <div className="wrap">
          {activeDemo && (
            <Reveal dir="u">
              <div className="min-w-0 rounded-2xl border border-[#2563EB]/15 bg-gradient-to-b from-[#F8FBFF] to-white p-4 shadow-[0_24px_60px_-30px_rgba(37,99,235,0.22)] sm:rounded-3xl sm:p-6">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-[#0F172A]/[0.08] pb-3.5">
                  <div>
                    <div className="mb-0.5 inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.14em] text-[#2563EB]">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#2563EB]" />
                      03 / {showcaseCopy.badge}
                    </div>
                    <h2 className="font-display text-xl font-extrabold text-[#0F172A] sm:text-2xl">
                      <Typewriter text={showcaseCopy.title} speed={30} />
                    </h2>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                    {APP_DEMO_LIST.map((item) => {
                      const isCurrent = item.slug === activeDemo.slug;
                      return (
                        <button
                          key={item.slug}
                          type="button"
                          onClick={() => setSelectedSlug(item.slug)}
                          className={`rounded-full px-3 py-1.5 text-xs font-semibold transition sm:px-4 ${
                            isCurrent
                              ? "bg-[#0F172A] text-white shadow-sm"
                              : "border border-[#0F172A]/12 bg-white text-[#0F172A] hover:border-[#2563EB]/40"
                          }`}
                        >
                          {item.name}
                        </button>
                      );
                    })}
                    {projects
                      .filter((p) => !getProjectAppDemo(p.slug))
                      .map((upcoming) => (
                        <span
                          key={upcoming.slug}
                          className="inline-flex items-center gap-1.5 rounded-full border border-dashed border-[#0F172A]/15 bg-white/70 px-3 py-1.5 text-xs font-medium text-[#64748B]"
                        >
                          {upcoming.title}
                          <span className="rounded-full bg-[#EFF6FF] px-2 py-0.5 text-[10px] font-semibold text-[#2563EB]">
                            {showcaseCopy.soon}
                          </span>
                        </span>
                      ))}
                  </div>
                </div>

                <AppPageDemo demo={activeDemo} />
              </div>
            </Reveal>
          )}
        </div>
      </section>

      {/* SLIDE 5 — GALERI FOTO PROYEK */}
      <section id="katalog" className="slide-page bg-soft-band border-t border-[#0F172A]/[0.06]">
        <div className="wrap">
          <Reveal dir="l">
            <div className="eyebrow">
              <span className="h-1.5 w-1.5 rounded-full bg-gradient-to-r from-[#2563EB] to-[#0EA5E9]" />
              04 / {t.nav.projects}
            </div>
            <h2 className="h2">
              <Typewriter text={t.projects.title} speed={34} />
            </h2>
            <p className="lead">{t.projects.lead}</p>
          </Reveal>

          <Reveal dir="u" delay={0.06}>
            <ProjectGallery projects={projects} onOpenProject={setOpen} />
          </Reveal>
        </div>
      </section>

      {open && <ProjectModal project={open} onClose={() => setOpen(null)} />}

      {/* SLIDE 6 — TIM (Visual-First) */}
      <section id="tim" className="slide-page border-t border-[#0F172A]/[0.06] bg-white">
        <div className="wrap">
          <Reveal dir="l">
            <div className="eyebrow">
              <span className="h-1.5 w-1.5 rounded-full bg-gradient-to-r from-[#2563EB] to-[#0EA5E9]" />
              05 / {t.nav.team}
            </div>
            <h2 className="h2">{t.team.title}</h2>
            <p className="lead">{t.team.lead}</p>
          </Reveal>

          <div className="grid items-stretch gap-5 lg:grid-cols-[0.88fr_1.32fr]">
            <Reveal dir="l" delay={0.05} className="h-full">
              <div className="relative h-full min-h-[240px] overflow-hidden rounded-3xl border border-[#0F172A]/10 bg-white shadow-[0_24px_54px_-28px_rgba(37,99,235,0.2)]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/illustrations/umkm-team-studio.jpg"
                  alt="Tim Kodepetak Studio berdiskusi bersama pemilik UMKM"
                  className="h-full w-full object-cover"
                />
              </div>
            </Reveal>

            <div className="grid gap-4 md:grid-cols-3">
              {t.team.members.map((m, i) => (
                <Reveal key={m.n} dir={i === 0 ? "l" : i === 1 ? "u" : "r"} delay={i * 0.08} className="h-full">
                  <div className="card">
                    <TeamAvatarVector index={i} />
                    <h3 className="mb-1 text-lg font-extrabold text-[#0F172A]">{m.n}</h3>
                    <div className="mb-2 text-[11px] font-bold uppercase tracking-wider text-[#2563EB]">
                      {m.r}
                    </div>
                    <p className="text-xs leading-relaxed text-[#64748B] sm:text-sm">{m.d}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* SLIDE 7 — PROSES */}
      <section id="proses" className="slide-page bg-soft-band border-t border-[#0F172A]/[0.06]">
        <div className="wrap">
          <Reveal dir="l">
            <div className="eyebrow">
              <span className="h-1.5 w-1.5 rounded-full bg-gradient-to-r from-[#2563EB] to-[#0EA5E9]" />
              06 / {t.nav.process}
            </div>
            <h2 className="h2">{t.process.title}</h2>
            <p className="lead">{t.process.lead}</p>
          </Reveal>

          <div className="grid gap-5 md:grid-cols-4">
            {t.process.steps.map((s, i) => (
              <Reveal key={s.t} dir={i === 0 ? "l" : i === 3 ? "r" : "u"} delay={i * 0.08} className="h-full">
                <div className="card relative">
                  <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#2563EB] to-[#0EA5E9] font-display text-sm font-extrabold text-white shadow-[0_8px_18px_-6px_rgba(37,99,235,0.45)]">
                    0{i + 1}
                  </div>
                  <h3 className="mb-2 text-lg font-bold text-[#0F172A]">{s.t}</h3>
                  <p className="text-sm text-[#64748B]">{s.d}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* SLIDE 8 — KONTAK + FOOTER */}
      <section
        id="kontak"
        className="slide-page border-t border-[#0F172A]/[0.06] bg-gradient-to-b from-[#F5F9FF] to-white"
      >
        <div className="wrap flex flex-1 flex-col justify-between gap-6">
          <div className="my-auto grid items-center gap-8 lg:grid-cols-[0.95fr_1.05fr]">
            <div>
              <Reveal dir="l">
                <div className="eyebrow">
                  <span className="h-1.5 w-1.5 rounded-full bg-gradient-to-r from-[#2563EB] to-[#0EA5E9]" />
                  07 / {t.nav.contact}
                </div>
                <h2 className="h2">
                  <Typewriter text={t.contact.title} speed={32} />
                </h2>
                <p className="lead">{t.contact.lead}</p>
              </Reveal>

              <Reveal dir="l" delay={0.1}>
                <div className="grid gap-2.5 border-t border-[#0F172A]/10 pt-4 text-sm text-[#64748B]">
                  <div className="flex items-center gap-3">
                    <span className="h-2 w-2 rounded-full bg-[#2563EB]" />
                    <strong className="font-semibold text-[#0F172A]">halo@kodepetak.example</strong>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="h-2 w-2 rounded-full bg-[#0EA5E9]" />
                    <span>+62 812-0000-0000</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="h-2 w-2 rounded-full bg-[#94A3B8]" />
                    <span>{t.contact.city}</span>
                  </div>
                </div>
                <ContactPeopleIllustration />
              </Reveal>
            </div>

            <Reveal dir="r" delay={0.1}>
              <div className="rounded-2xl border border-[#0F172A]/[0.08] bg-white p-5 shadow-[0_20px_50px_-24px_rgba(37,99,235,0.18)] sm:rounded-3xl sm:p-7">
                <ContactForm />
              </div>
            </Reveal>
          </div>

          <footer className="flex flex-col items-center justify-between gap-3 border-t border-[#0F172A]/[0.08] pt-5 text-center sm:flex-row sm:text-left">
            <div className="inline-flex items-center gap-2.5 font-display text-sm font-extrabold text-[#0F172A]">
              <span className="grid h-6 w-6 place-items-center rounded-lg bg-gradient-to-br from-[#2563EB] to-[#0EA5E9] text-white">
                <span className="h-1.5 w-1.5 rounded-[2px] bg-white" />
              </span>
              Kodepetak Studio
            </div>
            <p className="text-xs text-[#64748B]">{t.footer}</p>
          </footer>
        </div>
      </section>
    </main>
  );
}
