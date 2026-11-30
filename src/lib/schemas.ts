import { z } from "zod";

export const receiptItemSchema = z.object({
  itemName: z.string().min(1, "Nama barang wajib diisi"),
  quantity: z.number().positive(),
  unitPrice: z.number().nonnegative(),
  subtotal: z.number().nonnegative(),
});

export const receiptExtractionSchema = z.object({
  type: z.enum(["INCOME", "EXPENSE"]),
  category: z.enum([
    "BAHAN_BAKU",
    "ONGKIR",
    "KEMASAN",
    "PENJUALAN",
    "OPERASIONAL",
    "LAINNYA",
  ]),
  merchantName: z.string(),
  transactionDate: z.string().nullable(), 
  totalAmount: z.number(),
  confidenceScore: z.number().min(0).max(1),
  items: z.array(receiptItemSchema),
  notes: z.string().optional(),
});

export const saveTransactionSchema = z.object({
  type: z.enum(["INCOME", "EXPENSE"]),
  category: z.enum([
    "BAHAN_BAKU",
    "ONGKIR",
    "KEMASAN",
    "PENJUALAN",
    "OPERASIONAL",
    "LAINNYA",
  ]),
  merchantName: z.string().min(1, "Nama toko/ekspedisi wajib diisi"),
  totalAmount: z.number().positive("Total nominal harus lebih dari 0"),
  transactionDate: z.string().min(1, "Tanggal wajib diisi"),
  receiptImageUrl: z.string().nullable().optional(),
  receiptFileId: z.string().nullable().optional(),
  aiRawResponse: z.any().optional(),
  notes: z.string().optional(),
  items: z.array(receiptItemSchema).default([]),
});

export type ReceiptExtractionResult = z.infer<typeof receiptExtractionSchema>;
export type SaveTransactionInput = z.infer<typeof saveTransactionSchema>;