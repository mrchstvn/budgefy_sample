// ============================================================
// WALLETS API — src/app/api/wallets/route.ts
// ============================================================
// GET  /api/wallets → returns all wallets for the logged-in user
// POST /api/wallets → creates a new wallet
// ============================================================

import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { wallets, walletMembers } from "@/lib/db/schema";
import { walletSchema } from "@/lib/validations";
import { eq, or } from "drizzle-orm";

// GET: Return all wallets the user owns OR is a member of
export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // Get wallets the user owns
  const ownedWallets = await db.query.wallets.findMany({
    where: eq(wallets.userId, session.user.id),
    with: {
      members: {
        with: { user: { columns: { name: true, email: true, image: true } } },
      },
    },
  });

  // Get wallet IDs the user is a member of (shared wallets)
  const memberships = await db.query.walletMembers.findMany({
    where: eq(walletMembers.userId, session.user.id),
    with: {
      wallet: {
        with: {
          owner: { columns: { name: true, email: true } },
        },
      },
    },
  });

  const sharedWallets = memberships.map((m) => ({
    ...m.wallet,
    isSharedWithMe: true, // Flag so the UI can show "Shared" badge
  }));

  return NextResponse.json([...ownedWallets, ...sharedWallets]);
}

// POST: Create a new wallet
export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const validated = walletSchema.safeParse(body);

    if (!validated.success) {
      return NextResponse.json(
        { error: validated.error.errors[0].message },
        { status: 400 },
      );
    }

    const [newWallet] = await db
      .insert(wallets)
      .values({
        userId: session.user.id,
        ...validated.data,
      })
      .returning();

    return NextResponse.json(newWallet, { status: 201 });
  } catch (error) {
    console.error("[WALLET POST ERROR]", error);
    return NextResponse.json(
      { error: "Something went wrong." },
      { status: 500 },
    );
  }
}
