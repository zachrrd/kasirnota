import Link from "next/link";
import { getTransactionDetail } from "@/lib/queries";
import { formatDateIndo, formatRupiah, getCategoryMeta } from "@/lib/format";
import { TransactionDetailClient } from "@/components/TransactionDetailClient";
import { IconArrowLeft } from "@/components/icons";

export const dynamic = "force-dynamic";

interface TransaksiDetailPageProps {
  params: Promise<{ id: string }>;
}

export default async function TransaksiDetailPage({
  params,
}: TransaksiDetailPageProps) {
  const { id } = await params;

  let detail = null;
  try {
    detail = await getTransactionDetail(id);
  } catch {
    detail = null;
  }

  if (!detail) {
    return (
      <div className="px-4 pt-5 pb-6 space-y-5">
        <Link
          href="/riwayat"
          className="inline-flex min-h-[48px] items-center gap-2 rounded-xl border border-[#E5E7EB] bg-white px-4 text-base font-semibold text-[#1E293B] hover:bg-[#F8FAFC]"
        >
          <IconArrowLeft className="w-5 h-5" />
          <span>Kembali ke Riwayat</span>
        </Link>

        <div className="rounded-2xl border border-[#E5E7EB] bg-white p-6 text-center space-y-2">
          <h1 className="text-xl font-bold text-[#1E293B]">
            Catatan Tidak Ditemukan
          </h1>
          <p className="text-base text-[#475569]">
            Catatan transaksi mungkin sudah dihapus atau tautan tidak valid.
          </p>
        </div>
      </div>
    );
  }

  const isIncome = detail.type === "INCOME";
  const cat = getCategoryMeta(detail.category);

  return (
    <div className="px-4 pt-5 pb-6 space-y-4">
      {/* Top Back Bar */}
      <div className="flex items-center gap-3">
        <Link
          href="/riwayat"
          aria-label="Kembali ke riwayat"
          className="min-h-[48px] min-w-[48px] inline-flex items-center justify-center rounded-xl border border-[#E5E7EB] bg-white text-[#1E293B] hover:bg-[#F8FAFC]"
        >
          <IconArrowLeft className="w-5 h-5" />
        </Link>
        <div className="min-w-0">
          <h1 className="text-xl font-bold text-[#1E293B]">Detail Nota</h1>
          <p className="text-sm text-[#475569]">
            {formatDateIndo(detail.transactionDate)}
          </p>
        </div>
      </div>

      {/* Ringkasan Utama Transaksi */}
      <section className="rounded-2xl border border-[#E5E7EB] bg-white p-5 space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-bold ${
              isIncome
                ? "bg-[#F0FDF4] text-[#15803D] border-[#BBF7D0]"
                : "bg-[#FEF2F2] text-[#B91C1C] border-[#FECACA]"
            }`}
          >
            {isIncome ? "Uang Masuk" : "Pengeluaran"}
          </span>
          <span
            className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold ${cat.badgeBg} ${cat.badgeText} ${cat.badgeBorder}`}
          >
            {cat.label}
          </span>
        </div>

        <div className="space-y-1">
          <p className="text-lg font-bold text-[#1E293B] break-words">
            {detail.merchantName}
          </p>
          <p
            className={`text-[28px] sm:text-[32px] font-extrabold tracking-tight tabular-nums ${
              isIncome ? "text-[#15803D]" : "text-[#B91C1C]"
            }`}
          >
            {isIncome ? "+" : "-"}
            {formatRupiah(detail.totalAmount)}
          </p>
        </div>

        {detail.notes && (
          <div className="pt-2 border-t border-[#E5E7EB]">
            <p className="text-xs font-semibold text-[#475569] mb-0.5">
              Catatan
            </p>
            <p className="text-base text-[#1E293B]">{detail.notes}</p>
          </div>
        )}
      </section>

      {/* Rincian Barang */}
      <section className="rounded-2xl border border-[#E5E7EB] bg-white p-4 space-y-3">
        <h2 className="text-base font-bold text-[#1E293B]">
          Rincian Barang ({detail.items.length})
        </h2>

        {detail.items.length === 0 ? (
          <p className="text-base text-[#475569]">
            Tidak ada daftar barang terperinci pada catatan ini.
          </p>
        ) : (
          <ul className="divide-y divide-[#E5E7EB]">
            {detail.items.map((item) => (
              <li
                key={item.id}
                className="py-3 first:pt-0 last:pb-0 flex items-start justify-between gap-3"
              >
                <div className="min-w-0">
                  <p className="text-base font-semibold text-[#1E293B] break-words">
                    {item.itemName}
                  </p>
                  <p className="text-sm text-[#475569] tabular-nums">
                    {Number(item.quantity)} x {formatRupiah(item.unitPrice)}
                  </p>
                </div>
                <p className="shrink-0 text-base font-bold text-[#1E293B] tabular-nums">
                  {formatRupiah(item.subtotal)}
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Foto Nota Asli (Zoom) + Hapus Catatan */}
      <TransactionDetailClient
        transactionId={detail.id}
        merchantName={detail.merchantName}
        receiptImageUrl={detail.receiptImageUrl}
      />
    </div>
  );
}
