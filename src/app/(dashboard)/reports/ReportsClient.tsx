// ============================================================
// REPORTS CLIENT — src/app/(dashboard)/reports/ReportsClient.tsx
// ============================================================
// Renders Recharts charts — must be "use client" because
// Recharts uses browser APIs to draw on a canvas.
// ============================================================

"use client";

import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell, Legend,
} from "recharts";
import { formatCurrency } from "@/lib/utils";

interface BarData  { month: string; income: number; expense: number; }
interface PieData  { name: string; value: number; color: string; }

interface Props {
  barChartData: BarData[];
  pieChartData: PieData[];
}

// Custom tooltip for bar chart — shows on hover
function CustomBarTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;

  return (
    <div className="bg-white border border-gray-200 rounded-lg shadow-lg p-3 text-sm">
      <p className="font-semibold text-gray-700 mb-1">{label}</p>
      {payload.map((entry: any) => (
        <p key={entry.dataKey} style={{ color: entry.fill }}>
          {entry.dataKey === "income" ? "Income" : "Expense"}:{" "}
          {formatCurrency(entry.value)}
        </p>
      ))}
    </div>
  );
}

export default function ReportsClient({ barChartData, pieChartData }: Props) {
  const totalExpense = pieChartData.reduce((sum, d) => sum + d.value, 0);

  return (
    <div className="space-y-6">

      {/* ── Income vs Expense Bar Chart ── */}
      <div className="bg-white rounded-xl border border-gray-200 p-5">
        <h2 className="text-sm font-semibold text-gray-700 mb-4">
          Income vs Expense — Last 6 Months
        </h2>

        {barChartData.length === 0 ? (
          <p className="text-sm text-gray-400 text-center py-8">
            No data yet. Add some transactions to see your chart.
          </p>
        ) : (
          // ResponsiveContainer makes the chart fill its parent's width
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={barChartData} margin={{ top: 5, right: 10, left: 10, bottom: 5 }}>
              {/* Grid lines in the background */}
              <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />

              {/* X axis = months */}
              <XAxis dataKey="month" tick={{ fontSize: 12, fill: "#9ca3af" }} axisLine={false} tickLine={false} />

              {/* Y axis = peso amounts */}
              <YAxis
                tick={{ fontSize: 11, fill: "#9ca3af" }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(v) => `₱${(v / 1000).toFixed(0)}k`} // Show as "₱5k" not "5000"
              />

              <Tooltip content={<CustomBarTooltip />} />
              <Legend
                formatter={(value) => value === "income" ? "Income" : "Expense"}
                iconType="circle"
                iconSize={8}
              />

              {/* Two bars per month — green for income, red for expense */}
              <Bar dataKey="income"  fill="#10b981" radius={[4, 4, 0, 0]} maxBarSize={40} />
              <Bar dataKey="expense" fill="#ef4444" radius={[4, 4, 0, 0]} maxBarSize={40} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>

      {/* ── Expense by Category Pie Chart ── */}
      <div className="bg-white rounded-xl border border-gray-200 p-5">
        <h2 className="text-sm font-semibold text-gray-700 mb-4">
          Spending by Category — This Month
        </h2>

        {pieChartData.length === 0 ? (
          <p className="text-sm text-gray-400 text-center py-8">
            No expense data for this month yet.
          </p>
        ) : (
          <div className="flex flex-col md:flex-row items-center gap-6">
            {/* Donut chart on the left */}
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie
                  data={pieChartData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}   // Makes it a donut (hole in the middle)
                  outerRadius={90}
                  paddingAngle={2}
                  dataKey="value"
                >
                  {/* Each slice gets its category color */}
                  {pieChartData.map((entry, index) => (
                    <Cell key={index} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value: number) => [formatCurrency(value), ""]}
                />
              </PieChart>
            </ResponsiveContainer>

            {/* Category legend on the right */}
            <div className="w-full md:w-64 space-y-2">
              {pieChartData.map((item) => (
                <div key={item.name} className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2">
                    <div
                      className="w-3 h-3 rounded-full shrink-0"
                      style={{ backgroundColor: item.color }}
                    />
                    <span className="text-gray-700 truncate">{item.name}</span>
                  </div>
                  <div className="text-right ml-2">
                    <span className="font-medium text-gray-900">
                      {formatCurrency(item.value)}
                    </span>
                    <span className="text-gray-400 text-xs ml-1">
                      ({totalExpense > 0 ? ((item.value / totalExpense) * 100).toFixed(0) : 0}%)
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
