import type { Metadata } from "next";
import { Oswald, Barlow_Condensed, Noto_Sans_JP } from "next/font/google";
import { LanguageProvider } from "@/lib/i18n";
import "./globals.css";

const display = Oswald({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--font-display" });
const body = Barlow_Condensed({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--font-body" });
const jp = Noto_Sans_JP({ subsets: ["latin"], weight: ["400", "500", "800"], variable: "--font-jp", preload: false });

export const metadata: Metadata = {
  title: "Kodepetak Studio – Web & Aplikasi untuk UMKM dan Bisnis",
  description:
    "Jasa pembuatan web dan aplikasi untuk UMKM dan bisnis berbagai skala. Pengerjaan cepat, garansi 1 tahun, kode sumber milik Anda.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" className={`${display.variable} ${body.variable} ${jp.variable}`}>
      <body>
        <LanguageProvider>{children}</LanguageProvider>
      </body>
    </html>
  );
}
