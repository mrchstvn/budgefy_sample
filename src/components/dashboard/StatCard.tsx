// ============================================================
// STAT CARD — src/components/dashboard/StatCard.tsx
// ============================================================
// A reusable card that shows a single number/stat with a label.
// Used on the dashboard for: Total Balance, Total Income,
// Total Expense, Total Receivables, Total Debts.
//
// "Reusable" means we build it once and use it 5 times
// with different props (data) each time.
// ============================================================

"use client";

import { Eye, EyeOff } from "lucide-react";
import { cn, formatCurrency } from "@/lib/utils";
import { useUIStore } from "@/store/ui-store";

interface StatCardProps {
  label: string;          // e.g., "Total Balance"
  amount: number;         // e.g., 12500
  currency?: string;      // e.g., "PHP"
  variant?: "default" | "income" | "expense" | "debt" | "receivable";
  showToggle?: boolean;   // Show the eye icon to hide/show the balance?
  className?: string;
}

// Color mapping for different card types
const VARIANT_COLORS = {
  default:    "text-gray-900",
  income:     "text-emerald-600",
  expense:    "text-red-500",
  debt:       "text-orange-500",
  receivable: "text-blue-600",
};

export default function StatCard({
  label,
  amount,
  currency = "PHP",
  variant = "default",
  showToggle = false,
  className,
}: StatCardProps) {
  // Get balance visibility state and toggle function from Zustand store
  const { isBalanceHidden, toggleBalanceVisibility } = useUIStore();

  return (
    <div className={cn("bg-white rounded-xl border border-gray-200 p-5", className)}>

      {/* Label row with optional eye toggle */}
      <div className="flex items-center justify-between mb-2">
        <span className="text-sm text-gray-500 font-medium">{label}</span>

        {/* The eye/eye-off button — only show if showToggle is true */}
        {showToggle && (
          <button
            onClick={toggleBalanceVisibility}
            className="text-gray-400 hover:text-gray-600 transition-colors"
            aria-label={isBalanceHidden ? "Show balance" : "Hide balance"}
          >
            {/* Show Eye icon when hidden, EyeOff when visible */}
            {isBalanceHidden
              ? <Eye className="w-4 h-4" />
              : <EyeOff className="w-4 h-4" />
            }
          </button>
        )}
      </div>

      {/* The amount — show "••••••" if hidden, real number if visible */}
      <p className={cn("text-2xl font-bold", VARIANT_COLORS[variant])}>
        {isBalanceHidden && showToggle
          ? "••••••"
          : formatCurrency(amount, currency)
        }
      </p>

    </div>
  );
}
