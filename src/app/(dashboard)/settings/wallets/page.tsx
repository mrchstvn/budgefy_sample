// ============================================================
// WALLETS PAGE — src/app/(dashboard)/settings/wallets/page.tsx
// ============================================================
// A sub-page under Settings where users manage their wallets:
// create new ones, share them, and delete them.
// Accessible at: /settings/wallets
// ============================================================

import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { wallets, walletMembers } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import WalletsClient from "./WalletsClient";

export default async function WalletsPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const userWallets = await db.query.wallets.findMany({
    where: eq(wallets.userId, session.user.id),
    with: {
      members: {
        with: {
          user: { columns: { id: true, name: true, email: true } },
        },
      },
    },
  });

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">My Wallets</h1>
        <p className="text-sm text-gray-500 mt-0.5">
          Manage wallets and share them with others
        </p>
      </div>

      <WalletsClient wallets={userWallets} />
    </div>
  );
}
