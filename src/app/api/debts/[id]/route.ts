// ============================================================
// DEBT BY ID — src/app/api/debts/[id]/route.ts
// ============================================================
// PATCH /api/debts/abc123 → mark debt as paid or update it
// DELETE /api/debts/abc123 → remove a debt record
// ============================================================

import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { debts } from "@/lib/db/schema";
import { eq, and } from "drizzle-orm";

// PATCH: Update a debt (most commonly, mark it as paid)
export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } },
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();

  // Find the debt, ensuring it belongs to this user
  const debt = await db.query.debts.findFirst({
    where: and(eq(debts.id, params.id), eq(debts.userId, session.user.id)),
  });

  if (!debt) {
    return NextResponse.json({ error: "Debt not found" }, { status: 404 });
  }

  // Update the debt — typically setting status to "paid" and recording the date
  const [updated] = await db
    .update(debts)
    .set({
      status: body.status ?? debt.status,
      paidAt: body.status === "paid" ? new Date() : null,
    })
    .where(eq(debts.id, params.id))
    .returning();

  return NextResponse.json(updated);
}

// DELETE: Remove a debt record entirely
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } },
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  await db
    .delete(debts)
    .where(and(eq(debts.id, params.id), eq(debts.userId, session.user.id)));

  return NextResponse.json({ message: "Debt deleted" });
}
