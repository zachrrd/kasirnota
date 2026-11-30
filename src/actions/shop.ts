"use server";

import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { user } from "@/db/schema";
import { requireCurrentUser } from "@/lib/session";

export async function updateShopSettingsAction(shopName: string, dailyTargetProfit: number) {
  const currentUser = await requireCurrentUser();

  try {
    if (!shopName.trim()) {
      return { success: false, error: "Nama toko tidak boleh kosong." };
    }

    await db
      .update(user)
      .set({
        shopName: shopName.trim(),
        dailyTargetProfit: dailyTargetProfit.toString(),
      })
      .where(eq(user.id, currentUser.id));

    revalidatePath("/");
    revalidatePath("/toko");

    return { success: true };
  } catch (error) {
    console.error("Error updateShopSettingsAction:", error);
    return { success: false, error: "Gagal menyimpan pengaturan toko." };
  }
}
