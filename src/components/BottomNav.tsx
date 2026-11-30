"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { IconHistory, IconStore, IconToday } from "./icons";

const NAV_ITEMS = [
  {
    href: "/",
    label: "Hari Ini",
    icon: IconToday,
    isActive: (pathname: string) => pathname === "/",
  },
  {
    href: "/riwayat",
    label: "Riwayat",
    icon: IconHistory,
    isActive: (pathname: string) =>
      pathname.startsWith("/riwayat") || pathname.startsWith("/transaksi"),
  },
  {
    href: "/toko",
    label: "Toko",
    icon: IconStore,
    isActive: (pathname: string) => pathname.startsWith("/toko"),
  },
];

export function BottomNav() {
  const pathname = usePathname();

  if (pathname === "/login" || pathname === "/register") {
    return null;
  }

  return (
    <nav
      aria-label="Navigasi utama"
      className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md bg-white border-t border-[#E5E7EB] z-40 pb-[env(safe-area-inset-bottom)]"
    >
      <div className="grid grid-cols-3">
        {NAV_ITEMS.map((item) => {
          const active = item.isActive(pathname);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={`relative flex flex-col items-center justify-center gap-1 min-h-[60px] px-2 py-2 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#1E6B52] ${
                active
                  ? "text-[#1E6B52]"
                  : "text-[#475569] hover:text-[#1E293B]"
              }`}
            >
              {active && (
                <span
                  aria-hidden="true"
                  className="absolute top-0 left-6 right-6 h-[3px] rounded-b-full bg-[#1E6B52]"
                />
              )}
              <Icon className="w-6 h-6" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
