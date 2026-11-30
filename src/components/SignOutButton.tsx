"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { IconSpinner } from "./icons";

export function SignOutButton() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  async function handleSignOut() {
    setIsLoading(true);
    try {
      await authClient.signOut({
        fetchOptions: {
          onSuccess: () => {
            router.push("/login");
            router.refresh();
          },
        },
      });
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <button
      type="button"
      onClick={handleSignOut}
      disabled={isLoading}
      className="w-full min-h-[48px] rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-base font-bold text-[#B91C1C] transition-colors hover:bg-[#FEE2E2] disabled:opacity-60 flex items-center justify-center gap-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B91C1C]"
    >
      {isLoading ? (
        <>
          <IconSpinner className="w-5 h-5 animate-spin" />
          <span>Keluar...</span>
        </>
      ) : (
        <span>Keluar dari Akun</span>
      )}
    </button>
  );
}
