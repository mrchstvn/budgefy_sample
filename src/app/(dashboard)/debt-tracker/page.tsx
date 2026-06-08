// ============================================================
// DEBT TRACKER PAGE — src/app/(dashboard)/debt-tracker/page.tsx
// ============================================================
// Shows all debts separated into two sections:
// 1. Money you OWE (payables) — red
// 2. Money OWED TO YOU (receivables) — blue
// Users can mark debts as paid and add new ones.
// ============================================================

import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { debts } from "@/lib/db/schema";
import { eq, and } from "drizzle-orm";
import { redirect } from "next/navigation";
import DebtClient from "./DebtClient";

export default async function DebtTrackerPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  // Fetch all active debts for this user
  const allDebts = await db.query.debts.findMany({
    where: eq(debts.userId, session.user.id),
    orderBy: (d, { desc }) => [desc(d.createdAt)],
  });

  // Calculate totals to show in the header
  const totalPayable = allDebts
    .filter((d) => d.type === "payable" && d.status === "active")
    .reduce((sum, d) => sum + parseFloat(d.amount), 0);

  const totalReceivable = allDebts
    .filter((d) => d.type === "receivable" && d.status === "active")
    .reduce((sum, d) => sum + parseFloat(d.amount), 0);

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Debt Tracker</h1>
        <p className="text-sm text-gray-500 mt-0.5">
          Track money you owe and money owed to you
        </p>
      </div>

      <DebtClient
        debts={allDebts}
        totalPayable={totalPayable}
        totalReceivable={totalReceivable}
      />
    </div>
  );
}
