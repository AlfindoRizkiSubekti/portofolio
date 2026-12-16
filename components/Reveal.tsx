"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

type Props = { children: ReactNode; dir?: "l" | "r" | "u"; delay?: number; className?: string };

/** Elemen muncul halus satu kali saat terlihat di layar. */
export default function Reveal({ children, dir = "u", delay = 0, className = "" }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const [on, setOn] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setOn(true);
          io.disconnect();
        }
      },
      { threshold: 0.12 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={ref} style={{ transitionDelay: `${delay}s` }} className={`rv rv-${dir} ${on ? "in" : ""} ${className}`}>
      {children}
    </div>
  );
}
