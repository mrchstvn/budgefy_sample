// ============================================================
// WALLET MEMBERS API — src/app/api/wallets/[id]/members/route.ts
// ============================================================
// POST /api/wallets/[id]/members → invite a user to a shared wallet
// DELETE /api/wallets/[id]/members → remove a member
//
// SHARE WALLET FLOW:
// Step 1 → Owner sends the email of the person they want to invite
// Step 2 → Server looks up that email to find the user
// Step 3 → Checks the wallet belongs to the owner
// Step 4 → Adds a row to wallet_members linking them
// ============================================================

import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { wallets, walletMembers, users } from "@/lib/db/schema";
import { eq, and } from "drizzle-orm";

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } },
) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { email } = await request.json();

    if (!email) {
      return NextResponse.json({ error: "Email is required" }, { status: 400 });
    }

    // SHARE STEP 2: Find the user to invite by their email
    const invitedUser = await db.query.users.findFirst({
      where: eq(users.email, email.toLowerCase()),
    });

    if (!invitedUser) {
      return NextResponse.json(
        { error: "No user found with that email. They need to sign up first." },
        { status: 404 },
      );
    }

    // SHARE STEP 3: Make sure the wallet belongs to the current user
    const wallet = await db.query.wallets.findFirst({
      where: and(
        eq(wallets.id, params.id),
        eq(wallets.userId, session.user.id),
      ),
    });

    if (!wallet) {
      return NextResponse.json({ error: "Wallet not found" }, { status: 404 });
    }

    // Can't invite yourself
    if (invitedUser.id === session.user.id) {
      return NextResponse.json(
        { error: "You already own this wallet." },
        { status: 400 },
      );
    }

    // SHARE STEP 4: Add the member (ignore if already a member)
    await db
      .insert(walletMembers)
      .values({
        walletId: params.id,
        userId: invitedUser.id,
      })
      .onConflictDoNothing(); // If they're already a member, do nothing

    // Also mark the wallet as shared
    await db
      .update(wallets)
      .set({ isShared: true })
      .where(eq(wallets.id, params.id));

    return NextResponse.json({
      message: `${invitedUser.name ?? email} has been added to the wallet.`,
    });
  } catch (error) {
    console.error("[WALLET MEMBER POST ERROR]", error);
    return NextResponse.json(
      { error: "Something went wrong." },
      { status: 500 },
    );
  }
}

// Remove a member from a shared wallet
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } },
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { userId } = await request.json();

  // Only the wallet owner can remove members
  const wallet = await db.query.wallets.findFirst({
    where: and(eq(wallets.id, params.id), eq(wallets.userId, session.user.id)),
  });

  if (!wallet) {
    return NextResponse.json({ error: "Wallet not found" }, { status: 404 });
  }

  await db
    .delete(walletMembers)
    .where(
      and(
        eq(walletMembers.walletId, params.id),
        eq(walletMembers.userId, userId),
      ),
    );

  return NextResponse.json({ message: "Member removed." });
}
