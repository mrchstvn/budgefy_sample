// ============================================================
// BUDGET PAGE — src/app/(dashboard)/budget/page.tsx
// ============================================================
// Shows all budgets for the current month with progress bars.
// Users can see how much they've spent vs their set limits.
// ============================================================

import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { budgets, transactions } from "@/lib/db/schema";
import { eq, and, sum, sql } from "drizzle-orm";
import { redirect } from "next/navigation";
import { formatCurrency, getCurrentMonthYear } from "@/lib/utils";
import BudgetClient from "./BudgetClient";

export default async function BudgetPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const userId = session.user.id;
  const { month, year } = getCurrentMonthYear();

  // Fetch budgets for this month with category details
  const monthlyBudgets = await db.query.budgets.findMany({
    where: and(
      eq(budgets.userId, userId),
      eq(budgets.month, month),
      eq(budgets.year, year),
    ),
    with: { category: true },
  });

  // For each budget, calculate how much has been spent this month
  // We do this by summing up expense transactions in the same category
  const budgetsWithSpending = await Promise.all(
    monthlyBudgets.map(async (budget) => {
      // If budget has a category, sum that category's expenses
      // If no category (overall budget), sum ALL expenses this month
      const spentResult = await db
        .select({ total: sum(transactions.amount) })
        .from(transactions)
        .where(
          and(
            eq(transactions.userId, userId),
            eq(transactions.type, "expense"),
            sql`EXTRACT(MONTH FROM ${transactions.date}) = ${month}`,
            sql`EXTRACT(YEAR FROM ${transactions.date}) = ${year}`,
            // Only filter by category if this is a per-category budget
            budget.categoryId
              ? eq(transactions.categoryId, budget.categoryId)
              : sql`TRUE`,
          ),
        );

      const spent = parseFloat(spentResult[0]?.total ?? "0");
      const limit = parseFloat(budget.amount);
      const percentage = limit > 0 ? Math.min((spent / limit) * 100, 100) : 0;

      return {
        ...budget,
        spent,
        limit,
        percentage,
        isOverBudget: spent > limit,
      };
    }),
  );

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Budget</h1>
          <p className="text-sm text-gray-500 mt-0.5">
            {new Date().toLocaleString("default", {
              month: "long",
              year: "numeric",
            })}
          </p>
        </div>
      </div>

      {/* Pass data to client component for interactive parts (add budget modal) */}
      <BudgetClient budgets={budgetsWithSpending} month={month} year={year} />
    </div>
  );
}
