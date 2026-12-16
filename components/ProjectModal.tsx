"use client";

import { useEffect, useState } from "react";
import { useLang } from "@/lib/i18n";
import type { Project } from "@/lib/projects";
import { getProjectAppDemo } from "@/lib/projectDemos";
import AppPageDemo from "./AppPageDemo";
import { DemoGofood, DemoKasir, DemoSmartClass } from "./demos";

/** Tampilan mock clean bernuansa putih & gradasi biru lembut jika proyek belum punya screenshot. */
export function Mock({ hue, h = 230 }: { hue: number; h?: number }) {
  const variant = Math.abs(hue) % 3;
  return (
    <div className="overflow-hidden rounded-2xl border border-[#0F172A]/10 bg-white">
      <div className="flex items-center justify-between border-b border-[#0F172A]/[0.07] bg-[#F8FBFF] px-4 py-2.5">
        <div className="flex gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-[#0F172A]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#2563EB]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#CBD5E1]" />
        </div>
        <span className="h-2 w-20 rounded-full bg-[#E2E8F0]" />
      </div>

      <div className="grid grid-cols-12 gap-3 bg-gradient-to-br from-white to-[#F8FBFF] p-4" style={{ height: h }}>
        {variant === 0 && (
          <>
            <div className="col-span-12 flex items-center justify-between rounded-xl bg-gradient-to-r from-[#0F172A] to-[#1E3A8A] px-4 py-3">
              <span className="h-2.5 w-24 rounded-full bg-white" />
              <span className="h-5 w-14 rounded-full bg-[#38BDF8]" />
            </div>
            <div className="col-span-5 row-span-2 rounded-xl border border-[#E2E8F0] bg-white p-3">
              <div className="mb-2 h-2 w-14 rounded-full bg-[#94A3B8]" />
              <div className="h-6 w-20 rounded-lg bg-[#2563EB]" />
            </div>
            <div className="col-span-7 rounded-xl bg-[#EFF6FF] p-3">
              <div className="h-2.5 w-24 rounded-full bg-[#2563EB]" />
            </div>
            <div className="col-span-7 rounded-xl border border-[#E2E8F0] bg-white p-3">
              <div className="h-2 w-28 rounded-full bg-[#CBD5E1]" />
            </div>
          </>
        )}

        {variant === 1 && (
          <>
            <div className="col-span-4 row-span-3 rounded-xl bg-gradient-to-b from-[#0F172A] to-[#1E3A8A] p-3">
              <div className="mb-3 h-2.5 w-12 rounded-full bg-[#38BDF8]" />
              <div className="mb-2 h-2 w-16 rounded-full bg-white/30" />
              <div className="h-2 w-12 rounded-full bg-white/20" />
            </div>
            <div className="col-span-8 rounded-xl border border-[#E2E8F0] bg-white p-3">
              <div className="h-2.5 w-32 rounded-full bg-[#0F172A]" />
            </div>
            <div className="col-span-4 rounded-xl bg-gradient-to-br from-[#2563EB] to-[#0EA5E9] p-3" />
            <div className="col-span-4 rounded-xl border border-[#E2E8F0] bg-[#EFF6FF] p-3" />
            <div className="col-span-8 rounded-xl border border-[#E2E8F0] bg-white p-3" />
          </>
        )}

        {variant === 2 && (
          <>
            <div className="col-span-8 rounded-xl bg-gradient-to-r from-[#2563EB] to-[#0EA5E9] p-3">
              <div className="h-2.5 w-28 rounded-full bg-white" />
            </div>
            <div className="col-span-4 rounded-xl bg-[#0F172A] p-3" />
            <div className="col-span-4 row-span-2 rounded-xl border border-[#E2E8F0] bg-white p-3" />
            <div className="col-span-4 row-span-2 rounded-xl border border-[#E2E8F0] bg-[#EFF6FF] p-3" />
            <div className="col-span-4 row-span-2 rounded-xl border border-[#E2E8F0] bg-white p-3" />
          </>
        )}
      </div>
    </div>
  );
}

const DEMOS = { kasir: DemoKasir, gofood: DemoGofood, smartclass: DemoSmartClass } as const;

export default function ProjectModal({ project, onClose }: { project: Project; onClose: () => void }) {
  const { t } = useLang();
  const p = t.projects;
  const [tab, setTab] = useState<"v" | "d">("v");
  const [gi, setGi] = useState(0);
  const count = project.images.length || 3;
  const Demo = project.demo ? DEMOS[project.demo] : null;
  const appDemo = getProjectAppDemo(project.slug);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-[#0F172A]/55 p-2.5 backdrop-blur-sm sm:p-4"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="mt"
        className={`max-h-[92vh] w-full overflow-auto rounded-2xl border border-[#0F172A]/10 bg-white p-4 text-[#0F172A] shadow-2xl sm:rounded-3xl sm:p-6 ${
          appDemo ? "max-w-[1060px]" : "max-w-[740px]"
        }`}
      >
        <div className="mb-4 flex items-center justify-between gap-4 border-b border-[#0F172A]/10 pb-3 sm:mb-5 sm:pb-4">
          <h3 id="mt" className="text-lg font-extrabold sm:text-2xl">{project.title}</h3>
          <button className="btn btn-sm" onClick={onClose}>{p.close}</button>
        </div>

        <div className="mb-5 flex flex-wrap gap-2">
          <button className={`btn btn-sm ${tab === "v" ? "btn-on" : ""}`} onClick={() => setTab("v")}>
            {p.tabView}
          </button>
          <button className={`btn btn-sm ${tab === "d" ? "btn-on" : ""}`} onClick={() => setTab("d")}>
            {p.tabDemo}
          </button>
        </div>

        {tab === "v" ? (
          appDemo ? (
            <AppPageDemo demo={appDemo} compact />
          ) : (
            <div>
              {project.images.length ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={project.images[gi]} alt={`${project.title} ${gi + 1}`} className="h-[260px] w-full rounded-2xl object-cover" />
              ) : (
                <Mock hue={project.hue + gi} h={230} />
              )}
              <div className="mt-4 flex items-center justify-between gap-2 text-xs font-medium text-[#64748B]">
                <button className="btn btn-sm" onClick={() => setGi((gi - 1 + count) % count)}>{p.prev}</button>
                <span>
                  {project.images.length ? p.image : p.slides[gi]} {gi + 1} {p.of} {count}
                </span>
                <button className="btn btn-sm" onClick={() => setGi((gi + 1) % count)}>{p.next}</button>
              </div>
            </div>
          )
        ) : Demo ? (
          <Demo />
        ) : (
          <p className="text-sm text-[#64748B]">{p.noDemo}</p>
        )}

        <p className="note">{p.note}</p>
      </div>
    </div>
  );
}
