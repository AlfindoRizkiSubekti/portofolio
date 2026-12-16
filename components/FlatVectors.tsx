"use client";

/**
 * Ilustrasi vektor flat clean bertema Putih, Biru Lembut, dan Deep Slate (tanpa warna oranye).
 */
export function HeroStudioVisual() {
  return (
    <div className="relative mx-auto w-full max-w-[660px]">
      {/* Bingkai studio putih dengan bayangan biru lembut */}
      <div className="relative overflow-hidden rounded-[26px] border border-[#0F172A]/[0.08] bg-white p-4 shadow-[0_32px_70px_-30px_rgba(37,99,235,0.22)] sm:p-5">
        {/* Header browser minimalis */}
        <div className="mb-3.5 flex items-center justify-between border-b border-[#0F172A]/[0.07] pb-3">
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-[#0F172A]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#2563EB]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#CBD5E1]" />
          </div>
          <span className="rounded-full bg-[#F8FBFF] px-3 py-1 text-[11px] font-semibold tracking-wide text-[#2563EB]">
            kodepetak.studio
          </span>
        </div>

        {/* Ilustrasi kolaborasi UMKM dan tim digital */}
        <div className="overflow-hidden rounded-2xl bg-white">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/illustrations/hero-umkm.png"
            alt="Ilustrasi kolaborasi UMKM dan developer"
            className="block max-h-[380px] w-full object-contain xl:max-h-[430px]"
          />
        </div>

        {/* Strip bawah kartu dengan gradasi biru clean */}
        <div className="mt-3.5 flex items-center justify-between gap-3 rounded-2xl bg-gradient-to-r from-[#0F172A] via-[#1E3A8A] to-[#2563EB] px-4 py-2.5 text-white">
          <div className="flex items-center gap-2.5 text-xs font-medium">
            <span className="h-2 w-2 rounded-full bg-[#38BDF8]" />
            <span>100% Source Code Ownership</span>
          </div>
          <span className="font-display text-xs font-bold text-[#BFDBFE]">7–14 Hari</span>
        </div>
      </div>
    </div>
  );
}

/**
 * Ikon layanan flat clean (Putih & Biru Gradasi).
 */
export function ServiceFlatIcon({ index, inverted = false }: { index: number; inverted?: boolean }) {
  return (
    <div
      className={`mb-5 grid h-11 w-11 place-items-center rounded-xl transition ${
        inverted
          ? "bg-white/15 text-white"
          : "bg-[#EFF6FF] text-[#2563EB] group-hover:bg-gradient-to-br group-hover:from-[#2563EB] group-hover:to-[#0EA5E9] group-hover:text-white"
      }`}
      aria-hidden="true"
    >
      {index === 0 && (
        <svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3" y="4" width="18" height="14" rx="2.5" />
          <path d="M3 9h18M8 20h8M12 18v2" />
        </svg>
      )}
      {index === 1 && (
        <svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <rect x="4" y="3" width="16" height="18" rx="2.5" />
          <path d="M8 7h8M8 11h2M14 11h2M8 15h2M14 15h2" />
        </svg>
      )}
      {index === 2 && (
        <svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <rect x="6" y="2.5" width="12" height="19" rx="2.5" />
          <path d="M10.5 18h3" />
        </svg>
      )}
      {index === 3 && (
        <svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <path d="M4 19h16M7 15v-4M12 15V8M17 15v-6" />
        </svg>
      )}
      {index === 4 && (
        <svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="6" cy="12" r="2.5" />
          <circle cx="18" cy="6" r="2.5" />
          <circle cx="18" cy="18" r="2.5" />
          <path d="M8.3 10.9L15.7 7.1M8.3 13.1L15.7 16.9" />
        </svg>
      )}
      {index >= 5 && (
        <svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <path d="M5 12h14M13 6l6 6-6 6" />
        </svg>
      )}
    </div>
  );
}

/**
 * Potret vektor flat karakter orang bernuansa putih bersih & biru lembut.
 */
export function TeamAvatarVector({ index }: { index: number }) {
  const configs = [
    { bg: "#EFF6FF", shirt: "#2563EB", accent: "#FFFFFF", glasses: false },
    { bg: "#F0F9FF", shirt: "#0F172A", accent: "#38BDF8", glasses: true },
    { bg: "#EEF2FF", shirt: "#0EA5E9", accent: "#FFFFFF", glasses: false },
  ];
  const cfg = configs[index % configs.length];

  return (
    <svg
      viewBox="0 0 88 88"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="mb-5 h-[72px] w-[72px]"
      aria-hidden="true"
    >
      <circle cx="44" cy="44" r="43" fill={cfg.bg} stroke="#DBEAFE" strokeWidth="1.5" />
      <mask id={`clean-avatar-${index}`} style={{ maskType: "alpha" }} maskUnits="userSpaceOnUse" x="1" y="1" width="86" height="86">
        <circle cx="44" cy="44" r="43" fill="#FFFFFF" />
      </mask>
      <g mask={`url(#clean-avatar-${index})`}>
        <path d="M16 90C16 68 28 58 44 58C60 58 72 68 72 90H16Z" fill={cfg.shirt} />
        <path d="M38 58L44 68L50 58" fill={cfg.accent} />
        <rect x="38" y="48" width="12" height="13" rx="6" fill="#FFFFFF" stroke="#0F172A" strokeWidth="1.7" />
        <circle cx="44" cy="36" r="16.5" fill="#FFFFFF" stroke="#0F172A" strokeWidth="1.9" />
        {index === 1 ? (
          <path d="M27 38C27 23 34 17 44 17C54 17 61 23 61 38C57 30 52 27 44 27C36 27 31 30 27 38Z" fill="#0F172A" />
        ) : (
          <path d="M28 35C28 23 35 17 45 17C55 17 60 24 60 33C54 27 48 25 38 26C33 27 30 30 28 35Z" fill="#0F172A" />
        )}
        {cfg.glasses ? (
          <>
            <rect x="34" y="33" width="8" height="6" rx="2.5" stroke="#0F172A" strokeWidth="1.6" />
            <rect x="46" y="33" width="8" height="6" rx="2.5" stroke="#0F172A" strokeWidth="1.6" />
            <path d="M42 36H46" stroke="#0F172A" strokeWidth="1.6" />
          </>
        ) : (
          <>
            <circle cx="38.5" cy="36.5" r="1.8" fill="#0F172A" />
            <circle cx="49.5" cy="36.5" r="1.8" fill="#0F172A" />
          </>
        )}
        <path d="M40 43C42 45 46 45 48 43" stroke="#0F172A" strokeWidth="1.8" strokeLinecap="round" />
      </g>
    </svg>
  );
}

/**
 * Ilustrasi vektor flat konsultasi bernuansa putih & biru gradasi untuk section Kontak.
 */
export function ContactPeopleIllustration() {
  return (
    <svg
      viewBox="0 0 360 156"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="mt-5 h-auto w-full max-w-[300px]"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="contactBubbleGrad" x1="168" y1="84" x2="330" y2="126" gradientUnits="userSpaceOnUse">
          <stop stopColor="#2563EB" />
          <stop offset="1" stopColor="#0EA5E9" />
        </linearGradient>
      </defs>
      <rect x="1" y="1" width="358" height="154" rx="20" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="1.5" />
      <circle cx="72" cy="84" r="42" fill="#EFF6FF" />

      {/* Karakter konsultan */}
      <path d="M36 144C36 114 50 102 72 102C94 102 108 114 108 144H36Z" fill="#0F172A" />
      <circle cx="72" cy="75" r="20" fill="#FFFFFF" stroke="#0F172A" strokeWidth="1.9" />
      <path d="M52 74C52 60 62 52 73 52C85 52 92 60 92 72C86 65 78 63 67 64C60 65 55 69 52 74Z" fill="#0F172A" />
      <circle cx="66.5" cy="76" r="1.9" fill="#0F172A" />
      <circle cx="78.5" cy="76" r="1.9" fill="#0F172A" />
      <path d="M68 84C70.5 86.5 74.5 86.5 77 84" stroke="#0F172A" strokeWidth="1.9" strokeLinecap="round" />

      {/* Gelembung chat putih & gradasi biru */}
      <rect x="136" y="28" width="194" height="42" rx="14" fill="#F8FBFF" stroke="#E2E8F0" strokeWidth="1.5" />
      <rect x="152" y="42" width="94" height="6.5" rx="3.25" fill="#0F172A" />
      <rect x="152" y="54" width="136" height="5" rx="2.5" fill="#94A3B8" />

      <rect x="168" y="84" width="162" height="42" rx="14" fill="url(#contactBubbleGrad)" />
      <rect x="184" y="98" width="84" height="6.5" rx="3.25" fill="#FFFFFF" />
      <rect x="184" y="110" width="114" height="5" rx="2.5" fill="#DBEAFE" />
    </svg>
  );
}
