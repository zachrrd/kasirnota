"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { IconSpinner } from "./icons";

export function RegisterForm() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [shopName, setShopName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!shopName.trim()) {
      setError("Nama toko tidak boleh kosong.");
      return;
    }

    if (password.length < 8) {
      setError("Kata sandi minimal 8 karakter.");
      return;
    }

    setIsLoading(true);
    try {
      const { error: signUpError } = await authClient.signUp.email({
        name: name.trim(),
        email: email.trim(),
        password,
        shopName: shopName.trim(),
      });

      if (signUpError) {
        setError(
          signUpError.message || "Gagal mendaftarkan akun. Periksa kembali data Anda."
        );
        setIsLoading(false);
        return;
      }

      router.push("/");
      router.refresh();
    } catch {
      setError("Terjadi gangguan koneksi. Silakan coba lagi.");
      setIsLoading(false);
    }
  }

  return (
    <div className="px-4 py-8 min-h-screen flex flex-col justify-center space-y-6">
      <header className="space-y-1.5 text-center">
        <p className="text-sm font-bold uppercase tracking-wider text-[#1E6B52]">
          KasirNota
        </p>
        <h1 className="text-2xl font-extrabold text-[#1E293B]">
          Daftar Akun Toko Baru
        </h1>
        <p className="text-base text-[#475569]">
          Buat akun agar riwayat nota dan target untung toko tersimpan aman.
        </p>
      </header>

      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-[#E5E7EB] bg-white p-5 space-y-4"
      >
        {error && (
          <div
            role="alert"
            className="rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-base font-medium text-[#B91C1C]"
          >
            {error}
          </div>
        )}

        <div className="space-y-1.5">
          <label
            htmlFor="register-name"
            className="block text-sm font-semibold text-[#1E293B]"
          >
            Nama Lengkap
          </label>
          <input
            id="register-name"
            type="text"
            autoComplete="name"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Contoh: Budi Santoso"
            className="w-full min-h-[48px] rounded-xl border border-[#E5E7EB] bg-[#FAF9F6] px-3.5 text-base text-[#1E293B] focus:bg-white focus:outline-2 focus:outline-[#1E6B52]"
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="register-shop-name"
            className="block text-sm font-semibold text-[#1E293B]"
          >
            Nama Toko
          </label>
          <input
            id="register-shop-name"
            type="text"
            required
            value={shopName}
            onChange={(e) => setShopName(e.target.value)}
            placeholder="Contoh: Toko Berkah Jaya"
            className="w-full min-h-[48px] rounded-xl border border-[#E5E7EB] bg-[#FAF9F6] px-3.5 text-base text-[#1E293B] focus:bg-white focus:outline-2 focus:outline-[#1E6B52]"
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="register-email"
            className="block text-sm font-semibold text-[#1E293B]"
          >
            Email
          </label>
          <input
            id="register-email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="nama@toko.id"
            className="w-full min-h-[48px] rounded-xl border border-[#E5E7EB] bg-[#FAF9F6] px-3.5 text-base text-[#1E293B] focus:bg-white focus:outline-2 focus:outline-[#1E6B52]"
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="register-password"
            className="block text-sm font-semibold text-[#1E293B]"
          >
            Kata Sandi (min. 8 karakter)
          </label>
          <input
            id="register-password"
            type="password"
            autoComplete="new-password"
            required
            minLength={8}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Minimal 8 karakter"
            className="w-full min-h-[48px] rounded-xl border border-[#E5E7EB] bg-[#FAF9F6] px-3.5 text-base text-[#1E293B] focus:bg-white focus:outline-2 focus:outline-[#1E6B52]"
          />
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="w-full min-h-[48px] rounded-xl bg-[#1E6B52] px-4 py-3 text-base font-bold text-white transition-colors hover:bg-[#175541] disabled:opacity-60 flex items-center justify-center gap-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E6B52]"
        >
          {isLoading ? (
            <>
              <IconSpinner className="w-5 h-5 animate-spin" />
              <span>Mendaftarkan...</span>
            </>
          ) : (
            <span>Daftar &amp; Mulai Catat</span>
          )}
        </button>
      </form>

      <p className="text-center text-base text-[#475569]">
        Sudah punya akun?{" "}
        <Link
          href="/login"
          className="font-bold text-[#1E6B52] hover:underline"
        >
          Masuk di sini
        </Link>
      </p>
    </div>
  );
}
