import { requireCurrentUser } from "@/lib/session";
import { ShopSettingsForm } from "@/components/ShopSettingsForm";
import { SignOutButton } from "@/components/SignOutButton";

export const dynamic = "force-dynamic";

export default async function TokoPage() {
  const profile = await requireCurrentUser();

  return (
    <div className="px-4 pt-5 pb-6 space-y-5">
      <header className="space-y-1">
        <h1 className="text-2xl font-bold text-[#1E293B]">Pengaturan Toko</h1>
        <p className="text-base text-[#475569]">
          Ubah nama toko dan target untung kotor harian Anda.
        </p>
      </header>

      <ShopSettingsForm
        initialShopName={profile.shopName}
        initialDailyTarget={Number(profile.dailyTargetProfit || 0)}
      />

      <section
        aria-label="Informasi profil toko"
        className="rounded-2xl border border-[#E5E7EB] bg-white p-4 space-y-3"
      >
        <h2 className="text-base font-bold text-[#1E293B]">Profil Akun</h2>
        <dl className="space-y-2.5 text-base">
          <div className="flex items-center justify-between gap-3">
            <dt className="text-[#475569]">Pengelola</dt>
            <dd className="font-semibold text-[#1E293B] text-right">
              {profile.name}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-3 border-t border-[#E5E7EB] pt-2.5">
            <dt className="text-[#475569]">Email Toko</dt>
            <dd className="font-semibold text-[#1E293B] text-right break-all">
              {profile.email}
            </dd>
          </div>
        </dl>
      </section>

      <section aria-label="Keluar dari akun" className="pt-1">
        <SignOutButton />
      </section>
    </div>
  );
}
