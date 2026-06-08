// ============================================================
// REPORTS PAGE — src/app/(dashboard)/reports/page.tsx
// ============================================================
// Visual charts showing spending patterns.
// Uses Recharts library for bar chart and pie/donut chart.
// ============================================================

import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { transactions } from "@/lib/db/schema";
import { eq, and, sql, sum } from "drizzle-orm";
import { redirect } from "next/navigation";
import ReportsClient from "./ReportsClient";

export default async function ReportsPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const userId = session.user.id;

  // Get income and expense totals grouped by month for the last 6 months
  // This gives us the data for the bar chart
  const monthlyData = await db
    .select({
      month: sql<number>`EXTRACT(MONTH FROM ${transactions.date})::int`,
      year: sql<number>`EXTRACT(YEAR FROM ${transactions.date})::int`,
      type: transactions.type,
      total: sum(transactions.amount),
    })
    .from(transactions)
    .where(
      and(
        eq(transactions.userId, userId),
        // Only last 6 months
        sql`${transactions.date} >= NOW() - INTERVAL '6 months'`,
      ),
    )
    .groupBy(
      sql`EXTRACT(MONTH FROM ${transactions.date})`,
      sql`EXTRACT(YEAR FROM ${transactions.date})`,
      transactions.type,
    )
    .orderBy(
      sql`EXTRACT(YEAR FROM ${transactions.date})`,
      sql`EXTRACT(MONTH FROM ${transactions.date})`,
    );

  // Get expense breakdown by category (for the donut chart)
  const categoryBreakdown = await db
    .select({
      categoryName: sql<string>`COALESCE(c.name, 'Uncategorized')`,
      categoryColor: sql<string>`COALESCE(c.color, '#6b7280')`,
      total: sum(transactions.amount),
    })
    .from(transactions)
    .leftJoin(sql`categories c`, sql`${transactions.categoryId} = c.id`)
    .where(
      and(
        eq(transactions.userId, userId),
        eq(transactions.type, "expense"),
        sql`${transactions.date} >= DATE_TRUNC('month', NOW())`,
      ),
    )
    .groupBy(
      sql`COALESCE(c.name, 'Uncategorized')`,
      sql`COALESCE(c.color, '#6b7280')`,
    )
    .orderBy(sql`SUM(${transactions.amount}) DESC`);

  // Transform monthly data into chart-friendly format:
  // [{ month: "Jan", income: 15000, expense: 8000 }, ...]
  const MONTHS = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];

  const chartData: Record<
    string,
    { month: string; income: number; expense: number }
  > = {};

  monthlyData.forEach(({ month, year, type, total }) => {
    const key = `${year}-${month}`;
    if (!chartData[key]) {
      chartData[key] = { month: MONTHS[month - 1], income: 0, expense: 0 };
    }
    chartData[key][type] = parseFloat(total ?? "0");
  });

  const barChartData = Object.values(chartData);

  // Transform category data for pie chart
  const pieChartData = categoryBreakdown.map((c) => ({
    name: c.categoryName,
    value: parseFloat(c.total ?? "0"),
    color: c.categoryColor,
  }));

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Reports</h1>
        <p className="text-sm text-gray-500 mt-0.5">Your financial overview</p>
      </div>

      <ReportsClient barChartData={barChartData} pieChartData={pieChartData} />
    </div>
  );
}
