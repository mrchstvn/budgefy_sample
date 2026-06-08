// ============================================================
// TRANSACTIONS API — src/app/api/transactions/route.ts
// ============================================================
// Handles fetching and creating transactions.
// GET  /api/transactions → returns the user's transactions
// POST /api/transactions → creates a new transaction
//
// TRANSACTION CREATE FLOW:
// Step 1 → Browser sends transaction data (amount, type, etc.)
// Step 2 → Server checks if user is logged in
// Step 3 → Validate the data with Zod
// Step 4 → Insert the transaction into the database
// Step 5 → Update the wallet balance (add or subtract)
// Step 6 → Return the new transaction to the browser
// ============================================================

import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { transactions, wallets } from "@/lib/db/schema";
import { transactionSchema } from "@/lib/validations";
import { eq, and, desc, sql } from "drizzle-orm";

// ── GET: Fetch all transactions for the logged-in user ─────
export async function GET(request: NextRequest) {
  // Step 1: Get the current user's session
  const session = await auth();

  // If not logged in, reject the request
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // Read optional query parameters from the URL
  // Example: /api/transactions?type=expense&limit=20
  const { searchParams } = new URL(request.url);
  const type = searchParams.get("type"); // "income" or "expense"
  const walletId = searchParams.get("walletId"); // filter by wallet
  const limit = parseInt(searchParams.get("limit") ?? "50");

  // Build the query — start by always filtering to the current user
  const userTransactions = await db.query.transactions.findMany({
    where: and(
      eq(transactions.userId, session.user.id),
      // Only add the type filter if one was provided
      type ? eq(transactions.type, type as "income" | "expense") : undefined,
      walletId ? eq(transactions.walletId, walletId) : undefined,
    ),
    // Include related data: the wallet name and category details
    with: {
      wallet: { columns: { name: true, currency: true } },
      category: { columns: { name: true, icon: true, color: true } },
    },
    orderBy: [desc(transactions.date)], // Newest first
    limit,
  });

  return NextResponse.json(userTransactions);
}

// ── POST: Create a new transaction ─────────────────────────
export async function POST(request: NextRequest) {
  try {
    // TRANSACTION CREATE STEP 2: Auth check
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // TRANSACTION CREATE STEP 3: Validate input
    const body = await request.json();
    const validated = transactionSchema.safeParse(body);

    if (!validated.success) {
      return NextResponse.json(
        { error: validated.error.errors[0].message },
        { status: 400 },
      );
    }

    const { walletId, categoryId, type, amount, description, date } =
      validated.data;

    // Make sure the wallet belongs to this user (security check!)
    // A bad actor could try to add transactions to someone else's wallet
    const wallet = await db.query.wallets.findFirst({
      where: and(eq(wallets.id, walletId), eq(wallets.userId, session.user.id)),
    });

    if (!wallet) {
      return NextResponse.json({ error: "Wallet not found" }, { status: 404 });
    }

    // TRANSACTION CREATE STEP 4: Insert the transaction
    const [newTransaction] = await db
      .insert(transactions)
      .values({
        userId: session.user.id,
        walletId,
        categoryId: categoryId || null,
        type,
        amount,
        description: description || null,
        date: new Date(date),
      })
      .returning();

    // TRANSACTION CREATE STEP 5: Update the wallet balance
    // If it's income, ADD to the balance. If expense, SUBTRACT.
    // sql`...` lets us write a safe database expression directly.
    const balanceChange = type === "income" ? amount : `-${amount}`;

    await db
      .update(wallets)
      .set({
        // This adds/subtracts directly in the database, avoiding race conditions
        balance: sql`${wallets.balance} + ${balanceChange}`,
      })
      .where(eq(wallets.id, walletId));

    // TRANSACTION CREATE STEP 6: Return the new transaction
    return NextResponse.json(newTransaction, { status: 201 });
  } catch (error) {
    console.error("[TRANSACTION POST ERROR]", error);
    return NextResponse.json(
      { error: "Something went wrong." },
      { status: 500 },
    );
  }
}
