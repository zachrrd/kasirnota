"use client";

import React, { useState } from "react";
import { saveTransactionAction } from "@/actions/transactions";
import {
  CATEGORIES,
  formatRupiah,
  getTodayISO,
  parseRupiahNumber,
  type TransactionCategory,
  type TransactionType,
} from "@/lib/format";
import type { SaveTransactionInput } from "@/lib/schemas";
import { IconClose, IconPlus, IconSpinner, IconTrash } from "./icons";

export interface EditableItem {
  itemName: string;
  quantity: number;
  unitPrice: number;
  subtotal: number;
}

export interface TransactionDraft {
  mode: "scan" | "manual";
  type: TransactionType;
  category: TransactionCategory;
  merchantName: string;
  transactionDate: string;
  totalAmount: number;
  items: EditableItem[];
  notes: string;
  receiptImageUrl?: string | null;
  receiptFileId?: string | null;
  localPreviewUrl?: string | null;
  aiRawResponse?: unknown;
  confidenceScore?: number;
}

interface TransactionModalProps {
  draft: TransactionDraft;
  onClose: () => void;
  onSaved: () => void;
}

function resolveTypeForCategory(cat: TransactionCategory): TransactionType {
  return cat === "PENJUALAN" ? "INCOME" : "EXPENSE";
}

