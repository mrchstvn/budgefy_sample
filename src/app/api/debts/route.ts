// ============================================================
// DEBTS API — src/app/api/debts/route.ts
// ============================================================
// GET  /api/debts → returns all debts for the logged-in user
// POST /api/debts → creates a new debt entry
// ============================================================

import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { debts } from "@/lib/db/schema";
import { debtSchema } from "@/lib/validations";
import { eq, and } from "drizzle-orm";

export async function GET(request: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const type = searchParams.get("type"); // "payable" or "receivable"
  const status = searchParams.get("status"); // "active" or "paid"

  const userDebts = await db.query.debts.findMany({
    where: and(
      eq(debts.userId, session.user.id),
      type ? eq(debts.type, type as "payable" | "receivable") : undefined,
      status ? eq(debts.status, status as "active" | "paid") : undefined,
    ),
    orderBy: (debts, { desc }) => [desc(debts.createdAt)],
  });

  return NextResponse.json(userDebts);
}

export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const validated = debtSchema.safeParse(body);

    if (!validated.success) {
      return NextResponse.json(
        { error: validated.error.errors[0].message },
        { status: 400 },
      );
    }

    const [newDebt] = await db
      .insert(debts)
      .values({
        userId: session.user.id,
        ...validated.data,
        amount: validated.data.amount,
        dueDate: validated.data.dueDate
          ? new Date(validated.data.dueDate)
          : null,
      })
      .returning();

    return NextResponse.json(newDebt, { status: 201 });
  } catch (error) {
    console.error("[DEBT POST ERROR]", error);
    return NextResponse.json(
      { error: "Something went wrong." },
      { status: 500 },
    );
  }
}
