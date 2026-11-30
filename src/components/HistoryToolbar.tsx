"use client";

import React, { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { CATEGORIES, getCategoryMeta } from "@/lib/format";
import { IconClose, IconDownload, IconSearch } from "./icons";

export interface HistoryTransactionItem {
  id: string;
  type: string;
  category: string;
  merchantName: string;
  totalAmount: string;
  transactionDate: string;
  notes: string | null;
  items: Array<{
    id: string;
    itemName: string;
    quantity: string;
    unitPrice: string;
    subtotal: string;
  }>;
}

interface HistoryToolbarProps {
  initialSearch: string;
  initialCategory: string;
  transactions: HistoryTransactionItem[];
}

const FILTER_PILLS = [
  { value: "SEMUA", label: "Semua" },
  ...CATEGORIES.map((c) => ({ value: c.value, label: c.label })),
];

function escapeCsvCell(val: string): string {
  const safe = val.replace(/"/g, '""');
  return `"${safe}"`;
}

export function HistoryToolbar({
  initialSearch,
  initialCategory,
  transactions,
}: HistoryToolbarProps) {
  const router = useRouter();
  const [searchValue, setSearchValue] = useState(initialSearch);
  const [prevInitialSearch, setPrevInitialSearch] = useState(initialSearch);
  const [optimisticCategory, setOptimisticCategory] = useState<string | null>(
    null
  );
  const [prevInitialCategory, setPrevInitialCategory] =
    useState(initialCategory);
  const debounceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  if (prevInitialSearch !== initialSearch) {
    setPrevInitialSearch(initialSearch);
    setSearchValue(initialSearch);
  }

  if (prevInitialCategory !== initialCategory) {
    setPrevInitialCategory(initialCategory);
    setOptimisticCategory(null);
  }

  const selectedCategory = optimisticCategory ?? (initialCategory || "SEMUA");

  function navigateWithFilters(nextSearch: string, nextCategory: string) {
    const params = new URLSearchParams();
    if (nextSearch.trim()) {
      params.set("q", nextSearch.trim());
    }
    if (nextCategory && nextCategory !== "SEMUA") {
      params.set("category", nextCategory);
    }
    const qs = params.toString();
    router.replace(qs ? `/riwayat?${qs}` : "/riwayat");
  }

  function handleSearchChange(val: string) {
    setSearchValue(val);
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }
    debounceTimerRef.current = setTimeout(() => {
      navigateWithFilters(val, selectedCategory);
    }, 300);
  }

  function handleCategoryClick(cat: string) {
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }
    setOptimisticCategory(cat);
    navigateWithFilters(searchValue, cat);
  }

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }
    navigateWithFilters(searchValue, selectedCategory);
  }

  function handleExportCsv() {
    if (transactions.length === 0) return;

    const headers = [
      "Tanggal",
      "Jenis",
      "Kategori",
      "Toko/Ekspedisi",
      "Nominal (Rp)",
      "Rincian Barang",
      "Catatan",
    ];

    const rows = transactions.map((tx) => {
      const tipe = tx.type === "INCOME" ? "Pemasukan" : "Pengeluaran";
      const katLabel = getCategoryMeta(tx.category).label;
      const itemSummary = tx.items
        .map((it) => `${it.itemName} (x${Number(it.quantity)})`)
        .join("; ");
      const amount = Math.round(Number(tx.totalAmount) || 0).toString();

      return [
        escapeCsvCell(tx.transactionDate),
        escapeCsvCell(tipe),
        escapeCsvCell(katLabel),
        escapeCsvCell(tx.merchantName),
        escapeCsvCell(amount),
        escapeCsvCell(itemSummary),
        escapeCsvCell(tx.notes || ""),
      ].join(",");
    });

    const csvContent = "\uFEFF" + [headers.join(","), ...rows].join("\r\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const today = new Date().toISOString().split("T")[0];

    const link = document.createElement("a");
    link.href = url;
    link.download = `kasirnota-riwayat-${today}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-3">
      {/* Search Bar & Export CSV */}
      <div className="flex items-stretch gap-2">
        <form onSubmit={handleSearchSubmit} className="relative flex-1">
          <label htmlFor="history-search" className="sr-only">
            Cari nama barang, toko, atau resi
          </label>
          <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#475569]">
            <IconSearch className="w-5 h-5" />
          </span>
          <input
            id="history-search"
            type="search"
            value={searchValue}
            onChange={(e) => handleSearchChange(e.target.value)}
            placeholder="Cari barang, toko, resi..."
            className="w-full min-h-[48px] rounded-xl border border-[#E5E7EB] bg-white pl-10 pr-10 text-base text-[#1E293B] placeholder:text-[#64748B] focus:outline-2 focus:outline-[#1E6B52]"
          />
          {searchValue && (
            <button
              type="button"
              aria-label="Hapus pencarian"
              onClick={() => {
                if (debounceTimerRef.current) {
                  clearTimeout(debounceTimerRef.current);
                }
                setSearchValue("");
                navigateWithFilters("", selectedCategory);
              }}
              className="absolute right-1 top-1/2 -translate-y-1/2 min-h-[44px] min-w-[44px] flex items-center justify-center text-[#475569] hover:text-[#1E293B]"
            >
              <IconClose className="w-4 h-4" />
            </button>
          )}
        </form>

        <button
          type="button"
          onClick={handleExportCsv}
          disabled={transactions.length === 0}
          aria-label="Export riwayat ke CSV"
          className="min-h-[48px] px-3.5 rounded-xl border border-[#E5E7EB] bg-white hover:bg-[#F8FAFC] disabled:opacity-50 text-[#1E293B] font-semibold text-sm flex items-center gap-1.5 shrink-0 active:scale-[0.98] transition-colors"
        >
          <IconDownload className="w-5 h-5 text-[#1E6B52]" />
          <span>CSV</span>
        </button>
      </div>

      {/* Category Filter Pills */}
      <div
        role="group"
        aria-label="Filter kategori"
        className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1"
      >
        {FILTER_PILLS.map((pill) => {
          const active = selectedCategory === pill.value;
          return (
            <button
              key={pill.value}
              type="button"
              onClick={() => handleCategoryClick(pill.value)}
              aria-pressed={active}
              className={`min-h-[48px] px-4 rounded-full border text-sm font-semibold whitespace-nowrap shrink-0 transition-colors active:scale-[0.98] ${
                active
                  ? "bg-[#1E6B52] border-[#1E6B52] text-white"
                  : "bg-white border-[#E5E7EB] text-[#1E293B] hover:bg-[#F8FAFC]"
              }`}
            >
              {pill.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