export function TransactionModal({
  draft,
  onClose,
  onSaved,
}: TransactionModalProps) {
  const initialCategory: TransactionCategory =
    draft.mode === "manual" ? "PENJUALAN" : draft.category;
  const initialType: TransactionType = resolveTypeForCategory(initialCategory);

  const [type, setType] = useState<TransactionType>(initialType);
  const [category, setCategory] =
    useState<TransactionCategory>(initialCategory);
  const [merchantName, setMerchantName] = useState(draft.merchantName);
  const [transactionDate, setTransactionDate] = useState(
    draft.transactionDate || getTodayISO()
  );
  const [manualTotalInput, setManualTotalInput] = useState(
    draft.totalAmount > 0 ? String(Math.round(draft.totalAmount)) : ""
  );
  const [items, setItems] = useState<EditableItem[]>(() =>
    draft.items.map((it) => {
      const qty = Number(it.quantity) > 0 ? Number(it.quantity) : 1;
      const unit = parseRupiahNumber(it.unitPrice);
      const sub = parseRupiahNumber(it.subtotal);
      return {
        itemName: it.itemName,
        quantity: qty,
        unitPrice: unit,
        subtotal: sub > 0 ? sub : Math.round(qty * unit),
      };
    })
  );
  const [notes, setNotes] = useState(draft.notes);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const previewSrc = draft.localPreviewUrl || draft.receiptImageUrl || null;
  const hasItems = items.length > 0;
  const itemsTotal = items.reduce(
    (sum, it) => sum + Math.max(0, Math.round(Number(it.subtotal) || 0)),
    0
  );
  const effectiveTotal = hasItems
    ? itemsTotal
    : parseRupiahNumber(manualTotalInput);

  function handleTypeChange(nextType: TransactionType) {
    setType(nextType);
    if (nextType === "INCOME") {
      setCategory("PENJUALAN");
    } else if (category === "PENJUALAN") {
      setCategory("BAHAN_BAKU");
    }
  }

  function handleCategoryChange(nextCat: TransactionCategory) {
    setCategory(nextCat);
    setType(resolveTypeForCategory(nextCat));
  }

  function updateItem(index: number, patch: Partial<EditableItem>) {
    setItems((prev) =>
      prev.map((item, idx) => {
        if (idx !== index) return item;
        const updated = { ...item, ...patch };
        if ("quantity" in patch || "unitPrice" in patch) {
          const qty = Number(updated.quantity) || 0;
          const unit = Number(updated.unitPrice) || 0;
          updated.subtotal = Math.max(0, Math.round(qty * unit));
        }
        return updated;
      })
    );
  }

  function addItemRow() {
    setItems((prev) => [
      ...prev,
      { itemName: "", quantity: 1, unitPrice: 0, subtotal: 0 },
    ]);
  }

  function removeItemRow(index: number) {
    setItems((prev) => {
      const next = prev.filter((_, idx) => idx !== index);
      if (next.length === 0 && itemsTotal > 0 && !manualTotalInput) {
        setManualTotalInput(String(itemsTotal));
      }
      return next;
    });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);

    if (!merchantName.trim()) {
      setErrorMsg("Nama toko, ekspedisi, atau sumber pemasukan wajib diisi.");
      return;
    }

    if (effectiveTotal <= 0) {
      setErrorMsg("Total nominal harus lebih dari Rp 0.");
      return;
    }

    if (!transactionDate) {
      setErrorMsg("Tanggal transaksi wajib diisi.");
      return;
    }

    const cleanedItems = items
      .filter((it) => it.itemName.trim() !== "")
      .map((it) => {
        const qty = Number(it.quantity) > 0 ? Number(it.quantity) : 1;
        const unit = parseRupiahNumber(it.unitPrice);
        const sub = parseRupiahNumber(it.subtotal);
        return {
          itemName: it.itemName.trim(),
          quantity: qty,
          unitPrice: unit,
          subtotal: sub,
        };
      });

    const payload: SaveTransactionInput = {
      type: resolveTypeForCategory(category),
      category,
      merchantName: merchantName.trim(),
      totalAmount: effectiveTotal,
      transactionDate,
      receiptImageUrl: draft.receiptImageUrl ?? null,
      receiptFileId: draft.receiptFileId ?? null,
      aiRawResponse: draft.aiRawResponse ?? undefined,
      notes: notes.trim() ? notes.trim() : undefined,
      items: cleanedItems,
    };

    setIsSaving(true);
    try {
      const result = await saveTransactionAction(payload);
      if (!result.success) {
        setErrorMsg(result.error || "Gagal menyimpan catatan.");
        setIsSaving(false);
        return;
      }
      onSaved();
    } catch {
      setErrorMsg("Terjadi gangguan jaringan saat menyimpan. Coba lagi.");
      setIsSaving(false);
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-tx-title"
      className="fixed inset-0 z-50 bg-[#1E293B]/60 flex items-end sm:items-center justify-center kn-animate-backdrop"
    >
      <div className="w-full max-w-md max-h-[92vh] bg-white rounded-t-2xl sm:rounded-2xl border border-[#E5E7EB] flex flex-col overflow-hidden kn-animate-sheet">
        {/* Sticky Modal Header */}
        <div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-[#E5E7EB] bg-white">
          <div>
            <h2
              id="modal-tx-title"
              className="text-lg font-bold text-[#1E293B] leading-snug"
            >
              {draft.mode === "scan" ? "Cek Hasil Scan" : "Catat Pemasukan Manual"}
            </h2>
            <p className="text-sm text-[#475569]">
              {draft.mode === "scan"
                ? "Periksa data hasil baca AI sebelum disimpan."
                : "Isi rincian pemasukan atau penjualan toko."}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isSaving}
            aria-label="Tutup formulir"
            className="min-h-[48px] min-w-[48px] flex items-center justify-center rounded-xl border border-[#E5E7EB] text-[#1E293B] hover:bg-[#FAF9F6] active:scale-[0.98] transition-colors focus-visible:outline-2 focus-visible:outline-[#1E6B52]"
          >
            <IconClose className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Form Body */}
        <form
          id="transaction-form"
          onSubmit={handleSubmit}
          className="flex-1 overflow-y-auto px-4 py-4 space-y-4 bg-[#FAF9F6]"
        >
          {errorMsg && (
            <div
              role="alert"
              className="rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-base font-medium text-[#B91C1C]"
            >
              {errorMsg}
            </div>
          )}

          {draft.mode === "scan" && previewSrc && (
            <div className="rounded-xl border border-[#E5E7EB] bg-white p-3 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-semibold text-[#1E293B]">
                  Foto Nota Terlampir
                </span>
                {typeof draft.confidenceScore === "number" && (
                  <span
                    className={`text-xs font-semibold px-2.5 py-1 rounded-full border ${
                      draft.confidenceScore >= 0.75
                        ? "bg-[#F0FDF4] text-[#15803D] border-[#BBF7D0]"
                        : "bg-[#FFFBEB] text-[#D97706] border-[#FDE68A]"
                    }`}
                  >
                    Akurasi AI {Math.round(draft.confidenceScore * 100)}%
                  </span>
                )}
              </div>
              <div className="w-full h-44 rounded-lg border border-[#E5E7EB] bg-[#FAF9F6] overflow-hidden flex items-center justify-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={previewSrc}
                  alt="Preview foto nota"
                  className="w-full h-full object-contain"
                />
              </div>
            </div>
          )}

          {/* Tipe Transaksi */}
          <div className="space-y-1.5">
            <span className="block text-sm font-semibold text-[#1E293B]">
              Jenis Catatan
            </span>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => handleTypeChange("INCOME")}
                className={`min-h-[48px] rounded-xl border px-3 font-semibold text-base transition-colors active:scale-[0.98] ${
                  type === "INCOME"
                    ? "bg-[#F0FDF4] border-[#15803D] text-[#15803D]"
                    : "bg-white border-[#E5E7EB] text-[#475569] hover:text-[#1E293B]"
                }`}
              >
                Uang Masuk
              </button>
              <button
                type="button"
                onClick={() => handleTypeChange("EXPENSE")}
                className={`min-h-[48px] rounded-xl border px-3 font-semibold text-base transition-colors active:scale-[0.98] ${
                  type === "EXPENSE"
                    ? "bg-[#FEF2F2] border-[#B91C1C] text-[#B91C1C]"
                    : "bg-white border-[#E5E7EB] text-[#475569] hover:text-[#1E293B]"
                }`}
              >
                Pengeluaran
              </button>
            </div>
          </div>

          {/* Kategori */}
          <div className="space-y-1.5">
            <label
              htmlFor="tx-category"
              className="block text-sm font-semibold text-[#1E293B]"
            >
              Kategori
            </label>
            <select
              id="tx-category"
              value={category}
              onChange={(e) =>
                handleCategoryChange(e.target.value as TransactionCategory)
              }
              className="w-full min-h-[48px] rounded-xl border border-[#E5E7EB] bg-white px-3.5 text-base text-[#1E293B] font-medium focus:outline-2 focus:outline-[#1E6B52]"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat.value} value={cat.value}>
                  {cat.label}
                </option>
              ))}
            </select>
          </div>

          {/* Nama Toko / Ekspedisi */}
          <div className="space-y-1.5">
            <label
              htmlFor="tx-merchant"
              className="block text-sm font-semibold text-[#1E293B]"
            >
              {type === "INCOME"
                ? "Sumber Pemasukan / Pelanggan"
                : "Nama Toko / Ekspedisi"}
            </label>
            <input
              id="tx-merchant"
              type="text"
              value={merchantName}
              onChange={(e) => setMerchantName(e.target.value)}
              placeholder={
                type === "INCOME"
                  ? "Contoh: Penjualan Kasir / Shopee"
                  : "Contoh: Toko Grosir Makmur / JNE"
              }
              required
              className="w-full min-h-[48px] rounded-xl border border-[#E5E7EB] bg-white px-3.5 text-base text-[#1E293B] placeholder:text-[#64748B] focus:outline-2 focus:outline-[#1E6B52]"
            />
          </div>

          {/* Tanggal & Total Biaya */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label
                htmlFor="tx-date"
                className="block text-sm font-semibold text-[#1E293B]"
              >
                Tanggal Nota
              </label>
              <input
                id="tx-date"
                type="date"
                value={transactionDate}
                onChange={(e) => setTransactionDate(e.target.value)}
                required
                className="w-full min-h-[48px] rounded-xl border border-[#E5E7EB] bg-white px-3.5 text-base text-[#1E293B] focus:outline-2 focus:outline-[#1E6B52]"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="tx-total"
                className="block text-sm font-semibold text-[#1E293B]"
              >
                Total Biaya (Rp)
              </label>
              <input
                id="tx-total"
                type="text"
                inputMode="numeric"
                value={hasItems ? String(itemsTotal) : manualTotalInput}
                readOnly={hasItems}
                onChange={(e) =>
                  setManualTotalInput(e.target.value.replace(/[^\d]/g, ""))
                }
                placeholder="Contoh: 150000"
                required
                className={`w-full min-h-[48px] rounded-xl border border-[#E5E7EB] px-3.5 text-base font-bold text-[#1E293B] tabular-nums placeholder:font-normal placeholder:text-[#64748B] focus:outline-2 focus:outline-[#1E6B52] ${
                  hasItems ? "bg-[#F1F5F9] cursor-not-allowed" : "bg-white"
                }`}
              />
              <p className="text-sm font-medium text-[#475569] tabular-nums">
                {hasItems
                  ? `Otomatis: ${formatRupiah(effectiveTotal)}`
                  : `Terbaca: ${formatRupiah(effectiveTotal)}`}
              </p>
            </div>
          </div>

          {/* Rincian Barang */}
          <div className="space-y-2.5 pt-1">
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-semibold text-[#1E293B]">
                Rincian Barang ({items.length})
              </span>
              {hasItems && (
                <span className="text-xs font-medium text-[#1E6B52]">
                  Total otomatis mengikuti barang
                </span>
              )}
            </div>

            {items.length === 0 ? (
              <div className="rounded-xl border border-dashed border-[#CBD5E1] bg-white p-3 text-center text-sm text-[#475569]">
                Belum ada rincian barang. Opsional, bisa ditambah jika perlu.
              </div>
            ) : (
              <div className="space-y-2.5">
                {items.map((item, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl border border-[#E5E7EB] bg-white p-3 space-y-2.5"
                  >
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        aria-label={`Nama barang ${idx + 1}`}
                        value={item.itemName}
                        onChange={(e) =>
                          updateItem(idx, { itemName: e.target.value })
                        }
                        placeholder="Nama barang / jasa"
                        className="flex-1 min-h-[48px] rounded-lg border border-[#E5E7EB] bg-[#FAF9F6] px-3 text-base text-[#1E293B] focus:outline-2 focus:outline-[#1E6B52]"
                      />
                      <button
                        type="button"
                        onClick={() => removeItemRow(idx)}
                        aria-label={`Hapus barang ${idx + 1}`}
                        className="min-h-[48px] min-w-[48px] flex items-center justify-center rounded-lg border border-[#FECACA] bg-[#FEF2F2] text-[#B91C1C] hover:bg-[#FEE2E2]"
                      >
                        <IconTrash className="w-5 h-5" />
                      </button>
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      <div>
                        <label className="block text-xs font-medium text-[#475569] mb-1">
                          Qty
                        </label>
                        <input
                          type="number"
                          min="0.01"
                          step="any"
                          value={item.quantity}
                          onChange={(e) =>
                            updateItem(idx, {
                              quantity: parseFloat(e.target.value) || 0,
                            })
                          }
                          className="w-full min-h-[48px] rounded-lg border border-[#E5E7EB] bg-[#FAF9F6] px-2.5 text-base text-[#1E293B] tabular-nums focus:outline-2 focus:outline-[#1E6B52]"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-[#475569] mb-1">
                          Harga Satuan
                        </label>
                        <input
                          type="text"
                          inputMode="numeric"
                          value={item.unitPrice > 0 ? String(item.unitPrice) : ""}
                          onChange={(e) =>
                            updateItem(idx, {
                              unitPrice: parseRupiahNumber(e.target.value),
                            })
                          }
                          placeholder="0"
                          className="w-full min-h-[48px] rounded-lg border border-[#E5E7EB] bg-[#FAF9F6] px-2.5 text-base text-[#1E293B] tabular-nums focus:outline-2 focus:outline-[#1E6B52]"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-[#475569] mb-1">
                          Subtotal
                        </label>
                        <input
                          type="text"
                          inputMode="numeric"
                          value={item.subtotal > 0 ? String(item.subtotal) : ""}
                          onChange={(e) =>
                            updateItem(idx, {
                              subtotal: parseRupiahNumber(e.target.value),
                            })
                          }
                          placeholder="0"
                          className="w-full min-h-[48px] rounded-lg border border-[#E5E7EB] bg-[#FAF9F6] px-2.5 text-base font-semibold text-[#1E293B] tabular-nums focus:outline-2 focus:outline-[#1E6B52]"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <button
              type="button"
              onClick={addItemRow}
              className="w-full min-h-[48px] rounded-xl border border-[#E5E7EB] bg-white px-4 text-base font-semibold text-[#1E293B] hover:bg-[#F8FAFC] flex items-center justify-center gap-2 transition-colors"
            >
              <IconPlus className="w-5 h-5 text-[#1E6B52]" />
              <span>Tambah Baris Barang</span>
            </button>
          </div>

          {/* Catatan Tambahan */}
          <div className="space-y-1.5">
            <label
              htmlFor="tx-notes"
              className="block text-sm font-semibold text-[#1E293B]"
            >
              Catatan Tambahan (Opsional)
            </label>
            <textarea
              id="tx-notes"
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Contoh: Pembayaran transfer BCA atau nomor resi"
              className="w-full rounded-xl border border-[#E5E7EB] bg-white px-3.5 py-3 text-base text-[#1E293B] placeholder:text-[#64748B] focus:outline-2 focus:outline-[#1E6B52]"
            />
          </div>
        </form>

        {/* Sticky Modal Footer */}
        <div className="flex items-center gap-3 px-4 py-3 border-t border-[#E5E7EB] bg-white">
          <button
            type="button"
            onClick={onClose}
            disabled={isSaving}
            className="min-h-[48px] px-5 rounded-xl border border-[#E5E7EB] bg-white text-base font-semibold text-[#1E293B] hover:bg-[#FAF9F6] active:scale-[0.98] transition-colors"
          >
            Batal
          </button>
          <button
            type="submit"
            form="transaction-form"
            disabled={isSaving}
            className="flex-1 min-h-[48px] px-5 rounded-xl bg-[#1E6B52] hover:bg-[#175440] disabled:opacity-60 text-white text-base font-semibold flex items-center justify-center gap-2 active:scale-[0.98] transition-colors"
          >
            {isSaving ? (
              <>
                <IconSpinner className="w-5 h-5 animate-spin" />
                <span>Menyimpan...</span>
              </>
            ) : (
              <span>Simpan Catatan</span>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
