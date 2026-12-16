"use client";

import { useState, type FormEvent } from "react";
import { useLang } from "@/lib/i18n";
import { createBrowserSupabase } from "@/lib/supabase/client";

/** Form kontak: menyimpan pesan ke tabel `messages` di Supabase. */
export default function ContactForm() {
  const { t } = useLang();
  const [state, setState] = useState<"idle" | "sending" | "ok" | "error">("idle");

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    setState("sending");
    try {
      const supabase = createBrowserSupabase();
      const { error } = await supabase.from("messages").insert({
        name: String(fd.get("nama") ?? ""),
        email: String(fd.get("email") ?? ""),
        message: String(fd.get("pesan") ?? ""),
      });
      if (error) throw error;
      form.reset();
      setState("ok");
    } catch {
      setState("error");
    }
  }

  const c = t.contact;
  return (
    <form onSubmit={onSubmit} className="grid gap-4 text-[#0F172A]">
      <div>
        <label htmlFor="contact-name" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#64748B]">
          {c.name}
        </label>
        <input id="contact-name" name="nama" className="field" placeholder={c.name} required />
      </div>
      <div>
        <label htmlFor="contact-email" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#64748B]">
          {c.email}
        </label>
        <input id="contact-email" name="email" type="email" className="field" placeholder="nama@usaha.com" required />
      </div>
      <div>
        <label htmlFor="contact-msg" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#64748B]">
          {c.msg}
        </label>
        <textarea id="contact-msg" name="pesan" className="field min-h-[128px] resize-y" placeholder={c.msg} required />
      </div>
      <button type="submit" className="btn btn-cta mt-1 w-full" disabled={state === "sending"}>
        {state === "sending" ? c.sending : c.send}
      </button>
      <div
        role="status"
        className={`min-h-[1.4em] text-sm font-medium ${
          state === "error" ? "text-red-600" : "text-[#2563EB]"
        }`}
      >
        {state === "ok" ? c.sent : state === "error" ? c.fail : ""}
      </div>
    </form>
  );
}
