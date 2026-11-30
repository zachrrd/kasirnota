import Link from "next/link";
import { getHistoryTransactions } from "@/lib/queries";
import {
  formatDateIndo,
  formatMonthYearIndo,
  formatRupiah,
  getCategoryMeta,
  getTodayISO,
} from "@/lib/format";
import { HistoryToolbar } from "@/components/HistoryToolbar";
import { IconChevronRight } from "@/components/icons";

export const dynamic = "force-dynamic";

interface RiwayatPageProps {
  searchParams: Promise<{
    q?: string;
    category?: string;
  }>;
}

export default async function RiwayatPage({ searchParams }: RiwayatPageProps) {
  const resolvedParams = await searchParams;
  const search = resolvedParams.q?.trim() || "";
  const category = resolvedParams.category?.trim() || "SEMUA";

  const transactions = await getHistoryTransactions(search, category);

  const isFiltered = Boolean(search) || (Boolean(category) && category !== "SEMUA");
  const currentMonthPrefix = getTodayISO().slice(0, 7);

  const summaryTransactions = isFiltered
    ? transactions
    : transactions.filter((tx) =>
        tx.transactionDate.startsWith(currentMonthPrefix)
      );

  let totalIncome = 0;
  let totalExpense = 0;
  for (const tx of summaryTransactions) {
    const val = Number(tx.totalAmount) || 0;
    if (tx.type === "INCOME") totalIncome += val;
    else totalExpense += val;
  }
  const netProfit = totalIncome - totalExpense;

  const summaryTitle = isFiltered
    ? `Ringkasan Filter (${transactions.length} catatan)`
    : `Ringkasan ${formatMonthYearIndo(getTodayISO())}`;

  return (
    <div className="px-4 pt-5 pb-6 space-y-5">
      {/* Page Header */}
      <header className="space-y-1">
        <h1 className="text-2xl font-bold text-[#1E293B]">
          Riwayat & Brankas Nota
        </h1>
        <p className="text-base text-[#475569]">
          Cari nota belanja, resi pengiriman, dan pemasukan toko.
        </p>
      </header>

      {/* Ringkasan Bulanan / Filter */}
      <section
        aria-label="Ringkasan bulanan"
        className="rounded-2xl border border-[#E5E7EB] bg-white p-4 space-y-3"
      >
        <div className="flex items-center justify-between gap-2">
          <p className="text-sm font-semibold text-[#475569]">{summaryTitle}</p>
          <span
            className={`text-sm font-bold tabular-nums ${
              netProfit < 0 ? "text-[#B91C1C]" : "text-[#1E6B52]"
            }`}
          >
            Selisih: {formatRupiah(netProfit)}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-xl border border-[#E5E7EB] bg-[#FAF9F6] p-3 space-y-0.5">
            <p className="text-xs font-medium text-[#475569]">Uang Masuk</p>
            <p className="text-base font-bold text-[#15803D] tabular-nums break-words">
              {formatRupiah(totalIncome)}
            </p>
          </div>
          <div className="rounded-xl border border-[#E5E7EB] bg-[#FAF9F6] p-3 space-y-0.5">
            <p className="text-xs font-medium text-[#475569]">Pengeluaran</p>
            <p className="text-base font-bold text-[#B91C1C] tabular-nums break-words">
              {formatRupiah(totalExpense)}
            </p>
          </div>
        </div>
      </section>

      {/* Search Bar, Pills, CSV Export */}
      <HistoryToolbar
        initialSearch={search}
        initialCategory={category}
        transactions={transactions}
      />

      {/* List Riwayat Transaksi */}
      <section aria-label="Daftar riwayat transaksi" className="space-y-2.5">
        {transactions.length === 0 ? (
          <div className="rounded-2xl border border-[#E5E7EB] bg-white p-6 text-center space-y-3">
            <p className="text-base font-semibold text-[#1E293B]">
              {isFiltered
                ? "Tidak ada catatan yang cocok"
                : "Belum ada riwayat catatan"}
            </p>
            <p className="text-base text-[#475569]">
              {isFiltered
                ? "Coba ubah kata kunci pencarian atau pilih kategori Semua."
                : "Semua foto nota dan pemasukan yang disimpan akan tersimpan rapi di sini."}
            </p>
            {isFiltered ? (
              <Link
                href="/riwayat"
                className="inline-flex min-h-[48px] items-center justify-center rounded-xl border border-[#E5E7EB] bg-[#FAF9F6] px-5 text-base font-semibold text-[#1E6B52] hover:bg-[#F1F5F9]"
              >
                Tampilkan Semua Catatan
              </Link>
            ) : (
              <Link
                href="/"
                className="inline-flex min-h-[48px] items-center justify-center rounded-xl bg-[#1E6B52] px-5 text-base font-semibold text-white hover:bg-[#175440]"
              >
                Catat Transaksi Pertama
              </Link>
            )}
          </div>
        ) : (
          <ul className="space-y-2.5">
            {transactions.map((tx) => {
              const isIncome = tx.type === "INCOME";
              const cat = getCategoryMeta(tx.category);
              const itemsPreview =
                tx.items.length > 0
                  ? tx.items.map((it) => it.itemName).slice(0, 2).join(", ") +
                    (tx.items.length > 2 ? ` +${tx.items.length - 2} lagi` : "")
                  : tx.notes || null;

              return (
                <li key={tx.id}>
                  <Link
                    href={`/transaksi/${tx.id}`}
                    className="min-h-[72px] rounded-xl border border-[#E5E7EB] bg-white hover:border-[#1E6B52] p-4 flex items-center justify-between gap-3 transition-colors"
                  >
                    <div className="min-w-0 space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold text-[#475569]">
                          {formatDateIndo(tx.transactionDate)}
                        </span>
                        <span
                          className={`inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-semibold ${cat.badgeBg} ${cat.badgeText} ${cat.badgeBorder}`}
                        >
                          {cat.label}
                        </span>
                      </div>
                      <p className="text-base font-bold text-[#1E293B] truncate">
                        {tx.merchantName}
                      </p>
                      {itemsPreview && (
                        <p className="text-sm text-[#475569] truncate">
                          {itemsPreview}
                        </p>
                      )}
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
