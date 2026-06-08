// ============================================================
// BUDGET CLIENT — src/app/(dashboard)/budget/BudgetClient.tsx
// ============================================================
// Handles: showing budget cards with progress bars, adding new budgets.
// ============================================================

"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Plus, X, AlertTriangle, CheckCircle } from "lucide-react";
import { budgetSchema, type BudgetInput } from "@/lib/validations";
import { formatCurrency, cn } from "@/lib/utils";

interface BudgetWithSpending {
  id: string;
  categoryId: string | null;
  amount: string;
  spent: number;
  limit: number;
  percentage: number;
  isOverBudget: boolean;
  category: { name: string; color: string; icon: string } | null;
}

interface Props {
  budgets: BudgetWithSpending[];
  month: number;
  year: number;
}

export default function BudgetClient({ budgets, month, year }: Props) {
  const router = useRouter();
  const [showModal, setShowModal] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const { register, handleSubmit, reset, formState: { errors } } = useForm<BudgetInput>({
    resolver: zodResolver(budgetSchema),
    defaultValues: { month, year },
  });

  async function onSubmit(data: BudgetInput) {
    setIsLoading(true);
    try {
      const response = await fetch("/api/budgets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        const result = await response.json();
        toast.error(result.error ?? "Failed to save budget.");
        return;
      }

      toast.success("Budget saved!");
      reset();
      setShowModal(false);
      router.refresh();
    } catch {
      toast.error("Something went wrong.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div>
      {/* ── Add Budget Button ── */}
      <div className="flex justify-end mb-4">
        <button
          onClick={() => setShowModal(true)}
          className="flex items-center gap-2 bg-brand-700 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-brand-800 transition"
        >
          <Plus className="w-4 h-4" />
          Set Budget
        </button>
      </div>

      {/* ── Budget Cards ── */}
      {budgets.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-200 p-12 text-center">
          <p className="text-gray-400 text-sm">No budgets set for this month.</p>
          <p className="text-gray-400 text-xs mt-1">Click &quot;Set Budget&quot; to get started.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {budgets.map((budget) => (
            <div
              key={budget.id}
              className={cn(
                "bg-white rounded-xl border p-5",
                budget.isOverBudget ? "border-red-200" : "border-gray-200"
              )}
            >
              {/* Card Header */}
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  {/* Over/under budget icon */}
                  {budget.isOverBudget ? (
                    <AlertTriangle className="w-4 h-4 text-red-500" />
                  ) : (
                    <CheckCircle className="w-4 h-4 text-emerald-500" />
                  )}
                  <span className="font-medium text-gray-800 text-sm">
                    {budget.category?.name ?? "Overall Budget"}
                  </span>
                </div>
                <span className={cn(
                  "text-xs font-semibold px-2 py-0.5 rounded-full",
                  budget.isOverBudget
                    ? "bg-red-100 text-red-600"
                    : "bg-emerald-100 text-emerald-600"
                )}>
                  {budget.percentage.toFixed(0)}%
                </span>
              </div>

              {/* Progress Bar */}
              <div className="h-2 bg-gray-100 rounded-full overflow-hidden mb-3">
                <div
                  className={cn(
                    "h-full rounded-full transition-all",
                    budget.isOverBudget ? "bg-red-500" : "bg-brand-600"
                  )}
                  style={{ width: `${budget.percentage}%` }}
                />
              </div>

              {/* Spent vs Limit */}
              <div className="flex justify-between text-xs text-gray-500">
                <span>Spent: <strong>{formatCurrency(budget.spent)}</strong></span>
                <span>Limit: <strong>{formatCurrency(budget.limit)}</strong></span>
              </div>

              {/* Remaining */}
              <p className={cn(
                "text-xs font-semibold mt-1",
                budget.isOverBudget ? "text-red-500" : "text-emerald-600"
              )}>
                {budget.isOverBudget
                  ? `Over by ${formatCurrency(budget.spent - budget.limit)}`
                  : `${formatCurrency(budget.limit - budget.spent)} remaining`
                }
              </p>
            </div>
          ))}
        </div>
      )}

      {/* ── Add Budget Modal ── */}
      {showModal && (
        <div
          className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
          onClick={(e) => { if (e.target === e.currentTarget) setShowModal(false); }}
        >
          <div className="bg-white rounded-2xl w-full max-w-sm shadow-xl">
            <div className="flex items-center justify-between p-5 border-b border-gray-100">
              <h2 className="text-lg font-semibold">Set Budget</h2>
              <button onClick={() => setShowModal(false)}>
                <X className="w-5 h-5 text-gray-400" />
              </button>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="p-5 space-y-4">
              {/* Hidden month and year fields */}
              <input type="hidden" {...register("month", { valueAsNumber: true })} />
              <input type="hidden" {...register("year", { valueAsNumber: true })} />

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Budget Limit (₱)
                </label>
                <input
                  {...register("amount")}
                  type="number"
                  step="0.01"
                  placeholder="e.g. 5000"
                  className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
                {errors.amount && (
                  <p className="text-red-500 text-xs mt-1">{errors.amount.message}</p>
                )}
              </div>

              <p className="text-xs text-gray-400">
                Leave category blank to set an overall monthly budget.
              </p>

              <div className="flex gap-3">
                <button type="button" onClick={() => setShowModal(false)}
                  className="flex-1 border border-gray-300 rounded-lg py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50">
                  Cancel
                </button>
                <button type="submit" disabled={isLoading}
                  className="flex-1 bg-brand-700 text-white rounded-lg py-2.5 text-sm font-semibold hover:bg-brand-800 disabled:opacity-50">
                  {isLoading ? "Saving..." : "Save"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
