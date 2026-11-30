import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { BottomNav } from "@/components/BottomNav";

const plusJakartaSans = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "KasirNota — Catatan Kasir & Brankas Nota UMKM",
  description:
    "Catat pemasukan, pengeluaran modal, dan simpan foto nota belanja UMKM secara otomatis.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#FAF9F6",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className={plusJakartaSans.variable}>
      <body className="min-h-screen bg-[#F2F0EB] text-[#1E293B] font-sans text-base antialiased">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-[#1E6B52] focus:px-4 focus:py-3 focus:text-white focus:font-semibold"
        >
          Langsung ke konten utama
        </a>
        <div className="max-w-md mx-auto min-h-screen bg-[#FAF9F6] border-x border-[#E5E7EB]/70 flex flex-col relative">
          <main id="main-content" className="flex-1 pb-24 kn-animate-page">
            {children}
          </main>
          <BottomNav />
        </div>
      </body>
    </html>
  );
}
