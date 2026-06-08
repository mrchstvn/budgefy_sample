// ============================================================
// DASHBOARD PAGE — src/app/(dashboard)/dashboard/page.tsx
// ============================================================
// The main overview screen — the first thing users see after login.
// Shows: total balance, wallets, income, expenses, debts, budgets.
//
// This is a SERVER COMPONENT — it fetches all the data on the
// server before sending the page to the browser. This means:
// • No loading spinners on first load
// • Data is always fresh
// • Better performance
// ============================================================

import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { transactions, wallets, debts, budgets } from "@/lib/db/schema";
import { eq, and, sum, sql } from "drizzle-orm";
import { getCurrentMonthYear, formatCurrency } from "@/lib/utils";
import StatCard from "@/components/dashboard/StatCard";
import AddTransactionModal from "@/components/dashboard/AddTransactionModal";
import { Plus } from "lucide-react";
import { redirect } from "next/navigation";
import DashboardClient from "./DashboardClient";

export default async function DashboardPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const userId = session.user.id;
  const { month, year } = getCurrentMonthYear();

  // ── Fetch all data in parallel (at the same time) for speed ──
  // Promise.all waits for ALL promises to finish before continuing.
  // This is like asking 4 waiters to get your food at the same time
  // instead of one by one.
  const [
    userWallets,
    monthlyIncome,
    monthlyExpense,
    activeDebts,
    monthlyBudgets,
    recentTransactions,
  ] = await Promise.all([
    // 1. Get all wallets
    db.query.wallets.findMany({
      where: eq(wallets.userId, userId),
    }),

    // 2. Sum of all income this month
    db
      .select({ total: sum(transactions.amount) })
      .from(transactions)
      .where(
        and(
          eq(transactions.userId, userId),
          eq(transactions.type, "income"),
          // sql`` lets us write raw SQL for date comparisons
          sql`EXTRACT(MONTH FROM ${transactions.date}) = ${month}`,
          sql`EXTRACT(YEAR FROM ${transactions.date}) = ${year}`,
        ),
      ),

    // 3. Sum of all expenses this month
    db
      .select({ total: sum(transactions.amount) })
      .from(transactions)
      .where(
        and(
          eq(transactions.userId, userId),
          eq(transactions.type, "expense"),
          sql`EXTRACT(MONTH FROM ${transactions.date}) = ${month}`,
          sql`EXTRACT(YEAR FROM ${transactions.date}) = ${year}`,
        ),
      ),

    // 4. All active (unpaid) debts
    db.query.debts.findMany({
      where: and(eq(debts.userId, userId), eq(debts.status, "active")),
    }),

    // 5. Budgets for this month with category info
    db.query.budgets.findMany({
      where: and(
        eq(budgets.userId, userId),
        eq(budgets.month, month),
        eq(budgets.year, year),
      ),
      with: { category: true },
    }),

    // 6. Last 5 transactions (for the recent activity list)
    db.query.transactions.findMany({
      where: eq(transactions.userId, userId),
      with: {
        category: { columns: { name: true, icon: true, color: true } },
        wallet: { columns: { name: true, currency: true } },
      },
      orderBy: (t, { desc }) => [desc(t.date)],
      limit: 5,
    }),
  ]);

  // Calculate totals from the query results
  const totalBalance = userWallets.reduce(
    (sum, w) => sum + parseFloat(w.balance ?? "0"),
    0,
  );
  const totalIncome = parseFloat(monthlyIncome[0]?.total ?? "0");
  const totalExpense = parseFloat(monthlyExpense[0]?.total ?? "0");

  // Separate debts into payables vs receivables
  const totalPayable = activeDebts
    .filter((d) => d.type === "payable")
    .reduce((sum, d) => sum + parseFloat(d.amount), 0);

  const totalReceivable = activeDebts
    .filter((d) => d.type === "receivable")
    .reduce((sum, d) => sum + parseFloat(d.amount), 0);

  return (
    <div className="p-6">
      {/* ── Page Header ── */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-sm text-gray-500 mt-0.5">
            Welcome back, {session.user.name?.split(" ")[0]}! 👋
          </p>
        </div>

        {/* Add Transaction button — opens the modal via the client component */}
        <DashboardClient>
          <button className="flex items-center gap-2 bg-brand-700 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-brand-800 transition">
            <Plus className="w-4 h-4" />
            Add Transaction
          </button>
        </DashboardClient>
      </div>

      {/* ── Top Stats Row ── */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <StatCard
          label="Total Balance"
          amount={totalBalance}
          variant="default"
          showToggle={true} // Show the eye icon on this one
          className="md:col-span-1"
        />
        <StatCard
          label={`Income (${new Date().toLocaleString("default", { month: "long" })})`}
          amount={totalIncome}
          variant="income"
        />
        <StatCard
          label={`Expenses (${new Date().toLocaleString("default", { month: "long" })})`}
          amount={totalExpense}
          variant="expense"
        />
      </div>

      {/* ── Second Stats Row ── */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        <StatCard
          label="Money Owed to You"
          amount={totalReceivable}
          variant="receivable"
        />
        <StatCard label="Money You Owe" amount={totalPayable} variant="debt" />
      </div>

      {/* ── Wallets + Recent Transactions Row ── */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        {/* Wallets List */}
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <h2 className="text-sm font-semibold text-gray-700 mb-4">
            My Wallets
          </h2>
          {userWallets.length === 0 ? (
            <p className="text-sm text-gray-400 text-center py-4">
              No wallets yet
            </p>
          ) : (
            <div className="space-y-3">
              {userWallets.map((wallet) => (
                <div
                  key={wallet.id}
                  className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0"
                >
                  <div className="flex items-center gap-2">
                    {/* Color dot for the wallet */}
                    <div
                      className="w-2 h-2 rounded-full"
                      style={{ backgroundColor: wallet.color ?? "#1a6358" }}
                    />
                    <span className="text-sm font-medium text-gray-700">
                      {wallet.name}
                    </span>
                    <span className="text-xs text-gray-400">
                      {wallet.currency}
                    </span>
                  </div>
                  <span className="text-sm font-semibold text-gray-900">
                    {formatCurrency(
                      parseFloat(wallet.balance ?? "0"),
                      wallet.currency,
                    )}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Transactions */}
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <h2 className="text-sm font-semibold text-gray-700 mb-4">
            Recent Transactions
          </h2>
          {recentTransactions.length === 0 ? (
            <p className="text-sm text-gray-400 text-center py-4">
              No transactions yet. Add your first one!
            </p>
          ) : (
            <div className="space-y-3">
              {recentTransactions.map((tx) => (
                <div
                  key={tx.id}
                  className="flex items-center justify-between py-1.5"
                >
                  <div>
                    <p className="text-sm font-medium text-gray-800">
                      {tx.description ?? tx.category?.name ?? "Uncategorized"}
                    </p>
                    <p className="text-xs text-gray-400">
                      {tx.wallet.name} •{" "}
                      {new Date(tx.date).toLocaleDateString()}
                    </p>
                  </div>
                  {/* Green for income, red for expense */}
                  <span
                    className={`text-sm font-semibold ${
                      tx.type === "income" ? "text-emerald-600" : "text-red-500"
                    }`}
                  >
                    {tx.type === "income" ? "+" : "-"}
                    {formatCurrency(parseFloat(tx.amount), tx.wallet.currency)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* ── Budget Overview ── */}
      {monthlyBudgets.length > 0 && (
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <h2 className="text-sm font-semibold text-gray-700 mb-4">
            Budget Overview —{" "}
            {new Date().toLocaleString("default", {
              month: "long",
              year: "numeric",
            })}
          </h2>
          <div className="space-y-4">
            {monthlyBudgets.map((budget) => {
              const limit = parseFloat(budget.amount);
              // This is a simplified spent calculation — a real version would query
              // transactions for this category this month
              const label = budget.category?.name ?? "Overall Budget";

              return (
                <div key={budget.id}>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="font-medium text-gray-700">{label}</span>
                    <span className="text-gray-500">
                      Limit: {formatCurrency(limit)}
                    </span>
                  </div>
                  {/* Simple placeholder progress bar */}
                  <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-brand-600 rounded-full"
                      style={{ width: "30%" }} // Replace with real spent % later
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* The Add Transaction Modal — always rendered, but only visible when open */}
      <AddTransactionModal />
    </div>
  );
}
