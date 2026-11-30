"use server";

import { revalidatePath } from "next/cache";
import { generateText, Output } from "ai";
import { google } from "@ai-sdk/google";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { transactions, transactionItems } from "@/db/schema";
import { uploadReceiptImage, deleteReceiptImage } from "@/lib/imagekit";
import { requireCurrentUser } from "@/lib/session";
import { getTodayISO } from "@/lib/format";
import {
  receiptExtractionSchema,
  saveTransactionSchema,
  type SaveTransactionInput,
} from "@/lib/schemas";

// Helper ekstrak AI dengan fallback otomatis jika model utama sedang sibuk (503)
async function extractWithFallback(uint8Array: Uint8Array, mimeType: string, today: string) {
  const models = ["gemini-3.8-flash", "gemini-3.5-flash-lite"];
  let lastError: unknown;

  for (const modelId of models) {
    try {
      const result = await generateText({
        model: google(modelId),
        maxRetries: 1, // Jangan nunggu kelamaan kalau 503, langsung pindah fallback
        output: Output.object({
          schema: receiptExtractionSchema,
        }),
        system: `Kamu adalah asisten pembukuan cerdas untuk UMKM dan online shop di Indonesia.
Ekstrak data dari foto nota kulakan, struk belanja, resi pengiriman ekspedisi, atau bukti penjualan.
Aturan:
1. Tentukan 'INCOME' (jika kategori PENJUALAN) atau 'EXPENSE' (jika BAHAN_BAKU, ONGKIR, KEMASAN, OPERASIONAL, LAINNYA).
2. Kategori wajib salah satu dari: 'BAHAN_BAKU', 'ONGKIR', 'KEMASAN', 'PENJUALAN', 'OPERASIONAL', 'LAINNYA'.
3. Format tanggal YYYY-MM-DD. Jika tahun tidak tercantum, gunakan tahun dari tanggal hari ini (${today}). Jika tanggal tidak terbaca, kembalikan "${today}".
4. Semua nominal angka harus berupa angka murni tanpa titik, koma, atau simbol Rp.
5. Pastikan totalAmount sama dengan jumlah seluruh subtotal pada items.`,
        messages: [
          {
            role: "user",
            content: [
              { type: "text", text: "Baca dan ekstrak rincian nota ini secara akurat." },
              {
                type: "file",
                data: uint8Array,
                mediaType: mimeType || "image/jpeg",
              },
            ],
          },
        ],
      });

      return result.output;
    } catch (err) {
      lastError = err;
      console.warn(`Model ${modelId} gagal, mencoba fallback...`, err);
    }
  }

  throw lastError;
}

export async function analyzeReceiptAction(formData: FormData) {
  await requireCurrentUser();

  try {
    const file = formData.get("receipt") as File | null;
    if (!file || file.size === 0) {
      return { success: false, error: "File foto nota tidak ditemukan." };
    }

    if (file.size > 5 * 1024 * 1024) {
      return { success: false, error: "Ukuran foto maksimal 5MB." };
    }

    const arrayBuffer = await file.arrayBuffer();
    const uint8Array = new Uint8Array(arrayBuffer);
    const today = getTodayISO();

    const [uploadResult, extracted] = await Promise.all([
      uploadReceiptImage(file),
      extractWithFallback(uint8Array, file.type, today),
    ]);

    return {
      success: true,
      data: {
        ...extracted,
        type: extracted.category === "PENJUALAN" ? "INCOME" : extracted.type,
        transactionDate: extracted.transactionDate || today,
        receiptImageUrl: uploadResult.url,
        receiptFileId: uploadResult.fileId,
        aiRawResponse: extracted,
      },
    };
  } catch (error) {
    console.error("Error analyzeReceiptAction:", error);
    return {
      success: false,
      error: "Server AI sedang padat atau foto kurang jelas. Coba klik ulang atau input manual.",
    };
  }
}

export async function saveTransactionAction(rawInput: SaveTransactionInput) {
  const currentUser = await requireCurrentUser();

  try {
    const parsed = saveTransactionSchema.safeParse(rawInput);
    if (!parsed.success) {
      return { success: false, error: parsed.error.issues[0].message };
    }

    const data = parsed.data;

    // Sinkronkan tipe transaksi berdasarkan kategori agar hitungan laba tidak terbalik
    const normalizedType = data.category === "PENJUALAN" ? "INCOME" : data.type;

    const [insertedTx] = await db
      .insert(transactions)
      .values({
        userId: currentUser.id,
        type: normalizedType,
        category: data.category,
        merchantName: data.merchantName,
        totalAmount: data.totalAmount.toString(),
        transactionDate: data.transactionDate,
        receiptImageUrl: data.receiptImageUrl ?? null,
        receiptFileId: data.receiptFileId ?? null,
        aiRawResponse: data.aiRawResponse ?? null,
        isVerified: true,
        notes: data.notes ?? null,
      })
      .returning();

    if (data.items.length > 0) {
      await db.insert(transactionItems).values(
        data.items.map((item) => ({
          transactionId: insertedTx.id,
          itemName: item.itemName,
          quantity: item.quantity.toString(),
          unitPrice: item.unitPrice.toString(),
          subtotal: (item.quantity * item.unitPrice).toString(),
        }))
      );
    }

    revalidatePath("/");
    revalidatePath("/riwayat");

    return { success: true, transactionId: insertedTx.id };
  } catch (error) {
    console.error("Error saveTransactionAction:", error);
    return { success: false, error: "Gagal menyimpan catatan ke database." };
  }
}

export async function deleteTransactionAction(transactionId: string) {
  const currentUser = await requireCurrentUser();

  try {
    const existing = await db.query.transactions.findFirst({
      where: and(
        eq(transactions.id, transactionId),
        eq(transactions.userId, currentUser.id)
      ),
    });

    if (!existing) {
      return { success: false, error: "Transaksi tidak ditemukan." };
    }

    if (existing.receiptFileId) {
      await deleteReceiptImage(existing.receiptFileId);
    }

    await db
      .delete(transactions)
      .where(
        and(
          eq(transactions.id, transactionId),
          eq(transactions.userId, currentUser.id)
        )
      );

    revalidatePath("/");
    revalidatePath("/riwayat");

    return { success: true };
  } catch (error) {
    console.error("Error deleteTransactionAction:", error);
    return { success: false, error: "Gagal menghapus transaksi." };
  }
}
