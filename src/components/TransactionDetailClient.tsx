"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { deleteTransactionAction } from "@/actions/transactions";
import { IconClose, IconSpinner, IconTrash, IconZoomIn } from "./icons";

interface TransactionDetailClientProps {
  transactionId: string;
  merchantName: string;
  receiptImageUrl: string | null;
}

export function TransactionDetailClient({
  transactionId,
  merchantName,
  receiptImageUrl,
}: TransactionDetailClientProps) {
  const router = useRouter();
  const [isZoomOpen, setIsZoomOpen] = useState(false);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  async function handleConfirmDelete() {
    setDeleteError(null);
    setIsDeleting(true);
    try {
      const res = await deleteTransactionAction(transactionId);
      if (!res.success) {
        setDeleteError(res.error || "Gagal menghapus catatan.");
        setIsDeleting(false);
        return;
      }
      router.push("/riwayat");
      router.refresh();
    } catch {
      setDeleteError("Terjadi gangguan jaringan saat menghapus.");
      setIsDeleting(false);
    }
  }

  return (
    <div className="space-y-4">
      {/* Receipt Photo Card */}
      <section className="rounded-2xl border border-[#E5E7EB] bg-white p-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-base font-bold text-[#1E293B]">Foto Nota Asli</h2>
          {receiptImageUrl && (
            <button
              type="button"
              onClick={() => setIsZoomOpen(true)}
              className="min-h-[48px] px-3 rounded-xl border border-[#E5E7EB] bg-[#FAF9F6] hover:bg-[#F1F5F9] text-sm font-semibold text-[#1E6B52] flex items-center gap-1.5"
            >
              <IconZoomIn className="w-4 h-4" />
              <span>Perbesar</span>
            </button>
          )}
        </div>

        {receiptImageUrl ? (
          <button
            type="button"
            onClick={() => setIsZoomOpen(true)}
            aria-label={`Perbesar foto nota ${merchantName}`}
            className="w-full rounded-xl border border-[#E5E7EB] bg-[#FAF9F6] overflow-hidden block focus-visible:outline-2 focus-visible:outline-[#1E6B52]"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={receiptImageUrl}
              alt={`Foto nota ${merchantName}`}
              className="w-full max-h-80 object-contain mx-auto"
            />
          </button>
        ) : (
          <div className="rounded-xl border border-dashed border-[#CBD5E1] bg-[#FAF9F6] px-4 py-6 text-center text-base text-[#475569]">
            Catatan manual — tidak ada foto nota terlampir.
          </div>
        )}
      </section>

      {/* Delete Section */}
      {deleteError && (
        <div
          role="alert"
          className="rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-base font-medium text-[#B91C1C]"
        >
          {deleteError}
        </div>
      )}

      <button
        type="button"
        onClick={() => setIsConfirmOpen(true)}
        className="w-full min-h-[48px] rounded-xl border border-[#FECACA] bg-[#FEF2F2] hover:bg-[#FEE2E2] text-[#B91C1C] font-semibold text-base flex items-center justify-center gap-2 px-4 transition-colors active:scale-[0.98]"
      >
        <IconTrash className="w-5 h-5" />
        <span>Hapus Catatan Ini</span>
      </button>

      {/* Fullscreen Image Lightbox */}
      {isZoomOpen && receiptImageUrl && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Tampilan penuh foto nota"
          className="fixed inset-0 z-50 bg-[#0F172A]/90 flex flex-col p-4"
        >
          <div className="flex items-center justify-between gap-3 max-w-md w-full mx-auto pb-3">
            <span className="text-base font-semibold text-white truncate">
              {merchantName}
            </span>
            <button
              type="button"
              onClick={() => setIsZoomOpen(false)}
              aria-label="Tutup tampilan penuh"
              className="min-h-[48px] min-w-[48px] rounded-xl bg-white text-[#1E293B] flex items-center justify-center font-semibold"
            >
              <IconClose className="w-5 h-5" />
            </button>
          </div>
          <div className="flex-1 flex items-center justify-center overflow-auto">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={receiptImageUrl}
              alt={`Foto nota penuh ${merchantName}`}
              className="max-w-full max-h-full object-contain rounded-lg"
            />
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {isConfirmOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-delete-title"
          className="fixed inset-0 z-50 bg-[#1E293B]/60 flex items-center justify-center p-4"
        >
          <div className="w-full max-w-sm rounded-2xl border border-[#E5E7EB] bg-white p-5 space-y-4">
            <div className="space-y-1.5">
              <h3
                id="confirm-delete-title"
                className="text-lg font-bold text-[#1E293B]"
              >
                Hapus catatan ini?
              </h3>
              <p className="text-base text-[#475569]">
                Catatan dari <strong className="text-[#1E293B]">{merchantName}</strong> dan foto notanya akan dihapus permanen.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setIsConfirmOpen(false)}
                disabled={isDeleting}
                className="min-h-[48px] rounded-xl border border-[#E5E7EB] bg-white text-base font-semibold text-[#1E293B] hover:bg-[#FAF9F6]"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                disabled={isDeleting}
                className="min-h-[48px] rounded-xl bg-[#B91C1C] hover:bg-[#991B1B] disabled:opacity-60 text-white text-base font-semibold flex items-center justify-center gap-2"
              >
                {isDeleting ? (
                  <>
                    <IconSpinner className="w-5 h-5 animate-spin" />
                    <span>Menghapus...</span>
                  </>
                ) : (
                  <span>Ya, Hapus</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
