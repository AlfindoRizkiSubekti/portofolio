"use client";

import { useEffect, useState } from "react";
import { useLang } from "@/lib/i18n";

/** Judul hero clean dengan animasi mengetik bergantian berwarna gradasi biru royal–langit. */
export default function HeroTitle() {
  const { t } = useLang();
  const words = t.hero.words;
  const [wordIdx, setWordIdx] = useState(0);
  const [charCount, setCharCount] = useState(0);
  const [deleting, setDeleting] = useState(false);
  const [reduced, setReduced] = useState(false);
  const longest = words.reduce((a, b) => (b.length > a.length ? b : a), "");

  useEffect(() => {
    const rm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setReduced(rm);
    setWordIdx(0);
    if (rm) {
      setCharCount(words[0].length);
      setDeleting(false);
      return;
    }
    setCharCount(0);
    setDeleting(false);
  }, [words]);

  useEffect(() => {
    if (reduced) return;
    const current = words[wordIdx] ?? "";
    let timer: ReturnType<typeof setTimeout>;

    if (!deleting) {
      if (charCount < current.length) {
        timer = setTimeout(() => setCharCount((c) => c + 1), 55);
      } else {
        timer = setTimeout(() => setDeleting(true), 2200);
      }
    } else {
      if (charCount > 0) {
        timer = setTimeout(() => setCharCount((c) => c - 1), 30);
      } else {
        timer = setTimeout(() => {
          setDeleting(false);
          setWordIdx((i) => (i + 1) % words.length);
        }, 280);
      }
    }

    return () => clearTimeout(timer);
  }, [charCount, deleting, wordIdx, words, reduced]);

  const displayed = reduced ? words[0] : (words[wordIdx] ?? "").slice(0, charCount);

  return (
    <h1 className="mb-5 text-[clamp(2.1rem,3.7vw,3.5rem)] font-bold uppercase leading-[1.06] tracking-[0.01em] text-[#0F172A]">
      <span className="block lg:whitespace-nowrap">{t.hero.prefix}</span>
      <span className="relative mt-1.5 block lg:whitespace-nowrap [overflow-wrap:anywhere]">
        <span className="invisible" aria-hidden="true">
          {longest}
        </span>
        <span className="absolute inset-0" aria-label={words[0]}>
          <span className="text-grad">{displayed}</span>
          {!reduced && <span className="type-caret" aria-hidden="true" />}
        </span>
      </span>
    </h1>
  );
}
