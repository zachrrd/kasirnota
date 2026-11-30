"use client";

import React, { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { analyzeReceiptAction } from "@/actions/transactions";
import { getTodayISO, type TransactionCategory } from "@/lib/format";
import { compressImage } from "@/lib/image-compress";
import {
  IconCamera,
  IconCheckCircle,
  IconPlus,
  IconSpinner,
} from "./icons";
import {
  TransactionModal,
  type TransactionDraft,
} from "./TransactionModal";

export function DashboardActions() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [isScanning, setIsScanning] = useState(false);
  const [scanError, setScanError] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [activeDraft, setActiveDraft] = useState<TransactionDraft | null>(null);
  const [savedNotice, setSavedNotice] = useState(false);

  function clearPreviewUrl(url: string | null) {
    if (url && url.startsWith("blob:")) {
      URL.revokeObjectURL(url);
    }
  }

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setScanError(null);
    setSavedNotice(false);

    const objectUrl = URL.createObjectURL(file);
    clearPreviewUrl(previewUrl);
    setPreviewUrl(objectUrl);
    setIsScanning(true);

    try {
      const compressedFile = await compressImage(file);
      if (compressedFile.size > 5 * 1024 * 1024) {
        setScanError("Ukuran foto maksimal 5MB setelah kompresi. Coba pilih foto lain.");
        setIsScanning(false);
        return;
      }

      const formData = new FormData();
      formData.append("receipt", compressedFile);

      const res = await analyzeReceiptAction(formData);
      if (!res.success || !res.data) {
        setScanError(
          res.error ||
            "Gagal membaca nota. Pastikan foto terang dan tidak buram."
        );
        setIsScanning(false);
        return;
      }

      const d = res.data;
      setActiveDraft({
        mode: "scan",
        type: d.type,
        category: d.category as TransactionCategory,
        merchantName: d.merchantName || "",
        transactionDate: d.transactionDate || getTodayISO(),
        totalAmount: Number(d.totalAmount) || 0,
        items: (d.items || []).map((it) => ({
          itemName: it.itemName,
          quantity: Number(it.quantity) || 1,
          unitPrice: Number(it.unitPrice) || 0,
          subtotal: Number(it.subtotal) || 0,
        })),
        notes: d.notes || "",
        receiptImageUrl: d.receiptImageUrl,
        receiptFileId: d.receiptFileId,
        localPreviewUrl: objectUrl,
        aiRawResponse: d.aiRawResponse,
        confidenceScore: d.confidenceScore,
      });
    } catch {
      setScanError(
        "Tidak dapat terhubung ke layanan scan AI. Anda tetap dapat mencatat secara manual."
      );
    } finally {
      setIsScanning(false);
    }
  }

  function openManualIncome() {
    setScanError(null);
    setSavedNotice(false);
    setActiveDraft({
      mode: "manual",
      type: "INCOME",
      category: "PENJUALAN",
      merchantName: "",
      transactionDate: getTodayISO(),
      totalAmount: 0,
      items: [],
      notes: "",
    });
  }

  function handleModalClose() {
    clearPreviewUrl(previewUrl);
    setPreviewUrl(null);
    setActiveDraft(null);
  }

  function handleSaved() {
    clearPreviewUrl(previewUrl);
    setPreviewUrl(null);
    setActiveDraft(null);
    setSavedNotice(true);
    router.refresh();
  }

  return (
    <section aria-label="Aksi catat transaksi" className="space-y-3">
      {/* Hidden native camera / file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={handleFileChange}
        className="sr-only"
        aria-label="Pilih atau foto nota belanja"
      />

      <button
        type="button"
        onClick={() => fileInputRef.current?.click()}
        disabled={isScanning}
        className="w-full min-h-[54px] rounded-xl bg-[#1E6B52] hover:bg-[#175440] disabled:opacity-70 text-white px-5 py-3 text-base font-bold flex items-center justify-center gap-2.5 active:scale-[0.98] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E6B52]"
      >
        <IconCamera className="w-6 h-6" />
        <span>Foto Nota / Resi</span>
      </button>

      <button
        type="button"
        onClick={openManualIncome}
        disabled={isScanning}
        className="w-full min-h-[48px] rounded-xl bg-white hover:bg-[#F8FAFC] border border-[#E5E7EB] text-[#1E293B] px-5 py-3 text-base font-semibold flex items-center justify-center gap-2 active:scale-[0.98] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E6B52]"
      >
        <IconPlus className="w-5 h-5 text-[#1E6B52]" />
        <span>Catat Pemasukan Manual</span>
      </button>

      {savedNotice && (
        <div
          role="status"
          className="rounded-xl border border-[#BBF7D0] bg-[#F0FDF4] px-4 py-3 flex items-center gap-2.5 text-base font-medium text-[#15803D] kn-animate-toast"
        >
          <IconCheckCircle className="w-5 h-5 shrink-0" />
          <span>Catatan transaksi berhasil disimpan.</span>
        </div>
      )}

      {scanError && (
        <div
          role="alert"
          className="rounded-xl border border-[#FECACA] bg-[#FEF2F2] p-4 space-y-3 kn-animate-toast"
        >
          <p className="text-base font-medium text-[#B91C1C]">{scanError}</p>
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="min-h-[48px] rounded-xl bg-white border border-[#FECACA] text-[#B91C1C] font-semibold text-base px-3 hover:bg-[#FEE2E2]"
            >
              Foto Ulang
            </button>
            <button
              type="button"
              onClick={openManualIncome}
              className="min-h-[48px] rounded-xl bg-[#1E6B52] text-white font-semibold text-base px-3 hover:bg-[#175440]"
            >
              Input Manual
            </button>
          </div>
        </div>
      )}

      {/* AI Scanning Loading Overlay */}
      {isScanning && (
        <div
          role="status"
          aria-live="polite"
          className="fixed inset-0 z-50 bg-[#1E293B]/60 flex items-center justify-center p-4 kn-animate-backdrop"
        >
          <div className="w-full max-w-sm rounded-2xl border border-[#E5E7EB] bg-white p-6 space-y-4 text-center kn-animate-sheet">
            {previewUrl && (
              <div className="w-full h-36 rounded-xl border border-[#E5E7EB] bg-[#FAF9F6] overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={previewUrl}
                  alt="Nota sedang diproses"
                  className="w-full h-full object-contain"
                />
              </div>
            )}
            <div className="flex flex-col items-center gap-2">
              <div className="w-12 h-12 rounded-full bg-[#F0FDF4] border border-[#BBF7D0] flex items-center justify-center text-[#1E6B52]">
                <IconSpinner className="w-6 h-6 animate-spin" />
              </div>
              <h3 className="text-lg font-bold text-[#1E293B]">
                Membaca Nota dengan AI...
              </h3>
              <p className="text-base text-[#475569]">
                Mengunggah foto dan mencatat daftar barang serta total biaya.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Modal Cek Hasil Scan / Catat Manual */}
      {activeDraft && (
        <TransactionModal
          draft={activeDraft}
          onClose={handleModalClose}
          onSaved={handleSaved}
        />
      )}
    </section>
  );
}
