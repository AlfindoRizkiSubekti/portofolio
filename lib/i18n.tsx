"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { dict, type Dict, type Lang } from "./dict";

type Ctx = { lang: Lang; t: Dict; setLang: (l: Lang) => void };

const LangContext = createContext<Ctx>({ lang: "id", t: dict.id, setLang: () => {} });

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setL] = useState<Lang>("id");

  useEffect(() => {
    try {
      const s = localStorage.getItem("lang");
      if (s === "en" || s === "ja") {
        setL(s);
        document.documentElement.lang = s;
        document.title = dict[s].title;
      }
    } catch {}
  }, []);

  const setLang = (l: Lang) => {
    setL(l);
    document.documentElement.lang = l;
    document.title = dict[l].title;
    try {
      localStorage.setItem("lang", l);
    } catch {}
  };

  return <LangContext.Provider value={{ lang, t: dict[lang], setLang }}>{children}</LangContext.Provider>;
}

export const useLang = () => useContext(LangContext);

export const rp = (n: number) => "Rp " + n.toLocaleString("id-ID");
