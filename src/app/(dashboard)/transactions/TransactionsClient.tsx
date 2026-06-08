// ============================================================
// TRANSACTIONS CLIENT — src/app/(dashboard)/transactions/TransactionsClient.tsx
// ============================================================
// Handles interactive parts of the transactions page:
// - Filter buttons (All / Income / Expense)
// - Delete transaction with confirmation
// - Add Transaction button
// ============================================================

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Trash2, Plus } from "lucide-react";
import { formatCurrency, formatDate } from "@/lib/utils";
import { useUIStore } from "@/store/ui-store";
import { cn } from "@/lib/utils";

// Type for a single transaction coming from the server
interface Transaction {
  id: string;
  type: "income" | "expense";
  amount: string;
  description: string | null;
  date: string | Date;
  wallet: { name: string; currency: string };
  category: { name: string; icon: string; color: string } | null;
}

interface Props {
  transactions: Transaction[];
}

type FilterType = "all" | "income" | "expense";

export default function TransactionsClient({ transactions }: Props) {
  const router = useRouter();
  const { openModal } = useUIStore();
  const [filter, setFilter] = useState<FilterType>("all");
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // Filter transactions based on the active filter button
  const filtered = transactions.filter((tx) => {
    if (filter === "all") return true;
    return tx.type === filter;
  });

  // DELETE TRANSACTION FLOW:
  // Step 1 → User clicks the trash icon
  // Step 2 → Confirm with window.confirm (simple, can be replaced with a modal later)
  // Step 3 → Send DELETE request to /api/transactions/[id]
  // Step 4 → Server reverses the wallet balance and deletes the record
  // Step 5 → Toast + refresh
  async function handleDelete(id: string) {
    const confirmed = window.confirm("Delete this transaction? This cannot be undone.");
    if (!confirmed) return;

    setDeletingId(id); // Show loading state on that specific row

    try {
      const response = await fetch(`/api/transactions/${id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        toast.error("Failed to delete transaction.");
        return;
      }

      toast.success("Transaction deleted.");
      router.refresh(); // Refresh server data
    } catch {
      toast.error("Something went wrong.");
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div>
      {/* ── Filter Tabs + Add Button ── */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex gap-2">
          {(["all", "income", "expense"] as FilterType[]).map((type) => (
            <button
              key={type}
              onClick={() => setFilter(type)}
              className={cn(
                "px-4 py-1.5 rounded-full text-sm font-medium capitalize transition",
                filter === type
                  ? "bg-brand-700 text-white"
                  : "bg-white border border-gray-200 text-gray-600 hover:bg-gray-50"
              )}
            >
              {type}
            </button>
          ))}
        </div>

        <button
          onClick={() => openModal("addTransaction")}
          className="flex items-center gap-2 bg-brand-700 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-brand-800 transition"
        >
          <Plus className="w-4 h-4" />
          Add
        </button>
      </div>

      {/* ── Transactions Table ── */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        {filtered.length === 0 ? (
          <div className="text-center py-12 text-gray-400">
            <p className="text-sm">No transactions found.</p>
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Description</th>
                <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Category</th>
                <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Wallet</th>
                <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Date</th>
                <th className="text-right px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Amount</th>
                <th className="px-5 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filtered.map((tx) => (
                <tr key={tx.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-5 py-3.5 font-medium text-gray-800">
                    {tx.description ?? "—"}
                  </td>
                  <td className="px-5 py-3.5 text-gray-500">
                    {tx.category?.name ?? "Uncategorized"}
                  </td>
                  <td className="px-5 py-3.5 text-gray-500">{tx.wallet.name}</td>
                  <td className="px-5 py-3.5 text-gray-500">
                    {formatDate(new Date(tx.date))}
                  </td>
                  <td className={cn(
                    "px-5 py-3.5 text-right font-semibold",
                    tx.type === "income" ? "text-emerald-600" : "text-red-500"
                  )}>
                    {tx.type === "income" ? "+" : "−"}
                    {formatCurrency(parseFloat(tx.amount), tx.wallet.currency)}
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <button
                      onClick={() => handleDelete(tx.id)}
                      disabled={deletingId === tx.id}
                      className="text-gray-400 hover:text-red-500 transition-colors disabled:opacity-30"
                      aria-label="Delete transaction"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
