export type TransactionCategory =
  | "BAHAN_BAKU"
  | "ONGKIR"
  | "KEMASAN"
  | "PENJUALAN"
  | "OPERASIONAL"
  | "LAINNYA";

export type TransactionType = "INCOME" | "EXPENSE";

export interface CategoryMeta {
  value: TransactionCategory;
  label: string;
  defaultType: TransactionType;
  badgeBg: string;
  badgeText: string;
  badgeBorder: string;
}

export const CATEGORIES: CategoryMeta[] = [
  {
    value: "PENJUALAN",
    label: "Penjualan",
    defaultType: "INCOME",
    badgeBg: "bg-[#F0FDF4]",
    badgeText: "text-[#15803D]",
    badgeBorder: "border-[#BBF7D0]",
  },
  {
    value: "BAHAN_BAKU",
    label: "Bahan Baku",
    defaultType: "EXPENSE",
    badgeBg: "bg-[#FEF3C7]",
    badgeText: "text-[#92400E]",
    badgeBorder: "border-[#FDE68A]",
  },
  {
    value: "ONGKIR",
    label: "Ongkir",
    defaultType: "EXPENSE",
    badgeBg: "bg-[#EFF6FF]",
    badgeText: "text-[#1D4ED8]",
    badgeBorder: "border-[#BFDBFE]",
  },
  {
    value: "KEMASAN",
    label: "Kemasan",
    defaultType: "EXPENSE",
    badgeBg: "bg-[#FFFBEB]",
    badgeText: "text-[#B45309]",
    badgeBorder: "border-[#FDE68A]",
  },
  {
    value: "OPERASIONAL",
    label: "Operasional",
    defaultType: "EXPENSE",
    badgeBg: "bg-[#FEF2F2]",
    badgeText: "text-[#B91C1C]",
    badgeBorder: "border-[#FECACA]",
  },
  {
    value: "LAINNYA",
    label: "Lainnya",
    defaultType: "EXPENSE",
    badgeBg: "bg-[#F8FAFC]",
    badgeText: "text-[#334155]",
    badgeBorder: "border-[#E2E8F0]",
  },
];

export const CATEGORY_MAP: Record<string, CategoryMeta> = Object.fromEntries(
  CATEGORIES.map((c) => [c.value, c])
);

export function getCategoryMeta(category: string): CategoryMeta {
  return (
    CATEGORY_MAP[category] ?? {
      value: "LAINNYA",
      label: category || "Lainnya",
      defaultType: "EXPENSE",
      badgeBg: "bg-[#F8FAFC]",
      badgeText: "text-[#334155]",
      badgeBorder: "border-[#E2E8F0]",
    }
  );
}

/**
 * Bersihkan pemisah titik ribuan / simbol Rupiah sebelum konversi ke number
 * (contoh: "15.000" -> 15000, "Rp 1.250.000" -> 1250000)
 */
export function parseRupiahNumber(value: string | number | null | undefined): number {
  if (typeof value === "number") {
    return Number.isFinite(value) ? Math.max(0, Math.round(value)) : 0;
  }
  if (!value) return 0;
  const digitsOnly = String(value).replace(/[^\d]/g, "");
  if (!digitsOnly) return 0;
  const parsed = Number(digitsOnly);
  return Number.isFinite(parsed) ? parsed : 0;
}

/**
 * Format angka menjadi format Rupiah Indonesia tanpa desimal, contoh: Rp 1.250.000
 */
export function formatRupiah(value: number | string | null | undefined): string {
  const num = typeof value === "string" ? parseFloat(value) : Number(value ?? 0);
  if (!Number.isFinite(num)) return "Rp 0";
  const rounded = Math.round(num);
  const absFormatted = Math.abs(rounded)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return rounded < 0 ? `-Rp ${absFormatted}` : `Rp ${absFormatted}`;
}

const BULAN_INDO = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "Mei",
  "Jun",
  "Jul",
  "Agu",
  "Sep",
  "Okt",
  "Nov",
  "Des",
];

const BULAN_PANJANG = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];

export function formatDateIndo(dateStr: string): string {
  if (!dateStr) return "-";
  const parts = dateStr.split("-");
  if (parts.length !== 3) return dateStr;
  const year = Number(parts[0]);
  const monthIdx = Number(parts[1]) - 1;
  const day = Number(parts[2]);
  if (!year || monthIdx < 0 || monthIdx > 11 || !day) return dateStr;
  return `${day} ${BULAN_INDO[monthIdx]} ${year}`;
}

export function formatMonthYearIndo(dateStr: string): string {
  const parts = dateStr.split("-");
  if (parts.length < 2) return "";
  const year = Number(parts[0]);
  const monthIdx = Number(parts[1]) - 1;
  if (!year || monthIdx < 0 || monthIdx > 11) return dateStr;
  return `${BULAN_PANJANG[monthIdx]} ${year}`;
}

export function getTodayISO(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}
