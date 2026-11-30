"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { updateShopSettingsAction } from "@/actions/shop";
import { formatRupiah } from "@/lib/format";
import { IconCheckCircle, IconSpinner } from "./icons";

interface ShopSettingsFormProps {
  initialShopName: string;
  initialDailyTarget: number;
}

const TARGET_PRESETS = [500000, 1000000, 2000000];

export function ShopSettingsForm({
  initialShopName,
  initialDailyTarget,
}: ShopSettingsFormProps) {
  const router = useRouter();
  const [shopName, setShopName] = useState(initialShopName);
  const [targetInput, setTargetInput] = useState(
    initialDailyTarget > 0 ? String(Math.round(initialDailyTarget)) : "0"
  );
  const [isSaving, setIsSaving] = useState(false);
  const [status, setStatus] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const parsedTarget = Number(targetInput.replace(/[^\d]/g, "")) || 0;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus(null);

    if (!shopName.trim()) {
      setStatus({
        type: "error",
        message: "Nama toko tidak boleh kosong.",
      });
      return;
    }

    setIsSaving(true);
    try {
      const res = await updateShopSettingsAction(shopName.trim(), parsedTarget);
      if (!res.success) {
        setStatus({
          type: "error",
          message: res.error || "Gagal menyimpan pengaturan toko.",
        });
        setIsSaving(false);
        return;
      }

      setStatus({
        type: "success",
        message: "Pengaturan toko berhasil disimpan.",
      });
      router.refresh();
    } catch {
      setStatus({
        type: "error",
        message: "Terjadi kesalahan jaringan. Coba lagi.",
      });
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-[#E5E7EB] bg-white p-4 space-y-5"
    >
      {status && (
        <div
          role={status.type === "error" ? "alert" : "status"}
          className={`rounded-xl border px-4 py-3 flex items-center gap-2.5 text-base font-medium kn-animate-toast ${
            status.type === "success"
              ? "border-[#BBF7D0] bg-[#F0FDF4] text-[#15803D]"
              : "border-[#FECACA] bg-[#FEF2F2] text-[#B91C1C]"
          }`}
        >
          {status.type === "success" && (
            <IconCheckCircle className="w-5 h-5 shrink-0" />
          )}
          <span>{status.message}</span>
        </div>
      )}

      <div className="space-y-1.5">
        <label
          htmlFor="shop-name"
          className="block text-sm font-semibold text-[#1E293B]"
        >
          Nama Toko / Usaha
        </label>
        <input
          id="shop-name"
          type="text"
          value={shopName}
          onChange={(e) => setShopName(e.target.value)}
          placeholder="Contoh: Toko Berkah Jaya"
          required
          className="w-full min-h-[48px] rounded-xl border border-[#E5E7EB] bg-[#FAF9F6] px-3.5 text-base text-[#1E293B] focus:bg-white focus:outline-2 focus:outline-[#1E6B52]"
        />
      </div>

      <div className="space-y-2">
        <label
          htmlFor="daily-target"
          className="block text-sm font-semibold text-[#1E293B]"
        >
          Target Untung Kotor Harian (Rp)
        </label>
        <input
          id="daily-target"
          type="text"
          inputMode="numeric"
          value={targetInput}
          onChange={(e) =>
            setTargetInput(e.target.value.replace(/[^\d]/g, ""))
          }
          placeholder="Contoh: 1000000"
          className="w-full min-h-[48px] rounded-xl border border-[#E5E7EB] bg-[#FAF9F6] px-3.5 text-base font-bold text-[#1E293B] tabular-nums focus:bg-white focus:outline-2 focus:outline-[#1E6B52]"
        />
        <p className="text-sm font-medium text-[#475569] tabular-nums">
          Target saat ini:{" "}
          <span className="font-bold text-[#1E6B52]">
            {formatRupiah(parsedTarget)}
          </span>
        </p>

        <div className="flex flex-wrap gap-2 pt-1">
          {TARGET_PRESETS.map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => setTargetInput(String(preset))}
              className={`min-h-[48px] px-3.5 rounded-xl border text-sm font-semibold tabular-nums transition-colors ${
                parsedTarget === preset
                  ? "bg-[#F0FDF4] border-[#1E6B52] text-[#1E6B52]"
                  : "bg-[#FAF9F6] border-[#E5E7EB] text-[#1E293B] hover:bg-white"
              }`}
            >
              {formatRupiah(preset)}
            </button>
          ))}
        </div>
      </div>

      <button
        type="submit"
        disabled={isSaving}
        className="w-full min-h-[52px] rounded-xl bg-[#1E6B52] hover:bg-[#175440] disabled:opacity-60 text-white text-base font-bold flex items-center justify-center gap-2 active:scale-[0.98] transition-colors"
      >
        {isSaving ? (
          <>
            <IconSpinner className="w-5 h-5 animate-spin" />
            <span>Menyimpan Pengaturan...</span>
          </>
        ) : (
          <span>Simpan Pengaturan</span>
        )}
      </button>
    </form>
  );
}
