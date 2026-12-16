"use client";

import { useEffect, useRef, useState } from "react";

type Props = {
  text: string;
  speed?: number;
  delay?: number;
  className?: string;
  keepCursor?: boolean;
};

/** Animasi mengetik yang aktif saat teks masuk viewport, tanpa pergeseran layout. */
export default function Typewriter({
  text,
  speed = 32,
  delay = 120,
  className = "",
  keepCursor = false,
}: Props) {
  const ref = useRef<HTMLSpanElement>(null);
  const [started, setStarted] = useState(false);
  const [count, setCount] = useState(0);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const rm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (rm) {
      setReduced(true);
      setStarted(true);
      setCount(text.length);
      return;
    }

    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setStarted(true);
          io.disconnect();
        }
      },
      { threshold: 0.2 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [text]);

  useEffect(() => {
    if (!started || reduced) return;

    setCount(0);
    let timer: ReturnType<typeof setTimeout>;
    let index = 0;

    const step = () => {
      index += 1;
      setCount(index);
      if (index < text.length) {
        timer = setTimeout(step, speed);
      }
    };

    timer = setTimeout(() => {
      if (text.length > 0) step();
    }, delay);

    return () => clearTimeout(timer);
  }, [started, reduced, text, speed, delay]);

  const showCaret = !reduced && started && (count < text.length || keepCursor);

  return (
    <span ref={ref} className={`relative inline-block ${className}`} aria-label={text}>
      <span className="invisible" aria-hidden="true">
        {text}
      </span>
      <span className="absolute inset-0" aria-hidden="true">
        {text.slice(0, count)}
        {showCaret && <span className="type-caret" />}
      </span>
    </span>
  );
}
