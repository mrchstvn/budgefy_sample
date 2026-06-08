// ============================================================
// WALLET BY ID — src/app/api/wallets/[id]/route.ts
// ============================================================
// PATCH  /api/wallets/[id] → update wallet name, color, icon
// DELETE /api/wallets/[id] → delete a wallet
//
// WARNING: Deleting a wallet also deletes all its transactions
// because of "cascade" delete in the schema (onDelete: "cascade").
// ============================================================

import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { wallets } from "@/lib/db/schema";
import { eq, and } from "drizzle-orm";
import { z } from "zod";

const updateWalletSchema = z.object({
  name: z.string().min(1).max(50).optional(),
  color: z.string().optional(),
  icon: z.string().optional(),
});

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } },
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const validated = updateWalletSchema.safeParse(body);

  if (!validated.success) {
    return NextResponse.json(
      { error: validated.error.errors[0].message },
      { status: 400 },
    );
  }

  // Only the wallet owner can update it
  const wallet = await db.query.wallets.findFirst({
    where: and(eq(wallets.id, params.id), eq(wallets.userId, session.user.id)),
  });

  if (!wallet) {
    return NextResponse.json({ error: "Wallet not found" }, { status: 404 });
  }

  const [updated] = await db
    .update(wallets)
    .set(validated.data)
    .where(eq(wallets.id, params.id))
    .returning();

  return NextResponse.json(updated);
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } },
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const wallet = await db.query.wallets.findFirst({
    where: and(eq(wallets.id, params.id), eq(wallets.userId, session.user.id)),
  });

  if (!wallet) {
    return NextResponse.json({ error: "Wallet not found" }, { status: 404 });
  }

  // CASCADE: also deletes all transactions linked to this wallet
  await db.delete(wallets).where(eq(wallets.id, params.id));

  return NextResponse.json({ message: "Wallet deleted." });
}
