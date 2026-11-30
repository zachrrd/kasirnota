import Link from "next/link";
import { getDailyDashboardData } from "@/lib/queries";
import {
  formatDateIndo,
  formatRupiah,
  getCategoryMeta,
} from "@/lib/format";
import { DashboardActions } from "@/components/DashboardActions";
import { IconChevronRight } from "@/components/icons";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const data = await getDailyDashboardData();

  const hasTarget = data.dailyTargetProfit > 0;
  const rawProgress = hasTarget
    ? Math.round((data.grossProfit / data.dailyTargetProfit) * 100)
    : 0;
  const clampedProgress = Math.max(0, Math.min(100, rawProgress));

  const diff = data.profitDiffFromYesterday;
  const diffText =
    diff > 0
      ? `+${formatRupiah(diff)} dibanding kemarin`
      : diff < 0
      ? `${formatRupiah(diff)} dibanding kemarin`
      : "Sama dengan kemarin";

  const diffStyle =
    diff > 0
      ? "bg-[#F0FDF4] text-[#15803D] border-[#BBF7D0]"
      : diff < 0
      ? "bg-[#FEF2F2] text-[#B91C1C] border-[#FECACA]"
      : "bg-[#FAF9F6] text-[#475569] border-[#E5E7EB]";

  return (
    <div className="px-4 pt-5 pb-6 space-y-5">
      {/* Header Toko */}
      <header className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-semibold text-[#1E6B52]">KasirNota</p>
          <h1 className="text-xl font-bold text-[#1E293B] truncate">
            {data.shopName}
          </h1>
        </div>
        <div className="shrink-0 rounded-xl border border-[#E5E7EB] bg-white px-3 py-2 text-right">
          <p className="text-xs font-medium text-[#475569]">Hari Ini</p>
          <p className="text-sm font-bold text-[#1E293B]">
            {formatDateIndo(data.date)}
          </p>
        </div>
      </header>

      {/* Kartu Ringkasan Utama */}
      <section
        aria-label="Ringkasan untung hari ini"
        className="rounded-2xl border border-[#E5E7EB] bg-white p-5 space-y-4"
      >
        <div className="space-y-2">
          <p className="text-base font-medium text-[#475569]">
            Untung Kotor Hari Ini
          </p>
          <p
            className={`text-[30px] sm:text-[32px] font-extrabold tracking-tight leading-tight tabular-nums break-words ${
              data.grossProfit < 0 ? "text-[#B91C1C]" : "text-[#1E293B]"
            }`}
          >
            {formatRupiah(data.grossProfit)}
          </p>
          <div className="pt-0.5">
            <span
              className={`inline-flex items-center rounded-full border px-3 py-1 text-sm font-semibold tabular-nums ${diffStyle}`}
            >
              {diffText}
            </span>
          </div>
        </div>

        {/* Target Untung Harian */}
        {hasTarget && (
          <div className="pt-2 border-t border-[#E5E7EB] space-y-2">
            <div className="flex items-center justify-between gap-2 text-sm">
              <span className="font-medium text-[#475569]">
                Target Harian: {formatRupiah(data.dailyTargetProfit)}
              </span>
              <span
                className={`font-bold tabular-nums ${
                  rawProgress >= 100
                    ? "text-[#15803D]"
                    : rawProgress >= 50
                    ? "text-[#1E6B52]"
                    : "text-[#D97706]"
                }`}
              >
                {Math.max(0, rawProgress)}%
              </span>
            </div>
            <div
              role="progressbar"
              aria-valuenow={clampedProgress}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Pencapaian target untung harian"
              className="w-full h-2.5 rounded-full bg-[#FAF9F6] border border-[#E5E7EB] overflow-hidden"
            >
              <div
                className={`h-full rounded-full transition-[width,background-color] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                  rawProgress >= 100
                    ? "bg-[#15803D]"
                    : rawProgress >= 50
                    ? "bg-[#1E6B52]"
                    : "bg-[#D97706]"
                }`}
                style={{ width: `${clampedProgress}%` }}
              />
            </div>
          </div>
        )}

        {/* Sub-kartu Uang Masuk & Modal/Ongkir */}
        <div className="grid grid-cols-2 gap-3 pt-1">
          <div className="rounded-xl border border-[#E5E7EB] bg-[#FAF9F6] p-3.5 space-y-1">
            <p className="text-sm font-medium text-[#475569]">Uang Masuk</p>
            <p className="text-lg font-bold text-[#15803D] tabular-nums break-words">
              {formatRupiah(data.income)}
            </p>
          </div>
          <div className="rounded-xl border border-[#E5E7EB] bg-[#FAF9F6] p-3.5 space-y-1">
            <p className="text-sm font-medium text-[#475569]">Modal & Ongkir</p>
            <p className="text-lg font-bold text-[#B91C1C] tabular-nums break-words">
              {formatRupiah(data.expense)}
            </p>
          </div>
        </div>
      </section>

      {/* Tombol Aksi Utama */}
      <DashboardActions />

      {/* Daftar Transaksi Hari Ini */}
      <section aria-label="Catatan hari ini" className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-lg font-bold text-[#1E293B]">
            Catatan Hari Ini ({data.transactions.length})
          </h2>
          <Link
            href="/riwayat"
            className="min-h-[48px] px-2 flex items-center gap-1 text-sm font-semibold text-[#1E6B52] hover:underline"
          >
            <span>Lihat Semua</span>
            <IconChevronRight className="w-4 h-4" />
          </Link>
        </div>

        {data.transactions.length === 0 ? (
          <div className="rounded-2xl border border-[#E5E7EB] bg-white p-6 text-center space-y-2">
            <p className="text-base font-semibold text-[#1E293B]">
              Belum ada catatan hari ini
            </p>
            <p className="text-base text-[#475569]">
              Tekan tombol <strong>Foto Nota / Resi</strong> untuk scan struk
              otomatis, atau catat pemasukan kasir secara manual.
            </p>
          </div>
        ) : (
          <ul className="space-y-2.5">
            {data.transactions.map((tx) => {
              const isIncome = tx.type === "INCOME";
              const cat = getCategoryMeta(tx.category);
              return (
                <li key={tx.id}>
                  <Link
                    href={`/transaksi/${tx.id}`}
                    className="min-h-[68px] rounded-xl border border-[#E5E7EB] bg-white hover:border-[#1E6B52] p-4 flex items-center justify-between gap-3 transition-colors"
                  >
                    <div className="min-w-0 space-y-1">
                      <p className="text-base font-bold text-[#1E293B] truncate">
                        {tx.merchantName}
                      </p>
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${cat.badgeBg} ${cat.badgeText} ${cat.badgeBorder}`}
                        >
                          {cat.label}
                        </span>
                        {tx.receiptImageUrl && (
                          <span className="text-xs font-medium text-[#475569]">
                            Ada foto nota
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="shrink-0 flex items-center gap-1.5">
                      <span
                        className={`text-base font-bold tabular-nums ${
                          isIncome ? "text-[#15803D]" : "text-[#B91C1C]"
                        }`}
                      >
                        {isIncome ? "+" : "-"}
                        {formatRupiah(tx.totalAmount)}
                      </span>
                      <IconChevronRight className="w-4 h-4 text-[#475569]" />
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
