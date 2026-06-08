// ============================================================
// TRANSACTIONS PAGE — src/app/(dashboard)/transactions/page.tsx
// ============================================================
// Shows ALL transactions in a list with filters.
// Users can filter by type (income/expense) and delete entries.
// ============================================================

import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { transactions } from "@/lib/db/schema";
import { eq, desc } from "drizzle-orm";
import { redirect } from "next/navigation";
import { formatCurrency, formatDate } from "@/lib/utils";
import AddTransactionModal from "@/components/dashboard/AddTransactionModal";
import TransactionsClient from "./TransactionsClient";

export default async function TransactionsPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  // Fetch ALL transactions with related wallet and category data
  const allTransactions = await db.query.transactions.findMany({
    where: eq(transactions.userId, session.user.id),
    with: {
      wallet: { columns: { name: true, currency: true } },
      category: { columns: { name: true, icon: true, color: true } },
    },
    orderBy: [desc(transactions.date)],
  });

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Transactions</h1>
          <p className="text-sm text-gray-500 mt-0.5">
            {allTransactions.length} total transactions
          </p>
        </div>
      </div>

      {/* Client component handles filtering and delete interactions */}
      <TransactionsClient transactions={allTransactions} />

      <AddTransactionModal />
    </div>
  );
}
