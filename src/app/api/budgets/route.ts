// ============================================================
// BUDGETS API — src/app/api/budgets/route.ts
// ============================================================
// GET  /api/budgets?month=12&year=2024 → returns budgets for that month
// POST /api/budgets → creates or updates a budget
// ============================================================

import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { budgets } from "@/lib/db/schema";
import { budgetSchema } from "@/lib/validations";
import { eq, and } from "drizzle-orm";
import { getCurrentMonthYear } from "@/lib/utils";

export async function GET(request: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const { month: currentMonth, year: currentYear } = getCurrentMonthYear();

  // Default to current month if no month/year is specified in the URL
  const month = parseInt(searchParams.get("month") ?? String(currentMonth));
  const year = parseInt(searchParams.get("year") ?? String(currentYear));

  const userBudgets = await db.query.budgets.findMany({
    where: and(
      eq(budgets.userId, session.user.id),
      eq(budgets.month, month),
      eq(budgets.year, year),
    ),
    // Include the category name and icon
    with: {
      category: { columns: { name: true, icon: true, color: true } },
    },
  });

  return NextResponse.json(userBudgets);
}

export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const validated = budgetSchema.safeParse(body);

    if (!validated.success) {
      return NextResponse.json(
        { error: validated.error.errors[0].message },
        { status: 400 },
      );
    }

    const { categoryId, amount, month, year } = validated.data;

    // Check if a budget already exists for this category/month/year.
    // If it does, update it instead of creating a duplicate.
    const existing = await db.query.budgets.findFirst({
      where: and(
        eq(budgets.userId, session.user.id),
        eq(budgets.month, month),
        eq(budgets.year, year),
        categoryId
          ? eq(budgets.categoryId, categoryId)
          : eq(budgets.categoryId, null as any),
      ),
    });

    if (existing) {
      // UPDATE existing budget
      const [updated] = await db
        .update(budgets)
        .set({ amount })
        .where(eq(budgets.id, existing.id))
        .returning();
      return NextResponse.json(updated);
    }

    // CREATE new budget
    const [newBudget] = await db
      .insert(budgets)
      .values({
        userId: session.user.id,
        categoryId: categoryId || null,
        amount,
        month,
        year,
      })
      .returning();

    return NextResponse.json(newBudget, { status: 201 });
  } catch (error) {
    console.error("[BUDGET POST ERROR]", error);
    return NextResponse.json(
      { error: "Something went wrong." },
      { status: 500 },
    );
  }
}
