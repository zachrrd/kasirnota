"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { IconSpinner } from "./icons";

interface LoginFormProps {
  hasGoogleOAuth: boolean;
}

export function LoginForm({ hasGoogleOAuth }: LoginFormProps) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      const { error: signInError } = await authClient.signIn.email({
        email: email.trim(),
        password,
      });

      if (signInError) {
        setError(
          signInError.message || "Email atau kata sandi tidak sesuai. Silakan coba lagi."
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

  async function handleGoogleLogin() {
    setError(null);
    setIsLoading(true);
    try {
      await authClient.signIn.social({
        provider: "google",
        callbackURL: "/",
      });
    } catch {
      setError("Gagal masuk dengan Google. Silakan coba lagi.");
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
          Masuk ke Buku Kas Toko
        </h1>
        <p className="text-base text-[#475569]">
          Catat pemasukan, pengeluaran, dan simpan nota belanja Anda dengan aman.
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
            htmlFor="login-email"
            className="block text-sm font-semibold text-[#1E293B]"
          >
            Email
          </label>
          <input
            id="login-email"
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
            htmlFor="login-password"
            className="block text-sm font-semibold text-[#1E293B]"
          >
            Kata Sandi
          </label>
          <input
            id="login-password"
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Masukkan kata sandi"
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
              <span>Memproses...</span>
            </>
          ) : (
            <span>Masuk</span>
          )}
        </button>

        {hasGoogleOAuth && (
          <>
            <div className="relative py-1">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-[#E5E7EB]" />
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="bg-white px-3 text-[#475569]">atau</span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleGoogleLogin}
              disabled={isLoading}
              className="w-full min-h-[48px] rounded-xl border border-[#E5E7EB] bg-[#FAF9F6] px-4 py-3 text-base font-semibold text-[#1E293B] transition-colors hover:bg-[#F1EFEA] disabled:opacity-60"
            >
              Masuk dengan Google
            </button>
          </>
        )}
      </form>

      <p className="text-center text-base text-[#475569]">
        Belum punya akun?{" "}
        <Link
          href="/register"
          className="font-bold text-[#1E6B52] hover:underline"
        >
          Daftar Toko Baru
        </Link>
      </p>
    </div>
  );
}
