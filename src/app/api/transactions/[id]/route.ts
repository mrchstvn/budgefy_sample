// ============================================================
// TRANSACTION BY ID — src/app/api/transactions/[id]/route.ts
// ============================================================
// Handles updating and deleting a SPECIFIC transaction.
// The [id] in the folder name means this route is dynamic.
// DELETE /api/transactions/abc123 → deletes transaction abc123
// PATCH  /api/transactions/abc123 → updates transaction abc123
// ============================================================

import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { transactions, wallets } from "@/lib/db/schema";
import { eq, and, sql } from "drizzle-orm";

// ── DELETE: Remove a transaction ───────────────────────────
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }, // The [id] from the URL
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // Find the transaction — must belong to the current user
  const transaction = await db.query.transactions.findFirst({
    where: and(
      eq(transactions.id, params.id),
      eq(transactions.userId, session.user.id),
    ),
  });

  if (!transaction) {
    return NextResponse.json(
      { error: "Transaction not found" },
      { status: 404 },
    );
  }

  // IMPORTANT: Reverse the wallet balance change before deleting!
  // If the transaction was an income of ₱1000, we need to subtract ₱1000 back.
  // If it was an expense of ₱500, we need to add ₱500 back.
  const reversal =
    transaction.type === "income"
      ? `-${transaction.amount}`
      : transaction.amount;

  await db
    .update(wallets)
    .set({ balance: sql`${wallets.balance} + ${reversal}` })
    .where(eq(wallets.id, transaction.walletId));

  // Now delete the transaction
  await db.delete(transactions).where(eq(transactions.id, params.id));

  return NextResponse.json({ message: "Transaction deleted" });
}
