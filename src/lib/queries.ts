import { and, desc, eq, ilike, or, sql } from "drizzle-orm";
import { db } from "@/db";
import { transactions, transactionItems } from "@/db/schema";
import { requireCurrentUser } from "@/lib/session";
import { getTodayISO } from "@/lib/format";

async function withRetry<T>(
  fn: () => Promise<T>,
  maxRetries = 2,
  delayMs = 500
): Promise<T> {
  let lastError: unknown;
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error;
      if (attempt < maxRetries) {
        await new Promise((resolve) => setTimeout(resolve, delayMs));
      }
    }
  }
  throw lastError;
}

// 1. QUERY HALAMAN UTAMA ("Hari Ini")
export async function getDailyDashboardData(dateStr?: string) {
  const currentUser = await requireCurrentUser();
  const targetDate = dateStr || getTodayISO();

  // Hitung tanggal kemarin buat perbandingan untung
  const yesterdayObj = new Date(`${targetDate}T00:00:00Z`);
  yesterdayObj.setUTCDate(yesterdayObj.getUTCDate() - 1);
  const yesterdayDate = yesterdayObj.toISOString().split("T")[0];

  const [todayTransactions, yesterdayTransactions] = await withRetry(() =>
    Promise.all([
      db.query.transactions.findMany({
        where: and(
          eq(transactions.userId, currentUser.id),
          eq(transactions.transactionDate, targetDate)
        ),
        orderBy: [desc(transactions.createdAt)],
      }),
      db.query.transactions.findMany({
        where: and(
          eq(transactions.userId, currentUser.id),
          eq(transactions.transactionDate, yesterdayDate)
        ),
      }),
    ])
  );

  const calcSummary = (list: typeof todayTransactions) => {
    let income = 0;
    let expense = 0;
    for (const tx of list) {
      const val = Number(tx.totalAmount);
      if (tx.type === "INCOME") income += val;
      else expense += val;
    }
    return { income, expense, profit: income - expense };
  };

  const todayStats = calcSummary(todayTransactions);
  const yesterdayStats = calcSummary(yesterdayTransactions);

  return {
    shopName: currentUser.shopName,
    dailyTargetProfit: Number(currentUser.dailyTargetProfit || 0),
    date: targetDate,
    income: todayStats.income,
    expense: todayStats.expense,
    grossProfit: todayStats.profit,
    profitDiffFromYesterday: todayStats.profit - yesterdayStats.profit,
    transactions: todayTransactions,
  };
}

// 2. QUERY HALAMAN RIWAYAT & PENCARIAN ("Riwayat")
export async function getHistoryTransactions(search?: string, category?: string) {
  const currentUser = await requireCurrentUser();

  const conditions = [eq(transactions.userId, currentUser.id)];

  if (category && category !== "SEMUA") {
    conditions.push(eq(transactions.category, category));
  }

  if (search && search.trim() !== "") {
    const keyword = `%${search.trim()}%`;
    conditions.push(
      or(
        ilike(transactions.merchantName, keyword),
        ilike(transactions.notes, keyword),
        sql`EXISTS (
          SELECT 1 FROM ${transactionItems} 
          WHERE ${transactionItems.transactionId} = ${transactions.id} 
          AND ${transactionItems.itemName} ILIKE ${keyword}
        )`
      )!
    );
  }

  return withRetry(() =>
    db.query.transactions.findMany({
      where: and(...conditions),
      with: {
        items: true,
      },
      orderBy: [desc(transactions.transactionDate), desc(transactions.createdAt)],
      limit: 100,
    })
  );
}

// 3. QUERY DETAIL NOTA ("Detail Catatan") — dilindungi cek kepemilikan userId
export async function getTransactionDetail(transactionId: string) {
  const currentUser = await requireCurrentUser();

  return withRetry(() =>
    db.query.transactions.findFirst({
      where: and(
        eq(transactions.id, transactionId),
        eq(transactions.userId, currentUser.id)
      ),
      with: {
        items: true,
      },
    })
  );
}
